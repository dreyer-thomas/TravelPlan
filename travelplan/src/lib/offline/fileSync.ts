import { OFFLINE_FILE_STALL_MS } from "@/lib/offline/config";
import {
  deleteUnwantedFiles,
  listCopies,
  OfflineStorageFullError,
  readCopy,
  writeCopyFile,
  writeFilePause,
} from "@/lib/offline/copyStore";
import { chosenFiles, listStoredFiles, notifyFilesChanged } from "@/lib/offline/fileStore";
import type { FilePause, OfflineFile, StoredCopy } from "@/lib/offline/tripBundle";

/**
 * Story 17.2 (FR62). Brings the files of a saved trip onto the device: removes what is no longer wanted, then
 * downloads what is missing, one file after the other, documents first.
 *
 * One run per trip, in this page and across tabs. A run never holds the lock of `copyStore.ts` during a
 * request; every single file is checked against the copy again when it is written.
 */

const RUN_LOCK_PREFIX = "travelplan-offline-files-";
const PROGRESS_INTERVAL_MS = 250;

export type FileRunFailure = "network" | "unauthorized" | "server" | "storage";
/** `elsewhere`: not a failure. Another tab is downloading this trip, so the user's start had no effect here. */
export type FileRunNotice = FileRunFailure | "elsewhere";

export type FileRunState = {
  /** The user just started it, and it is still looking for what is missing. */
  checking: boolean;
  /** A download is running. Looking for missing files alone does not count. */
  running: boolean;
  done: number;
  total: number;
  doneBytes: number;
  totalBytes: number;
  /** Why the last run stopped. Connection and session only if the user started it; a full device always. */
  failure: FileRunNotice | null;
};

type Job = {
  tripId: string;
  accountId: string;
  byUser: boolean;
  controller: AbortController;
  /** "cancelled": the user stopped it, and it stays stopped. "dropped": the copy is being deleted. */
  stop: "cancelled" | "dropped" | null;
  /** Started again while it was running: compare once more, and give a lost connection one more try. */
  startedAgain: boolean;
  /** Has looked for the last time. Whoever starts a run now needs a new one. */
  closing: boolean;
  done: Promise<void>;
};

type Outcome = "finished" | "stopped" | "paused" | FileRunFailure;

const IDLE: FileRunState = { checking: false, running: false, done: 0, total: 0, doneBytes: 0, totalBytes: 0, failure: null };

// --- State for the screen ---------------------------------------------------------------------------------

const states = new Map<string, FileRunState>();
const listeners = new Set<() => void>();

const publish = (tripId: string, state: FileRunState) => {
  states.set(tripId, state);
  listeners.forEach((listener) => listener());
};

export const IDLE_FILE_RUN = IDLE;
export const getFileRunState = (tripId: string): FileRunState => states.get(tripId) ?? IDLE;

export const subscribeToFileRuns = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Publishes at most four times a second, and always the latest numbers. */
const createProgress = (tripId: string) => {
  let latest: FileRunState | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let publishedAt = -Infinity;
  const flush = () => {
    clearTimeout(timer);
    timer = undefined;
    if (!latest) return;
    publishedAt = Date.now();
    publish(tripId, latest);
    latest = null;
  };
  return {
    show: (state: Omit<FileRunState, "checking" | "running" | "failure">) => {
      latest = { ...state, checking: false, running: true, failure: null };
      if (timer !== undefined) return;
      // A clock that was set back must not hold the numbers for longer than one interval.
      const wait = Math.min(PROGRESS_INTERVAL_MS, publishedAt + PROGRESS_INTERVAL_MS - Date.now());
      if (wait <= 0) flush();
      else timer = setTimeout(flush, wait);
    },
    end: (failure: FileRunNotice | null) => {
      clearTimeout(timer);
      const before = getFileRunState(tripId);
      if (before.checking || before.running || before.failure !== failure) {
        publish(tripId, { ...before, checking: false, running: false, failure });
      }
    },
  };
};

// --- What is missing --------------------------------------------------------------------------------------

// Files the server does not deliver as listed. They are not asked for again until the list was refreshed.
// Kept in the page only: after a reload each of them gets one more try, which costs little.
const refused = new Map<string, { listOf: string; paths: Set<string> }>();

const refusedFiles = (tripId: string, copy: StoredCopy): Set<string> => {
  const known = refused.get(tripId);
  if (known?.listOf === copy.bundle.generatedAt) return known.paths;
  const paths = new Set<string>();
  refused.set(tripId, { listOf: copy.bundle.generatedAt, paths });
  return paths;
};

export const hasRefusedFiles = (tripId: string, copy: StoredCopy): boolean => refusedFiles(tripId, copy).size > 0;

/** The chosen files that are not on the device in their current version. */
export const missingFiles = (copy: StoredCopy, stored: ReadonlyMap<string, string>): OfflineFile[] =>
  chosenFiles(copy).filter((file) => stored.get(file.path) !== file.version);

// --- One file ---------------------------------------------------------------------------------------------

type Download = { kind: "file"; body: Uint8Array<ArrayBuffer> } | { kind: "refused" } | { kind: FileRunFailure };

const downloadFile = async (
  file: OfflineFile,
  job: Job,
  onProgress: (bytes: number) => void,
): Promise<Download> => {
  const controller = new AbortController();
  const abort = () => controller.abort();
  job.controller.signal.addEventListener("abort", abort);
  if (job.controller.signal.aborted) abort();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const restartTimer = () => {
    clearTimeout(timer);
    timer = setTimeout(abort, OFFLINE_FILE_STALL_MS);
  };
  try {
    restartTimer();
    const response = await fetch(file.path, { credentials: "include", cache: "no-store", signal: controller.signal });
    if (response.status === 401) return { kind: "unauthorized" };
    if (response.status === 404 || response.status === 500) return { kind: "refused" };
    // Redirected: not the app, but for example the sign-in page of a hotel network.
    if (response.redirected) return { kind: "network" };
    if (response.status !== 200) return { kind: "server" };
    const etag = response.headers.get("ETag");
    if (etag !== null && etag !== file.version) return { kind: "refused" };

    const body = new Uint8Array(file.bytes);
    let received = 0;
    const reader = response.body?.getReader();
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      restartTimer();
      if (received + value.byteLength > file.bytes) return { kind: "refused" };
      body.set(value, received);
      received += value.byteLength;
      onProgress(received);
    }
    return received === file.bytes ? { kind: "file", body } : { kind: "refused" };
  } catch {
    return { kind: "network" };
  } finally {
    clearTimeout(timer);
    job.controller.signal.removeEventListener("abort", abort);
    // Ends a body that was not read to its end.
    abort();
  }
};

// --- One run ----------------------------------------------------------------------------------------------

/** For the case that the device is too full even to write down that it is. Gone with the page. */
const pausedHere = new Set<string>();

const pause = async (job: Job, reason: FilePause) => {
  try {
    await writeFilePause(job.tripId, job.accountId, reason);
  } catch {
    pausedHere.add(job.tripId);
  }
};

const readOwnCopy = async (job: Job): Promise<StoredCopy | null> => {
  const entry = await readCopy(job.tripId);
  return entry?.state === "ok" && entry.accountId === job.accountId ? entry.copy : null;
};

/** What a run depends on. If it changed meanwhile, the run has to compare once more. */
const signature = (copy: StoredCopy | null, tripId: string) =>
  JSON.stringify(copy && [copy.bundle.generatedAt, copy.choice ?? null, copy.paused ?? null, pausedHere.has(tripId)]);

const hasRefusedMissingFiles = async (job: Job): Promise<boolean> => {
  const copy = await readOwnCopy(job);
  if (!copy) return false;
  const notDelivered = refusedFiles(job.tripId, copy);
  return missingFiles(copy, await listStoredFiles(job.tripId)).some((file) => notDelivered.has(file.path));
};

const downloadMissing = async (
  job: Job,
  copy: StoredCopy,
  progress: ReturnType<typeof createProgress>,
): Promise<Outcome> => {
  const { tripId, accountId } = job;
  const stored = await listStoredFiles(tripId);
  const notDelivered = refusedFiles(tripId, copy);
  const missing = missingFiles(copy, stored).filter((file) => !notDelivered.has(file.path));
  if (missing.length === 0) return "finished";
  if (job.stop === "cancelled") {
    await pause(job, "cancelled");
    return "stopped";
  }
  if (job.stop) return "stopped";
  if (copy.paused || pausedHere.has(tripId)) return "paused";

  const wanted = chosenFiles(copy);
  const sum = (files: OfflineFile[]) => files.reduce((bytes, file) => bytes + file.bytes, 0);
  const totalBytes = sum(wanted);
  const there = wanted.filter((file) => stored.get(file.path) === file.version);
  let done = there.length;
  let doneBytes = sum(there);
  const show = (bytesOfThisFile = 0) =>
    progress.show({ done, total: wanted.length, doneBytes: doneBytes + bytesOfThisFile, totalBytes });

  show();
  for (const file of [...missing].sort((a, b) => Number(a.kind === "photo") - Number(b.kind === "photo"))) {
    const result = await downloadFile(file, job, show);
    if (job.stop === "cancelled") {
      await pause(job, "cancelled");
      return "stopped";
    }
    if (job.stop) return "stopped";
    if (result.kind === "refused") {
      notDelivered.add(file.path);
      show();
      continue;
    }
    if (result.kind !== "file") return result.kind;
    try {
      // Discarded: the copy was deleted, refreshed, or the choice changed. The caller looks at it again.
      if ((await writeCopyFile(tripId, accountId, file, result.body)) === "discarded") return "finished";
    } catch (error) {
      if (!(error instanceof OfflineStorageFullError)) throw error;
      await pause(job, "storage");
      return "storage";
    }
    done += 1;
    doneBytes += file.bytes;
    show();
  }
  return "finished";
};

/** Across tabs. `false` if another tab is downloading this trip; that tab also sees what changed here. */
const withRunLock = async (tripId: string, work: () => Promise<void>): Promise<boolean> => {
  if (typeof navigator === "undefined" || !navigator.locks) {
    await work();
    return true;
  }
  return navigator.locks.request(`${RUN_LOCK_PREFIX}${tripId}`, { ifAvailable: true }, async (lock) => {
    if (!lock) return false;
    await work();
    return true;
  });
};

const waitingForOtherTab = new Set<string>();

/** Takes the message back once the other tab has ended, however it ended. */
const clearNoticeAfterOtherTab = (tripId: string) => {
  if (waitingForOtherTab.has(tripId)) return;
  waitingForOtherTab.add(tripId);
  void navigator.locks
    .request(`${RUN_LOCK_PREFIX}${tripId}`, async () => undefined)
    .catch(() => undefined)
    .then(() => {
      waitingForOtherTab.delete(tripId);
      const state = getFileRunState(tripId);
      if (state.failure === "elsewhere") publish(tripId, { ...state, failure: null });
    });
};

const run = async (job: Job): Promise<void> => {
  const { tripId, accountId } = job;
  const progress = createProgress(tripId);
  const last: { outcome: Outcome; seen: string } = { outcome: "finished", seen: "" };
  const changedSince = async () => signature(await readOwnCopy(job), tripId) !== last.seen;

  const compareAndDownload = async () => {
    for (;;) {
      job.startedAgain = false;
      const copy = await readOwnCopy(job);
      last.seen = signature(copy, tripId);
      if (!copy || job.stop === "dropped") {
        last.outcome = "stopped";
        return;
      }
      // Also while paused: files deleted from the trip go in any case.
      await deleteUnwantedFiles(tripId, accountId);
      last.outcome = await downloadMissing(job, copy, progress);
      if (last.outcome !== "network" || !job.startedAgain || job.stop) return;
    }
  };

  let notDelivered = false;
  let elsewhere = false;
  try {
    // A refresh, a change of the choice or the end of a pause during the run: compare once more. Only after the
    // lock is free, because another tab that found it taken has left its change to this one.
    for (;;) {
      elsewhere = !(await withRunLock(tripId, compareAndDownload));
      if (elsewhere) break;
      if (job.stop || (last.outcome !== "finished" && last.outcome !== "paused")) break;
      // `startedAgain` last: it may be set while the copy is being read.
      if (!(await changedSince()) && !job.startedAgain) {
        notDelivered = last.outcome === "finished" && (await hasRefusedMissingFiles(job));
        if (!job.startedAgain) break;
      }
    }
  } catch {
    // Broken storage. What is stored stays, and the next run compares again.
    last.outcome = "server";
  }
  // In the same step as the last look above, so a later start is never lost in a run that is ending.
  job.closing = true;

  const state = getFileRunState(tripId);
  // First, so a screen never shows the end of the download together with the files from before it.
  if (state.running) await notifyFilesChanged();
  if (elsewhere) {
    // An automatic run says nothing, and leaves what was said before.
    progress.end(job.byUser ? "elsewhere" : state.failure);
    if (job.byUser) clearNoticeAfterOtherTab(tripId);
    return;
  }
  switch (last.outcome) {
    case "paused":
      // Nothing happened, so whatever was said before still holds.
      progress.end(state.failure);
      break;
    case "network":
    case "unauthorized":
    case "server":
      progress.end(job.byUser ? last.outcome : null);
      break;
    case "storage":
      progress.end("storage");
      break;
    default:
      // The user asked for files that the server does not deliver as listed: say that it is not their doing.
      progress.end(notDelivered && job.byUser ? "server" : null);
  }
};

// --- Starting and stopping --------------------------------------------------------------------------------

const jobs = new Map<string, Job>();

const stop = (job: Job, reason: "cancelled" | "dropped") => {
  if (job.stop !== "dropped") job.stop = reason;
  job.controller.abort();
};

/**
 * Starts a run, or joins the one that is running. Resolves when it has ended; never rejects. While the copy is
 * paused it only removes files. `byUser`: say why it failed.
 */
export const startFileRun = (tripId: string, accountId: string, options: { byUser?: boolean } = {}): Promise<void> => {
  const byUser = options.byUser ?? false;
  const current = jobs.get(tripId);
  if (byUser && !getFileRunState(tripId).running) publish(tripId, { ...IDLE, checking: true });
  if (current && !current.stop && !current.closing && current.accountId === accountId) {
    current.startedAgain = true;
    current.byUser ||= byUser;
    return current.done;
  }
  // The copy of another account: its download has no purpose any more.
  if (current && !current.stop) stop(current, "dropped");
  const job: Job = {
    tripId,
    accountId,
    byUser,
    controller: new AbortController(),
    stop: null,
    startedAgain: false,
    closing: false,
    done: Promise.resolve(),
  };
  job.done = (async () => {
    // One that was stopped may still be finishing its last step.
    await current?.done;
    if (job.stop) return;
    // That one's end has cleared it.
    if (job.byUser && !getFileRunState(tripId).checking) publish(tripId, { ...IDLE, checking: true });
    await run(job);
  })().finally(() => {
    if (jobs.get(tripId) === job) jobs.delete(tripId);
  });
  jobs.set(tripId, job);
  return job.done;
};

// Counts `dropAllFileRuns`.
let droppedAll = 0;

/** For the signed-in account only, and only after the copies of others were deleted. */
export const startFileRuns = async (accountId: string): Promise<void> => {
  const startedAt = droppedAll;
  for (const entry of await listCopies()) {
    // Signed out meanwhile: the end of one trip's download must not start the next one's.
    if (droppedAll !== startedAt) return;
    if (entry.state === "ok" && entry.accountId === accountId) await startFileRun(entry.tripId, accountId);
  }
};

/** The user's "Cancel download". Stays in force until `resumeFiles`. */
export const cancelFileRun = async (tripId: string): Promise<void> => {
  const job = jobs.get(tripId);
  if (!job) return;
  stop(job, "cancelled");
  await job.done;
};

/** Before a copy is deleted: ends the request. That nothing is written afterwards does not depend on it. */
export const dropFileRun = (tripId: string): void => {
  const job = jobs.get(tripId);
  if (job) stop(job, "dropped");
  pausedHere.delete(tripId);
  refused.delete(tripId);
  if (states.has(tripId)) publish(tripId, IDLE);
};

export const dropAllFileRuns = (): void => {
  droppedAll += 1;
  [...new Set([...jobs.keys(), ...states.keys(), ...pausedHere])].forEach(dropFileRun);
};

/** After a save or a new choice, which end a pause written in the copy by themselves. */
export const forgetPause = (tripId: string): void => {
  pausedHere.delete(tripId);
};

/** Ends a pause, whether it is written in the copy or only known here. */
export const resumeFiles = async (tripId: string, accountId: string): Promise<void> => {
  const entry = await readCopy(tripId);
  if (entry?.state === "ok" && entry.copy.paused) await writeFilePause(tripId, accountId, null);
  forgetPause(tripId);
};
