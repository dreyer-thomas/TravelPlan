import type { Language } from "@/i18n";
import { OFFLINE_REFRESH_AFTER_MS } from "@/lib/offline/config";
import {
  beginFirstSave,
  deleteAllCopies,
  deleteCopy,
  deleteForeignCopies,
  isTripOfflineBundle,
  listCopies,
  OfflineStorageFullError,
  writeFirstCopy,
  writeRefreshedCopy,
  type CopyEntry,
} from "@/lib/offline/copyStore";
import type { TripOfflineBundle } from "@/lib/offline/tripBundle";
import { ensureWorker, OfflineWorkerError, removeWorker } from "@/lib/offline/workerRegistration";

/** Story 17.1 (FR62). Saving, refreshing and deleting the offline copies, and whose they are. */

const REQUEST_TIMEOUT_MS = 60_000;

export type SaveFailure = "network" | "storage" | "unauthorized" | "server";
export type SaveResult = { ok: true } | { ok: false; reason: SaveFailure };

type FetchedBundle =
  | { kind: "bundle"; bundle: TripOfflineBundle }
  | { kind: "unauthorized" }
  /** The app's own "trip not found", not just any 404 (a proxy or a half-finished deploy also answers 404). */
  | { kind: "gone" }
  | { kind: "server" }
  | { kind: "network" };

const fetchBundle = async (tripId: string): Promise<FetchedBundle> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`/api/trips/${encodeURIComponent(tripId)}/offline`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      signal: controller.signal,
    });
    if (response.status === 401) return { kind: "unauthorized" };
    if (response.status === 404) {
      const body = (await response.json().catch(() => null)) as { error?: { code?: string } } | null;
      return { kind: body?.error?.code === "not_found" ? "gone" : "server" };
    }
    if (!response.ok) return { kind: "server" };
    // An answer cut off halfway fails here, in `json()`: the connection broke.
    const body = (await response.json()) as { data?: unknown } | null;
    return isTripOfflineBundle(body?.data, tripId) ? { kind: "bundle", bundle: body.data } : { kind: "server" };
  } catch {
    return { kind: "network" };
  } finally {
    clearTimeout(timer);
  }
};

/** Not while a save is on its way: its worker comes before its copy. `except`: the save that just failed. */
const removeWorkerIfUnused = async (except?: string) => {
  const savePending = () => [...saveStates].some(([tripId, state]) => state.pending && tripId !== except);
  if (savePending() || (await listCopies()).length > 0 || savePending()) return;
  await removeWorker();
};

const toSaveFailure = (error: unknown): SaveFailure => {
  if (error instanceof OfflineStorageFullError) return "storage";
  if (error instanceof OfflineWorkerError) return error.reason;
  return "server";
};

/**
 * After the copy is written: another tab, which saw no copy yet, may have removed the worker meanwhile. If it
 * cannot be brought back the copy goes too, because it could not be opened.
 */
const keepWorkerFor = async (tripId: string) => {
  try {
    await ensureWorker();
  } catch (error) {
    await deleteCopy(tripId);
    throw error;
  }
  // Signed out in that moment: do not leave a worker behind.
  await removeWorkerIfUnused(tripId);
};

const runSave = async (tripId: string, language: Language): Promise<SaveResult> => {
  let result: SaveResult;
  try {
    const deletionsAtStart = await beginFirstSave();
    // First, so a saved copy always has the worker and the pages that show it.
    await ensureWorker();
    const fetched = await fetchBundle(tripId);
    if (fetched.kind === "bundle") {
      const written = await writeFirstCopy({ bundle: fetched.bundle, language }, deletionsAtStart);
      // Discarded: signed out, or signed in as somebody else, while this was on its way.
      result = written === "written" ? { ok: true } : { ok: false, reason: "unauthorized" };
      if (written === "written") await keepWorkerFor(tripId);
    } else {
      result = { ok: false, reason: fetched.kind === "gone" ? "server" : fetched.kind };
    }
  } catch (error) {
    result = { ok: false, reason: toSaveFailure(error) };
  }
  if (result.ok) {
    // Best effort: asks the browser not to delete the data by itself. The answer changes nothing.
    void navigator.storage?.persist?.().catch(() => undefined);
  } else {
    await removeWorkerIfUnused(tripId).catch(() => undefined);
  }
  return result;
};

// The state of a save lives here and not in the button, which is remounted when the layout changes.
export type SaveState = { pending: boolean; failure: SaveFailure | null };
const IDLE: SaveState = { pending: false, failure: null };
const saveStates = new Map<string, SaveState>();
const saveListeners = new Set<() => void>();

const setSaveState = (tripId: string, state: SaveState) => {
  saveStates.set(tripId, state);
  saveListeners.forEach((listener) => listener());
};

export const getSaveState = (tripId: string): SaveState => saveStates.get(tripId) ?? IDLE;

export const subscribeToSaveState = (listener: () => void): (() => void) => {
  saveListeners.add(listener);
  return () => {
    saveListeners.delete(listener);
  };
};

/** Saves the trip on this device. A second call while one is running does nothing. */
export const saveTripOffline = async (tripId: string, language: Language): Promise<SaveResult | null> => {
  if (getSaveState(tripId).pending) return null;
  setSaveState(tripId, { pending: true, failure: null });
  const result = await runSave(tripId, language);
  setSaveState(tripId, { pending: false, failure: result.ok ? null : result.reason });
  return result;
};

const refreshCopy = async (entry: CopyEntry, language: Language): Promise<void> => {
  const fetched = await fetchBundle(entry.tripId);
  if (fetched.kind === "bundle") {
    await writeRefreshedCopy({ bundle: fetched.bundle, language });
  } else if (fetched.kind === "gone") {
    await deleteCopy(entry.tripId, entry.accountId);
    await removeWorkerIfUnused();
  }
  // Everything else keeps the copy: no session, server error, no connection.
};

const runningRefreshes = new Map<string, { language: Language; done: Promise<void> }>();

/** One refresh per trip at a time. One for another language waits for the running one, then runs. */
const refreshOnce = (entry: CopyEntry, language: Language): Promise<void> => {
  const running = runningRefreshes.get(entry.tripId);
  if (running?.language === language) return running.done;
  const done = (async () => {
    await running?.done;
    // A failed write (storage full) leaves the previous copy in place.
    await refreshCopy(entry, language).catch(() => undefined);
  })().finally(() => {
    if (runningRefreshes.get(entry.tripId)?.done === done) runningRefreshes.delete(entry.tripId);
  });
  runningRefreshes.set(entry.tripId, { language, done });
  return done;
};

const isStale = (entry: CopyEntry, language: Language, now: number): boolean => {
  if (entry.state !== "ok") return true;
  // The refresh after a change of the language failed, or the change was made on the sign-in page.
  if (entry.copy.language !== language) return true;
  const age = now - Date.parse(entry.copy.bundle.generatedAt);
  // A date in the future means a wrong clock here or there: treat it as old.
  return age < 0 || age >= OFFLINE_REFRESH_AFTER_MS;
};

/**
 * Refreshes the copies older than 15 minutes or in another language, or all of them with `force`. With
 * `accountId` only that account's.
 */
export const refreshCopies = async (
  language: Language,
  options: { force?: boolean; accountId?: string } = {},
): Promise<void> => {
  const now = Date.now();
  const due = (await listCopies())
    .filter((entry) => options.accountId === undefined || entry.accountId === options.accountId)
    .filter((entry) => options.force || isStale(entry, language, now));
  for (const entry of due) {
    await refreshOnce(entry, language);
  }
};

export const removeTripCopy = async (tripId: string): Promise<void> => {
  await deleteCopy(tripId);
  setSaveState(tripId, IDLE);
  await removeWorkerIfUnused();
};

/** Sign-out, and "delete offline data from this device". */
export const removeAllCopies = async (): Promise<void> => {
  try {
    await deleteAllCopies();
  } finally {
    await removeWorker();
  }
};

/** Called for whoever is signed in now: deletes the copies of any other account. */
export const claimCopiesForAccount = async (accountId: string): Promise<void> => {
  if (await deleteForeignCopies(accountId)) await removeWorkerIfUnused();
};

/** Copies without a worker cannot be opened offline, and a worker without copies has no purpose. */
export const reconcileWorker = async (): Promise<void> => {
  if ((await listCopies()).length > 0) {
    await ensureWorker();
    // Signed out or deleted in that moment: do not leave a worker behind.
    await removeWorkerIfUnused();
    return;
  }
  if (await navigator.serviceWorker.getRegistration("/")) await removeWorkerIfUnused();
};
