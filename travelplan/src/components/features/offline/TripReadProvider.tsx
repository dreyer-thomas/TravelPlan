"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { liveReader } from "@/lib/offline/connectionMonitor";
import { createCopyReader, type TripReader } from "@/lib/offline/copyReader";
import type { StoredCopy } from "@/lib/offline/tripBundle";

/**
 * Story 17.2. The address to show a picture or document from. Live: unchanged. Offline: the stored file, or
 * `null` if it is not on the device.
 */
export type FileSource = (url: string | null | undefined) => string | null;

type TripReadContextValue = { read: TripReader; offline: boolean; fileSrc: FileSource };

/** Live by default, so every component works without a provider, as it did before Story 17.1. */
const TripReadContext = createContext<TripReadContextValue>({
  read: liveReader,
  offline: false,
  fileSrc: (url) => url ?? null,
});

const NO_FILES: ReadonlyMap<string, string> = new Map();

const createFileSource =
  (files: ReadonlyMap<string, string>): FileSource =>
  (url) => {
    if (!url || !files.has(url.split("?")[0])) return null;
    // `?v=…` stays, so the browser does not show a replaced picture from memory. `offline=1` tells the service
    // worker not to ask the network first.
    return `${url}${url.includes("?") ? "&" : "?"}offline=1`;
  };

type OfflineTripReadProviderProps = {
  copies: StoredCopy[];
  /** The files on the device, by address. */
  files?: ReadonlyMap<string, string>;
  children: ReactNode;
};

/** Below this provider the trip components read the saved copies, and show no controls that need the server. */
export function OfflineTripReadProvider({ copies, files = NO_FILES, children }: OfflineTripReadProviderProps) {
  // Two steps: a change of the files must not make every component read its data again.
  const read = useMemo(() => createCopyReader(copies), [copies]);
  const value = useMemo(() => ({ read, offline: true, fileSrc: createFileSource(files) }), [files, read]);
  return <TripReadContext.Provider value={value}>{children}</TripReadContext.Provider>;
}

/** The trip components' `GET`s go through this; writes keep calling `fetch`. */
export const useTripReader = (): TripReader => useContext(TripReadContext).read;

export const useOfflineState = (): { offline: boolean; fileSrc: FileSource } => useContext(TripReadContext);
