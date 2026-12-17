import { OFFLINE_FILES_CACHE_PREFIX } from "@/lib/offline/config";
import type { FileChoice, OfflineFile, StoredCopy } from "@/lib/offline/tripBundle";
import { uploadContentType } from "@/lib/trips/documentUploads";

/**
 * Story 17.2 (FR62). The saved documents and photos: one cache per trip, keyed by the file's address without a
 * query, so that the worker finds them by the address the page asks for.
 *
 * This module knows nothing about locks or accounts. Writing and deleting go through `copyStore.ts`, which
 * holds the lock and checks the copy first; only reading is for everybody.
 */

const CHANNEL_NAME = "travelplan-offline-files";
/** On the stored response: which version of the file this is. */
const VERSION_HEADER = "X-Offline-Version";

const cacheName = (tripId: string) => `${OFFLINE_FILES_CACHE_PREFIX}${tripId}`;

/** `null` where nothing is stored: `caches.open` would create an empty cache. */
const openExisting = async (tripId: string): Promise<Cache | null> => {
  if (typeof caches === "undefined" || !(await caches.has(cacheName(tripId)))) return null;
  return caches.open(cacheName(tripId));
};

const listFileCaches = async (): Promise<string[]> =>
  typeof caches === "undefined" ? [] : (await caches.keys()).filter((name) => name.startsWith(OFFLINE_FILES_CACHE_PREFIX));

const ofChosenKinds = <T extends Pick<OfflineFile, "kind">>(files: T[], choice: FileChoice | undefined): T[] =>
  files.filter((file) => (file.kind === "document" ? choice?.documents : choice?.photos));

/** The files of the kinds the user chose. A copy from Story 17.1 has neither a list nor a choice. */
export const chosenFiles = ({ bundle, choice }: StoredCopy): OfflineFile[] => ofChosenKinds(bundle.files ?? [], choice);

/**
 * The addresses whose stored file must stay. `null`: there is a choice but no list (a server from before Story
 * 17.2 answered the last refresh), so nobody knows, and nothing may be deleted.
 */
export const filesToKeep = ({ bundle, choice }: StoredCopy): Set<string> | null => {
  if (!bundle.files && (choice?.documents || choice?.photos)) return null;
  return new Set(ofChosenKinds([...(bundle.files ?? []), ...(bundle.filesUnavailable ?? [])], choice).map((file) => file.path));
};

// --- Change event -----------------------------------------------------------------------------------------

// Separate from the event of the copies: otherwise every screen would read all copies again for a file.
type Listener = () => void | Promise<void>;
const listeners = new Set<Listener>();
let channel: BroadcastChannel | null = null;

const notifyHere = async () => {
  await Promise.all([...listeners].map((listener) => listener()));
};

const getChannel = (): BroadcastChannel | null => {
  if (!channel && typeof window !== "undefined" && typeof window.BroadcastChannel === "function") {
    channel = new window.BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = () => void notifyHere().catch(() => undefined);
  }
  return channel;
};

/**
 * After files were removed, and at the end of a download, not after each file. Resolves when this page's
 * listeners have read the files again.
 */
export const notifyFilesChanged = async (): Promise<void> => {
  getChannel()?.postMessage("changed");
  await notifyHere().catch(() => undefined);
};

export const subscribeToFiles = (listener: Listener): (() => void) => {
  getChannel();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

// --- Reading ----------------------------------------------------------------------------------------------

/** Address and version of every stored file of a trip. */
export const listStoredFiles = async (tripId: string): Promise<Map<string, string>> => {
  const stored = new Map<string, string>();
  const cache = await openExisting(tripId);
  if (!cache) return stored;
  for (const request of await cache.keys()) {
    const { pathname } = new URL(request.url);
    const response = await cache.match(pathname, { ignoreVary: true });
    if (response) stored.set(pathname, response.headers.get(VERSION_HEADER) ?? "");
  }
  return stored;
};

/** A stored file by its address, or `null`. Broken storage counts as "not there". */
export const readStoredFile = async (address: string): Promise<Response | null> => {
  try {
    const { pathname } = new URL(address, "http://offline.invalid");
    const tripId = /^\/uploads\/trips\/([^/]+)\//.exec(pathname)?.[1];
    const cache = tripId ? await openExisting(tripId) : null;
    return (await cache?.match(pathname, { ignoreVary: true })) ?? null;
  } catch {
    return null;
  }
};

// --- Writing and deleting: only for `copyStore.ts`, under its lock -----------------------------------------

/** Replaces the stored file as a whole, so an old version stays until the new one is complete. */
export const putFile = async (tripId: string, file: OfflineFile, body: BodyInit): Promise<void> => {
  const cache = await caches.open(cacheName(tripId));
  // Only these headers. Above all no `Vary: Cookie`, which `/uploads` sends and no later request would match.
  const headers = {
    "Content-Type": uploadContentType(file.path),
    "Content-Disposition": "inline",
    "X-Content-Type-Options": "nosniff",
    [VERSION_HEADER]: file.version,
  };
  await cache.put(file.path, new Response(body, { headers }));
};

const deleteCaches = async (names: string[]): Promise<boolean> => {
  let removed = false;
  for (const name of names) {
    if (await caches.delete(name)) removed = true;
  }
  return removed;
};

// Each of these answers whether something was removed.

export const deleteTripFiles = async (tripId: string): Promise<boolean> =>
  typeof caches === "undefined" ? false : caches.delete(cacheName(tripId));

export const deleteAllFiles = async (): Promise<boolean> => deleteCaches(await listFileCaches());

export const deleteFilesOfOtherTrips = async (tripIds: string[]): Promise<boolean> => {
  const keep = new Set(tripIds.map(cacheName));
  return deleteCaches((await listFileCaches()).filter((name) => !keep.has(name)));
};

export const deleteFilesExcept = async (tripId: string, wanted: ReadonlySet<string>): Promise<boolean> => {
  if (wanted.size === 0) return deleteTripFiles(tripId);
  const cache = await openExisting(tripId);
  let removed = false;
  for (const request of cache ? await cache.keys() : []) {
    const { pathname } = new URL(request.url);
    if (cache && !wanted.has(pathname) && (await cache.delete(pathname))) removed = true;
  }
  return removed;
};
