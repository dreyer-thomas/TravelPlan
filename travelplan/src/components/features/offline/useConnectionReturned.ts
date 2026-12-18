"use client";

import { useEffect, useState } from "react";
import {
  OFFLINE_BUILD_HEADER,
  OFFLINE_PROBE_INTERVAL_MS,
  OFFLINE_SWITCH_MIN_GAP_MS,
  OFFLINE_TIMEOUT_MS,
  OFFLINE_WORKER_URL,
} from "@/lib/offline/config";

/**
 * Asks the app itself. `navigator.onLine` is unreliable, and a hotel's sign-in page also answers 200, so only
 * an answer with the build header counts.
 */
const isServerReachable = async (): Promise<boolean> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OFFLINE_TIMEOUT_MS);
  try {
    const response = await fetch(OFFLINE_WORKER_URL, { cache: "no-store", signal: controller.signal });
    return response.status === 200 && response.headers.has(OFFLINE_BUILD_HEADER);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

export type ConnectionReturned = {
  /** The last check was good: the notice says so and offers the live data. */
  returned: boolean;
  /** Story 17.3. Good long enough to switch by itself. */
  confirmed: boolean;
};

/**
 * Story 17.1 (AC 9), Story 17.3 (AC 1, 2). Whether the connection is back while somebody reads offline. Looks
 * only while visible, every `OFFLINE_PROBE_INTERVAL_MS` and at once on `online` and on return to the foreground.
 *
 * `confirmed` needs a run of good checks, the last one at least `OFFLINE_SWITCH_MIN_GAP_MS` after the first: one
 * good answer on a weak connection says little, and the `online` event, the return to the foreground and the
 * interval may fire within a second, so two good checks close together are not "two in a row". A failed check
 * and the page being hidden start the run again.
 */
export const useConnectionReturned = (): ConnectionReturned => {
  const [state, setState] = useState<ConnectionReturned>({ returned: false, confirmed: false });

  useEffect(() => {
    let active = true;
    let running = false;
    // When the first good check of the current run came.
    let firstGoodAt: number | null = null;
    const check = async () => {
      if (running || document.visibilityState !== "visible") return;
      running = true;
      const reachable = await isServerReachable();
      running = false;
      if (!active) return;
      // Hidden while the check ran: the run starts again.
      if (!reachable || document.visibilityState !== "visible") firstGoodAt = null;
      else firstGoodAt ??= Date.now();
      const confirmed = firstGoodAt !== null && Date.now() - firstGoodAt >= OFFLINE_SWITCH_MIN_GAP_MS;
      // The same answer again changes nothing: no new render of the whole shell every check.
      setState((previous) =>
        previous.returned === reachable && previous.confirmed === confirmed ? previous : { returned: reachable, confirmed },
      );
    };
    const handleCheck = () => void check();
    const handleVisibility = () => {
      if (document.visibilityState !== "visible") {
        firstGoodAt = null;
        setState((previous) => (previous.confirmed ? { ...previous, confirmed: false } : previous));
      }
      void check();
    };
    window.addEventListener("online", handleCheck);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(handleCheck, OFFLINE_PROBE_INTERVAL_MS);
    return () => {
      active = false;
      window.removeEventListener("online", handleCheck);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  return state;
};
