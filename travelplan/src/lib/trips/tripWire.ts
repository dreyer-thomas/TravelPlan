import type { TripSummary, TripWithDays } from "@/lib/repositories/tripRepo";

/**
 * Story 17.1. The JSON shapes of `GET /api/trips` (one row) and `GET /api/trips/[id]`, shared with the
 * offline bundle (`/api/trips/[id]/offline`) so the saved copy cannot drift from what the app reads online.
 * `PATCH /api/trips/[id]` answers a different shape on purpose and does not use this.
 */

export const toTripSummaryWire = (trip: TripSummary) => ({
  id: trip.id,
  name: trip.name,
  // Owned, or reached through a membership and with which role. The list is owner-OR-member,
  // so without this the dashboard cannot tell somebody else's trip from the account's own.
  accessRole: trip.accessRole,
  startDate: trip.startDate.toISOString(),
  endDate: trip.endDate.toISOString(),
  dayCount: trip.dayCount,
  heroImageUrl: trip.heroImageUrl,
  // Versions the otherwise-stable `hero.<ext>` URL on the dashboard cards.
  updatedAt: trip.updatedAt.toISOString(),
  // Raw counts only. Trip *status* depends on "today" and on the viewer's timezone, neither
  // of which the server knows, so it is derived in the component instead.
  openDayCount: trip.openDayCount,
  planItemCount: trip.planItemCount,
  plannedCostTotal: trip.plannedCostTotal,
  startLocationLabel: trip.startLocationLabel,
  destinationLocationLabel: trip.destinationLocationLabel,
});

export type TripSummaryWire = ReturnType<typeof toTripSummaryWire>;

export const toTripDetailWire = (trip: TripWithDays, userId: string) => ({
  trip: {
    id: trip.id,
    name: trip.name,
    currentUserId: userId,
    accessRole: trip.accessRole,
    startDate: trip.startDate.toISOString(),
    endDate: trip.endDate.toISOString(),
    dayCount: trip.dayCount,
    plannedCostTotal: trip.plannedCostTotal,
    accommodationCostTotalCents: trip.accommodationCostTotalCents,
    heroImageUrl: trip.heroImageUrl,
    // The hero always lands on `hero.<ext>`, so its URL is byte-identical across replacements.
    // Clients stamp this onto the URL to version it, exactly as they already do for day images.
    updatedAt: trip.updatedAt.toISOString(),
    // Story 16.1. The packing list's progress for the overview card ("18 of 30 packed").
    packing: trip.packing,
  },
  days: trip.days.map((day) => {
    const dayUpdatedAt = (day as { updatedAt?: Date }).updatedAt ?? day.date;

    return {
      id: day.id,
      date: day.date.toISOString(),
      dayIndex: day.dayIndex,
      imageUrl: day.imageUrl,
      note: day.note,
      updatedAt: dayUpdatedAt.toISOString(),
      // Story 15.9. The day's KI/AI marker, shown next to the hero title and in the day details.
      aiChangedAt: day.aiChangedAt?.toISOString() ?? null,
      plannedCostSubtotal: day.plannedCostSubtotal,
      missingAccommodation: day.missingAccommodation,
      missingPlan: day.missingPlan,
      // Story 13.2. Derived on read by the repository; the day view and the overview render it as-is.
      planConflicts: day.planConflicts,
      accommodation: day.accommodation
        ? {
            id: day.accommodation.id,
            name: day.accommodation.name,
            notes: day.accommodation.notes,
            status: day.accommodation.status,
            costCents: day.accommodation.costCents,
            /*
              Story 10.1. This payload is what `TripDayView` hands to both dialogs, so a field
              missing here is a field the dialog cannot reopen with - AC11 fails at this line
              before it fails anywhere visible.
            */
            costOriginalAmount: day.accommodation.costOriginalAmount,
            costCurrency: day.accommodation.costCurrency,
            costRate: day.accommodation.costRate,
            costRateDate: day.accommodation.costRateDate,
            payments: day.accommodation.payments ?? [],
            link: day.accommodation.link,
            checkInTime: day.accommodation.checkInTime ?? null,
            checkOutTime: day.accommodation.checkOutTime ?? null,
            location: day.accommodation.location,
            // Story 15.4. Drives the KI/AI badge on the stay cards and the stay dialog.
            aiChangedAt: day.accommodation.aiChangedAt?.toISOString() ?? null,
          }
        : null,
      dayPlanItems: day.dayPlanItems.map((item) => ({
        id: item.id,
        title: item.title,
        fromTime: item.fromTime,
        toTime: item.toTime,
        // Story 8.5. The repository has always selected this and the payload has always dropped
        // it, which left the client unable to reproduce the order the rows arrive in. That order
        // is start-time order with `createdAt` as the tie-break - `getTripWithDaysForUser` sorts
        // by it, and `travelSegmentRepo`'s adjacency rule, which decides which travel legs may
        // exist at all, sorts by it too. The day view re-derives it rather than trusting the
        // array, because the legs it draws are its consecutive pairs; without this field it
        // could only guess at a tie, and a guess here is a leg counted that is not drawn.
        createdAt: item.createdAt.toISOString(),
        // Story 13.1. The day's order is `sortOrder` now (`compareDayPlanItemsByOrder`); `createdAt`
        // remains only a tie-break for rows that share one.
        scheduleMode: item.scheduleMode,
        durationMinutes: item.durationMinutes,
        sortOrder: item.sortOrder,
        contentJson: item.contentJson,
        costCents: item.costCents,
        costOriginalAmount: item.costOriginalAmount,
        costCurrency: item.costCurrency,
        costRate: item.costRate,
        costRateDate: item.costRateDate,
        payments: item.payments ?? [],
        linkUrl: item.linkUrl,
        location: item.location,
        // Story 15.4. Drives the KI/AI badge on the activity card and the activity dialog.
        aiChangedAt: item.aiChangedAt?.toISOString() ?? null,
      })),
      travelSegments: day.travelSegments.map((segment) => ({
        id: segment.id,
        fromItemType: segment.fromItemType,
        fromItemId: segment.fromItemId,
        toItemType: segment.toItemType,
        toItemId: segment.toItemId,
        transportType: segment.transportType,
        durationMinutes: segment.durationMinutes,
        distanceKm: segment.distanceKm,
        linkUrl: segment.linkUrl,
        // Story 15.6. Drives the KI/AI badge on the leg.
        aiChangedAt: segment.aiChangedAt?.toISOString() ?? null,
      })),
    };
  }),
});

export type TripDetailWire = ReturnType<typeof toTripDetailWire>;
