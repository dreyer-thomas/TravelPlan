import fs from "node:fs/promises";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "@/app/api/trips/[id]/documents/archive/route";
import { createSessionJwt } from "@/lib/auth/jwt";
import { prisma } from "@/lib/db/prisma";
import { createTripWithDays } from "@/lib/repositories/tripRepo";
import {
  getAccommodationDocumentUploadDir,
  getDayPlanItemDocumentUploadDir,
  getParkedDayPlanItemDocumentUploadDir,
  getTripsUploadRoot,
} from "@/lib/trips/uploadPaths";
import { readZipArchive, readZipEntryMap, readZipEntryNames } from "./helpers/zipReader";
import { pdfBytes, writeUploadFile } from "./helpers/uploadFixtures";

/**
 * Story 9.4 (FR61), end to end over the route: real `NextRequest`, real Prisma against the per-worker test
 * db, real files in the per-worker media root, and the ZIP unpacked with `test/helpers/zipReader` so both
 * entry names and bytes are checked.
 */

type ApiEnvelope<T> = {
  data: T | null;
  error: { code: string; message: string } | null;
};

const buildRequest = (tripId: string, session?: string, language?: string) => {
  const cookies: string[] = [];
  if (session) cookies.push(`session=${session}`);
  if (language) cookies.push(`lang=${language}`);
  return new NextRequest(`http://localhost/api/trips/${tripId}/documents/archive`, {
    method: "GET",
    headers: cookies.length > 0 ? { cookie: cookies.join("; ") } : {},
  });
};

const call = (tripId: string, session?: string, language?: string) =>
  GET(buildRequest(tripId, session, language), { params: Promise.resolve({ id: tripId }) });

const zipOf = async (response: Response) => Buffer.from(await response.arrayBuffer());

const uploadsRoot = getTripsUploadRoot();
const EMPTY_DOC = '{"type":"doc","content":[]}';

let userCounter = 0;
const createUser = async () => {
  userCounter += 1;
  const user = await prisma.user.create({
    data: { email: `archive-${userCounter}@example.com`, passwordHash: "hashed", role: "OWNER" },
  });
  return { user, session: await createSessionJwt({ sub: user.id, role: user.role }) };
};

const createTrip = async (userId: string, name: string, start: string, end: string) => {
  const { trip } = await createTripWithDays({
    userId,
    name,
    startDate: `${start}T00:00:00.000Z`,
    endDate: `${end}T00:00:00.000Z`,
  });
  const days = await prisma.tripDay.findMany({ where: { tripId: trip.id }, orderBy: { dayIndex: "asc" } });
  return { trip, days };
};

const addActivity = (
  tripId: string,
  tripDayId: string | null,
  data: { title?: string | null; fromTime?: string | null; sortOrder?: number } = {},
) =>
  prisma.dayPlanItem.create({
    data: {
      tripId,
      tripDayId,
      scheduleMode: "FLEXIBLE",
      title: data.title ?? null,
      fromTime: data.fromTime ?? null,
      sortOrder: data.sortOrder ?? 0,
      contentJson: EMPTY_DOC,
    },
  });

/** Writes the bytes where the stored URL says they are, and attaches the document row. */
const attachActivityDocument = async (
  { tripId, dayId, itemId }: { tripId: string; dayId: string | null; itemId: string },
  { stored, fileName, sortOrder = 0, bytes }: { stored: string; fileName: string; sortOrder?: number; bytes: Buffer },
) => {
  const dir = dayId
    ? getDayPlanItemDocumentUploadDir(tripId, dayId, itemId)
    : getParkedDayPlanItemDocumentUploadDir(tripId, itemId);
  await writeUploadFile(dir, stored, bytes);
  const documentUrl = dayId
    ? `/uploads/trips/${tripId}/days/${dayId}/day-plan-items/${itemId}/documents/${stored}`
    : `/uploads/trips/${tripId}/parked/day-plan-items/${itemId}/documents/${stored}`;
  await prisma.dayPlanItemDocument.create({ data: { dayPlanItemId: itemId, documentUrl, fileName, sortOrder } });
  return documentUrl;
};

const attachStayDocument = async (
  { tripId, dayId, stayId }: { tripId: string; dayId: string; stayId: string },
  { stored, fileName, sortOrder = 0, bytes }: { stored: string; fileName: string; sortOrder?: number; bytes: Buffer },
) => {
  await writeUploadFile(getAccommodationDocumentUploadDir(tripId, dayId, stayId), stored, bytes);
  const documentUrl = `/uploads/trips/${tripId}/days/${dayId}/accommodations/${stayId}/documents/${stored}`;
  await prisma.accommodationDocument.create({ data: { accommodationId: stayId, documentUrl, fileName, sortOrder } });
  return documentUrl;
};

/**
 * The route never passes `limits`, and no test can write 4 GiB, so the 413 test lowers the format limit by
 * wrapping `prepareTripDocumentsArchive` and passing its `limits` parameter (Task 3).
 */
const archiveLimits = vi.hoisted(() => ({ override: null as { maxBytes: number; maxEntries: number } | null }));
vi.mock("@/lib/trips/tripDocumentsArchive", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/trips/tripDocumentsArchive")>();
  return {
    ...actual,
    prepareTripDocumentsArchive: (args: Parameters<typeof actual.prepareTripDocumentsArchive>[0]) =>
      actual.prepareTripDocumentsArchive(
        archiveLimits.override ? { ...args, limits: archiveLimits.override } : args,
      ),
  };
});

const bytesOf = (label: string) => Buffer.concat([pdfBytes(8), Buffer.from(label, "utf8")]);

describe("GET /api/trips/[id]/documents/archive", () => {
  beforeEach(async () => {
    await prisma.accommodationDocument.deleteMany();
    await prisma.dayPlanItemDocument.deleteMany();
    await prisma.travelSegment.deleteMany();
    await prisma.dayPlanItem.deleteMany();
    await prisma.accommodation.deleteMany();
    await prisma.tripDay.deleteMany();
    await prisma.tripMember.deleteMany();
    await prisma.trip.deleteMany();
    await prisma.user.deleteMany();
    await fs.rm(uploadsRoot, { recursive: true, force: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects unauthenticated calls with 401", async () => {
    const response = await call("trip-1");
    const body = (await response.json()) as ApiEnvelope<null>;
    expect(response.status).toBe(401);
    expect(body.error?.code).toBe("unauthorized");
  });

  it("answers 404 not_found to someone who is not a member of the trip", async () => {
    const { user: owner } = await createUser();
    const { session: outsider } = await createUser();
    const { trip, days } = await createTrip(owner.id, "Private", "2026-09-01", "2026-09-01");
    const item = await addActivity(trip.id, days[0].id, { title: "Museum" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: days[0].id, itemId: item.id },
      { stored: "doc-1.pdf", fileName: "Ticket.pdf", bytes: bytesOf("x") },
    );

    const response = await call(trip.id, outsider);
    const body = (await response.json()) as ApiEnvelope<null>;
    expect(response.status).toBe(404);
    expect(body.error?.code).toBe("not_found");
  });

  it.each(["VIEWER", "CONTRIBUTOR"] as const)("lets a %s download the archive", async (role) => {
    const { user: owner } = await createUser();
    const { user: member, session } = await createUser();
    const { trip, days } = await createTrip(owner.id, "Shared", "2026-09-01", "2026-09-01");
    await prisma.tripMember.create({ data: { tripId: trip.id, userId: member.id, role } });
    const item = await addActivity(trip.id, days[0].id, { title: "Museum" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: days[0].id, itemId: item.id },
      { stored: "doc-1.pdf", fileName: "Ticket.pdf", bytes: bytesOf("shared") },
    );

    const response = await call(trip.id, session);
    expect(response.status).toBe(200);
    expect(readZipEntryNames(await zipOf(response))).toEqual(["Shared/01 – 2026-09-01 Tue/01 Museum – Ticket.pdf"]);
  });

  it("answers 404 no_documents when the trip has no documents at all", async () => {
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "Empty", "2026-09-01", "2026-09-02");
    await addActivity(trip.id, days[0].id, { title: "Museum" });
    await addActivity(trip.id, null, { title: "Someday" });

    const response = await call(trip.id, session);
    const body = (await response.json()) as ApiEnvelope<null>;
    expect(response.status).toBe(404);
    expect(body.error?.code).toBe("no_documents");
  });

  it("streams one folder per day with documents, the bucket list last, with the right headers and bytes", async () => {
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "München", "2026-12-04", "2026-12-06");
    const [day1, day2, day3] = days;

    // Day 1: an activity at 09:30 with two documents (order by sortOrder), then an untitled one, then the stay.
    const museum = await addActivity(trip.id, day1.id, { title: "Museum", fromTime: "09:30", sortOrder: 0 });
    const untitled = await addActivity(trip.id, day1.id, { sortOrder: 1 });
    const mapBytes = bytesOf("map");
    const entryBytes = bytesOf("entry");
    await attachActivityDocument(
      { tripId: trip.id, dayId: day1.id, itemId: museum.id },
      { stored: "doc-b.pdf", fileName: "Entry", sortOrder: 1, bytes: entryBytes },
    );
    await attachActivityDocument(
      { tripId: trip.id, dayId: day1.id, itemId: museum.id },
      { stored: "doc-a.pdf", fileName: "Map.pdf", sortOrder: 0, bytes: mapBytes },
    );
    await attachActivityDocument(
      { tripId: trip.id, dayId: day1.id, itemId: untitled.id },
      { stored: "doc-c.jpg", fileName: "Scan.jpg", bytes: bytesOf("scan") },
    );
    const stay1 = await prisma.accommodation.create({
      data: { tripDayId: day1.id, name: "Hotel Alpenblick", status: "BOOKED", checkInTime: "15:00" },
    });
    const voucherBytes = bytesOf("voucher");
    await attachStayDocument(
      { tripId: trip.id, dayId: day1.id, stayId: stay1.id },
      { stored: "doc-v.pdf", fileName: "Voucher.pdf", bytes: voucherBytes },
    );

    // Day 2: an activity without documents and no stay -> no folder at all.
    await addActivity(trip.id, day2.id, { title: "Walk" });

    // Day 3: only an activity with a document. The stay of day 1 is not repeated here (it is not day 3's).
    const train = await addActivity(trip.id, day3.id, { title: "Train", fromTime: "07:05" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: day3.id, itemId: train.id },
      { stored: "doc-t.pdf", fileName: "Train.pdf", bytes: bytesOf("train") },
    );

    // Bucket list: two parked activities, sorted by label.
    const zoo = await addActivity(trip.id, null, { title: "Zoo" });
    const aquarium = await addActivity(trip.id, null, { title: "Aquarium" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: null, itemId: zoo.id },
      { stored: "doc-z.pdf", fileName: "Zoo.pdf", bytes: bytesOf("zoo") },
    );
    await attachActivityDocument(
      { tripId: trip.id, dayId: null, itemId: aquarium.id },
      { stored: "doc-q.pdf", fileName: "Aqua.pdf", bytes: bytesOf("aqua") },
    );

    const response = await call(trip.id, session);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/zip");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("content-length")).toBeNull();
    expect(response.headers.get("content-disposition")).toBe(
      `attachment; filename="m-nchen-documents.zip"; filename*=UTF-8''M%C3%BCnchen%20%E2%80%93%20Documents.zip`,
    );

    const zip = await zipOf(response);
    expect(readZipEntryNames(zip)).toEqual([
      "München/01 – 2026-12-04 Fri/01 09-30 Museum – Map.pdf",
      "München/01 – 2026-12-04 Fri/02 09-30 Museum – Entry.pdf",
      "München/01 – 2026-12-04 Fri/03 Plan item 2 – Scan.jpg",
      "München/01 – 2026-12-04 Fri/04 15-00 Hotel Alpenblick – Voucher.pdf",
      "München/03 – 2026-12-06 Sun/01 07-05 Train – Train.pdf",
      "München/Bucket list/Aquarium – Aqua.pdf",
      "München/Bucket list/Zoo – Zoo.pdf",
    ]);
    const archive = readZipArchive(zip);
    // Every entry stored (method 0) with the UTF-8 name flag (bit 11), no directory entries.
    for (const entry of archive.entries) {
      expect(entry.method).toBe(0);
      expect(entry.flags & 0x0800).toBe(0x0800);
      expect(entry.name.endsWith("/")).toBe(false);
    }
    const files = readZipEntryMap(zip);
    expect(files.get("München/01 – 2026-12-04 Fri/01 09-30 Museum – Map.pdf")).toEqual(mapBytes);
    expect(files.get("München/01 – 2026-12-04 Fri/02 09-30 Museum – Entry.pdf")).toEqual(entryBytes);
    expect(files.get("München/01 – 2026-12-04 Fri/04 15-00 Hotel Alpenblick – Voucher.pdf")).toEqual(voucherBytes);
  });

  it("names folders, the fallback and the ZIP in German from the lang cookie", async () => {
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "Süd", "2026-12-05", "2026-12-05");
    const untitled = await addActivity(trip.id, days[0].id);
    await attachActivityDocument(
      { tripId: trip.id, dayId: days[0].id, itemId: untitled.id },
      { stored: "doc-1.pdf", fileName: "Karte.pdf", bytes: bytesOf("karte") },
    );
    const parked = await addActivity(trip.id, null, { title: "Irgendwann" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: null, itemId: parked.id },
      { stored: "doc-2.pdf", fileName: "Info.pdf", bytes: bytesOf("info") },
    );

    const response = await call(trip.id, session, "de");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-disposition")).toBe(
      `attachment; filename="s-d-dokumente.zip"; filename*=UTF-8''S%C3%BCd%20%E2%80%93%20Dokumente.zip`,
    );
    expect(readZipEntryNames(await zipOf(response))).toEqual([
      "Süd/01 – 2026-12-05 Sa/01 Programmpunkt 1 – Karte.pdf",
      "Süd/Bucket-Liste/Irgendwann – Info.pdf",
    ]);
  });

  it("cleans names: umlauts kept, slashes and dots replaced, reserved names, long names cut, case duplicates numbered", async () => {
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "../Reise/Österreich", "2026-12-05", "2026-12-05");
    const parked = await prisma.dayPlanItem.create({
      data: { tripId: trip.id, tripDayId: null, scheduleMode: "FLEXIBLE", title: "CON", contentJson: EMPTY_DOC },
    });
    await attachActivityDocument(
      { tripId: trip.id, dayId: null, itemId: parked.id },
      { stored: "doc-1.pdf", fileName: "a/b..pdf", bytes: bytesOf("1") },
    );
    const item = await addActivity(trip.id, days[0].id, { title: "Ölberg" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: days[0].id, itemId: item.id },
      { stored: "doc-2.pdf", fileName: `${"x".repeat(300)}.pdf`, sortOrder: 0, bytes: bytesOf("2") },
    );
    const bucket2 = await addActivity(trip.id, null, { title: "con" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: null, itemId: bucket2.id },
      { stored: "doc-3.pdf", fileName: "A_B..PDF", bytes: bytesOf("3") },
    );

    const response = await call(trip.id, session);
    expect(response.status).toBe(200);
    const names = readZipEntryNames(await zipOf(response));

    expect(names).toHaveLength(3);
    for (const name of names) {
      expect(name.startsWith("_Reise_Österreich/")).toBe(true);
      expect(name.split("/").some((segment) => segment === ".." || segment === "." || segment === "")).toBe(false);
      for (const segment of name.split("/")) {
        expect(Array.from(segment).length).toBeLessThanOrEqual(120);
      }
    }
    const [dayFile, bucketFirst, bucketSecond] = names;
    expect(dayFile.startsWith("_Reise_Österreich/01 – 2026-12-05 Sat/01 Ölberg – xxx")).toBe(true);
    expect(dayFile.endsWith("x.pdf")).toBe(true);
    // "CON – a_b..pdf" and "con – A_B..PDF" are one name on a case-insensitive file system.
    expect(bucketFirst).toBe("_Reise_Österreich/Bucket list/CON – a_b..pdf");
    expect(bucketSecond).toBe("_Reise_Österreich/Bucket list/con – A_B (2).PDF");
  });

  it("appends _ to a reserved Windows name used as the trip folder", async () => {
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "con", "2026-12-05", "2026-12-05");
    const item = await addActivity(trip.id, days[0].id, { title: "Museum" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: days[0].id, itemId: item.id },
      { stored: "doc-1.pdf", fileName: "Ticket.pdf", bytes: bytesOf("1") },
    );
    const response = await call(trip.id, session);
    expect(readZipEntryNames(await zipOf(response))).toEqual(["con_/01 – 2026-12-05 Sat/01 Museum – Ticket.pdf"]);
  });

  it("turns a missing file into a MISSING text and logs it without the content", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "Gone", "2026-12-05", "2026-12-05");
    const item = await addActivity(trip.id, days[0].id, { title: "Museum" });
    const documentUrl = `/uploads/trips/${trip.id}/days/${days[0].id}/day-plan-items/${item.id}/documents/doc-gone.pdf`;
    await prisma.dayPlanItemDocument.create({
      data: { dayPlanItemId: item.id, documentUrl, fileName: "Ticket.pdf", sortOrder: 0 },
    });

    const response = await call(trip.id, session);
    expect(response.status).toBe(200);
    const files = readZipEntryMap(await zipOf(response));
    const name = "Gone/01 – 2026-12-05 Sat/01 Museum – Ticket.pdf – MISSING.txt";
    expect([...files.keys()]).toEqual([name]);
    const text = files.get(name)!.toString("utf8");
    expect(text).toContain('"Ticket.pdf" (Museum)');
    expect(text).toContain("still attached in TravelPlan");
    expect(errors).toHaveBeenCalledWith(
      "documents archive GET: document could not be included",
      expect.objectContaining({ tripId: trip.id, documentUrl }),
    );
  });

  it("refuses paths outside the trip (sibling trip, `..`, symlink out) and puts MISSING texts in their place", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "Mine", "2026-12-05", "2026-12-05");
    const { trip: other, days: otherDays } = await createTrip(user.id, "Other", "2026-12-05", "2026-12-05");
    const otherItem = await addActivity(other.id, otherDays[0].id, { title: "Theirs" });
    const otherUrl = await attachActivityDocument(
      { tripId: other.id, dayId: otherDays[0].id, itemId: otherItem.id },
      { stored: "secret.pdf", fileName: "Secret.pdf", bytes: bytesOf("secret") },
    );

    const item = await addActivity(trip.id, days[0].id, { title: "Probe" });
    // 1. A URL that simply names the sibling trip's file.
    await prisma.dayPlanItemDocument.create({
      data: { dayPlanItemId: item.id, documentUrl: otherUrl, fileName: "Sibling.pdf", sortOrder: 0 },
    });
    // 2. A `..` that climbs from this trip into the other one.
    await prisma.dayPlanItemDocument.create({
      data: {
        dayPlanItemId: item.id,
        documentUrl: `/uploads/trips/${trip.id}/../${otherUrl.slice("/uploads/trips/".length)}`,
        fileName: "Dots.pdf",
        sortOrder: 1,
      },
    });
    // 3. A symlink inside this trip's own directory pointing at the other trip's file.
    const linkDir = getDayPlanItemDocumentUploadDir(trip.id, days[0].id, item.id);
    await fs.mkdir(linkDir, { recursive: true });
    await fs.symlink(
      path.join(getDayPlanItemDocumentUploadDir(other.id, otherDays[0].id, otherItem.id), "secret.pdf"),
      path.join(linkDir, "doc-link.pdf"),
    );
    await prisma.dayPlanItemDocument.create({
      data: {
        dayPlanItemId: item.id,
        documentUrl: `/uploads/trips/${trip.id}/days/${days[0].id}/day-plan-items/${item.id}/documents/doc-link.pdf`,
        fileName: "Link.pdf",
        sortOrder: 2,
      },
    });

    const response = await call(trip.id, session);
    expect(response.status).toBe(200);
    const files = readZipEntryMap(await zipOf(response));
    expect([...files.keys()]).toEqual([
      "Mine/01 – 2026-12-05 Sat/01 Probe – Sibling.pdf – MISSING.txt",
      "Mine/01 – 2026-12-05 Sat/02 Probe – Dots.pdf – MISSING.txt",
      "Mine/01 – 2026-12-05 Sat/03 Probe – Link.pdf – MISSING.txt",
    ]);
    for (const data of files.values()) {
      expect(data.toString("utf8")).not.toContain("secret");
    }
  });

  it("logs a file that disappears after the pre-pass, while the archive is streaming", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "Race", "2026-12-05", "2026-12-05");
    const item = await addActivity(trip.id, days[0].id, { title: "Museum" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: days[0].id, itemId: item.id },
      { stored: "doc-1.pdf", fileName: "Ticket.pdf", sortOrder: 0, bytes: bytesOf("1") },
    );
    await attachActivityDocument(
      { tripId: trip.id, dayId: days[0].id, itemId: item.id },
      { stored: "doc-2.pdf", fileName: "Map.pdf", sortOrder: 1, bytes: bytesOf("2") },
    );

    const response = await call(trip.id, session);
    expect(response.status).toBe(200);
    // The body is pulled lazily (a stream may read ahead by one entry, so the second file is the one that
    // goes), so it can be removed between the pre-pass and its read.
    await fs.rm(path.join(getDayPlanItemDocumentUploadDir(trip.id, days[0].id, item.id), "doc-2.pdf"));

    await expect(response.arrayBuffer()).rejects.toThrow();
    expect(errors).toHaveBeenCalledWith(
      "documents archive GET: the archive failed while streaming",
      expect.objectContaining({ tripId: trip.id }),
    );
  });

  it("answers 413 archive_too_large before streaming when the archive would exceed the format limit", async () => {
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "Big", "2026-12-05", "2026-12-05");
    const item = await addActivity(trip.id, days[0].id, { title: "Museum" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: days[0].id, itemId: item.id },
      { stored: "doc-1.pdf", fileName: "Ticket.pdf", bytes: Buffer.alloc(2048, 1) },
    );

    try {
      archiveLimits.override = { maxBytes: 1024, maxEntries: 0xffff };
      const response = await call(trip.id, session);
      const body = (await response.json()) as ApiEnvelope<null>;
      expect(response.status).toBe(413);
      expect(body.error?.code).toBe("archive_too_large");

      archiveLimits.override = { maxBytes: 0xffffffff, maxEntries: 0 };
      expect((await call(trip.id, session)).status).toBe(413);
    } finally {
      archiveLimits.override = null;
    }
  });

  it("answers 500 when MEDIA_STORAGE_ROOT is misconfigured, not a ZIP of MISSING texts", async () => {
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "Misconfigured", "2026-12-05", "2026-12-05");
    const item = await addActivity(trip.id, days[0].id, { title: "Museum" });
    await attachActivityDocument(
      { tripId: trip.id, dayId: days[0].id, itemId: item.id },
      { stored: "doc-1.pdf", fileName: "Ticket.pdf", bytes: bytesOf("ticket") },
    );
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("MEDIA_STORAGE_ROOT", "relative/media");
    try {
      const response = await call(trip.id, session);
      const body = (await response.json()) as ApiEnvelope<null>;
      expect(response.status).toBe(500);
      expect(body.error?.code).toBe("server_error");
    } finally {
      vi.unstubAllEnvs();
      errors.mockRestore();
    }
  });

  it("puts each day's own stay in that day's folder only, never the previous night's", async () => {
    const { user, session } = await createUser();
    const { trip, days } = await createTrip(user.id, "Stays", "2026-12-04", "2026-12-05");
    const [day1, day2] = days;
    const stay1 = await prisma.accommodation.create({
      data: { tripDayId: day1.id, name: "First Hotel", status: "BOOKED" },
    });
    const stay2 = await prisma.accommodation.create({
      data: { tripDayId: day2.id, name: "Second Hotel", status: "BOOKED" },
    });
    await attachStayDocument(
      { tripId: trip.id, dayId: day1.id, stayId: stay1.id },
      { stored: "doc-1.pdf", fileName: "First.pdf", bytes: bytesOf("first") },
    );
    await attachStayDocument(
      { tripId: trip.id, dayId: day2.id, stayId: stay2.id },
      { stored: "doc-2.pdf", fileName: "Second.pdf", bytes: bytesOf("second") },
    );

    const response = await call(trip.id, session);
    expect(response.status).toBe(200);
    expect(readZipEntryNames(await zipOf(response))).toEqual([
      "Stays/01 – 2026-12-04 Fri/01 First Hotel – First.pdf",
      "Stays/02 – 2026-12-05 Sat/01 Second Hotel – Second.pdf",
    ]);
  });
});
