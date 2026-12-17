import { vi } from "vitest";
import type { TripAccessRole } from "@/lib/auth/tripAccessRole";
import type { OfflineFile, TripOfflineBundle } from "@/lib/offline/tripBundle";

/** Story 17.1. A two-day trip as `GET /api/trips/[id]/offline` answers it, and a fake service worker container. */

const doc = (text: string, image = false) =>
  JSON.stringify({
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text }] },
      ...(image ? [{ type: "image", attrs: { src: "https://photos.example/inline.jpg", alt: "Inline map" } }] : []),
    ],
  });

/** Story 17.2. The files of that trip, in the order they are downloaded. Each has its own size. */
export const offlineFiles = (tripId = "trip-1", role: TripAccessRole = "owner"): OfflineFile[] => {
  const file = (name: string, kind: OfflineFile["kind"], bytes: number): OfflineFile => ({
    path: `/uploads/trips/${tripId}/${name}`,
    kind,
    bytes,
    version: `W/"${name}-1"`,
  });
  return [
    file("v.pdf", "document", 20),
    file("t.pdf", "document", 30),
    file("hero.jpg", "photo", 40),
    file("day-1.jpg", "photo", 50),
    file("stay.jpg", "photo", 60),
    file("item.jpg", "photo", 70),
    ...(role === "viewer" ? [] : [file("idea.jpg", "photo", 80)]),
  ];
};

type BundleOptions = { tripId?: string; name?: string; role?: TripAccessRole; accountId?: string; generatedAt?: string };

export const offlineBundle = ({
  tripId = "trip-1",
  name = "Iceland",
  role = "owner",
  accountId = "user-1",
  generatedAt = "2026-12-17T08:30:00.000Z",
}: BundleOptions = {}): TripOfflineBundle => {
  const noCost = { costOriginalAmount: null, costCurrency: null, costRate: null, costRateDate: null, payments: [] };
  return {
    formatVersion: 1,
    generatedAt,
    accountId,
    summary: {
      id: tripId,
      name,
      accessRole: role,
      startDate: "2027-06-01T00:00:00.000Z",
      endDate: "2027-06-02T00:00:00.000Z",
      dayCount: 2,
      heroImageUrl: `/uploads/trips/${tripId}/hero.jpg`,
      updatedAt: "2026-12-01T00:00:00.000Z",
      openDayCount: 1,
      planItemCount: 2,
      plannedCostTotal: 13900,
      startLocationLabel: "Hamburg",
      destinationLocationLabel: "Reykjavik",
    },
    trip: {
      trip: {
        id: tripId,
        name,
        currentUserId: accountId,
        accessRole: role,
        startDate: "2027-06-01T00:00:00.000Z",
        endDate: "2027-06-02T00:00:00.000Z",
        dayCount: 2,
        plannedCostTotal: 13900,
        accommodationCostTotalCents: 12000,
        heroImageUrl: `/uploads/trips/${tripId}/hero.jpg`,
        updatedAt: "2026-12-01T00:00:00.000Z",
        packing: { total: 1, packed: 0, notNeeded: 0 },
      },
      days: [
        {
          id: "day-1",
          date: "2027-06-01T00:00:00.000Z",
          dayIndex: 1,
          imageUrl: `/uploads/trips/${tripId}/day-1.jpg`,
          note: "Arrival",
          updatedAt: "2026-12-01T00:00:00.000Z",
          aiChangedAt: null,
          plannedCostSubtotal: 13900,
          missingAccommodation: false,
          missingPlan: false,
          planConflicts: [],
          accommodation: {
            id: "stay-1",
            name: "Harbour Hotel",
            notes: "Ring the bell",
            status: "booked",
            costCents: 12000,
            ...noCost,
            link: "https://hotel.example",
            checkInTime: "15:00",
            checkOutTime: "10:00",
            location: { lat: 64.15, lng: -21.94, label: "Old Harbour" },
            aiChangedAt: null,
          },
          dayPlanItems: [
            {
              id: "item-1",
              title: "Museum visit",
              fromTime: "09:00",
              toTime: "10:00",
              createdAt: "2026-12-01T00:00:00.000Z",
              scheduleMode: "FIXED",
              durationMinutes: 60,
              sortOrder: 1,
              contentJson: doc("Bring the tickets", true),
              costCents: 1900,
              ...noCost,
              linkUrl: "https://museum.example",
              location: { lat: 64.14, lng: -21.92, label: "Museum Street 1" },
              aiChangedAt: null,
            },
            {
              id: "item-2",
              title: "Harbour walk",
              fromTime: "11:00",
              toTime: "12:00",
              createdAt: "2026-12-01T00:01:00.000Z",
              scheduleMode: "FIXED",
              durationMinutes: 60,
              sortOrder: 2,
              contentJson: doc("Along the quay"),
              costCents: null,
              ...noCost,
              linkUrl: null,
              location: null,
              aiChangedAt: null,
            },
          ],
          travelSegments: [
            {
              id: "leg-1",
              fromItemType: "dayPlanItem",
              fromItemId: "item-1",
              toItemType: "dayPlanItem",
              toItemId: "item-2",
              transportType: "car",
              durationMinutes: 25,
              distanceKm: 12.5,
              linkUrl: null,
              aiChangedAt: null,
            },
          ],
        },
        {
          id: "day-2",
          date: "2027-06-02T00:00:00.000Z",
          dayIndex: 2,
          imageUrl: null,
          note: "Departure",
          updatedAt: "2026-12-01T00:00:00.000Z",
          aiChangedAt: null,
          plannedCostSubtotal: 0,
          missingAccommodation: true,
          missingPlan: true,
          planConflicts: [],
          accommodation: null,
          dayPlanItems: [],
          travelSegments: [],
        },
      ],
    },
    packing: {
      accessRole: role,
      items: [
        {
          id: "pack-1",
          name: "Passport",
          category: "Documents",
          packed: false,
          notNeeded: false,
          tags: ["hand luggage"],
          dayCount: 1,
          days: [{ id: "day-1", dayIndex: 1, date: "2027-06-01T00:00:00.000Z" }],
          createdAt: "2026-12-01T00:00:00.000Z",
          updatedAt: "2026-12-01T00:00:00.000Z",
          aiChangedAt: null,
        },
      ],
    },
    bucketList:
      role === "viewer"
        ? null
        : {
            items: [
              {
                id: "idea-1",
                tripId,
                title: "Secret hot spring",
                contentJson: doc("Ask at the desk"),
                durationMinutes: 60,
                costCents: null,
                ...noCost,
                linkUrl: null,
                location: null,
                firstImageUrl: `/uploads/trips/${tripId}/idea.jpg`,
                createdAt: "2026-12-01T00:00:00.000Z",
                updatedAt: "2026-12-01T00:00:00.000Z",
                aiChangedAt: null,
              },
            ],
          },
    media: {
      "day-1": {
        stay: {
          images: [{ id: "si", accommodationId: "stay-1", imageUrl: `/uploads/trips/${tripId}/stay.jpg`, sortOrder: 1, aiChangedAt: null }],
          documents: [
            { id: "sd", accommodationId: "stay-1", documentUrl: `/uploads/trips/${tripId}/v.pdf`, fileName: "Voucher.pdf", sortOrder: 1, aiChangedAt: null },
          ],
        },
        items: {
          images: [{ id: "ii", dayPlanItemId: "item-1", imageUrl: `/uploads/trips/${tripId}/item.jpg`, sortOrder: 1, aiChangedAt: null }],
          documents: [
            { id: "id", dayPlanItemId: "item-1", documentUrl: `/uploads/trips/${tripId}/t.pdf`, fileName: "Ticket.pdf", sortOrder: 1, aiChangedAt: null },
          ],
        },
      },
      "day-2": { stay: null, items: { images: [], documents: [] } },
    },
    files: offlineFiles(tripId, role),
  };
};

/** `navigator.serviceWorker` with one worker whose install succeeds, or fails for a reason. */
export const stubServiceWorker = () => {
  const state = {
    registered: false,
    installFails: null as null | "network" | "storage",
    shellFails: null as null | "network" | "storage",
  };
  const messageListeners = new Set<(event: MessageEvent) => void>();
  const unregister = vi.fn(async () => {
    state.registered = false;
    return true;
  });
  const activeWorker = {
    state: "activated",
    postMessage: (_message: unknown, [port]: [MessagePort]) =>
      port.postMessage(state.shellFails ? { ok: false, reason: state.shellFails } : { ok: true }),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  };
  const registration = { active: activeWorker, installing: null, waiting: null, unregister };
  const container = {
    register: vi.fn(async () => {
      if (state.installFails) {
        const worker = new EventTarget() as EventTarget & { state: string };
        worker.state = "installing";
        setTimeout(() => {
          messageListeners.forEach((listener) =>
            listener({ data: { type: "offline-shell-failed", reason: state.installFails } } as MessageEvent),
          );
          worker.state = "redundant";
          worker.dispatchEvent(new Event("statechange"));
        }, 0);
        return { active: null, installing: worker, waiting: null, unregister };
      }
      state.registered = true;
      return registration;
    }),
    getRegistration: vi.fn(async () => (state.registered ? registration : undefined)),
    addEventListener: (_type: string, listener: (event: MessageEvent) => void) => messageListeners.add(listener),
    removeEventListener: (_type: string, listener: (event: MessageEvent) => void) => messageListeners.delete(listener),
  };
  Object.defineProperty(window.navigator, "serviceWorker", { configurable: true, value: container });
  return { state, container, unregister };
};

export const removeServiceWorkerStub = () => {
  Reflect.deleteProperty(window.navigator, "serviceWorker");
};
