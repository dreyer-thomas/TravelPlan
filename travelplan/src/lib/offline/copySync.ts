import type { Language } from "@/i18n";
import { OFFLINE_REFRESH_AFTER_MS } from "@/lib/offline/config";
import {
  beginFirstSave,
  deleteAllCopies,
  deleteCopy,
  deleteForeignCopies,
  deleteOrphanedFiles,
  isTripOfflineBundle,
  listCopies,
  OfflineStorageFullError,
  readCopy,
  writeFileChoice,
  writeFirstCopy,
  writeRefreshedCopy,
  type CopyEntry,
} from "@/lib/offline/copyStore";
import { dropAllFileRuns, dropFileRun, forgetPause, hasRefusedFiles, resumeFiles, startFileRun } from "@/lib/offline/fileSync";
import type { FileChoice, OfflineFile, TripOfflineBundle } from "@/lib/offline/tripBundle";
import { ensureWorker, OfflineWorkerError, removeWorker } from "@/lib/offline/workerRegistration";

/**
 * Story 17.1 (FR62). Saving, refreshing and deleting the offline copies, and whose they are. The files of a copy
 * are downloaded by `fileSync.ts` (Story 17.2), always after the plan is stored.
 */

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

const toFailure = (kind: Exclude<FetchedBundle["kind"], "bundle">): SaveFailure => (kind === "gone" ? "server" : kind);

export type FileListResult = { ok: true; files: OfflineFile[] } | { ok: false; reason: SaveFailure };

/** What saving this trip would download. Only looks: leaves nothing on the device. */
export const fetchFileList = async (tripId: string): Promise<FileListResult> => {
  const fetched = await fetchBundle(tripId);
  return fetched.kind === "bundle"
    ? { ok: true, files: fetched.bundle.files ?? [] }
    : { ok: false, reason: toFailure(fetched.kind) };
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

const runSave = async (tripId: string, language: Language, choice?: FileChoice): Promise<SaveResult> => {
  let result: SaveResult;
  try {
    const deletionsAtStart = await beginFirstSave();
    // First, so a saved copy always has the worker and the pages that show it.
    await ensureWorker();
    const fetched = await fetchBundle(tripId);
    if (fetched.kind === "bundle") {
      const written = await writeFirstCopy(
        { bundle: fetched.bundle, language, ...(choice && { choice }) },
        deletionsAtStart,
      );
      // Discarded: signed out, or signed in as somebody else, while this was on its way.
      result = written === "written" ? { ok: true } : { ok: false, reason: "unauthorized" };
      if (written === "written") await keepWorkerFor(tripId);
    } else {
      result = { ok: false, reason: toFailure(fetched.kind) };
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
export type SaveState = {
  pending: boolean;
  failure: SaveFailure | null;
  /** The failure is that of a first save. It means nothing any more once there is a copy. */
  firstSave?: true;
};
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

/** Removes and downloads files for what the copy says now, and says why if it fails. */
const startUserFileRun = async (entry: CopyEntry | null): Promise<void> => {
  if (entry?.state === "ok") await startFileRun(entry.tripId, entry.accountId, { byUser: true });
};

/**
 * Saves the trip on this device. A second call while one is running does nothing. Resolves when the plan is
 * stored; the chosen files follow in the background.
 */
export const saveTripOffline = async (
  tripId: string,
  language: Language,
  choice?: FileChoice,
): Promise<SaveResult | null> => {
  if (getSaveState(tripId).pending) return null;
  setSaveState(tripId, { pending: true, failure: null });
  const result = await runSave(tripId, language, choice);
  // Started before the save is reported as done, so the screen goes from one straight to the other.
  if (result.ok) forgetPause(tripId);
  if (result.ok && choice) void startUserFileRun(await readCopy(tripId).catch(() => null));
  setSaveState(tripId, result.ok ? IDLE : { pending: false, failure: result.reason, firstSave: true });
  return result;
};

/** Answers why the copy could not be refreshed, or `null`. */
const refreshCopy = async (entry: CopyEntry, language: Language): Promise<SaveFailure | null> => {
  const fetched = await fetchBundle(entry.tripId);
  if (fetched.kind === "bundle") {
    await writeRefreshedCopy({ bundle: fetched.bundle, language });
    // Whatever an earlier step failed on is over: the server answered, and the copy could be written.
    const { pending, failure } = getSaveState(entry.tripId);
    if (!pending && failure) setSaveState(entry.tripId, IDLE);
    return null;
  }
  if (fetched.kind === "gone") {
    dropFileRun(entry.tripId);
    await deleteCopy(entry.tripId, entry.accountId);
    await removeWorkerIfUnused();
  }
  // Everything else keeps the copy: no session, server error, no connection.
  return toFailure(fetched.kind);
};

type Refresh = { language: Language; done: Promise<SaveFailure | null> };
const runningRefreshes = new Map<string, Refresh>();

/** One refresh per trip at a time. One for another language waits for the running one, then runs. */
const refreshOnce = (entry: CopyEntry, language: Language): Promise<SaveFailure | null> => {
  const running = runningRefreshes.get(entry.tripId);
  if (running?.language === language) return running.done;
  const done = (async () => {
    await running?.done;
    // A failed write (storage full) leaves the previous copy in place.
    return refreshCopy(entry, language).catch(toSaveFailure);
  })().finally(() => {
    if (runningRefreshes.get(entry.tripId)?.done === done) runningRefreshes.delete(entry.tripId);
  });
  runningRefreshes.set(entry.tripId, { language, done });
  return done;
};

/**
 * A step the user started on a saved trip, followed by the download. Shown like a save, and so is its failure.
 * Resolves when the files are there, or cannot be had.
 */
const runUserStep = async (
  tripId: string,
  step: (entry: CopyEntry & { state: "ok" }) => Promise<SaveFailure | null>,
): Promise<void> => {
  if (getSaveState(tripId).pending) return;
  setSaveState(tripId, { pending: true, failure: null });
  let files: Promise<void> | null = null;
  let failure: SaveFailure | null = null;
  try {
    const entry = await readCopy(tripId);
    if (entry?.state === "ok") failure = await step(entry);
    if (!failure) files = startUserFileRun(entry);
  } catch (error) {
    failure = toSaveFailure(error);
  }
  setSaveState(tripId, { pending: false, failure });
  // The step may have found out that access was removed. It counted as a save until now and kept the worker.
  if (failure) await removeWorkerIfUnused().catch(() => undefined);
  await files;
};

/**
 * Story 17.2. Changes which files a saved trip has on this device: removes those no longer chosen, downloads the
 * others. Also ends a pause.
 */
export const changeFileChoice = (tripId: string, choice: FileChoice, language: Language): Promise<void> =>
  runUserStep(tripId, async (entry) => {
    // Saved with Story 17.1: which files there are is not known yet.
    const failure = entry.copy.bundle.files ? null : await refreshOnce(entry, language);
    if (failure) return failure;
    // Ends a pause as well. One kept in this page only ends after it: if this fails, nothing has changed.
    await writeFileChoice(tripId, entry.accountId, choice);
    forgetPause(tripId);
    return null;
  });

/** Story 17.2. "Download missing files": ends a pause and continues. */
export const loadMissingFiles = (tripId: string, language: Language): Promise<void> =>
  runUserStep(tripId, async (entry) => {
    await resumeFiles(tripId, entry.accountId);
    // The server did not deliver some of them as listed, so ask for the list first.
    return hasRefusedFiles(tripId, entry.copy) ? refreshOnce(entry, language) : null;
  });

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

/**
 * After a change of the language: all copies, and then their files. Only where the refresh was written, because
 * that proves that the copy belongs to whoever is signed in.
 */
export const refreshCopiesForLanguage = async (language: Language): Promise<void> => {
  const before = await listCopies();
  await refreshCopies(language, { force: true });
  for (const { tripId, state } of before) {
    const entry = state === "ok" ? await readCopy(tripId) : null;
    if (entry?.state === "ok" && entry.copy.language === language) void startFileRun(tripId, entry.accountId);
  }
};

export const removeTripCopy = async (tripId: string): Promise<void> => {
  dropFileRun(tripId);
  await deleteCopy(tripId);
  setSaveState(tripId, IDLE);
  await removeWorkerIfUnused();
};

/** Sign-out, and "delete offline data from this device". */
export const removeAllCopies = async (): Promise<void> => {
  dropAllFileRuns();
  try {
    await deleteAllCopies();
  } finally {
    await removeWorker();
  }
};

/** Called for whoever is signed in now: deletes the copies of any other account. */
export const claimCopiesForAccount = async (accountId: string): Promise<void> => {
  if (!(await deleteForeignCopies(accountId))) return;
  // Whatever was still being downloaded belonged to them.
  dropAllFileRuns();
  await removeWorkerIfUnused();
};

/**
 * Copies without a worker cannot be opened offline; a worker without copies, and files without one, have no
 * purpose.
 */
export const reconcileWorker = async (): Promise<void> => {
  await deleteOrphanedFiles();
  if ((await listCopies()).length > 0) {
    await ensureWorker();
    // Signed out or deleted in that moment: do not leave a worker behind.
    await removeWorkerIfUnused();
    return;
  }
  if (await navigator.serviceWorker.getRegistration("/")) await removeWorkerIfUnused();
};
