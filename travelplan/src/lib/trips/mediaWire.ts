import type { AccommodationDocumentDetail, AccommodationImageDetail } from "@/lib/repositories/accommodationRepo";
import type { DayPlanItemDocumentDetail, DayPlanItemImageDetail } from "@/lib/repositories/dayPlanItemRepo";

/** Pictures and documents as JSON, shared by the four gallery routes' `GET`s and the offline bundle (Story 17.1). */

export const toStayImageWire = (image: AccommodationImageDetail) => ({
  id: image.id,
  accommodationId: image.accommodationId,
  imageUrl: image.imageUrl,
  sortOrder: image.sortOrder,
  // Story 15.7. When the connector attached it; the marker undo restores (thumbnails show no badge).
  aiChangedAt: image.aiChangedAt ? image.aiChangedAt.toISOString() : null,
});

export const toStayDocumentWire = (document: AccommodationDocumentDetail) => ({
  id: document.id,
  accommodationId: document.accommodationId,
  documentUrl: document.documentUrl,
  fileName: document.fileName,
  sortOrder: document.sortOrder,
  // Story 15.7. When the connector attached it (the chip's KI/AI badge); `null` for an app upload.
  aiChangedAt: document.aiChangedAt ? document.aiChangedAt.toISOString() : null,
});

export const toItemImageWire = (image: DayPlanItemImageDetail) => ({
  id: image.id,
  dayPlanItemId: image.dayPlanItemId,
  imageUrl: image.imageUrl,
  sortOrder: image.sortOrder,
  // Story 15.7. When the connector attached it; the marker undo restores (thumbnails show no badge).
  aiChangedAt: image.aiChangedAt ? image.aiChangedAt.toISOString() : null,
});

export const toItemDocumentWire = (document: DayPlanItemDocumentDetail) => ({
  id: document.id,
  dayPlanItemId: document.dayPlanItemId,
  documentUrl: document.documentUrl,
  fileName: document.fileName,
  sortOrder: document.sortOrder,
  // Story 15.7. When the connector attached it (the chip's KI/AI badge); `null` for an app upload.
  aiChangedAt: document.aiChangedAt ? document.aiChangedAt.toISOString() : null,
});

export type StayImageWire = ReturnType<typeof toStayImageWire>;
export type StayDocumentWire = ReturnType<typeof toStayDocumentWire>;
export type ItemImageWire = ReturnType<typeof toItemImageWire>;
export type ItemDocumentWire = ReturnType<typeof toItemDocumentWire>;
