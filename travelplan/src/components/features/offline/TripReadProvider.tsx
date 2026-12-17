"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { liveReader } from "@/lib/offline/connectionMonitor";
import { createCopyReader, type TripReader } from "@/lib/offline/copyReader";
import type { StoredCopy } from "@/lib/offline/tripBundle";

type TripReadContextValue = { read: TripReader; offline: boolean };

/** Live by default, so every component works without a provider, as it did before Story 17.1. */
const TripReadContext = createContext<TripReadContextValue>({ read: liveReader, offline: false });

/** Below this provider the trip components read the saved copies, and show no controls that need the server. */
export function OfflineTripReadProvider({ copies, children }: { copies: StoredCopy[]; children: ReactNode }) {
  const value = useMemo(() => ({ read: createCopyReader(copies), offline: true }), [copies]);
  return <TripReadContext.Provider value={value}>{children}</TripReadContext.Provider>;
}

/** The trip components' `GET`s go through this; writes keep calling `fetch`. */
export const useTripReader = (): TripReader => useContext(TripReadContext).read;

export const useOfflineState = (): { offline: boolean } => ({ offline: useContext(TripReadContext).offline });
