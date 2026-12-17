import type { NextRequest } from "next/server";
import { apiError } from "@/lib/errors/apiError";
import { fail, ok } from "@/lib/http/response";
import { CSRF_COOKIE_NAME, validateCsrf } from "@/lib/security/csrf";
import { createTripSchema } from "@/lib/validation/tripSchemas";
import { createTripWithDays, listTripsForUser } from "@/lib/repositories/tripRepo";
import { requireSession } from "@/lib/auth/sessionGuard";
import { toTripSummaryWire } from "@/lib/trips/tripWire";

export const POST = async (request: NextRequest) => {
  const csrfCookie = request.cookies.get(CSRF_COOKIE_NAME)?.value;
  const csrfHeader = request.headers.get("x-csrf-token") ?? undefined;
  if (!validateCsrf(csrfCookie, csrfHeader)) {
    return fail(apiError("csrf_invalid", "Invalid CSRF token"), 403);
  }

  const auth = await requireSession(request);
  if (auth.response) {
    return auth.response;
  }
  const userId = auth.session.sub;

  let rawPayload: unknown;
  try {
    rawPayload = await request.json();
  } catch {
    return fail(apiError("invalid_json", "Request body must be valid JSON"), 400);
  }

    const parsed = createTripSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return fail(apiError("validation_error", "Invalid trip details", parsed.error.flatten()), 400);
  }

  try {
    const { name, startDate, endDate, startLocation, destinationLocation } = parsed.data;
    const { trip, dayCount } = await createTripWithDays({
      userId,
      name,
      startDate,
      endDate,
      startLocation,
      destinationLocation,
    });

    return ok({
      trip: {
        id: trip.id,
        name: trip.name,
        startDate: trip.startDate.toISOString(),
        endDate: trip.endDate.toISOString(),
        startLocation:
          trip.startLocationLat !== null && trip.startLocationLng !== null
            ? {
                lat: trip.startLocationLat,
                lng: trip.startLocationLng,
                label: trip.startLocationLabel,
              }
            : null,
        destinationLocation:
          trip.destinationLocationLat !== null && trip.destinationLocationLng !== null
            ? {
                lat: trip.destinationLocationLat,
                lng: trip.destinationLocationLng,
                label: trip.destinationLocationLabel,
              }
            : null,
      },
      dayCount,
    });
  } catch {
    return fail(apiError("server_error", "Unable to create trip"), 500);
  }
};

export const GET = async (request: NextRequest) => {
  const auth = await requireSession(request);
  if (auth.response) {
    return auth.response;
  }
  const userId = auth.session.sub;

  try {
    const { trips, totalCount } = await listTripsForUser(userId);
    return ok(
      {
        // Trips this account matches, uncapped, while `trips` beside it is one page bounded by
        // `TRIPS_LIST_LIMIT`. Without this number the dashboard cannot tell a complete list from a
        // truncated one and would present the cap's output as the whole account. A sibling of
        // `trips` rather than a field on each row, because it describes the response, not a trip.
        totalCount,
        trips: trips.map(toTripSummaryWire),
      },
      // Same treatment `/api/users` and `/api/admin/users` give their per-account bodies, and this
      // one earned it: since the list became owner-OR-member the payload carries other people's trip
      // names, routes, date ranges and cost totals plus this account's role on each. The dashboard
      // asks with `cache: "no-store"`, but that governs only the browser's own cache - a proxy, curl
      // or a future server-side reader has no other instruction.
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return fail(apiError("server_error", "Unable to load trips"), 500);
  }
};
