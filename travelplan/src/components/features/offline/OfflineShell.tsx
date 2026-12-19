"use client";

import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Skeleton,
  Typography,
} from "@mui/material";
import OfflineNotice from "@/components/features/offline/OfflineNotice";
import { useAutomaticLiveSwitch } from "@/components/features/offline/useAutomaticLiveSwitch";
import { useConnectionReturned } from "@/components/features/offline/useConnectionReturned";
import { OfflineTripReadProvider } from "@/components/features/offline/TripReadProvider";
import DocumentViewerProvider from "@/components/features/documents/DocumentViewerProvider";
import DocumentViewer from "@/components/ui/DocumentViewer";
import { useStoredFiles } from "@/components/features/offline/useStoredFiles";
import { useTripCopies } from "@/components/features/offline/useTripCopies";
import TripCostOverview from "@/components/features/trips/TripCostOverview";
import TripDayView from "@/components/features/trips/TripDayView";
import TripPackingList from "@/components/features/trips/TripPackingList";
import TripsDashboard from "@/components/features/trips/TripsDashboard";
import TripTimeline from "@/components/features/trips/TripTimeline";
import type { Language } from "@/i18n";
import { I18nProvider, useI18n } from "@/i18n/provider";
import { assignLocation } from "@/lib/browser/assignLocation";
import { reloadPage } from "@/lib/browser/reloadPage";
import { removeAddressParameter } from "@/lib/offline/addressParameter";
import { OFFLINE_AUTO_PARAMETER, OFFLINE_LIVE_PARAMETER } from "@/lib/offline/config";
import type { CopyEntry } from "@/lib/offline/copyStore";
import { removeAllCopies } from "@/lib/offline/copySync";
import { liveAddress, livePath } from "@/lib/offline/liveAddress";
import { parseOfflineRoute, type OfflineRoute } from "@/lib/offline/offlineRoute";
import type { StoredCopy } from "@/lib/offline/tripBundle";

/**
 * Story 17.1 (FR62). What the service worker shows under any trip address when the connection is gone: the
 * trip components, reading the saved copies. Being here *is* the offline state.
 *
 * Rules for everything rendered below (see `architecture.md`, "Offline copy"):
 * - no `next/dynamic` and no `import()`: the worker stores the scripts named in the page's HTML, and a lazily
 *   loaded one is not;
 * - moving on uses `history.pushState`, never the router, which would ask the network.
 */

/** Also the server's HTML. It is stored once and shown under every address, so it depends on nothing. */
export function OfflineShellSkeleton() {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }} data-testid="offline-shell-loading" aria-busy>
      <Skeleton variant="rectangular" height={210} sx={{ borderRadius: "8px", mb: 2 }} />
      <Skeleton variant="rectangular" height={220} sx={{ borderRadius: "8px" }} />
    </Container>
  );
}

const tryAgain = () => {
  if (window.location.pathname === "/offline") assignLocation(livePath());
  else reloadPage();
};

/** The connection is known to be back: wait for the page however long it takes, or a slow server would only
 * ever show the copy again. */
const loadLiveData = () => assignLocation(liveAddress(OFFLINE_LIVE_PARAMETER));

const handleLinkClick = (event: MouseEvent) => {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element).closest?.("a");
  if (!link || link.target || link.hasAttribute("download") || !link.getAttribute("href")) return;
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return;
  // `next/link` leaves a click alone that was already handled.
  event.preventDefault();
  window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
  window.scrollTo(0, 0);
};

/** The date never promises more than it should: with several copies, the oldest one. */
const oldestDate = (copies: StoredCopy[]): string | null =>
  copies.map((copy) => copy.bundle.generatedAt).sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? null;

const newestLanguage = (copies: StoredCopy[]): Language | null =>
  [...copies].sort((a, b) => Date.parse(b.bundle.generatedAt) - Date.parse(a.bundle.generatedAt))[0]?.language ?? null;

function OfflineMessage({ textKey, withTripsLink }: { textKey: string; withTripsLink: boolean }) {
  const { t } = useI18n();
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Box display="flex" flexDirection="column" alignItems="flex-start" gap={2} data-testid="offline-message">
        <Typography variant="heading" component="h1" sx={{ color: "text.primary" }}>
          {t(textKey)}
        </Typography>
        {withTripsLink && (
          <Button component={Link} href="/trips" prefetch={false} variant="outlined">
            {t("offline.backToTrips")}
          </Button>
        )}
      </Box>
    </Container>
  );
}

/** The costs and the packing list: a plain link back, because the live pages' button uses the router. */
function TripSubPage({ tripId, backKey, children }: { tripId: string; backKey: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Box display="flex" flexDirection="column" gap={3}>
        <Button
          component={Link}
          href={`/trips/${tripId}`}
          prefetch={false}
          variant="text"
          sx={{ alignSelf: "flex-start" }}
        >
          {t(backKey)}
        </Button>
        {children}
      </Box>
    </Container>
  );
}

function OfflinePage({ route, entries, copies }: { route: OfflineRoute; entries: CopyEntry[]; copies: StoredCopy[] }) {
  if (entries.length === 0) return <OfflineMessage textKey="offline.none" withTripsLink={false} />;

  if (route.page === "list") {
    if (copies.length === 0) return <OfflineMessage textKey="offline.copyUnreadable" withTripsLink={false} />;
    return (
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
        <TripsDashboard />
      </Container>
    );
  }

  const withTripsLink = copies.length > 0;
  if (route.tripId !== null) {
    const entry = entries.find((candidate) => candidate.tripId === route.tripId);
    if (!entry) return <OfflineMessage textKey="offline.tripNotSaved" withTripsLink={withTripsLink} />;
    if (entry.state !== "ok") return <OfflineMessage textKey="offline.copyUnreadable" withTripsLink={withTripsLink} />;
  }

  switch (route.page) {
    case "overview":
      return (
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
          <TripTimeline key={route.tripId} tripId={route.tripId} />
        </Container>
      );
    case "day":
      return (
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
          <TripDayView key={route.tripId} tripId={route.tripId} dayId={route.dayId} />
        </Container>
      );
    case "costs":
      return (
        <TripSubPage tripId={route.tripId} backKey="trips.costOverview.back">
          <TripCostOverview key={route.tripId} tripId={route.tripId} />
        </TripSubPage>
      );
    case "packing":
      return (
        <TripSubPage tripId={route.tripId} backKey="trips.packingList.back">
          <TripPackingList key={route.tripId} tripId={route.tripId} />
        </TripSubPage>
      );
    case "unavailable":
      return <OfflineMessage textKey="offline.pageUnavailable" withTripsLink={withTripsLink} />;
  }
}

/** The one thing that can be changed offline (AC 7). Also the way to delete after the session has expired. */
function DeleteOfflineData() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    setBusy(true);
    // If it fails, the trips are still listed, which says so.
    await removeAllCopies().catch(() => undefined);
    setBusy(false);
    setOpen(false);
  };

  return (
    <Container maxWidth="lg" sx={{ pb: 4 }}>
      <Button variant="text" onClick={() => setOpen(true)} sx={{ minHeight: 44, px: 0 }}>
        {t("offline.deleteAll")}
      </Button>
      <Dialog open={open} onClose={busy ? undefined : () => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{t("offline.deleteAll")}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("offline.deleteAllConfirm")}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ flexWrap: "wrap", gap: 1 }}>
          <Button variant="outlined" onClick={() => setOpen(false)} disabled={busy}>
            {t("offline.deleteAllKeep")}
          </Button>
          <Button color="error" variant="contained" onClick={() => void handleDelete()} disabled={busy}>
            {t("offline.deleteAll")}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

function OfflineHeader() {
  const { t } = useI18n();
  return (
    <Box component="header" sx={{ borderBottom: "1px solid rgba(17, 18, 20, 0.08)", backgroundColor: "#ffffff" }}>
      <Container maxWidth="lg" sx={{ minHeight: 56, display: "flex", alignItems: "center" }}>
        <Typography
          component={Link}
          href="/trips"
          prefetch={false}
          variant="h6"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            minHeight: 44,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "text.primary",
            textDecoration: "none",
          }}
        >
          {t("app.brand")}
        </Typography>
      </Container>
    </Box>
  );
}

export default function OfflineShell() {
  const pathname = usePathname();
  const { language: pageLanguage } = useI18n();
  // Once here, so the notice and the automatic switch share one probe.
  const { returned, confirmed } = useConnectionReturned();
  useAutomaticLiveSwitch(confirmed);
  const entries = useTripCopies();
  const files = useStoredFiles(entries && entries.map((entry) => entry.tripId));
  const ready = entries !== null && files !== null;
  const route = useMemo(() => parseOfflineRoute(pathname ?? "/"), [pathname]);
  const copies = useMemo(() => (entries ?? []).flatMap((entry) => (entry.state === "ok" ? [entry.copy] : [])), [entries]);

  const tripId = route.page === "list" ? null : route.tripId;
  const tripCopy = copies.find((copy) => copy.bundle.summary.id === tripId) ?? null;
  // The stored page was rendered in whatever language the app had then; the copy knows its own.
  const language = tripCopy?.language ?? newestLanguage(copies) ?? pageLanguage;

  useEffect(() => {
    if (ready) document.documentElement.lang = language;
  }, [language, ready]);

  // `?offline=1` asked the worker for this page at once, `?live=1` to wait for the network, which then failed;
  // `?auto=1` marks a failed automatic switch, already read by `useAutomaticLiveSwitch` on mount. Without them
  // in the address, a reload asks the network, with the usual limit.
  useEffect(() => {
    if (!ready) return;
    removeAddressParameter("offline");
    removeAddressParameter(OFFLINE_LIVE_PARAMETER);
    removeAddressParameter(OFFLINE_AUTO_PARAMETER);
  }, [ready]);

  if (entries === null || files === null) return <OfflineShellSkeleton />;

  return (
    <I18nProvider key={language} initialLanguage={language}>
      <OfflineTripReadProvider copies={copies} files={files}>
        {/* Story 17.5: imported statically, because the worker stores only the scripts this page's HTML names. */}
        <DocumentViewerProvider viewer={DocumentViewer}>
          <Box onClickCapture={handleLinkClick} sx={{ minHeight: "100vh" }}>
            <OfflineNotice
              asOf={tripCopy?.bundle.generatedAt ?? oldestDate(copies)}
              returned={returned}
              onRetry={tryAgain}
              onLoadLive={loadLiveData}
            />
            <OfflineHeader />
            <OfflinePage route={route} entries={entries} copies={copies} />
            {entries.length > 0 && <DeleteOfflineData />}
          </Box>
        </DocumentViewerProvider>
      </OfflineTripReadProvider>
    </I18nProvider>
  );
}
