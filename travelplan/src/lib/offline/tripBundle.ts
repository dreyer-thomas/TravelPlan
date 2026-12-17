import type { PackingItemWire } from "@/app/api/trips/[id]/packing-items/shared";
import type { Language } from "@/i18n";
import type { TripAccessRole } from "@/lib/auth/tripAccessRole";
import type { OFFLINE_FORMAT_VERSION } from "@/lib/offline/config";
import type { BucketListItemWire } from "@/lib/trips/bucketListWire";
import type { ItemDocumentWire, ItemImageWire, StayDocumentWire, StayImageWire } from "@/lib/trips/mediaWire";
import type { TripDetailWire, TripSummaryWire } from "@/lib/trips/tripWire";

/** Story 17.1. The media lists of one day, as the four gallery routes answer them. */
export type OfflineDayMedia = {
  stay: { images: StayImageWire[]; documents: StayDocumentWire[] } | null;
  items: { images: ItemImageWire[]; documents: ItemDocumentWire[] };
};

/** Story 17.2. One file the offline pages can show. */
export type OfflineFile = {
  /** `/uploads/trips/<tripId>/…`, without a query. */
  path: string;
  kind: "document" | "photo";
  bytes: number;
  /** The `ETag` of `/uploads` for this file. Changes when a file is replaced under the same address. */
  version: string;
};

/** The answer of `GET /api/trips/[id]/offline`: everything the offline pages of one trip show. */
export type TripOfflineBundle = {
  formatVersion: typeof OFFLINE_FORMAT_VERSION;
  /** Server time (ISO). Shown to the reader as "as of". */
  generatedAt: string;
  accountId: string;
  /** The trip's row of `GET /api/trips`. */
  summary: TripSummaryWire;
  /** `data` of `GET /api/trips/[id]`. */
  trip: TripDetailWire;
  packing: { accessRole: TripAccessRole; items: PackingItemWire[] };
  /** `null` for a viewer, who does not see the bucket list online either. */
  bucketList: { items: BucketListItemWire[] } | null;
  /** One key per day of the trip. */
  media: Record<string, OfflineDayMedia>;
  /** Missing in copies saved before Story 17.2. */
  files?: OfflineFile[];
  /** Named by the plan, but the server cannot read them now. Never downloaded; a stored one is kept. */
  filesUnavailable?: Pick<OfflineFile, "path" | "kind">[];
};

/** Which files the user wants on the device. */
export type FileChoice = { documents: boolean; photos: boolean };

/** Why files are not downloaded by themselves: the user stopped it, or the device is full. */
export type FilePause = "cancelled" | "storage";

/** What the device keeps: the bundle, the language it was saved in, and what the user chose. */
export type StoredCopy = {
  bundle: TripOfflineBundle;
  language: Language;
  /** Missing means neither documents nor photos (copies saved with Story 17.1). */
  choice?: FileChoice;
  paused?: FilePause;
};
