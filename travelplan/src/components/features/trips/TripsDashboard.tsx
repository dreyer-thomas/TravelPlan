"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Box, Button, Skeleton, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import Link from "next/link";
import OfflineMediaPlaceholder from "@/components/features/offline/OfflineMediaPlaceholder";
import TripPicture from "@/components/features/offline/TripPicture";
import { useOfflineState, useTripReader } from "@/components/features/offline/TripReadProvider";
import TripCreateDialog from "@/components/features/trips/TripCreateDialog";
import { type TripCreateResponse } from "@/components/features/trips/TripCreateForm";
import {
  CalendarIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  PlusIcon,
  UploadIcon,
  WarningTriangleIcon,
} from "@/components/features/trips/TripIcons";
import TripImportDialog from "@/components/features/trips/TripImportDialog";
import StartOnTodayJump, { useStartOnToday } from "@/components/features/trips/StartOnToday";
import type { TripAccessRole } from "@/lib/auth/tripAccessRole";
import { withImageCacheBuster } from "@/lib/trips/imageUploads";
import { formatCost } from "@/lib/trips/formatCost";
import { deriveTripStatus, startOfTodayUtc, type TripStatus } from "@/lib/trips/tripStatus";
import { useI18n } from "@/i18n/provider";
import { formatMessage } from "@/i18n";

type ApiEnvelope<T> = {
  data: T | null;
  error: { code: string; message: string; details?: unknown } | null;
};

type TripSummary = {
  id: string;
  name: string;
  /**
   * Owner, or the role this account holds through a membership on somebody else's trip. Imported
   * from `@/lib/auth/tripAccessRole` rather than re-declared here: that module carries no `prisma`
   * import precisely so a client component can name the union. Be exact about what that buys, since
   * the stronger claim is tempting and wrong: nothing here exhausts the union, so a fourth role is
   * *not* a compile error at this consumer - it is one place to add it and three predicates that
   * deny it until someone grants it. See the note at the top of `tripAccessRole.ts`.
   *
   * Optional so a payload from a server that has not yet been redeployed still parses - not for
   * `updatedAt`'s client-cache reason, which no longer applies to this fetch now that it sends
   * `no-store`.
   *
   * Be clear about what that window costs, because it is wider than "an unknown row": a server old
   * enough to omit the field is also old enough to filter the list on ownership alone, so it returns
   * *only* owned trips - and every one of them is then marked shared. That is accepted rather than
   * overlooked. The pill grants nothing, so understating access on the account's own trips costs a
   * wrong label for the length of a deploy; reading the absent field the other way round would
   * present somebody else's trip as the account's own, which is the defect this field exists to fix.
   */
  accessRole?: TripAccessRole;
  startDate: string;
  endDate: string;
  dayCount: number;
  heroImageUrl: string | null;
  /** Versions the hero URL; see `withImageCacheBuster`. Optional so an older cached payload still renders. */
  updatedAt?: string;
  /** Days with no accommodation, or one whose name is blank. Feeds the gap pill and the stat strip. */
  openDayCount: number;
  planItemCount: number;
  /** Cents, matching the trip-overview figure for the same trip. */
  plannedCostTotal: number;
  startLocationLabel?: string | null;
  destinationLocationLabel?: string | null;
};

/**
 * Non-past trips first in ascending start order, past trips last in descending order.
 *
 * This is what Screen C depicts - its May-2026 row sits below the September/December ones - and it
 * follows from AC3's archival framing: a finished trip is a logbook entry, not a to-do. Applied
 * client-side because it depends on "today"; the repository's contract stays `(startDate asc, id asc)`.
 *
 * Re-sorting the server's page here is emphatically *not* a no-op - it moves every past trip to the
 * end and reverses that group. The narrower claim the `id` tiebreaker buys is the one that is true:
 * two trips sharing a `startDate` now land in a **defined, repeatable** order instead of whatever
 * order they arrived in, which is what let the same payload render two different ways. That order
 * matches the server's ascending contract in the non-past section and is its exact reverse in the
 * past section, for the reason given below - so "client agrees with server" holds section by
 * section, not row for row across the whole list.
 *
 * Compared with `<`/`>` rather than `localeCompare`, because the order being reproduced is SQLite's
 * BINARY collation on the `id` column - `localeCompare` is a different ordering that would disagree
 * on ids differing only in case. The past section is the exact reverse of the ascending order, so the
 * tiebreaker is negated along with the date delta rather than applied on top of it.
 */
const buildTripComparator = (todayUtc: Date) => (a: TripSummary, b: TripSummary) => {
  const aPast = deriveTripStatus(a, todayUtc) === "past";
  const bPast = deriveTripStatus(b, todayUtc) === "past";
  if (aPast !== bPast) return aPast ? 1 : -1;
  const delta = new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
  const ordered = delta !== 0 ? delta : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  return aPast ? -ordered : ordered;
};

export default function TripsDashboard() {
  const { language, t } = useI18n();
  const theme = useTheme();
  const tokens = theme.palette.tokens;
  const readTrips = useTripReader();
  // Story 17.1: without a connection the list holds the saved trips only, and nothing that writes is shown.
  const { offline } = useOfflineState();
  const [trips, setTrips] = useState<TripSummary[]>([]);
  /**
   * Trips the account matches on the server, which is not the same number as `trips.length`. Two
   * things separate them: the list is capped at `TRIPS_LIST_LIMIT` rows, and the count is a separate
   * unsynchronised read, so a row dropped for a revoked membership - or a trip created or deleted
   * between the two - moves one and not the other. Held separately so the advisory line below can
   * say how much of the account the page represents.
   */
  const [totalCount, setTotalCount] = useState(0);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  // Computed once for the whole render, not per row. Held in state rather than a bare `useMemo` so
  // it can be refreshed: a memo with an empty dep array pins "today" to mount time, and a dashboard
  // left open across midnight would keep stale pills, a stale cost label and a stale sort order even
  // after a refetch. Derived on the client because it depends on the viewer's clock and timezone -
  // computing it server-side would mean a hydration mismatch and a value baked into the response.
  const [todayUtc, setTodayUtc] = useState(() => startOfTodayUtc(new Date()));

  useEffect(() => {
    // Re-check whenever the tab comes back to the foreground. That covers the overnight case without
    // an interval, and `setTodayUtc` keeps the previous object when the day has not turned, so the
    // identity stays stable and the memos below do not churn.
    const syncToday = () => {
      const next = startOfTodayUtc(new Date());
      setTodayUtc((current) => (current.getTime() === next.getTime() ? current : next));
    };

    document.addEventListener("visibilitychange", syncToday);
    window.addEventListener("focus", syncToday);
    return () => {
      document.removeEventListener("visibilitychange", syncToday);
      window.removeEventListener("focus", syncToday);
    };
  }, []);

  const loadTrips = useCallback(async () => {
    setFetching(true);
    setError(null);

    try {
      // `no-store` matches every other authenticated GET in this tree, and since Story 5.12 it also
      // matters for correctness rather than freshness alone: a replayed payload from before
      // `accessRole` existed carries no roles, and this surface reads an absent role as *shared*, so
      // a cached response would put a viewer pill on every one of the owner's own trips.
      const response = await readTrips("/api/trips", { method: "GET", credentials: "include", cache: "no-store" });
      const body = (await response.json()) as ApiEnvelope<{ trips: TripSummary[]; totalCount?: number }>;

      if (!response.ok || body.error) {
        setError(body.error?.message ?? t("trips.dashboard.loadError"));
        setTrips([]);
        setTotalCount(0);
        return;
      }

      const rows = body.data?.trips ?? [];
      setTrips([...rows].sort(buildTripComparator(todayUtc)));
      // Optional, and defaulted to the row count rather than to 0: a server that has not yet been
      // redeployed sends no `totalCount`, and reading that as 0 would both suppress the empty-state
      // card and make the advisory line's condition unreachable. Falling back to what arrived says
      // "this is all of it", which is exactly what an uncapped older server was returning.
      setTotalCount(body.data?.totalCount ?? rows.length);
    } catch {
      setError(t("trips.dashboard.loadError"));
      setTrips([]);
      setTotalCount(0);
    } finally {
      setFetching(false);
    }
  }, [todayUtc, readTrips]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  // Story 17.4: at the start of the home-screen app, one trip running today opens its day instead. Until that is
  // decided the list stays in its loading state, so it does not flash up before the jump.
  const { deciding, jumpTo } = useStartOnToday(trips, fetching, todayUtc);
  const loading = fetching || deciding;

  // Both counters, because each one alone admits a contradiction and they are different ones.
  //
  // `trips.length === 0` alone drew "No trips yet" beside a line reading "Showing 0 of 240 trips",
  // whenever every row of a page was dropped for a revoked membership.
  //
  // `totalCount === 0` alone is no better: `findMany` and `count` are unsynchronised reads, so a trip
  // created between them arrives as a non-empty page against a total of 0, and the card would then
  // render directly above that user's own trip rows. Requiring both is the only condition under which
  // neither the line nor the list can contradict the card.
  const listEmpty = useMemo(
    () => !loading && !error && totalCount === 0 && trips.length === 0,
    [loading, error, totalCount, trips.length],
  );
  const formatDate = useMemo(
    () => (value: string) =>
      new Intl.DateTimeFormat(language === "de" ? "de-DE" : "en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(value)),
    [language],
  );
  const buildDateRange = useCallback(
    (trip: TripSummary) => `${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`,
    [formatDate],
  );
  const handleTripCreated = useCallback(
    (response: TripCreateResponse) => {
      const summary: TripSummary = {
        id: response.trip.id,
        name: response.trip.name,
        startDate: response.trip.startDate,
        endDate: response.trip.endDate,
        dayCount: response.dayCount,
        heroImageUrl: response.trip.heroImageUrl ?? null,
        updatedAt: response.trip.updatedAt,
        // The create route writes with the session's own `userId`, so a trip that arrives this way
        // is always owned - and must not pick up the shared marking from the absent-field fallback.
        accessRole: "owner",
        // POST does not return the derived fields, so they are reconstructed here: a fresh trip has
        // every day open and nothing planned, which derives to `upcoming` rather than a warn row.
        openDayCount: response.dayCount,
        planItemCount: 0,
        plannedCostTotal: 0,
        startLocationLabel: response.trip.startLocation?.label ?? null,
        destinationLocationLabel: response.trip.destinationLocation?.label ?? null,
      };
      // Read before either setter, so both decisions are made from the same list. Not computed inside
      // the `setTrips` updater: React re-invokes updaters (twice in StrictMode, and again on a
      // re-render that replays the queue), and a `setTotalCount` fired from in there would be a side
      // effect riding along with each replay.
      const known = trips.some((trip) => trip.id === summary.id);
      setTrips((current) =>
        // The `filter` guards a re-delivered response: the same trip arriving twice replaces its row
        // rather than duplicating it.
        [summary, ...current.filter((trip) => trip.id !== summary.id)].sort(buildTripComparator(todayUtc)),
      );
      // The account now matches one more trip, so the total has to move with the list or the advisory
      // line goes stale - and at the boundary it disappears entirely, since `totalCount > trips.length`
      // stops holding the moment the list grows past a total that stayed put. `+ 1` rather than a
      // refetch because POST answers with the created trip, not with a fresh total.
      //
      // Skipped for an id already on screen, so this counter honours the same dedupe the list does.
      // Bumping unconditionally would leave the total one high after a re-delivered response - a
      // "showing N of N+1" line drawn over a page that is in fact complete, and unlike the server's
      // three unsynchronised reads that drift is entirely avoidable from here.
      if (!known) setTotalCount((current) => current + 1);
    },
    [todayUtc, trips],
  );
  const handleOpenCreate = useCallback(() => {
    setCreateOpen(true);
  }, []);
  const handleCloseCreate = useCallback(() => {
    setCreateOpen(false);
  }, []);
  const handleOpenImport = useCallback(() => {
    setImportOpen(true);
  }, []);
  const handleCloseImport = useCallback(() => {
    setImportOpen(false);
  }, []);
  // An import creates or replaces a whole trip, so the list is refetched rather than patched: the
  // response names the trip but not the derived per-row figures (open days, plan items, cost), and
  // an overwrite mutates a row that is already on screen.
  const handleImported = useCallback(() => {
    void loadTrips();
  }, [loadTrips]);

  const statuses = useMemo(
    () => new Map(trips.map((trip) => [trip.id, deriveTripStatus(trip, todayUtc)] as const)),
    [trips, todayUtc],
  );
  const activeTrips = useMemo(() => trips.filter((trip) => statuses.get(trip.id) !== "past"), [trips, statuses]);
  const totalCost = useMemo(() => trips.reduce((sum, trip) => sum + trip.plannedCostTotal, 0), [trips]);
  const gapTrips = useMemo(
    () => activeTrips.filter((trip) => statuses.get(trip.id) === "gap"),
    [activeTrips, statuses],
  );
  // Counted over `gap` trips only, the same population the sub-line beside it reports. Past trips
  // are out because a finished trip's missing accommodation is not actionable (AC3 frames those rows
  // as archival), and `upcoming` trips are out because their days are open by definition - counting
  // them would turn this cell warn-orange the moment any future trip is created, re-introducing one
  // level up exactly what the status ladder exists to prevent. The two numbers still measure
  // different things - days here, trips in the sub-line - but now over the same set of trips.
  const openItems = useMemo(() => gapTrips.reduce((sum, trip) => sum + trip.openDayCount, 0), [gapTrips]);

  const hasData = !loading && !error;
  const subline = formatMessage(
    t(trips.length === 1 ? "trips.dashboard.sublineOne" : "trips.dashboard.subline"),
    { tripCount: trips.length, gapTripCount: gapTrips.length },
  );
  // Both counters reach 1, and `formatMessage` has no plural support, so both need their own twin.
  // `shown` gets there with two matching trips one of which is dropped for a revoked membership -
  // German conjugates the verb with it. `total` gets there with *one* matching trip whose only row is
  // dropped the same way, which the plural key rendered as "of 1 trips" / "von 1 Reisen".
  //
  // Tested in this order, but the two cannot in fact collide: the line only draws while
  // `totalCount > trips.length`, so a total of 1 forces `shown` to 0.
  const showingCountKey =
    totalCount === 1
      ? "trips.dashboard.showingCountTotalSingular"
      : trips.length === 1
      ? "trips.dashboard.showingCountOne"
      : "trips.dashboard.showingCount";
  const showingCount = formatMessage(t(showingCountKey), { shown: trips.length, total: totalCount });

  const statusPill = (trip: TripSummary, status: TripStatus) => {
    const treatment = {
      gap: {
        color: theme.palette.warning.main,
        backgroundColor: tokens.warnBg,
        icon: <WarningTriangleIcon sx={{ fontSize: 13 }} />,
        label:
          trip.openDayCount === 1
            ? t("trips.dashboard.statusGapOne")
            : formatMessage(t("trips.dashboard.statusGap"), { count: trip.openDayCount }),
      },
      planned: {
        color: theme.palette.primary.main,
        backgroundColor: tokens.accentSoft,
        icon: <CheckIcon />,
        label: t("trips.dashboard.statusPlanned"),
      },
      upcoming: {
        color: tokens.inkSoft,
        backgroundColor: tokens.pillNeutral,
        icon: <ClockIcon />,
        label: t("trips.dashboard.statusUpcoming"),
      },
      past: {
        color: tokens.inkSoft,
        backgroundColor: tokens.pillNeutral,
        icon: <CalendarIcon />,
        label: t("trips.dashboard.statusPast"),
      },
    }[status];

    return (
      <Box
        data-testid="trip-row-status"
        data-status={status}
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          padding: "6px 10px",
          borderRadius: "6px",
          fontSize: "11.5px",
          fontWeight: 700,
          whiteSpace: "nowrap",
          color: treatment.color,
          backgroundColor: treatment.backgroundColor,
        }}
      >
        {treatment.icon}
        {treatment.label}
      </Box>
    );
  };

  /**
   * Marks a row the account reaches through a membership rather than owning. Rendered only for those
   * rows: an owned row gets no pill at all.
   *
   * The two variants restate `TripShareDialog`'s `RoleBadge` values rather than importing it - Story
   * 7.5 pinned that component as presentational and unexported. Its third variant (`owner`, warn on
   * `warnBg`) is deliberately not reproduced: DESIGN.md reserves warn for the gap/open-item state and
   * a trip row already spends it there on its border, background and status pill, so a warn owner
   * badge would put two unrelated meanings in one colour inside one row. The absence is the signal.
   *
   * The border is the one addition to `RoleBadge`'s values, and it is load-bearing here in a way it
   * is not in the dialog: the viewer variant's fill and text (`accentSoft` on `primary.main`) are
   * exactly the `planned` status pill's, which sits 8px away in this same column, so a fully planned
   * trip shared as viewer would otherwise render two same-coloured chips side by side. Outlining the
   * role pill separates them without changing either treatment. On the contributor variant the
   * border matches its own fill and is invisible, which keeps the two variants the same shape.
   */
  const roleWord = (trip: TripSummary) =>
    t(trip.accessRole === "contributor" ? "trips.share.roleContributor" : "trips.share.roleViewer");

  const rolePill = (trip: TripSummary) => {
    const isContributor = trip.accessRole === "contributor";

    return (
      <Box
        component="span"
        data-testid="trip-row-role"
        data-role={isContributor ? "contributor" : "viewer"}
        sx={{
          backgroundColor: isContributor ? theme.palette.primary.main : tokens.accentSoft,
          color: isContributor ? theme.palette.primary.contrastText : theme.palette.primary.main,
          border: `1px solid ${theme.palette.primary.main}`,
          borderRadius: "5px",
          padding: "5px 10px",
          fontSize: 10.5,
          fontWeight: 800,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
        }}
      >
        {roleWord(trip)}
      </Box>
    );
  };

  // `value` is only rendered once the fetch has settled. While loading it is a skeleton, and after a
  // failure an em dash: the numbers derive from `trips`, which is empty in both cases, so printing
  // them would state "no trips, no cost, nothing open" as fact - most damagingly right next to a
  // banner saying the data could not be loaded.
  const statCell = (testId: string, label: string, value: string, color: string, isLast = false) => (
    <Box
      data-testid={testId}
      sx={{
        p: { xs: "16px", md: "16px 24px" },
        borderRight: { xs: "none", md: isLast ? "none" : "1px solid" },
        borderBottom: { xs: isLast ? "none" : "1px solid", md: "none" },
        borderColor: tokens.border,
      }}
    >
      <Typography variant="labelCaps" sx={{ color: tokens.inkSoft, display: "block", mb: 0.75 }}>
        {label}
      </Typography>
      <Typography
        component="div"
        sx={{ fontSize: 21, fontWeight: 900, fontVariantNumeric: "tabular-nums", color: hasData ? color : tokens.inkSoft }}
      >
        {loading ? <Skeleton variant="text" width="3.5ch" sx={{ fontSize: 21 }} /> : hasData ? value : "—"}
      </Typography>
    </Box>
  );

  return (
    <Box display="flex" flexDirection="column">
      {jumpTo && <StartOnTodayJump href={jumpTo} />}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "20px",
          flexWrap: "wrap",
          // Aligned with the trip rows' content rather than the mockup's literal 32px: the rows sit
          // inside the page `Container`'s gutter plus their own padding, so a flat 32px here would
          // indent the page title further right than the trip names it sits above.
          padding: { xs: "22px 16px", md: "22px 24px" },
          borderBottom: "1px solid",
          borderColor: tokens.border,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="kicker" sx={{ color: theme.palette.primary.main, display: "block", mb: 0.75 }}>
            {t("trips.page.title")}
          </Typography>
          {/* The mockup greets the user by name; `User` has no name field and deriving one from the
              email local-part would present a guess as a fact. The existing dashboard title stands in. */}
          <Typography variant="display" component="h1" sx={{ color: tokens.ink, mb: 0.75 }}>
            {t("trips.dashboard.title")}
          </Typography>
          {/* Same rule as the stat cells: the counts come from `trips`, so they are only stated once
              the fetch has settled. */}
          {loading ? (
            <Skeleton variant="text" width={190} sx={{ fontSize: 13 }} />
          ) : (
            hasData && (
              <Typography sx={{ fontSize: 13, fontWeight: 600, color: tokens.inkSoft }}>{subline}</Typography>
            )
          )}
        </Box>
        {!offline && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          {/* Restoring a backup creates or replaces an entire trip, so it belongs beside "Add trip"
              on the list of trips rather than inside one of them - Story 7.8 removed the trip
              overview's copy of this control deliberately. Outlined so the primary action on the
              surface stays singular. */}
          <Button
            variant="outlined"
            onClick={handleOpenImport}
            // Story 17.4: a jump decided meanwhile would close the dialog and lose what was typed.
            disabled={deciding}
            startIcon={<UploadIcon />}
            sx={{ "& .MuiButton-startIcon > *:nth-of-type(1)": { fontSize: 15 } }}
          >
            {t("trips.import.open")}
          </Button>
          <Button
            variant="contained"
            onClick={handleOpenCreate}
            // Story 17.4: a jump decided meanwhile would close the dialog and lose what was typed.
            disabled={deciding}
            startIcon={<PlusIcon />}
            // MUI's `ButtonStartIcon` sets `& > *:nth-of-type(1) { font-size: 20px }` at a higher
            // specificity than the `sx` on the icon itself, so the glyph has to be sized from here to
            // reach the mockup's 15px.
            sx={{ "& .MuiButton-startIcon > *:nth-of-type(1)": { fontSize: 15 } }}
          >
            {t("trips.dashboard.addTrip")}
          </Button>
        </Box>
        )}
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(1, 1fr)", md: "repeat(3, 1fr)" },
          backgroundColor: tokens.card,
          borderBottom: "1px solid",
          borderColor: tokens.border,
        }}
      >
        {statCell("stat-active-trips", t("trips.dashboard.statActiveTrips"), String(activeTrips.length), tokens.ink)}
        {statCell(
          "stat-total-cost",
          t("trips.dashboard.statTotalCost"),
          formatCost(totalCost, language),
          theme.palette.primary.main,
        )}
        {statCell(
          "stat-open-items",
          t("trips.dashboard.statOpenItems"),
          String(openItems),
          openItems > 0 ? theme.palette.warning.main : tokens.ink,
          true,
        )}
      </Box>

      <Box sx={{ padding: { xs: "22px 0 0", md: "22px 8px 0" }, display: "flex", flexDirection: "column", gap: 2 }}>
        {error && <Alert severity="error">{error}</Alert>}

        {loading && (
          // A silhouette of the real row rather than a spinner (EXPERIENCE.md, "Cold load").
          <Box>
            {[0, 1, 2].map((index) => (
              <Box
                key={index}
                data-testid="trip-row-skeleton"
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "72px 1fr", md: "96px 1fr auto 150px" },
                  alignItems: "center",
                  gap: "16px",
                  padding: "14px 16px",
                  border: "1px solid",
                  borderColor: tokens.borderStrong,
                  borderRadius: "8px",
                  marginBottom: "10px",
                  backgroundColor: tokens.card,
                }}
              >
                <Skeleton variant="rectangular" sx={{ width: { xs: 72, md: 96 }, height: { xs: 72, md: 96 } }} />
                <Box>
                  <Skeleton variant="text" width="55%" height={22} />
                  <Skeleton variant="text" width="75%" height={18} />
                </Box>
                <Skeleton variant="rounded" width={140} height={28} sx={{ display: { xs: "none", md: "block" } }} />
                <Skeleton variant="text" width={110} height={26} sx={{ display: { xs: "none", md: "block" } }} />
              </Box>
            ))}
          </Box>
        )}

        {listEmpty && (
          <Box
            sx={{
              backgroundColor: tokens.card,
              border: "1px solid",
              borderColor: tokens.borderStrong,
              borderRadius: "8px",
              padding: "18px",
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
              alignItems: "flex-start",
            }}
          >
            <Typography variant="body1" sx={{ color: tokens.inkSoft }}>
              {t(offline ? "offline.none" : "trips.dashboard.empty")}
            </Typography>
            {!offline && (
              <Button variant="outlined" onClick={handleOpenCreate}>
                {t("trips.dashboard.addTrip")}
              </Button>
            )}
          </Box>
        )}

        {/* Deliberately not guarded on `trips.length > 0`. Zero rows against a non-zero total is a
            reachable state - every row of a page dropped for a revoked membership - and it is the
            state where the user most needs to be told that the account holds trips this page is not
            showing. `listEmpty` requires `totalCount === 0` *and* `trips.length === 0` for the same
            reason, so the card cannot appear beside this line and cannot appear above a list of the
            user's own rows either. */}
        {!loading && !error && totalCount > trips.length && (
          <Typography
            data-testid="trips-showing-count"
            sx={{
              fontSize: 13,
              fontWeight: 600,
              color: tokens.inkSoft,
              // 17px = a row's 1px border plus its 16px padding, which is the offset of a trip name
              // from this container's content box at both breakpoints (the container's own 8px at
              // `md` already applies to this element too). So the line starts where the trip names
              // start rather than where their borders do.
              px: "17px",
            }}
          >
            {showingCount}
          </Typography>
        )}

        {!loading && trips.length > 0 && (
          // `role="list"` is not redundant: Safari/VoiceOver drops the implicit list role once
          // `list-style: none` is applied, and `display: grid` on the rows below removes the
          // implicit `list-item` display in every engine.
          <Box component="ul" role="list" sx={{ listStyle: "none", p: 0, m: 0 }}>
            {trips.map((trip) => {
              const status = statuses.get(trip.id) ?? "planned";
              const isGap = status === "gap";
              const isPast = status === "past";
              // Positive equality against the one role that means "not shared", so an absent or
              // unrecognised value falls to the marked side. This surface has always read it that
              // way; `TripTimeline` and `TripDayView` used to read an absent role as *owner*, and
              // DW-243 brought them here rather than the other way round. Defaulting an unknown row
              // to "owner" would present somebody else's trip as this account's own - the exact
              // failure the marking exists to prevent.
              const isShared = trip.accessRole !== "owner";
              const route =
                trip.startLocationLabel?.trim() && trip.destinationLocationLabel?.trim()
                  ? ` · ${trip.startLocationLabel.trim()} → ${trip.destinationLocationLabel.trim()}`
                  : "";
              // Hoisted rather than inlined into the subtitle's template literal below: a ternary
              // inside a `${…}` is where this branch would stop being readable.
              const dayCountLabel =
                trip.dayCount === 1
                  ? t("trips.dashboard.dayCountOne")
                  : formatMessage(t("trips.dashboard.dayCount"), { count: trip.dayCount });

              return (
                <Box
                  key={trip.id}
                  component="li"
                  role="listitem"
                  data-testid="trip-row"
                  data-status={status}
                  sx={{
                    position: "relative",
                    display: "grid",
                    // Both templates must name every area the children use: an unnamed area resolves
                    // against non-existent grid lines, gets auto-placed into an implicit track, and
                    // overflows the row on narrow viewports.
                    //
                    // The four-column template waits for `md`, not `sm`: its fixed tracks and gaps
                    // need ~750px, so at the 600px `sm` boundary they would leave the `1fr` title
                    // column around 30px and ellipse every trip name to two characters. The status
                    // track is `auto` rather than a fixed 190px because the German `upcoming` label
                    // ("Bevorstehend · Planung offen") is wider than that and, being `nowrap`, would
                    // otherwise spill its pill background back across the trip name.
                    gridTemplateColumns: { xs: "72px 1fr", md: "96px 1fr auto 150px" },
                    gridTemplateAreas: {
                      xs: '"photo title" "status status" "cost cost"',
                      md: '"photo title status cost"',
                    },
                    alignItems: "center",
                    gap: "16px",
                    padding: "14px 16px",
                    border: "1px solid",
                    // The archival treatment for a past row is 0.78 applied to the photo and to this
                    // border - never to the row itself. A row-level `opacity` inherits to every
                    // descendant, and the two elements it reaches hardest both fall below this
                    // system's 4.5:1 contrast target under the multiplier: the 12px `inkSoft`
                    // sub-line goes 5.65:1 -> 3.53:1 and the 11.5px bold "past" pill on
                    // `pillNeutral` goes 4.79:1 -> 3.11:1. Raising the multiplier to its ~0.90
                    // break-even makes a past row nearly indistinguishable from an active one, and
                    // darkening `inkSoft` enough to survive it would repaint every secondary-text
                    // surface in the app. So the row's text and status pill render at full opacity
                    // and the fade lives on the two purely decorative carriers.
                    //
                    // The border fades through a composited colour rather than a nested `opacity`
                    // block, which would inherit right back down into the children.
                    borderColor: isGap
                      ? tokens.warnBorder
                      : isPast
                        ? alpha(tokens.borderStrong, 0.78)
                        : tokens.borderStrong,
                    borderRadius: "8px",
                    marginBottom: "10px",
                    backgroundColor: isGap ? tokens.warnBgRow : tokens.card,
                    // The whole row is a click target, so it needs a pointer affordance of its own -
                    // EXPERIENCE.md leaves hover unspecified and asks implementations to author it
                    // from the accent/border tokens. Border-only, so a gap row keeps its warn fill
                    // and a past row keeps reading as archival.
                    transition: theme.transitions.create(["border-color", "background-color"], {
                      duration: theme.transitions.duration.shortest,
                    }),
                    "@media (hover: hover)": {
                      "&:hover": {
                        // The past row's accent edge is composited at the same 0.78 as its resting
                        // border. Under the old row-level `opacity` the hover accent was faded too;
                        // at full strength it would make a hovered past row's edge identical to an
                        // active row's, so the border - the only archival cue left once the photo is
                        // out of the picture - would vanish exactly when the user points at it.
                        borderColor: isGap
                          ? tokens.warnBorder
                          : isPast
                            ? alpha(theme.palette.primary.main, 0.78)
                            : theme.palette.primary.main,
                        backgroundColor: isGap ? tokens.warnBgRow : tokens.cardAlt,
                      },
                    },
                    "&:has(:focus-visible)": {
                      outline: `2px solid ${theme.palette.primary.main}`,
                      outlineOffset: 2,
                    },
                  }}
                >
                  <Box
                    component={Link}
                    href={`/trips/${trip.id}`}
                    // The pill is the visual half of AC3 and it sits outside this link, so a reader
                    // traversing the page by its link list would lose the distinction entirely. The
                    // shared variant carries it in the accessible name instead.
                    aria-label={
                      isShared
                        ? formatMessage(t("trips.dashboard.openSharedTripAria"), {
                            trip: trip.name,
                            role: roleWord(trip),
                          })
                        : formatMessage(t("trips.dashboard.openTripAria"), { trip: trip.name })
                    }
                    sx={{ position: "absolute", inset: 0, zIndex: 1, borderRadius: "8px" }}
                  />

                  <TripPicture
                    data-testid="trip-row-photo"
                    placeholder={
                      <OfflineMediaPlaceholder
                        name=""
                        testId="trip-row-photo"
                        sx={{ gridArea: "photo", width: { xs: 72, md: 96 }, height: { xs: 72, md: 96 }, opacity: isPast ? 0.78 : 1 }}
                      />
                    }
                    src={
                      // Versioned at read time - `hero.<ext>` is replaced in place, so an
                      // unversioned URL keeps serving the browser's stale copy. Placeholder is
                      // a static asset and needs none; offline it is not on the device.
                      trip.heroImageUrl
                        ? withImageCacheBuster(trip.heroImageUrl, trip.updatedAt)
                        : "/images/world-map-placeholder.svg"
                    }
                    // Decorative: the adjacent title names the same trip (DESIGN.md, "Photo Alt-Text").
                    alt=""
                    // Intrinsic size so the row does not reflow as heroes arrive; the `sx` width and
                    // height still drive the rendered box.
                    width={96}
                    height={96}
                    loading="lazy"
                    sx={{
                      gridArea: "photo",
                      width: { xs: 72, md: 96 },
                      height: { xs: 72, md: 96 },
                      objectFit: "cover",
                      objectPosition: "center",
                      borderRadius: 0,
                      border: "1px solid rgba(0,0,0,0.06)",
                      // A neutral tile behind the image: the placeholder only covers a null
                      // `heroImageUrl`, so a non-null URL whose file has gone would otherwise leave
                      // a bare broken-image glyph in a cell with no alt text to fall back on.
                      backgroundColor: "rgba(0,0,0,0.04)",
                      flexShrink: 0,
                      position: "relative",
                      // The archival fade for a past row: here and on the row border only, never on
                      // the row. See the row `sx` above for why. The photo carries no text, so the
                      // multiplier costs no legibility.
                      opacity: isPast ? 0.78 : 1,
                    }}
                  />

                  <Box sx={{ gridArea: "title", minWidth: 0, position: "relative" }}>
                    <Typography
                      variant="cardTitle"
                      component="h2"
                      sx={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: tokens.ink,
                        mb: 0.5,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {trip.name}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: tokens.inkSoft,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {`${buildDateRange(trip)} · ${dayCountLabel}${route}`}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      gridArea: "status",
                      position: "relative",
                      zIndex: 2,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: { xs: "flex-start", md: "flex-end" },
                      // Separates the status pill from the role pill beside it. Both are `nowrap`,
                      // so without it the two backgrounds would meet and read as one control - and
                      // without the wrap they would overflow the row instead: "Bevorstehend ·
                      // Planung offen" beside "MITWIRKENDER" is wider than a 320px phone's content
                      // box, and `minWidth: 0` does nothing for a `nowrap` child.
                      flexWrap: "wrap",
                      gap: "8px",
                      minWidth: 0,
                      // This column paints above the full-row link, so it has to let clicks through
                      // or it becomes a dead zone. Real controls opt back in.
                      pointerEvents: "none",
                      "& a, & button": { pointerEvents: "auto" },
                    }}
                  >
                    {statusPill(trip, status)}
                    {/* Label only - it is not a control, so it stays inside the column's
                        click-through and never opts into `pointerEvents`. */}
                    {isShared && rolePill(trip)}
                  </Box>

                  <Box
                    sx={{
                      gridArea: "cost",
                      position: "relative",
                      zIndex: 2,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      gap: 1,
                      pointerEvents: "none",
                      "& a, & button": { pointerEvents: "auto" },
                    }}
                  >
                    <Box sx={{ textAlign: "right", minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          color: tokens.inkSoft,
                          mb: "3px",
                        }}
                      >
                        {/* A finished trip's running total is final, so the label changes with it. */}
                        {isPast ? t("trips.dashboard.costTotal") : t("trips.dashboard.costSoFar")}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 16.5,
                          fontWeight: 900,
                          fontVariantNumeric: "tabular-nums",
                          color: tokens.ink,
                        }}
                      >
                        {formatCost(trip.plannedCostTotal, language)}
                      </Typography>
                    </Box>
                    {/* Not in the mockup, but the row is a click-through and Story 7.2 established
                        the chevron as this system's "opens something" affordance. */}
                    <ChevronRightIcon sx={{ color: tokens.inkMuted, flexShrink: 0 }} />
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}

        {offline && hasData && trips.length > 0 && (
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: tokens.inkSoft, px: "17px" }}>
            {t("offline.otherTrips")}
          </Typography>
        )}
      </Box>

      {!offline && (
        <>
          <TripCreateDialog open={createOpen} onClose={handleCloseCreate} onCreated={handleTripCreated} />
          <TripImportDialog open={importOpen} onClose={handleCloseImport} onImported={handleImported} />
        </>
      )}
    </Box>
  );
}
