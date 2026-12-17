import { OFFLINE_TIMEOUT_MS } from "@/lib/offline/config";
import type { TripReader } from "@/lib/offline/copyReader";

/**
 * Story 17.1. Whether the live pages currently get their data. "Poor" while a read takes longer than 5 seconds,
 * and after one failed or was answered with a server error, until another arrives. A read has arrived with the
 * end of its body, not with its headers: on a weak connection a long answer often stalls in between. `OfflineCopyKeeper`
 * offers the offline copy from this, so no screen needs its own wiring.
 */

const slowReads = new Set<object>();
let failed = false;
/** Goes up with every new page, so reads a previous page left behind no longer count. */
let generation = 0;
let poor = false;
const listeners = new Set<() => void>();

const update = () => {
  const next = failed || slowReads.size > 0;
  if (next === poor) return;
  poor = next;
  listeners.forEach((listener) => listener());
};

export const isConnectionPoor = (): boolean => poor;

export const subscribeToConnection = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** For a new page: what an earlier page saw no longer matters. */
export const resetConnectionMonitor = () => {
  generation += 1;
  failed = false;
  slowReads.clear();
  update();
};

/** Waits for the whole body on a copy, so the page still reads the original. */
const bodyArrived = async (answer: Response | undefined): Promise<void> => {
  if (typeof answer?.clone !== "function" || !answer.body) return;
  await answer.clone().arrayBuffer();
};

const watch = (response: Promise<Response>) => {
  const read = {};
  const startedIn = generation;
  const timer = setTimeout(() => {
    if (startedIn !== generation) return;
    slowReads.add(read);
    update();
  }, OFFLINE_TIMEOUT_MS);
  const finish = (nowFailed: boolean) => {
    clearTimeout(timer);
    if (startedIn !== generation) return;
    slowReads.delete(read);
    failed = nowFailed;
    update();
  };
  Promise.resolve(response)
    .then(async (answer) => {
      if (answer && answer.status >= 500) {
        finish(true);
        return;
      }
      // Called before the page gets the answer, so the body has not been read yet and can be copied.
      await bodyArrived(answer);
      finish(false);
    })
    // A read the page itself gave up says nothing about the connection.
    .catch((error: unknown) => finish((error as { name?: string } | null)?.name === "AbortError" ? failed : true));
};

/** The reader of the live pages: `fetch` with unchanged arguments, watched from the side. */
export const liveReader: TripReader = (...args) => {
  const response = fetch(...args);
  watch(response);
  return response;
};
