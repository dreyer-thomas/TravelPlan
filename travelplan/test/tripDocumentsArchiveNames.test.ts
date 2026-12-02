import { describe, expect, it } from "vitest";
import { dictionaries, translate, type Language } from "@/i18n";
import { contentDispositionAttachment } from "@/lib/http/contentDisposition";
import type { TripDocumentsArchiveSource } from "@/lib/repositories/tripRepo";
import {
  cleanArchiveSegment,
  dayFolderName,
  dayNumberWidth,
  dedupeInFolder,
  ensureExtension,
  estimateZipArchiveSize,
  missingName,
  planTripDocumentsArchive,
  ZIP_FORMAT_LIMITS,
} from "@/lib/trips/tripDocumentsArchive";
import { createZipStream } from "@/lib/trips/zipArchive";

/**
 * Story 9.4, AC3-AC5: the naming rules of the trip documents ZIP, without disk or database. The route suite
 * proves the same names come out of a real archive; this one pins the table of edge cases cheaply.
 */

const tFor = (language: Language) => (key: string) => translate(dictionaries[language], key);
const en = tFor("en");
const de = tFor("de");
const codePoints = (value: string) => Array.from(value).length;
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

describe("cleanArchiveSegment (AC5)", () => {
  it("keeps umlauts and normalises to NFC", () => {
    expect(cleanArchiveSegment("München")).toBe("München");
    expect(cleanArchiveSegment("München")).toBe("München");
  });

  it("replaces the characters Windows and macOS refuse, and control characters", () => {
    expect(cleanArchiveSegment('a/b\\c:d*e?f"g<h>i|j')).toBe("a_b_c_d_e_f_g_h_i_j");
    expect(cleanArchiveSegment("a\u0001b\u001fc\u007fd")).toBe("a_b_c_d");
  });

  it("removes leading and trailing dots and spaces", () => {
    expect(cleanArchiveSegment("  ..Ticket.pdf.. ")).toBe("Ticket.pdf");
  });

  it("turns a segment that is empty after cleaning into _", () => {
    expect(cleanArchiveSegment("")).toBe("_");
    expect(cleanArchiveSegment("..")).toBe("_");
    expect(cleanArchiveSegment(" . . ")).toBe("_");
  });

  it("never yields a traversal segment or a drive letter", () => {
    expect(cleanArchiveSegment("..")).not.toBe("..");
    expect(cleanArchiveSegment("C:")).toBe("C_");
    expect(cleanArchiveSegment("/etc/passwd")).toBe("_etc_passwd");
  });

  it("appends _ to Windows reserved base names, with or without extension, any case", () => {
    expect(cleanArchiveSegment("CON")).toBe("CON_");
    expect(cleanArchiveSegment("con.pdf")).toBe("con_.pdf");
    expect(cleanArchiveSegment("Lpt9.txt")).toBe("Lpt9_.txt");
    expect(cleanArchiveSegment("nul.tar.gz")).toBe("nul_.tar.gz");
    expect(cleanArchiveSegment("COM10")).toBe("COM10");
    expect(cleanArchiveSegment("CONSOLE.pdf")).toBe("CONSOLE.pdf");
  });

  it("keeps a reserved name that was cut to 120 within 120 after its _", () => {
    const cleaned = cleanArchiveSegment(`con.${"a".repeat(200)}.pdf`);
    expect(codePoints(cleaned)).toBe(120);
    expect(cleaned.startsWith("con_.")).toBe(true);
    expect(cleaned.endsWith(".pdf")).toBe(true);
  });

  it("cuts a long name to 120 code points and keeps its extension", () => {
    const cleaned = cleanArchiveSegment(`${"x".repeat(300)}.pdf`);
    expect(codePoints(cleaned)).toBe(120);
    expect(cleaned.endsWith(".pdf")).toBe(true);
  });

  it("cuts by code points, so no lone surrogate is left", () => {
    const cleaned = cleanArchiveSegment(`${"😀".repeat(200)}.pdf`);
    expect(codePoints(cleaned)).toBe(120);
    expect(cleaned.endsWith(".pdf")).toBe(true);
    expect(LONE_SURROGATE.test(cleaned)).toBe(false);
  });
});

describe("dedupeInFolder (AC5)", () => {
  it("numbers names that are equal case-insensitively, before the extension", () => {
    expect(dedupeInFolder(["Ticket.pdf", "ticket.PDF", "TICKET.pdf"])).toEqual([
      "Ticket.pdf",
      "ticket (2).PDF",
      "TICKET (3).pdf",
    ]);
  });

  it("treats NFC and NFD spellings as one name", () => {
    expect(dedupeInFolder(["München.pdf", "München.pdf"])).toEqual(["München.pdf", "München (2).pdf"]);
  });

  it("skips a suffix that another name already holds", () => {
    expect(dedupeInFolder(["a.pdf", "a (2).pdf", "A.pdf"])).toEqual(["a.pdf", "a (2).pdf", "A (3).pdf"]);
  });

  it("resolves collisions after cutting and keeps the suffix within 120", () => {
    const first = cleanArchiveSegment(`${"y".repeat(200)}-one.pdf`);
    const second = cleanArchiveSegment(`${"y".repeat(200)}-two.pdf`);
    expect(first).toBe(second);
    const [a, b] = dedupeInFolder([first, second]);
    expect(a).toBe(first);
    expect(b).not.toBe(a);
    expect(b.endsWith(" (2).pdf")).toBe(true);
    expect(codePoints(b)).toBeLessThanOrEqual(120);
  });
});

describe("dayFolderName and dayNumberWidth (AC3)", () => {
  const day = (dayIndex: number, iso: string) => ({ dayIndex, date: new Date(iso) });

  it("names the folder <NN> – <date> <weekday> with the weekday in the UI language and no trailing dot", () => {
    expect(dayFolderName(day(3, "2026-12-05T00:00:00.000Z"), 2, "de")).toBe("03 – 2026-12-05 Sa");
    expect(dayFolderName(day(3, "2026-12-05T00:00:00.000Z"), 2, "en")).toBe("03 – 2026-12-05 Sat");
  });

  it("reads the weekday in UTC", () => {
    expect(dayFolderName(day(1, "2026-12-05T23:30:00.000Z"), 2, "en")).toBe("01 – 2026-12-05 Sat");
  });

  it("pads to at least two digits, more when the trip has 100 days or more", () => {
    expect(dayNumberWidth(9)).toBe(2);
    expect(dayNumberWidth(10)).toBe(2);
    expect(dayNumberWidth(100)).toBe(3);
    expect(dayFolderName(day(7, "2026-12-05T00:00:00.000Z"), 3, "en")).toBe("007 – 2026-12-05 Sat");
  });
});

describe("ensureExtension (AC4)", () => {
  it("appends the stored file's extension when the name lacks it", () => {
    expect(ensureExtension("Ticket", "/uploads/trips/t/x/documents/doc-1.pdf")).toBe("Ticket.pdf");
    expect(ensureExtension("Scan.pdf", "/uploads/trips/t/x/documents/doc-1.jpg")).toBe("Scan.pdf.jpg");
  });

  it("leaves a name that already ends in it alone, case-insensitively", () => {
    expect(ensureExtension("Ticket.PDF", "/uploads/trips/t/x/documents/doc-1.pdf")).toBe("Ticket.PDF");
  });

  it("leaves the name alone when the stored URL has no known extension", () => {
    expect(ensureExtension("Ticket", "/uploads/trips/t/x/documents/doc-1")).toBe("Ticket");
  });
});

describe("missingName (AC6)", () => {
  it("adds the localised suffix after the original extension", () => {
    expect(missingName("Ticket.pdf", en)).toBe("Ticket.pdf – MISSING.txt");
    expect(missingName("Ticket.pdf", de)).toBe("Ticket.pdf – FEHLT.txt");
  });

  it("cuts the name so the suffix survives within 120", () => {
    const long = cleanArchiveSegment(`${"z".repeat(300)}.pdf`);
    const name = missingName(long, en);
    expect(codePoints(name)).toBeLessThanOrEqual(120);
    expect(name.endsWith(" – MISSING.txt")).toBe(true);
  });
});

describe("planTripDocumentsArchive (AC3, AC4)", () => {
  const doc = (fileName: string, sortOrder = 0, ext = "pdf") => ({
    documentUrl: `/uploads/trips/t1/doc-${fileName}-${sortOrder}.${ext}`,
    fileName,
    sortOrder,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
  });
  const activity = (
    id: string,
    sortOrder: number,
    title: string | null,
    documents: ReturnType<typeof doc>[],
    fromTime: string | null = null,
  ) => ({
    id,
    title,
    fromTime,
    contentJson: '{"type":"doc","content":[]}',
    sortOrder,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    documents,
  });
  const source: TripDocumentsArchiveSource = {
    trip: { id: "t1", name: "Süd/Tirol", updatedAt: new Date("2026-01-01T00:00:00.000Z") },
    days: [
      {
        id: "d1",
        date: new Date("2026-12-04T00:00:00.000Z"),
        dayIndex: 1,
        accommodation: { id: "s1", name: "Hotel Alpenblick", checkInTime: "15:00", documents: [doc("Voucher")] },
        dayPlanItems: [
          activity("b", 1, null, [doc("Ticket")]),
          activity("a", 0, "Museum", [doc("Entry", 1), doc("Map", 0)], "09:30"),
        ],
      },
      { id: "d2", date: new Date("2026-12-05T00:00:00.000Z"), dayIndex: 2, accommodation: null, dayPlanItems: [] },
    ],
    parkedItems: [activity("p2", 0, "zoo", [doc("Z")]), activity("p1", 0, "Aquarium", [doc("A")])],
  };

  it("orders a day's activities, then its stay, numbers the files, and puts the bucket list last", () => {
    const plan = planTripDocumentsArchive({ source, language: "en", t: en });
    expect(plan.rootFolder).toBe("Süd_Tirol");
    expect(plan.items.map((item) => `${item.folder}/${item.name}`)).toEqual([
      "01 – 2026-12-04 Fri/01 09-30 Museum – Map.pdf",
      "01 – 2026-12-04 Fri/02 09-30 Museum – Entry.pdf",
      "01 – 2026-12-04 Fri/03 Plan item 2 – Ticket.pdf",
      "01 – 2026-12-04 Fri/04 15-00 Hotel Alpenblick – Voucher.pdf",
      "Bucket list/Aquarium – A.pdf",
      "Bucket list/zoo – Z.pdf",
    ]);
  });

  it("names the bucket folder and the fallback in German", () => {
    const plan = planTripDocumentsArchive({ source, language: "de", t: de });
    expect(plan.items.map((item) => item.folder)).toContain("Bucket-Liste");
    expect(plan.items[0].folder).toBe("01 – 2026-12-04 Fr");
    expect(plan.items[2].name).toBe("03 Programmpunkt 2 – Ticket.pdf");
  });

  it("numbers an untitled parked activity among all parked activities, not only those with documents", () => {
    const parkedOnly: TripDocumentsArchiveSource = {
      ...source,
      days: [],
      parkedItems: [
        { ...activity("p-late", 0, null, [doc("Later")]), createdAt: new Date("2026-01-03T00:00:00.000Z") },
        { ...activity("p-first", 0, null, []), createdAt: new Date("2026-01-01T00:00:00.000Z") },
        { ...activity("p-second", 0, null, [doc("Ticket")]), createdAt: new Date("2026-01-02T00:00:00.000Z") },
      ],
    };
    const plan = planTripDocumentsArchive({ source: parkedOnly, language: "en", t: en });
    expect(plan.items.map((item) => `${item.folder}/${item.name}`)).toEqual([
      "Bucket list/Plan item 2 – Ticket.pdf",
      "Bucket list/Plan item 3 – Later.pdf",
    ]);
  });

  it("has no items when the trip has no documents", () => {
    const empty: TripDocumentsArchiveSource = {
      ...source,
      days: [{ ...source.days[1] }],
      parkedItems: [],
    };
    expect(planTripDocumentsArchive({ source: empty, language: "en", t: en }).items).toEqual([]);
  });
});

describe("estimateZipArchiveSize and ZIP_FORMAT_LIMITS (AC8)", () => {
  const readAll = async (stream: ReadableStream<Uint8Array>) => {
    const chunks: Uint8Array[] = [];
    const reader = stream.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }
    return Buffer.concat(chunks);
  };

  it("predicts exactly the bytes createZipStream writes", async () => {
    const entries = [
      { name: "München/01 – 2026-12-04 Fr/01 Museum – Map.pdf", data: Buffer.alloc(1234, 1) },
      { name: "München/Bucket-Liste/Zoo – Zoo.pdf", data: Buffer.alloc(0) },
      { name: "München/02 – 2026-12-05 Sa/01 😀 – Ticket.pdf", data: Buffer.from("ticket", "utf8") },
    ];
    const archive = await readAll(
      createZipStream(
        entries.map((entry) => ({ name: entry.name, source: { kind: "buffer" as const, data: entry.data } })),
        new Date("2026-12-02T00:00:00.000Z"),
      ),
    );
    expect(estimateZipArchiveSize(entries.map((entry) => ({ name: entry.name, size: entry.data.length })))).toBe(
      archive.length,
    );
  });

  it("cannot be changed at runtime", () => {
    expect(Object.isFrozen(ZIP_FORMAT_LIMITS)).toBe(true);
  });
});

describe("contentDispositionAttachment", () => {
  it("does not throw on a lone surrogate in the name and sends U+FFFD in its place", () => {
    const header = contentDispositionAttachment("Trip \uD83D – Documents.zip", "trip-documents.zip");
    expect(header).toBe(
      `attachment; filename="trip-documents.zip"; filename*=UTF-8''Trip%20%EF%BF%BD%20%E2%80%93%20Documents.zip`,
    );
  });
});
