import type { ParkedDayPlanItemDetail } from "@/lib/repositories/bucketListRepo";

/** A bucket list entry as JSON, shared by `bucket-list-items` and the offline bundle (Story 17.1). */
export const toBucketListItemWire = (item: ParkedDayPlanItemDetail) => ({
  ...item,
  createdAt: item.createdAt.toISOString(),
  updatedAt: item.updatedAt.toISOString(),
  aiChangedAt: item.aiChangedAt?.toISOString() ?? null,
});

export type BucketListItemWire = ReturnType<typeof toBucketListItemWire>;
