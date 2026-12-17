"use client";

import { useEffect, useState } from "react";
import { listStoredFiles, subscribeToFiles } from "@/lib/offline/fileStore";

const signature = (files: ReadonlyMap<string, string>) => JSON.stringify([...files].sort());

/**
 * Story 17.2. Address and version of the files stored for these trips, kept up to date across tabs. `null` until
 * they have been read. If they cannot be read at all, there are none.
 */
export const useStoredFiles = (tripIds: string[] | null): ReadonlyMap<string, string> | null => {
  const [files, setFiles] = useState<ReadonlyMap<string, string> | null>(null);
  const wanted = tripIds && JSON.stringify(tripIds);

  useEffect(() => {
    if (wanted === null) return;
    let latest = 0;
    let active = true;
    const load = async () => {
      const current = ++latest;
      const next = new Map<string, string>();
      try {
        for (const tripId of JSON.parse(wanted) as string[]) {
          for (const [path, version] of await listStoredFiles(tripId)) next.set(path, version);
        }
      } catch {
        next.clear();
      }
      // Only the newest read counts: two changes in a row may be answered out of order.
      if (!active || current !== latest) return;
      setFiles((shown) => (shown && signature(shown) === signature(next) ? shown : next));
    };
    const unsubscribe = subscribeToFiles(load);
    void load();
    // A frozen page, or one restored by "back", has missed what other tabs did meanwhile.
    const loadWhenVisible = () => {
      if (document.visibilityState !== "hidden") void load();
    };
    window.addEventListener("pageshow", loadWhenVisible);
    document.addEventListener("visibilitychange", loadWhenVisible);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("pageshow", loadWhenVisible);
      document.removeEventListener("visibilitychange", loadWhenVisible);
    };
  }, [wanted]);

  return files;
};
