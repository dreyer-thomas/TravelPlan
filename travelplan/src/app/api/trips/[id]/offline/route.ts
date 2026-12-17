import type { NextRequest } from "next/server";
import { toWire as toPackingItemWire } from "@/app/api/trips/[id]/packing-items/shared";
import { canTripAccessRoleWrite } from "@/lib/auth/tripAccessRole";
import { requireSession } from "@/lib/auth/sessionGuard";
import { apiError } from "@/lib/errors/apiError";
import { fail, ok } from "@/lib/http/response";
import { OFFLINE_FORMAT_VERSION } from "@/lib/offline/config";
import type { OfflineDayMedia, TripOfflineBundle } from "@/lib/offline/tripBundle";
import { listAccommodationDocuments, listAccommodationImages } from "@/lib/repositories/accommodationRepo";
import { listParkedDayPlanItemsForTrip } from "@/lib/repositories/bucketListRepo";
import {
  listDayPlanItemDocumentsForTripDay,
  listDayPlanItemImagesForTripDay,
} from "@/lib/repositories/dayPlanItemRepo";
import { listPackingItemsForTrip } from "@/lib/repositories/packingListRepo";
import { getTripSummaryForUser, getTripWithDaysForUser } from "@/lib/repositories/tripRepo";
import { toBucketListItemWire } from "@/lib/trips/bucketListWire";
import {
  toItemDocumentWire,
  toItemImageWire,
  toStayDocumentWire,
  toStayImageWire,
} from "@/lib/trips/mediaWire";
import { listOfflineFiles } from "@/lib/trips/offlineFiles";
import { toTripDetailWire, toTripSummaryWire } from "@/lib/trips/tripWire";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    id?: string;
  }>;
};

/** A part that vanished while the bundle was being read. Never send a bundle with a part missing. */
const required = <T>(part: T | null, name: string): T => {
  if (part === null) {
    throw new Error(`Offline bundle part missing: ${name}`);
  }
  return part;
};

/**
 * Story 17.1 (FR62). Everything the app needs to show one trip without a connection, in one answer. Same
 * guards as `GET /api/trips/[id]`, and every part comes from the repository function and the mapping of the
 * route that answers it online. The bucket list is `null` for a viewer.
 */
export const GET = async (request: NextRequest, context: RouteContext) => {
  const auth = await requireSession(request);
  if (auth.response) {
    return auth.response;
  }
  const userId = auth.session.sub;

  const { id: tripId } = await context.params;
  if (!tripId) {
    return fail(apiError("not_found", "Trip not found"), 404);
  }

  try {
    const generatedAt = new Date().toISOString();
    const trip = await getTripWithDaysForUser(userId, tripId);
    if (!trip) {
      return fail(apiError("not_found", "Trip not found"), 404);
    }

    const summary = required(await getTripSummaryForUser(userId, tripId), "summary");
    const packing = required(await listPackingItemsForTrip({ userId, tripId }), "packing");
    const bucketList = canTripAccessRoleWrite(trip.accessRole)
      ? required(await listParkedDayPlanItemsForTrip({ userId, tripId }), "bucketList")
      : null;

    const media: Record<string, OfflineDayMedia> = {};
    for (const day of trip.days) {
      const dayScope = { userId, tripId, tripDayId: day.id };
      let stay: OfflineDayMedia["stay"] = null;
      if (day.accommodation) {
        const stayScope = { ...dayScope, accommodationId: day.accommodation.id };
        stay = {
          images: required(await listAccommodationImages(stayScope), "stay images").map(toStayImageWire),
          documents: required(await listAccommodationDocuments(stayScope), "stay documents").map(toStayDocumentWire),
        };
      }
      media[day.id] = {
        stay,
        items: {
          images: required(await listDayPlanItemImagesForTripDay(dayScope), "item images").map(toItemImageWire),
          documents: required(await listDayPlanItemDocumentsForTripDay(dayScope), "item documents").map(
            toItemDocumentWire,
          ),
        },
      };
    }

    const parts: Pick<TripOfflineBundle, "trip" | "bucketList" | "media"> = {
      trip: toTripDetailWire(trip, userId),
      bucketList: bucketList ? { items: bucketList.map(toBucketListItemWire) } : null,
      media,
    };
    const bundle: TripOfflineBundle = {
      formatVersion: OFFLINE_FORMAT_VERSION,
      generatedAt,
      accountId: userId,
      summary: toTripSummaryWire(summary),
      packing: { accessRole: packing.accessRole, items: packing.items.map(toPackingItemWire) },
      ...parts,
      // From the finished parts, so the list holds nothing this role does not receive anyway (Story 17.2).
      ...(await listOfflineFiles(tripId, parts)),
    };
    return ok(bundle, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail(apiError("server_error", "Unable to prepare the offline copy"), 500);
  }
};
