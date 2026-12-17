"use client";

import { useEffect, useState } from "react";
import {
  OFFLINE_BUILD_HEADER,
  OFFLINE_PROBE_INTERVAL_MS,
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

/** Story 17.1 (AC 9). Whether the connection is back while somebody reads offline. Looks only while visible. */
export const useConnectionReturned = (): boolean => {
  const [returned, setReturned] = useState(false);

  useEffect(() => {
    let active = true;
    let running = false;
    const check = async () => {
      if (running || document.visibilityState !== "visible") return;
      running = true;
      const reachable = await isServerReachable();
      running = false;
      if (active) setReturned(reachable);
    };
    const handleCheck = () => void check();
    window.addEventListener("online", handleCheck);
    document.addEventListener("visibilitychange", handleCheck);
    const interval = setInterval(handleCheck, OFFLINE_PROBE_INTERVAL_MS);
    return () => {
      active = false;
      window.removeEventListener("online", handleCheck);
      document.removeEventListener("visibilitychange", handleCheck);
      clearInterval(interval);
    };
  }, []);

  return returned;
};
