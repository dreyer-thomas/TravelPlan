import type { StoredCopy } from "@/lib/offline/tripBundle";

/** Story 17.1. Reads answered from the saved copies instead of the server. */

export type TripReader = (...args: Parameters<typeof fetch>) => Promise<Response>;

export const OFFLINE_UNAVAILABLE_CODE = "offline_unavailable";

const answer = (data: unknown) => Response.json({ data, error: null });

const unavailable = () =>
  Response.json(
    { data: null, error: { code: OFFLINE_UNAVAILABLE_CODE, message: "Not part of the offline copy" } },
    { status: 503 },
  );

const readTrip = ({ bundle }: StoredCopy, rest: string, query: URLSearchParams): Response => {
  if (rest === "") return answer(bundle.trip);
  if (rest === "/packing-items") return answer(bundle.packing);
  if (rest === "/bucket-list-items") return bundle.bucketList ? answer(bundle.bucketList) : unavailable();

  const gallery = /^\/(accommodations|day-plan-items)\/(images|documents)$/.exec(rest);
  if (!gallery || query.has("dayPlanItemId")) return unavailable();
  const dayId = query.get("tripDayId") ?? "";
  const media = Object.hasOwn(bundle.media, dayId) ? bundle.media[dayId] : null;
  if (!media) return unavailable();
  const kind = gallery[2] as "images" | "documents";
  if (gallery[1] === "day-plan-items") return answer({ [kind]: media.items[kind] });
  const stayId = bundle.trip.days.find((day) => day.id === dayId)?.accommodation?.id;
  if (!media.stay || !stayId || stayId !== query.get("accommodationId")) return unavailable();
  return answer({ [kind]: media.stay[kind] });
};

/**
 * A reader over the copies. It answers in the app's `{ data, error }` envelope, so the components parse it
 * as they parse the server's answer; what the copies do not hold is a 503 `offline_unavailable`. Never throws.
 */
export const createCopyReader =
  (copies: StoredCopy[]): TripReader =>
  async (input, init) => {
    try {
      const method = init?.method ?? (input instanceof Request ? input.method : "GET");
      if (method.toUpperCase() !== "GET") return unavailable();
      const url = new URL(input instanceof Request ? input.url : String(input), "http://offline.invalid");
      if (url.pathname === "/api/trips") {
        return answer({ totalCount: copies.length, trips: copies.map((copy) => copy.bundle.summary) });
      }
      const match = /^\/api\/trips\/([^/]+)(\/.*)?$/.exec(url.pathname);
      const tripId = match ? decodeURIComponent(match[1]) : null;
      const copy = copies.find((entry) => entry.bundle.summary.id === tripId);
      return copy ? readTrip(copy, match?.[2] ?? "", url.searchParams) : unavailable();
    } catch {
      return unavailable();
    }
  };
