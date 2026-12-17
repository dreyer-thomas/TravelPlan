"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { listCopies, subscribeToCopies, type CopyEntry } from "@/lib/offline/copyStore";
import { isOfflineReadingSupported } from "@/lib/offline/platform";

const never = () => () => undefined;

/** `false` on the server and in the first render, so both produce the same HTML. */
export const useOfflineReadingSupported = (): boolean =>
  useSyncExternalStore(never, isOfflineReadingSupported, () => false);

/** What a shown page depends on. Two lists with the same signature need no new render and no new reads. */
const signature = (entries: CopyEntry[]): string =>
  JSON.stringify(
    entries.map((entry) => [
      entry.tripId,
      entry.accountId,
      entry.state === "ok"
        ? [entry.copy.bundle.generatedAt, entry.copy.language, entry.copy.choice ?? null, entry.copy.paused ?? null]
        : null,
    ]),
  );

/**
 * The copies on this device, kept up to date across tabs. `null` until they have been read. If they cannot be
 * read at all, the list is empty.
 */
export const useTripCopies = (): CopyEntry[] | null => {
  const [entries, setEntries] = useState<CopyEntry[] | null>(null);

  useEffect(() => {
    let latest = 0;
    let active = true;
    const load = () => {
      const current = ++latest;
      const show = (next: CopyEntry[]) => {
        // Only the newest read counts: two changes in a row may be answered out of order.
        if (!active || current !== latest) return;
        setEntries((shown) => (shown && signature(shown) === signature(next) ? shown : next));
      };
      listCopies().then(show, () => show([]));
    };
    const unsubscribe = subscribeToCopies(load);
    load();
    // A frozen page, or one restored by "back", has missed what other tabs did meanwhile, such as signing out.
    const loadWhenVisible = () => {
      if (document.visibilityState !== "hidden") load();
    };
    window.addEventListener("pageshow", loadWhenVisible);
    document.addEventListener("visibilitychange", loadWhenVisible);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("pageshow", loadWhenVisible);
      document.removeEventListener("visibilitychange", loadWhenVisible);
    };
  }, []);

  return entries;
};
