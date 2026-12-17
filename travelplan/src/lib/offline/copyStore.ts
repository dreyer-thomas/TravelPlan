import { isLanguage } from "@/i18n";
import {
  OFFLINE_FORMAT_VERSION,
  OFFLINE_META_KEY,
  OFFLINE_TRIPS_CACHE,
  OFFLINE_TRIP_KEY_PREFIX,
} from "@/lib/offline/config";
import {
  chosenFiles,
  deleteAllFiles,
  deleteFilesExcept,
  deleteFilesOfOtherTrips,
  deleteTripFiles,
  filesToKeep,
  notifyFilesChanged,
  putFile,
} from "@/lib/offline/fileStore";
import type { FileChoice, FilePause, OfflineFile, StoredCopy, TripOfflineBundle } from "@/lib/offline/tripBundle";

/**
 * Story 17.1 (FR62). The saved trips on this device, in Cache Storage: one entry per trip plus one `meta`
 * entry. One `put` replaces one entry as a whole, so a copy is either the old one or the new one.
 *
 * "Check, then write" and every deletion run under one lock shared by all tabs. Never hold it during a
 * request, or signing out would wait for a hanging refresh.
 *
 * Story 17.2: the files of a trip (`fileStore.ts`) are written and deleted only from here, under the same lock.
 * So no file can arrive after its copy was deleted, and no deletion of a copy leaves its files behind.
 */

const LOCK_NAME = "travelplan-offline";
const CHANNEL_NAME = "travelplan-offline";
/** On the stored response, so an entry that can no longer be read still tells whose it is. */
const ACCOUNT_HEADER = "X-Offline-Account";

export type CopyEntry =
  | { tripId: string; state: "ok"; accountId: string; copy: StoredCopy }
  /** Present but not usable: damaged, or written in another format. Not the same as missing. */
  | { tripId: string; state: "unreadable"; accountId: string | null };

/**
 * `deletions` goes up with every "delete all". A first save remembers it before its request and writes only
 * if it is unchanged, so signing out in another tab cannot be undone by a save still on its way.
 * `accountId` is the account last seen signed in; a first save for any other account is not written.
 */
type Meta = { deletions: number; accountId: string | null };

export type WriteResult = "written" | "discarded";

export class OfflineStorageFullError extends Error {
  constructor() {
    super("Not enough storage for the offline copy");
    this.name = "OfflineStorageFullError";
  }
}

const tripKey = (tripId: string) => `${OFFLINE_TRIP_KEY_PREFIX}${encodeURIComponent(tripId)}`;

let queue: Promise<unknown> = Promise.resolve();

const withLock = async <T>(work: () => Promise<T>): Promise<T> => {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return (await navigator.locks.request(LOCK_NAME, work)) as T;
  }
  // No Web Locks: at least keep this page's own steps in order.
  const result = queue.then(work, work);
  queue = result.catch(() => undefined);
  return result;
};

/** `null` where nothing was ever saved: `caches.open` would create an empty cache on every device. */
const openExisting = async (): Promise<Cache | null> => {
  if (typeof caches === "undefined" || !(await caches.has(OFFLINE_TRIPS_CACHE))) {
    return null;
  }
  return caches.open(OFFLINE_TRIPS_CACHE);
};

/** Runs a write and gives a full device its own error. */
const withQuotaError = async (write: () => Promise<void>) => {
  try {
    await write();
  } catch (error) {
    if ((error as { name?: string } | null)?.name === "QuotaExceededError") {
      throw new OfflineStorageFullError();
    }
    throw error;
  }
};

const put = (cache: Cache, key: string, body: unknown, headers: Record<string, string> = {}) =>
  withQuotaError(() =>
    cache.put(key, new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json", ...headers } })),
  );

const readMeta = async (cache: Cache): Promise<Meta> => {
  try {
    const stored = (await (await cache.match(OFFLINE_META_KEY))?.json()) as Partial<Meta> | undefined;
    return { deletions: Number(stored?.deletions) || 0, accountId: stored?.accountId ?? null };
  } catch {
    return { deletions: 0, accountId: null };
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** Whether `value` is a complete bundle of this trip in this format. */
export const isTripOfflineBundle = (value: unknown, tripId: string): value is TripOfflineBundle => {
  if (!isRecord(value) || value.formatVersion !== OFFLINE_FORMAT_VERSION) return false;
  const { accountId, generatedAt, summary, trip, packing, bucketList, media, files, filesUnavailable } = value;
  if (typeof accountId !== "string" || !accountId) return false;
  if (typeof generatedAt !== "string" || Number.isNaN(Date.parse(generatedAt))) return false;
  if (!isRecord(summary) || summary.id !== tripId) return false;
  if (!isRecord(trip) || !isRecord(trip.trip) || trip.trip.id !== tripId || !Array.isArray(trip.days)) return false;
  if (!isRecord(packing) || !Array.isArray(packing.items)) return false;
  if (bucketList !== null && !(isRecord(bucketList) && Array.isArray(bucketList.items))) return false;
  if (!isRecord(media)) return false;
  if (files !== undefined && !Array.isArray(files)) return false;
  if (filesUnavailable !== undefined && !Array.isArray(filesUnavailable)) return false;
  return trip.days.every((day: unknown) => {
    const dayMedia = isRecord(day) && typeof day.id === "string" ? media[day.id] : undefined;
    return isRecord(dayMedia) && "stay" in dayMedia && isRecord(dayMedia.items);
  });
};

const readEntry = async (cache: Cache, key: string, tripId: string): Promise<CopyEntry | null> => {
  const response = await cache.match(key);
  if (!response) return null;
  const accountId = response.headers.get(ACCOUNT_HEADER);
  try {
    const copy = (await response.json()) as StoredCopy;
    if (isRecord(copy) && isTripOfflineBundle(copy.bundle, tripId) && isLanguage(copy.language)) {
      return { tripId, state: "ok", accountId: copy.bundle.accountId, copy };
    }
  } catch {
    // Damaged: falls through to "unreadable".
  }
  return { tripId, state: "unreadable", accountId };
};

const readEntries = async (cache: Cache): Promise<CopyEntry[]> => {
  const entries: CopyEntry[] = [];
  for (const request of await cache.keys()) {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith(OFFLINE_TRIP_KEY_PREFIX)) continue;
    const entry = await readEntry(cache, pathname, decodeURIComponent(pathname.slice(OFFLINE_TRIP_KEY_PREFIX.length)));
    if (entry) entries.push(entry);
  }
  return entries;
};

// --- Change event -----------------------------------------------------------------------------------------

const listeners = new Set<() => void>();
let channel: BroadcastChannel | null = null;

const notifyHere = () => listeners.forEach((listener) => listener());

const getChannel = (): BroadcastChannel | null => {
  if (!channel && typeof window !== "undefined" && typeof window.BroadcastChannel === "function") {
    channel = new window.BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = notifyHere;
  }
  return channel;
};

const notifyChange = () => {
  notifyHere();
  getChannel()?.postMessage("changed");
};

/** Called after every change of the copies, in this tab and in others. */
export const subscribeToCopies = (listener: () => void): (() => void) => {
  getChannel();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

// --- Reading ----------------------------------------------------------------------------------------------

export const listCopies = async (): Promise<CopyEntry[]> => {
  const cache = await openExisting();
  return cache ? readEntries(cache) : [];
};

export const readCopy = async (tripId: string): Promise<CopyEntry | null> => {
  const cache = await openExisting();
  return cache ? readEntry(cache, tripKey(tripId), tripId) : null;
};

// --- Writing ----------------------------------------------------------------------------------------------

/** Start of a first save. Returns the deletion count `writeFirstCopy` compares. */
export const beginFirstSave = (): Promise<number> =>
  withLock(async () => {
    const cache = await caches.open(OFFLINE_TRIPS_CACHE);
    const meta = await readMeta(cache);
    // Written even if unchanged, so a "delete all" during the request finds the cache and counts up.
    await put(cache, OFFLINE_META_KEY, meta);
    return meta.deletions;
  });

const writeCopy = (cache: Cache, copy: StoredCopy) =>
  put(cache, tripKey(copy.bundle.summary.id), copy, { [ACCOUNT_HEADER]: copy.bundle.accountId });

/** Throws `OfflineStorageFullError`; the previous entry then stays. */
export const writeFirstCopy = async (copy: StoredCopy, deletionsAtStart: number): Promise<WriteResult> => {
  const result = await withLock<WriteResult>(async () => {
    const cache = await openExisting();
    if (!cache) return "discarded";
    const meta = await readMeta(cache);
    if (meta.deletions !== deletionsAtStart) return "discarded";
    if (meta.accountId !== null && meta.accountId !== copy.bundle.accountId) return "discarded";
    const tripId = copy.bundle.summary.id;
    const existing = await readEntry(cache, tripKey(tripId), tripId);
    if (existing && existing.accountId !== copy.bundle.accountId) await deleteTripFiles(tripId);
    await writeCopy(cache, copy);
    return "written";
  });
  if (result === "written") notifyChange();
  return result;
};

/** Whether `entry` was made after `copy`. A date in the future is a wrong clock and protects nothing. */
const isNewerThan = (entry: CopyEntry, copy: StoredCopy): boolean => {
  if (entry.state !== "ok") return false;
  const existing = Date.parse(entry.copy.bundle.generatedAt);
  return existing > Date.parse(copy.bundle.generatedAt) && existing <= Date.now();
};

/**
 * Replaces an existing copy of the same account. Never creates one: it may have been deleted meanwhile. Nor
 * does it replace a newer one, which another tab may have written while this answer was on its way.
 *
 * The user's choice and a pause come from the entry found here, inside the lock, never from `copy`: they may
 * have changed while the answer was on its way.
 */
export const writeRefreshedCopy = async (copy: StoredCopy): Promise<WriteResult> => {
  const tripId = copy.bundle.summary.id;
  const result = await withLock<WriteResult>(async () => {
    const cache = await openExisting();
    const existing = cache ? await readEntry(cache, tripKey(tripId), tripId) : null;
    if (!cache || !existing || existing.accountId !== copy.bundle.accountId) return "discarded";
    if (isNewerThan(existing, copy)) return "discarded";
    const { choice, paused } = existing.state === "ok" ? existing.copy : {};
    await writeCopy(cache, {
      bundle: copy.bundle,
      language: copy.language,
      ...(choice && { choice }),
      ...(paused && { paused }),
    });
    return "written";
  });
  if (result === "written") notifyChange();
  return result;
};

// --- Files (Story 17.2) -----------------------------------------------------------------------------------

/** The readable copy of this trip, if it still belongs to this account. Call it under the lock. */
const readOwnCopy = async (cache: Cache | null, tripId: string, accountId: string): Promise<StoredCopy | null> => {
  const entry = cache ? await readEntry(cache, tripKey(tripId), tripId) : null;
  return entry?.state === "ok" && entry.accountId === accountId ? entry.copy : null;
};

/** Under the lock. Answers whether something was removed. */
const deleteFilesNotWantedBy = async (copy: StoredCopy): Promise<boolean> => {
  const keep = filesToKeep(copy);
  return keep ? deleteFilesExcept(copy.bundle.summary.id, keep) : false;
};

const changeCopy = async (
  tripId: string,
  accountId: string,
  change: (copy: StoredCopy) => StoredCopy,
): Promise<WriteResult> => {
  let filesRemoved = false;
  const result = await withLock<WriteResult>(async () => {
    const cache = await openExisting();
    const copy = await readOwnCopy(cache, tripId, accountId);
    if (!cache || !copy) return "discarded";
    const changed = change(copy);
    try {
      await writeCopy(cache, changed);
    } catch (error) {
      // On a full device even this small entry may not fit. What the change no longer wants makes room for it.
      if (!(error instanceof OfflineStorageFullError)) throw error;
      filesRemoved = await deleteFilesNotWantedBy(changed);
      if (!filesRemoved) throw error;
      await writeCopy(cache, changed);
    }
    return "written";
  }).finally(() => {
    if (filesRemoved) void notifyFilesChanged();
  });
  if (result === "written") notifyChange();
  return result;
};

/** Sets which files the user wants. Also ends a pause: whoever chooses wants the download. */
export const writeFileChoice = (tripId: string, accountId: string, choice: FileChoice): Promise<WriteResult> =>
  changeCopy(tripId, accountId, ({ bundle, language }) => ({ bundle, language, choice }));

export const writeFilePause = (tripId: string, accountId: string, paused: FilePause | null): Promise<WriteResult> =>
  changeCopy(tripId, accountId, ({ bundle, language, choice }) => ({
    bundle,
    language,
    ...(choice && { choice }),
    ...(paused && { paused }),
  }));

/**
 * Stores one downloaded file, but only if the copy still exists, belongs to the same account, and its list and
 * choice *now* still contain the file in this version. Throws `OfflineStorageFullError`.
 */
export const writeCopyFile = (
  tripId: string,
  accountId: string,
  file: OfflineFile,
  body: BodyInit,
): Promise<WriteResult> =>
  withLock<WriteResult>(async () => {
    const copy = await readOwnCopy(await openExisting(), tripId, accountId);
    const wanted = copy && chosenFiles(copy).some(({ path, version }) => path === file.path && version === file.version);
    if (!wanted) return "discarded";
    await withQuotaError(() => putFile(tripId, file, body));
    return "written";
  });

/** Deletes the stored files the copy does not want any more: not chosen, or no longer named by the plan. */
export const deleteUnwantedFiles = async (tripId: string, accountId: string): Promise<void> => {
  const removed = await withLock(async () => {
    const copy = await readOwnCopy(await openExisting(), tripId, accountId);
    return copy ? deleteFilesNotWantedBy(copy) : false;
  });
  if (removed) void notifyFilesChanged();
};

/** Files without a copy can never be opened, and nobody could say whose they are. */
export const deleteOrphanedFiles = async (): Promise<void> => {
  const removed = await withLock(async () => {
    const cache = await openExisting();
    return deleteFilesOfOtherTrips(cache ? (await readEntries(cache)).map((entry) => entry.tripId) : []);
  });
  if (removed) void notifyFilesChanged();
};

// --- Deleting ---------------------------------------------------------------------------------------------

/** `onlyIfAccountId`: leave the entry alone if it belongs to another account by now. */
export const deleteCopy = async (tripId: string, onlyIfAccountId?: string | null): Promise<void> => {
  const filesRemoved = await withLock(async () => {
    const cache = await openExisting();
    if (onlyIfAccountId !== undefined) {
      const existing = cache ? await readEntry(cache, tripKey(tripId), tripId) : null;
      if (existing?.accountId !== onlyIfAccountId) return false;
    }
    await cache?.delete(tripKey(tripId));
    return deleteTripFiles(tripId);
  });
  notifyChange();
  if (filesRemoved) void notifyFilesChanged();
};

/** The trips and the counter. Without a cache there is nothing to delete and nothing to count. */
const deleteAllTrips = async () => {
  const cache = await openExisting();
  if (!cache) return;
  try {
    const meta = await readMeta(cache);
    for (const request of await cache.keys()) {
      if (new URL(request.url).pathname.startsWith(OFFLINE_TRIP_KEY_PREFIX)) await cache.delete(request);
    }
    await put(cache, OFFLINE_META_KEY, { deletions: meta.deletions + 1, accountId: null } satisfies Meta);
  } catch {
    // The counter could not be raised. Without the cache, a save still on its way writes nothing either.
    await caches.delete(OFFLINE_TRIPS_CACHE);
  }
};

export const deleteAllCopies = async (): Promise<void> => {
  let filesRemoved = false;
  try {
    await withLock(async () => {
      try {
        await deleteAllTrips();
      } finally {
        // Also if the trips are missing or cannot be read.
        filesRemoved = await deleteAllFiles();
      }
    });
  } finally {
    notifyChange();
    if (filesRemoved) void notifyFilesChanged();
  }
};

/**
 * Remembers who is signed in and deletes every copy of anybody else, including unreadable entries that do not
 * say whose they are. Returns whether something was deleted.
 */
export const deleteForeignCopies = async (accountId: string): Promise<boolean> => {
  let removed = false;
  let filesRemoved = false;
  try {
    await withLock(async () => {
      const cache = await openExisting();
      if (!cache) return;
      for (const entry of await readEntries(cache)) {
        if (entry.accountId !== accountId) {
          await cache.delete(tripKey(entry.tripId));
          removed = true;
          if (await deleteTripFiles(entry.tripId)) filesRemoved = true;
        }
      }
      const meta = await readMeta(cache);
      if (meta.accountId !== accountId) await put(cache, OFFLINE_META_KEY, { ...meta, accountId } satisfies Meta);
    });
  } finally {
    if (removed) notifyChange();
    if (filesRemoved) void notifyFilesChanged();
  }
  return removed;
};
