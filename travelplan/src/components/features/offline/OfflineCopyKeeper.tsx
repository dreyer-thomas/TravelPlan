"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Alert, Button, Container } from "@mui/material";
import { useTripCopies } from "@/components/features/offline/useTripCopies";
import { useI18n } from "@/i18n/provider";
import { removeAddressParameter } from "@/lib/offline/addressParameter";
import { OFFLINE_AUTO_PARAMETER, OFFLINE_LIVE_PARAMETER, OFFLINE_READING_ENABLED } from "@/lib/offline/config";
import { isConnectionPoor, resetConnectionMonitor, subscribeToConnection } from "@/lib/offline/connectionMonitor";
import { claimCopiesForAccount, reconcileWorker, refreshCopies, removeAllCopies } from "@/lib/offline/copySync";
import { startFileRuns } from "@/lib/offline/fileSync";
import { parseOfflineRoute } from "@/lib/offline/offlineRoute";
import { isOfflineReadingSupported } from "@/lib/offline/platform";

/**
 * Story 17.1. On every live page of a signed-in user: keeps this device's offline copies theirs (AC 11) and
 * fresh (AC 9), continues missing files (Story 17.2), keeps worker and copies consistent, and offers the copy while the connection is poor (AC 8).
 * On a device without copies it does nothing.
 *
 * Never mounted without a session, and a session that expires deletes nothing: the copy must outlive it.
 */
export default function OfflineCopyKeeper({ accountId }: { accountId: string }) {
  const { language, t } = useI18n();
  const pathname = usePathname() ?? "/";
  const copies = useTripCopies();
  const poor = useSyncExternalStore(subscribeToConnection, isConnectionPoor, () => false);

  const languageRef = useRef(language);
  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    let running = false;
    // Once per sign-in seen by this page. Later another account may have signed in in another tab; this page
    // would not know, and would delete that account's copies.
    let claimed = false;
    const keep = async () => {
      if (running || document.visibilityState === "hidden") return;
      running = true;
      try {
        if (!OFFLINE_READING_ENABLED) {
          // The emergency switch: only clean up.
          await removeAllCopies();
        } else if (isOfflineReadingSupported()) {
          // First. If it fails, nothing else happens: these may be somebody else's copies.
          if (!claimed) await claimCopiesForAccount(accountId);
          claimed = true;
          // Without a connection the worker cannot be checked; what is there stays.
          await reconcileWorker().catch(() => undefined);
          await refreshCopies(languageRef.current, { accountId });
          // Not awaited: a download can take minutes, and the next refresh must not wait for it.
          void startFileRuns(accountId).catch(() => undefined);
        }
      } catch {
        // Nothing to show: the copies stay as they are, and the next visit tries again.
      } finally {
        running = false;
      }
    };
    const handleKeep = () => void keep();
    handleKeep();
    document.addEventListener("visibilitychange", handleKeep);
    window.addEventListener("online", handleKeep);
    return () => {
      document.removeEventListener("visibilitychange", handleKeep);
      window.removeEventListener("online", handleKeep);
    };
  }, [accountId]);

  // What the previous page's requests did says nothing about this one.
  useEffect(() => {
    resetConnectionMonitor();
  }, [pathname]);

  // "Load current data" on the offline pages asked the worker to wait for the network this once; `auto` marks
  // the offline pages' automatic switch (Story 17.3) and means nothing here.
  useEffect(() => {
    removeAddressParameter(OFFLINE_LIVE_PARAMETER);
    removeAddressParameter(OFFLINE_AUTO_PARAMETER);
  }, [pathname]);

  if (!OFFLINE_READING_ENABLED || !poor) return null;

  const route = parseOfflineRoute(pathname);
  if (route.page === "unavailable") return null;
  const readable = (copies ?? []).filter((entry) => entry.state === "ok" && entry.accountId === accountId);
  const hasCopy = route.page === "list" ? readable.length > 0 : readable.some((entry) => entry.tripId === route.tripId);
  if (!hasCopy) return null;

  return (
    <Container maxWidth="lg" sx={{ pt: 2 }}>
      <Alert
        severity="info"
        data-testid="offline-copy-offer"
        action={
          // A plain link, not `next/link`: only a page load reaches the worker, which answers it at once.
          <Button component="a" href={`${pathname}?offline=1`} color="inherit" size="small" sx={{ minHeight: 44 }}>
            {t("offline.openCopy")}
          </Button>
        }
      >
        {t("offline.openCopyHint")}
      </Alert>
    </Container>
  );
}
