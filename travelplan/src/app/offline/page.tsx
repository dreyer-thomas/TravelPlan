import { Suspense } from "react";
import type { Metadata } from "next";
import OfflineShell, { OfflineShellSkeleton } from "@/components/features/offline/OfflineShell";

/**
 * Story 17.1 (FR62). The offline shell. The service worker stores this page and shows it under any trip
 * address when the connection is gone.
 *
 * Outside `(routes)` on purpose: no `AppHeader`, so nothing about the signed-in user is in its HTML, and no
 * session is needed to read it.
 */
export const metadata: Metadata = { title: "TravelPlan", robots: { index: false, follow: false } };

export default function OfflinePage() {
  return (
    <Suspense fallback={<OfflineShellSkeleton />}>
      <OfflineShell />
    </Suspense>
  );
}
