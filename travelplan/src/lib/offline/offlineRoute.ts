/** Story 17.1. Which page the offline shell shows under an address. */
export type OfflineRoute =
  | { page: "list" }
  | { page: "overview" | "costs" | "packing"; tripId: string }
  | { page: "day"; tripId: string; dayId: string }
  /** Needs the server: the map pages, print, anything unknown. `tripId` where the address names a trip. */
  | { page: "unavailable"; tripId: string | null };

const decode = (segment: string): string => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

export const parseOfflineRoute = (pathname: string): OfflineRoute => {
  const parts = pathname.split("/").filter(Boolean).map(decode);
  if (parts.length === 0) return { page: "list" };
  if (parts.length === 1 && (parts[0] === "trips" || parts[0] === "offline")) return { page: "list" };
  if (parts[0] !== "trips") return { page: "unavailable", tripId: null };

  const [, tripId, section, dayId] = parts;
  if (parts.length === 2) return { page: "overview", tripId };
  if (parts.length === 3 && (section === "costs" || section === "packing")) return { page: section, tripId };
  if (parts.length === 4 && section === "days") return { page: "day", tripId, dayId };
  return { page: "unavailable", tripId };
};
