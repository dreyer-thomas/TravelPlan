import { isLanguage } from "@/i18n";
import {
  OFFLINE_FORMAT_VERSION,
  OFFLINE_META_KEY,
  OFFLINE_TRIPS_CACHE,
  OFFLINE_TRIP_KEY_PREFIX,
} from "@/lib/offline/config";
import type { StoredCopy, TripOfflineBundle } from "@/lib/offline/tripBundle";

/**
 * Story 17.1 (FR62). The saved trips on this device, in Cache Storage: one entry per trip plus one `meta`
 * entry. One `put` replaces one entry as a whole, so a copy is either the old one or the new one.
 *
 * "Check, then write" and every deletion run under one lock shared by all tabs. Never hold it during a
 * request, or signing out would wait for a hanging refresh.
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

const put = async (cache: Cache, key: string, body: unknown, headers: Record<string, string> = {}) => {
  try {
    await cache.put(key, new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json", ...headers } }));
  } catch (error) {
    if ((error as { name?: string } | null)?.name === "QuotaExceededError") {
      throw new OfflineStorageFullError();
    }
    throw error;
  }
};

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
  const { accountId, generatedAt, summary, trip, packing, bucketList, media } = value;
  if (typeof accountId !== "string" || !accountId) return false;
  if (typeof generatedAt !== "string" || Number.isNaN(Date.parse(generatedAt))) return false;
  if (!isRecord(summary) || summary.id !== tripId) return false;
  if (!isRecord(trip) || !isRecord(trip.trip) || trip.trip.id !== tripId || !Array.isArray(trip.days)) return false;
  if (!isRecord(packing) || !Array.isArray(packing.items)) return false;
  if (bucketList !== null && !(isRecord(bucketList) && Array.isArray(bucketList.items))) return false;
  if (!isRecord(media)) return false;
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
 */
export const writeRefreshedCopy = async (copy: StoredCopy): Promise<WriteResult> => {
  const tripId = copy.bundle.summary.id;
  const result = await withLock<WriteResult>(async () => {
    const cache = await openExisting();
    const existing = cache ? await readEntry(cache, tripKey(tripId), tripId) : null;
    if (!cache || !existing || existing.accountId !== copy.bundle.accountId) return "discarded";
    if (isNewerThan(existing, copy)) return "discarded";
    await writeCopy(cache, copy);
    return "written";
  });
  if (result === "written") notifyChange();
  return result;
};

// --- Deleting ---------------------------------------------------------------------------------------------

/** `onlyIfAccountId`: leave the entry alone if it belongs to another account by now. */
export const deleteCopy = async (tripId: string, onlyIfAccountId?: string | null): Promise<void> => {
  await withLock(async () => {
    const cache = await openExisting();
    if (!cache) return;
    if (onlyIfAccountId !== undefined) {
      const existing = await readEntry(cache, tripKey(tripId), tripId);
      if (existing?.accountId !== onlyIfAccountId) return;
    }
    await cache.delete(tripKey(tripId));
  });
  notifyChange();
};

export const deleteAllCopies = async (): Promise<void> => {
  try {
    await withLock(async () => {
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
    });
  } finally {
    notifyChange();
  }
};

/**
 * Remembers who is signed in and deletes every copy of anybody else, including unreadable entries that do not
 * say whose they are. Returns whether something was deleted.
 */
export const deleteForeignCopies = async (accountId: string): Promise<boolean> => {
  let removed = false;
  try {
    await withLock(async () => {
      const cache = await openExisting();
      if (!cache) return;
      for (const entry of await readEntries(cache)) {
        if (entry.accountId !== accountId) {
          await cache.delete(tripKey(entry.tripId));
          removed = true;
        }
      }
      const meta = await readMeta(cache);
      if (meta.accountId !== accountId) await put(cache, OFFLINE_META_KEY, { ...meta, accountId } satisfies Meta);
    });
  } finally {
    if (removed) notifyChange();
  }
  return removed;
};
