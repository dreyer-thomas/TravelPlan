"use client";

import { useEffect, useRef } from "react";
import { assignLocation } from "@/lib/browser/assignLocation";
import {
  OFFLINE_AUTO_PARAMETER,
  OFFLINE_LIVE_PARAMETER,
  OFFLINE_SWITCH_PAUSE_MS,
} from "@/lib/offline/config";
import { liveAddress } from "@/lib/offline/liveAddress";
import { isAutomaticSwitchHeld } from "@/lib/offline/switchHold";

/** How often a held switch looks again whether it is free. No server request. */
const HOLD_RECHECK_MS = 1000;

/**
 * Story 17.3 (AC 2-4, 6). Opens the live version of the page by itself once the connection is `confirmed`.
 *
 * - It is a normal navigation with `?auto=1`, never `?live=1`: the worker then gives the live page its usual
 *   5 s and answers with the copy after that, where `?live=1` would wait without a limit on a weak connection.
 * - That copy is a fresh page load, so the only thing that knows the switch failed is the address: a page opened
 *   with `?auto=1` waits `OFFLINE_SWITCH_PAUSE_MS` before switching again. The shell removes the parameter.
 * - Not while something is open (`isAutomaticSwitchHeld`): it looks again every second, and switches once it
 *   is closed, as long as the connection is still `confirmed`.
 * - Once per page: `assignLocation` may take a moment before the page goes.
 */
export const useAutomaticLiveSwitch = (confirmed: boolean): void => {
  const pausedUntilRef = useRef<number | null>(null);
  const switchedRef = useRef(false);

  // On mount, before the shell takes `auto` out of the address.
  useEffect(() => {
    const failedSwitch = new URLSearchParams(window.location.search).has(OFFLINE_AUTO_PARAMETER);
    pausedUntilRef.current = failedSwitch ? Date.now() + OFFLINE_SWITCH_PAUSE_MS : 0;
  }, []);

  useEffect(() => {
    if (!confirmed) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const attempt = () => {
      if (switchedRef.current || document.visibilityState !== "visible") return;
      const wait = (pausedUntilRef.current ?? 0) - Date.now();
      if (wait > 0) {
        timer = setTimeout(attempt, wait);
        return;
      }
      if (isAutomaticSwitchHeld()) {
        timer = setTimeout(attempt, HOLD_RECHECK_MS);
        return;
      }
      switchedRef.current = true;
      assignLocation(liveAddress(OFFLINE_AUTO_PARAMETER, [OFFLINE_LIVE_PARAMETER, "offline"]));
    };
    attempt();
    return () => clearTimeout(timer);
  }, [confirmed]);
};
