import fs from "node:fs/promises";
import type { OfflineFile, TripOfflineBundle } from "@/lib/offline/tripBundle";
import { weakEtagFor } from "@/lib/trips/mediaVersion";
import { isExternalMediaUrl, MediaContainmentError, resolveContainedTripMediaPath } from "@/lib/trips/uploadPaths";

/**
 * Story 17.2 (FR62). The files behind one offline copy. Server only.
 *
 * Collected from the parts of the bundle that the role already receives, never from queries of its own, so
 * the list cannot name a file the offline pages of this user do not show. Documents of bucket-list entries
 * are left out: without a connection there is no way to open them.
 */

type Address = string | null | undefined;
type Kind = OfflineFile["kind"];
/** `null`: not a file of this trip, or not one the browser could ask for. */
type Found = { file: OfflineFile } | { unavailable: { path: string; kind: Kind } } | null;

// The browser asks for the normalised address. One spelled differently would never be found again.
const isUsableAddress = (tripId: string, address: string): boolean =>
  address.startsWith(`/uploads/trips/${tripId}/`) && new URL(address, "http://offline.invalid").pathname === address;

const readOfflineFile = async (tripId: string, address: string, kind: Kind): Promise<Found> => {
  // An external cover picture is not a file of the trip.
  if (isExternalMediaUrl(address)) return null;
  try {
    const stats = await fs.stat(await resolveContainedTripMediaPath(tripId, address));
    if (!stats.isFile() || !isUsableAddress(tripId, address)) return null;
    return { file: { path: address, kind, bytes: stats.size, version: weakEtagFor(stats) } };
  } catch (error) {
    if (error instanceof MediaContainmentError) {
      console.error(`offline files: ${error.layer === "lexical" ? "path" : "symlink target"} escaped the trip upload root`, {
        tripId,
      });
      return null;
    }
    // Gone, or only out of reach for now (a disk error, a volume that is not mounted, an import that has moved
    // the folder away). Nobody can tell from here, so a device that has the file keeps it.
    return isUsableAddress(tripId, address) ? { unavailable: { path: address, kind } } : null;
  }
};

export const listOfflineFiles = async (
  tripId: string,
  { trip, bucketList, media }: Pick<TripOfflineBundle, "trip" | "bucketList" | "media">,
): Promise<Required<Pick<TripOfflineBundle, "files" | "filesUnavailable">>> => {
  const days = Object.values(media);
  const documents: Address[] = days.flatMap((day) =>
    [...(day.stay?.documents ?? []), ...day.items.documents].map((document) => document.documentUrl),
  );
  const photos: Address[] = [
    trip.trip.heroImageUrl,
    ...trip.days.map((day) => day.imageUrl),
    ...days.flatMap((day) => [...(day.stay?.images ?? []), ...day.items.images].map((image) => image.imageUrl)),
    ...(bucketList?.items ?? []).map((item) => item.firstImageUrl),
  ];

  // Each address once; the first entry wins, so a file that is both stays a document.
  const kinds = new Map<string, Kind>();
  const add = (addresses: Address[], kind: Kind) =>
    addresses.forEach((address) => {
      if (address && !kinds.has(address)) kinds.set(address, kind);
    });
  add(documents, "document");
  add(photos, "photo");

  const found = await Promise.all([...kinds].map(([address, kind]) => readOfflineFile(tripId, address, kind)));
  return {
    files: found.flatMap((entry) => (entry && "file" in entry ? [entry.file] : [])),
    filesUnavailable: found.flatMap((entry) => (entry && "unavailable" in entry ? [entry.unavailable] : [])),
  };
};
