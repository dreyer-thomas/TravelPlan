import fs from "node:fs/promises";
import { formatMessage, type Language } from "@/i18n";
import type {
  TripDayPrintPlanItem,
  TripDayPrintStay,
  TripDocumentsArchiveActivity,
  TripDocumentsArchiveDocument,
  TripDocumentsArchiveSource,
} from "@/lib/repositories/tripRepo";
import { compareDayPlanItemsByOrder } from "@/lib/trips/dayPlanItemOrder";
import { documentUrlExtension } from "@/lib/trips/documentUploads";
import { getPrintEntryLabel } from "@/lib/trips/printDocuments";
import { toSafeSlug } from "@/lib/trips/toSafeSlug";
import { getMediaRoot, resolveContainedTripMediaPath } from "@/lib/trips/uploadPaths";
import {
  CENTRAL_DIRECTORY_HEADER_SIZE,
  END_OF_CENTRAL_DIRECTORY_SIZE,
  LOCAL_FILE_HEADER_SIZE,
  MAX_ENTRY_COUNT,
  MAX_UINT32,
  type ZipEntry,
} from "@/lib/trips/zipArchive";

/**
 * Story 9.4 (FR61). Every document of a trip as one ZIP: a folder per day that has documents, then a
 * bucket-list folder, every original file stored as it is.
 *
 * Three steps, so each can be tested on its own:
 *
 * 1. **Naming** (`cleanArchiveSegment`, `dedupeInFolder`, `dayFolderName`, …): pure string rules.
 * 2. **Plan** (`planTripDocumentsArchive`): order, labels and final names, from the repository's rows. Pure.
 * 3. **Prepare** (`prepareTripDocumentsArchive`): the disk pre-pass. Every document is contained, `stat`ed
 *    and checked for read access **before** the first byte is streamed, because `createZipStream` reads a
 *    `file` source with a bare `fs.readFile` mid-stream, where a failure can only truncate the archive. A
 *    document that fails here becomes a short text file saying it is missing, the names become final (so
 *    the stream's duplicate check cannot fire), and the sizes are summed for the ZIP64 check.
 *
 * The writer is the in-house `createZipStream` (STORE, UTF-8 name flag, one member in memory at a time),
 * not a new dependency.
 */

/** Longest folder or file name segment, in code points. */
export const ARCHIVE_SEGMENT_MAX_LENGTH = 120;

/** Characters Windows refuses in a name, plus every C0 control character and DEL. */
const FORBIDDEN_CHARACTERS = /[/\\:*?"<>|\u0000-\u001f\u007f]/g;
const EDGE_DOTS_AND_SPACES = /^[. ]+|[. ]+$/g;
const WINDOWS_RESERVED_BASE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
/** An extension worth keeping when a name is cut: a dot, then 1-10 characters with no space or dot. */
const KEEPABLE_EXTENSION = /\.[^. ]{1,10}$/;

const toCodePoints = (value: string) => Array.from(value);
const cutCodePoints = (value: string, max: number) =>
  toCodePoints(value).slice(0, Math.max(0, max)).join("");
const trimEdges = (value: string) => value.replace(EDGE_DOTS_AND_SPACES, "");

/** `[base, extension]`, the extension with its dot, or `""` when the name has none worth keeping. */
const splitExtension = (name: string): [string, string] => {
  const match = KEEPABLE_EXTENSION.exec(name);
  if (!match || match.index === 0) return [name, ""];
  return [name.slice(0, match.index), match[0]];
};

/** Cuts `base` so `base + tail` fits in `max` code points, without leaving a trailing dot or space. */
const fitBase = (base: string, tail: string, max: number) => {
  const cut = trimEdges(cutCodePoints(base, max - toCodePoints(tail).length));
  return `${cut || "_"}${tail}`;
};

/**
 * One folder or file name segment, safe on macOS, Windows and iOS (AC5): forbidden and control characters
 * become `_`, edge dots and spaces go, NFC (umlauts are kept), at most `maxLength` code points with the
 * extension kept, reserved Windows names get a `_`, and nothing is ever empty.
 */
export const cleanArchiveSegment = (
  raw: string,
  { maxLength = ARCHIVE_SEGMENT_MAX_LENGTH } = {},
): string => {
  const replaced = trimEdges(
    raw.normalize("NFC").replace(FORBIDDEN_CHARACTERS, "_"),
  );
  if (!replaced) return "_";

  let [base, extension] = splitExtension(replaced);
  if (toCodePoints(replaced).length > maxLength) {
    // An extension longer than the whole budget cannot be kept; the name is then cut as one string.
    if (toCodePoints(extension).length >= maxLength) {
      [base, extension] = [replaced, ""];
    }
    const fitted = fitBase(base, extension, maxLength);
    [base, extension] = extension
      ? [fitted.slice(0, fitted.length - extension.length), extension]
      : [fitted, ""];
  }

  // Windows reserves these as device names whatever follows the first dot: `con.tar.gz` is `con`.
  const firstDot = base.indexOf(".");
  const deviceBase = firstDot > 0 ? base.slice(0, firstDot) : base;
  if (WINDOWS_RESERVED_BASE.test(deviceBase)) {
    base = `${deviceBase}_${base.slice(deviceBase.length)}`;
    // The `_` can push a name that was already cut to `maxLength` one over; cut the tail again. The device
    // base is at most four characters, so the `_` itself always survives.
    if (toCodePoints(base).length + toCodePoints(extension).length > maxLength) {
      base = trimEdges(cutCodePoints(base, maxLength - toCodePoints(extension).length));
    }
  }

  const cleaned = trimEdges(`${base}${extension}`);
  return cleaned || "_";
};

/** The key two names collide on: case-insensitive file systems (APFS, NTFS) and NFC/NFD spellings. */
const collisionKey = (name: string) => name.normalize("NFC").toLowerCase();

/**
 * Makes the names of one folder unique (AC5). The first holder of a name keeps it; every later one gets
 * ` (2)`, ` (3)`, … before its extension, cut so the result still fits in 120 code points, skipping any
 * suffix another name already holds.
 */
export const dedupeInFolder = (names: readonly string[]): string[] => {
  const taken = new Set<string>();
  return names.map((name) => {
    if (!taken.has(collisionKey(name))) {
      taken.add(collisionKey(name));
      return name;
    }
    const [base, extension] = splitExtension(name);
    for (let counter = 2; ; counter += 1) {
      const candidate = fitBase(
        base,
        ` (${counter})${extension}`,
        ARCHIVE_SEGMENT_MAX_LENGTH,
      );
      if (!taken.has(collisionKey(candidate))) {
        taken.add(collisionKey(candidate));
        return candidate;
      }
    }
  });
};

/** Width of the day number: at least two digits, more for a trip of 100 days or longer. */
export const dayNumberWidth = (highestDayIndex: number) =>
  Math.max(2, String(highestDayIndex).length);

const weekdayFormatters: Record<Language, Intl.DateTimeFormat> = {
  de: new Intl.DateTimeFormat("de-DE", { weekday: "short", timeZone: "UTC" }),
  en: new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }),
};

/**
 * `03 – 2026-12-05 Sa` (AC3). The weekday is read in UTC, like the date, because a trip day is stored as
 * midnight UTC; the German short weekday comes out of `Intl` as `Sa.` and loses its dot here.
 */
export const dayFolderName = (
  day: { dayIndex: number; date: Date },
  width: number,
  language: Language,
) => {
  const number = String(day.dayIndex).padStart(width, "0");
  const isoDate = day.date.toISOString().slice(0, 10);
  const weekday = weekdayFormatters[language]
    .format(day.date)
    .replace(/\.$/, "");
  return cleanArchiveSegment(`${number} – ${isoDate} ${weekday}`);
};

/**
 * The stored `fileName` with the extension of the stored file appended when it does not already end in it
 * (AC4). The URL decides the extension, never the client-supplied name - see `documentUrlExtension`.
 */
export const ensureExtension = (fileName: string, documentUrl: string) => {
  const extension = documentUrlExtension(documentUrl);
  if (!extension) return fileName;
  return fileName.toLowerCase().endsWith(`.${extension}`)
    ? fileName
    : `${fileName}.${extension}`;
};

/** `Ticket.pdf – MISSING.txt`, cut so the suffix survives (AC6). */
export const missingName = (name: string, t: (key: string) => string) =>
  fitBase(
    name,
    ` – ${t("trips.documentsArchive.missingSuffix")}.txt`,
    ARCHIVE_SEGMENT_MAX_LENGTH,
  );

export type TripDocumentsArchivePlanItem = {
  /** Folder segment under the root folder: a day folder or the bucket-list folder. */
  folder: string;
  /** Final, cleaned file name inside `folder`, unique there. */
  name: string;
  documentUrl: string;
  /** What the document is attached to, as the MISSING text names it. */
  entryLabel: string;
  /** The stored `fileName`, as the MISSING text names it. */
  fileName: string;
};

export type TripDocumentsArchivePlan = {
  rootFolder: string;
  items: TripDocumentsArchivePlanItem[];
};

/**
 * `getPrintEntryLabel` is the one rule for what an entry is called (title → body text → numbered
 * fallback); it reads only `title`/`contentJson` of an item and `name` of a stay, so the archive's rows are
 * handed to it under the print types rather than writing a second label function.
 */
const activityLabel = (
  activity: TripDocumentsArchiveActivity,
  position: number,
  planItemFallback: (position: number) => string,
) =>
  getPrintEntryLabel(
    {
      kind: "planItem",
      item: {
        title: activity.title,
        contentJson: activity.contentJson,
      } as TripDayPrintPlanItem,
    },
    position - 1,
    planItemFallback,
  );

const stayLabel = (name: string) =>
  getPrintEntryLabel(
    { kind: "currentStay", stay: { name } as TripDayPrintStay },
    0,
    () => "",
  );

type PlannedFile = {
  entryLabel: string;
  time: string | null;
  document: TripDocumentsArchiveDocument;
};

/** An entry's documents by `sortOrder`, then `createdAt` - the query orders them too; the plan does not rely on it. */
const sortDocuments = (documents: readonly TripDocumentsArchiveDocument[]) =>
  [...documents].sort(
    (left, right) =>
      left.sortOrder - right.sortOrder ||
      left.createdAt.getTime() - right.createdAt.getTime(),
  );

const toTimePart = (time: string | null) =>
  time ? time.replace(":", "-") : null;

/**
 * Order, labels and final names of every document of the trip (AC3, AC4). Pure: nothing here touches disk.
 *
 * - A day folder holds the day's activities' documents in the day's order, then **that day's own stay**.
 *   The previous night's stay is not repeated: a backup holds every file exactly once.
 * - An untitled activity's number is its position among the day's activities.
 * - Bucket-list entries are sorted by label, then `createdAt`, then `id`.
 */
export const planTripDocumentsArchive = ({
  source,
  language,
  t,
}: {
  source: TripDocumentsArchiveSource;
  language: Language;
  t: (key: string) => string;
}): TripDocumentsArchivePlan => {
  const planItemFallback = (position: number) =>
    formatMessage(t("trips.dayPrint.planItemFallback"), { position });
  const highestDayIndex = source.days.reduce(
    (max, day) => Math.max(max, day.dayIndex),
    0,
  );
  const width = dayNumberWidth(highestDayIndex);
  const items: TripDocumentsArchivePlanItem[] = [];

  const pushFolder = (
    folder: string,
    files: Array<{
      raw: string;
      entryLabel: string;
      document: TripDocumentsArchiveDocument;
    }>,
  ) => {
    const names = dedupeInFolder(
      files.map((file) => cleanArchiveSegment(file.raw)),
    );
    files.forEach((file, index) => {
      items.push({
        folder,
        name: names[index],
        documentUrl: file.document.documentUrl,
        entryLabel: file.entryLabel,
        fileName: file.document.fileName,
      });
    });
  };

  for (const day of [...source.days].sort(
    (left, right) => left.dayIndex - right.dayIndex,
  )) {
    const planned: PlannedFile[] = [];
    [...day.dayPlanItems]
      .sort(compareDayPlanItemsByOrder)
      .forEach((activity, index) => {
        const entryLabel = activityLabel(activity, index + 1, planItemFallback);
        for (const document of sortDocuments(activity.documents)) {
          planned.push({ entryLabel, time: activity.fromTime, document });
        }
      });
    if (day.accommodation) {
      const entryLabel = stayLabel(day.accommodation.name);
      for (const document of sortDocuments(day.accommodation.documents)) {
        planned.push({
          entryLabel,
          time: day.accommodation.checkInTime,
          document,
        });
      }
    }
    if (planned.length === 0) continue;

    const numberWidth = Math.max(2, String(planned.length).length);
    pushFolder(
      dayFolderName(day, width, language),
      planned.map((file, index) => {
        const parts = [
          String(index + 1).padStart(numberWidth, "0"),
          toTimePart(file.time),
          file.entryLabel,
        ].filter((part): part is string => Boolean(part));
        return {
          raw: `${parts.join(" ")} – ${ensureExtension(file.document.fileName, file.document.documentUrl)}`,
          entryLabel: file.entryLabel,
          document: file.document,
        };
      }),
    );
  }

  // The fallback number is the entry's place in creation order among **all** parked activities, documents
  // or not (as a day's activities are numbered among all of the day's); only those with documents get files.
  const parkedByCreation = [...source.parkedItems].sort(
    (left, right) =>
      left.createdAt.getTime() - right.createdAt.getTime() ||
      left.id.localeCompare(right.id),
  );
  const parked = parkedByCreation
    .map((activity, index) => ({ activity, index }))
    .filter(({ activity }) => activity.documents.length > 0);
  if (parked.length > 0) {
    // The folder is then sorted by label.
    const collator = new Intl.Collator(language, {
      sensitivity: "base",
      numeric: true,
    });
    const labelled = parked
      .map(({ activity, index }) => ({
        activity,
        label: activityLabel(activity, index + 1, planItemFallback),
        index,
      }))
      .sort(
        (left, right) =>
          collator.compare(left.label, right.label) || left.index - right.index,
      );

    pushFolder(
      cleanArchiveSegment(t("trips.documentsArchive.bucketFolder")),
      labelled.flatMap(({ activity, label }) =>
        sortDocuments(activity.documents).map((document) => ({
          raw: `${label} – ${ensureExtension(document.fileName, document.documentUrl)}`,
          entryLabel: label,
          document,
        })),
      ),
    );
  }

  return { rootFolder: cleanArchiveSegment(source.trip.name), items };
};

export type TripDocumentsArchiveLimits = {
  maxBytes: number;
  maxEntries: number;
};

/**
 * The classic (non-ZIP64) format's own ceilings - the only limit there is (AC8). Frozen: a test lowers the
 * limit through `prepareTripDocumentsArchive`'s `limits` parameter (the route suite wraps it with `vi.mock`,
 * since a seam in the route file would be a non-route export Next refuses), never by changing this object.
 */
export const ZIP_FORMAT_LIMITS: Readonly<TripDocumentsArchiveLimits> = Object.freeze({
  maxBytes: MAX_UINT32,
  maxEntries: MAX_ENTRY_COUNT,
});

/**
 * What `createZipStream` will write for these entries: per entry a local header, the name, the data and a
 * central directory header with the name again, then the end record. Exported so a test can hold it against
 * the writer's real output - the two must not drift apart, or a trip near the limit fails mid-stream.
 */
export const estimateZipArchiveSize = (
  entries: ReadonlyArray<{ name: string; size: number }>,
) =>
  entries.reduce((total, entry) => {
    const nameBytes = Buffer.byteLength(entry.name, "utf8");
    return (
      total +
      LOCAL_FILE_HEADER_SIZE +
      nameBytes +
      entry.size +
      CENTRAL_DIRECTORY_HEADER_SIZE +
      nameBytes
    );
  }, END_OF_CENTRAL_DIRECTORY_SIZE);

export type PreparedTripDocumentsArchive =
  | { kind: "empty" }
  | { kind: "tooLarge" }
  | {
      kind: "ready";
      entries: ZipEntry[];
      downloadName: string;
      asciiName: string;
    };

const checkReadableFile = async (
  tripId: string,
  documentUrl: string,
): Promise<{ path: string; size: number }> => {
  const real = await resolveContainedTripMediaPath(tripId, documentUrl);
  const stat = await fs.stat(real);
  if (!stat.isFile()) {
    throw new Error("Document is not a regular file");
  }
  await fs.access(real, fs.constants.R_OK);
  return { path: real, size: stat.size };
};

/**
 * The disk pre-pass (AC6, AC8), then the entries `createZipStream` writes.
 *
 * Documents are checked one after another, not with `Promise.all`: a trip can have hundreds, and the
 * pre-pass is a few cheap syscalls each. A document that is missing, unreadable, not a regular file or
 * outside the trip's directory is logged once (never its contents) and replaced by a localised text file.
 * Names are deduplicated again afterwards, because a MISSING name can collide too.
 */
export const prepareTripDocumentsArchive = async ({
  source,
  language,
  t,
  logPrefix,
  limits = ZIP_FORMAT_LIMITS,
}: {
  source: TripDocumentsArchiveSource;
  language: Language;
  t: (key: string) => string;
  logPrefix: string;
  limits?: Readonly<TripDocumentsArchiveLimits>;
}): Promise<PreparedTripDocumentsArchive> => {
  const plan = planTripDocumentsArchive({ source, language, t });
  if (plan.items.length === 0) return { kind: "empty" };
  // One entry per document: refuse before touching disk when the count alone is too many.
  if (plan.items.length > limits.maxEntries) return { kind: "tooLarge" };

  // A misconfigured `MEDIA_STORAGE_ROOT` throws here, once, and reaches the route's 500 - inside the loop
  // below it would be caught per document and answered as a 200 ZIP of nothing but MISSING texts.
  getMediaRoot();

  const tripId = source.trip.id;
  const resolved: Array<{
    item: TripDocumentsArchivePlanItem;
    name: string;
    source: ZipEntry["source"];
    size: number;
  }> = [];
  for (const item of plan.items) {
    try {
      const file = await checkReadableFile(tripId, item.documentUrl);
      resolved.push({
        item,
        name: item.name,
        source: { kind: "file", path: file.path },
        size: file.size,
      });
    } catch (error) {
      console.error(`${logPrefix}: document could not be included`, {
        tripId,
        documentUrl: item.documentUrl,
        reason: error instanceof Error ? error.message : String(error),
      });
      const data = Buffer.from(
        `${formatMessage(t("trips.documentsArchive.missingBody"), { entry: item.entryLabel, fileName: item.fileName })}\n`,
        "utf8",
      );
      resolved.push({
        item,
        name: missingName(item.name, t),
        source: { kind: "buffer", data },
        size: data.length,
      });
    }
  }

  // Final names: deduplicated per folder once more, now that MISSING names are in.
  const byFolder = new Map<string, number[]>();
  resolved.forEach((entry, index) => {
    const indexes = byFolder.get(entry.item.folder) ?? [];
    indexes.push(index);
    byFolder.set(entry.item.folder, indexes);
  });
  for (const indexes of byFolder.values()) {
    const names = dedupeInFolder(indexes.map((index) => resolved[index].name));
    indexes.forEach((index, position) => {
      resolved[index].name = names[position];
    });
  }

  const entries: ZipEntry[] = resolved.map((entry) => ({
    name: `${plan.rootFolder}/${entry.item.folder}/${entry.name}`,
    source: entry.source,
  }));

  // Reaching the 32-bit ceiling would need ZIP64, which `createZipStream` refuses mid-stream.
  const totalBytes = estimateZipArchiveSize(
    entries.map((entry, index) => ({ name: entry.name, size: resolved[index].size })),
  );
  if (totalBytes >= limits.maxBytes) return { kind: "tooLarge" };

  const suffix = t("trips.documentsArchive.fileSuffix");
  return {
    kind: "ready",
    entries,
    downloadName: cleanArchiveSegment(`${source.trip.name} – ${suffix}.zip`),
    asciiName: `${toSafeSlug(source.trip.name)}-${toSafeSlug(suffix)}.zip`,
  };
};
