import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "@/app/api/trips/[id]/offline/route";
import { GET as GET_TRIPS } from "@/app/api/trips/route";
import { GET as GET_TRIP } from "@/app/api/trips/[id]/route";
import { GET as GET_PACKING } from "@/app/api/trips/[id]/packing-items/route";
import { GET as GET_BUCKET } from "@/app/api/trips/[id]/bucket-list-items/route";
import { GET as GET_STAY_IMAGES } from "@/app/api/trips/[id]/accommodations/images/route";
import { GET as GET_STAY_DOCUMENTS } from "@/app/api/trips/[id]/accommodations/documents/route";
import { GET as GET_ITEM_IMAGES } from "@/app/api/trips/[id]/day-plan-items/images/route";
import { GET as GET_ITEM_DOCUMENTS } from "@/app/api/trips/[id]/day-plan-items/documents/route";
import { createSessionJwt } from "@/lib/auth/jwt";
import { prisma } from "@/lib/db/prisma";
import type { TripOfflineBundle } from "@/lib/offline/tripBundle";
import * as packingListRepo from "@/lib/repositories/packingListRepo";
import { TRIPS_LIST_LIMIT } from "@/lib/repositories/tripRepo";
import { routeContext } from "./helpers/routeContext";

/** Story 17.1 (FR62). `GET /api/trips/[id]/offline`: one answer with every read the offline pages need. */

type Envelope<T> = { data: T | null; error: { code: string } | null };
type Handler = (request: NextRequest, context: { params: Promise<{ id?: string }> }) => Promise<Response>;

const DOC = JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Plan" }] }] });

const get = (path: string, session?: string) =>
  new NextRequest(`http://localhost${path}`, { headers: session ? { cookie: `session=${session}` } : {} });

const read = async (handler: Handler, tripId: string, path: string, session: string) => {
  const response = await handler(get(`/api/trips/${tripId}${path}`, session), routeContext(tripId));
  const body = (await response.json()) as Envelope<Record<string, unknown>>;
  return { status: response.status, data: body.data };
};

const offline = async (tripId: string, session?: string) => {
  const response = await GET(get(`/api/trips/${tripId}/offline`, session), routeContext(tripId));
  const text = await response.text();
  return { response, text, body: JSON.parse(text) as Envelope<TripOfflineBundle> };
};

let counter = 0;
const createUser = (label: string) =>
  prisma.user.create({
    data: { email: `offline-${label}-${counter++}@example.com`, passwordHash: "x", role: "OWNER", mustChangePassword: false },
  });

const setup = async () => {
  const [owner, contributor, viewer, stranger] = await Promise.all(
    ["owner", "contributor", "viewer", "stranger"].map(createUser),
  );
  const trip = await prisma.trip.create({
    data: {
      userId: owner.id,
      name: "Iceland",
      startDate: new Date("2027-06-01T00:00:00.000Z"),
      endDate: new Date("2027-06-02T00:00:00.000Z"),
      startLocationLabel: "Hamburg",
      startLocationLat: 53.5,
      startLocationLng: 10,
      members: {
        create: [
          { userId: contributor.id, role: "CONTRIBUTOR" },
          { userId: viewer.id, role: "VIEWER" },
        ],
      },
    },
  });
  const day1 = await prisma.tripDay.create({
    data: { tripId: trip.id, dayIndex: 1, date: new Date("2027-06-01T00:00:00.000Z"), note: "Arrival" },
  });
  // Day 2 has neither a stay nor an activity.
  const day2 = await prisma.tripDay.create({ data: { tripId: trip.id, dayIndex: 2, date: new Date("2027-06-02T00:00:00.000Z") } });
  const stay = await prisma.accommodation.create({
    data: {
      tripDayId: day1.id,
      name: "Harbour Hotel",
      costCents: 12000,
      images: { create: { imageUrl: "/uploads/stay.jpg", sortOrder: 1 } },
      documents: { create: { documentUrl: "/uploads/stay.pdf", fileName: "Voucher.pdf", sortOrder: 1 } },
    },
  });
  const item = await prisma.dayPlanItem.create({
    data: {
      tripId: trip.id,
      tripDayId: day1.id,
      title: "Museum",
      contentJson: DOC,
      costCents: 900,
      images: { create: { imageUrl: "/uploads/item.jpg", sortOrder: 1 } },
      documents: { create: { documentUrl: "/uploads/item.pdf", fileName: "Ticket.pdf", sortOrder: 1 } },
    },
  });
  await prisma.travelSegment.create({
    data: {
      tripDayId: day1.id,
      fromItemType: "ACCOMMODATION",
      fromItemId: stay.id,
      toItemType: "DAY_PLAN_ITEM",
      toItemId: item.id,
      transportType: "CAR",
      durationMinutes: 20,
      distanceKm: 12.5,
    },
  });
  await prisma.dayPlanItem.create({ data: { tripId: trip.id, title: "Secret hot spring", contentJson: DOC, scheduleMode: "FLEXIBLE" } });
  await prisma.packingItem.create({
    data: { tripId: trip.id, name: "Passport", nameKey: "passport", packed: true, days: { create: { tripDayId: day1.id } } },
  });
  const token = (user: { id: string }, mustChangePassword = false) =>
    createSessionJwt({ sub: user.id, role: "OWNER", mustChangePassword });
  return {
    trip,
    day1,
    day2,
    stay,
    users: { owner, contributor, viewer },
    owner: await token(owner),
    contributor: await token(contributor),
    viewer: await token(viewer),
    stranger: await token(stranger),
    pending: await token(owner, true),
  };
};

beforeEach(async () => {
  vi.restoreAllMocks();
  await prisma.trip.deleteMany();
  await prisma.user.deleteMany();
});

describe("GET /api/trips/[id]/offline", () => {
  it("is guarded like the trip read", async () => {
    const ctx = await setup();

    expect((await offline(ctx.trip.id)).response.status).toBe(401);

    const pending = await offline(ctx.trip.id, ctx.pending);
    expect(pending.response.status).toBe(403);
    expect(pending.body.error?.code).toBe("password_change_required");

    for (const tripId of [ctx.trip.id, "no-such-trip"]) {
      const refused = await offline(tripId, ctx.stranger);
      expect(refused.response.status).toBe(404);
      expect(refused.body).toMatchObject({ data: null, error: { code: "not_found" } });
    }
  });

  it.each(["owner", "contributor", "viewer"] as const)("gives the %s exactly what the existing routes answer", async (role) => {
    const ctx = await setup();
    const session = ctx[role];
    const tripId = ctx.trip.id;

    const { response, body, text } = await offline(tripId, session);
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    const bundle = body.data!;

    expect(bundle.formatVersion).toBe(1);
    expect(bundle.accountId).toBe(ctx.users[role].id);
    expect(Math.abs(Date.now() - Date.parse(bundle.generatedAt))).toBeLessThan(60_000);

    expect(bundle.trip).toEqual((await read(GET_TRIP, tripId, "", session)).data);
    expect(bundle.trip.trip.accessRole).toBe(role);
    expect(bundle.trip.days).toHaveLength(2);
    expect(bundle.trip.days[0].travelSegments).toHaveLength(1);
    expect(bundle.packing).toEqual((await read(GET_PACKING, tripId, "/packing-items", session)).data);
    expect(bundle.packing.items).toHaveLength(1);

    const list = (await (await GET_TRIPS(get("/api/trips", session))).json()) as Envelope<{ trips: unknown[] }>;
    expect(list.data!.trips).toEqual([bundle.summary]);

    const bucket = await read(GET_BUCKET, tripId, "/bucket-list-items", session);
    if (role === "viewer") {
      expect(bucket.status).toBe(403);
      expect(bundle.bucketList).toBeNull();
      expect(text).not.toContain("Secret hot spring");
    } else {
      expect(bundle.bucketList).toEqual(bucket.data);
      expect(bundle.bucketList!.items).toHaveLength(1);
    }

    expect(Object.keys(bundle.media).sort()).toEqual([ctx.day1.id, ctx.day2.id].sort());
    const day = `tripDayId=${ctx.day1.id}`;
    const stay = `${day}&accommodationId=${ctx.stay.id}`;
    const media = bundle.media[ctx.day1.id];
    expect({ images: media.stay!.images }).toEqual((await read(GET_STAY_IMAGES, tripId, `/accommodations/images?${stay}`, session)).data);
    expect({ documents: media.stay!.documents }).toEqual(
      (await read(GET_STAY_DOCUMENTS, tripId, `/accommodations/documents?${stay}`, session)).data,
    );
    expect({ images: media.items.images }).toEqual((await read(GET_ITEM_IMAGES, tripId, `/day-plan-items/images?${day}`, session)).data);
    expect({ documents: media.items.documents }).toEqual(
      (await read(GET_ITEM_DOCUMENTS, tripId, `/day-plan-items/documents?${day}`, session)).data,
    );
    expect(media.stay!.documents[0].fileName).toBe("Voucher.pdf");
    expect(media.items.documents[0].fileName).toBe("Ticket.pdf");
  });

  it("answers a day without a stay with empty lists", async () => {
    const ctx = await setup();
    const { body } = await offline(ctx.trip.id, ctx.owner);
    expect(body.data!.media[ctx.day2.id]).toEqual({ stay: null, items: { images: [], documents: [] } });
  });

  it("includes the summary of a trip the capped trips list no longer shows", async () => {
    const ctx = await setup();
    await prisma.trip.createMany({
      data: Array.from({ length: TRIPS_LIST_LIMIT }, (_, index) => ({
        userId: ctx.users.owner.id,
        name: `Later ${index}`,
        startDate: new Date("2028-01-01T00:00:00.000Z"),
        endDate: new Date("2028-01-01T00:00:00.000Z"),
      })),
    });
    const list = (await (await GET_TRIPS(get("/api/trips", ctx.owner))).json()) as Envelope<{ trips: { id: string }[] }>;
    expect(list.data!.trips.some((trip) => trip.id === ctx.trip.id)).toBe(false);

    const { response, body } = await offline(ctx.trip.id, ctx.owner);
    expect(response.status).toBe(200);
    expect(body.data!.summary).toMatchObject({ id: ctx.trip.id, startLocationLabel: "Hamburg", dayCount: 2, openDayCount: 1 });
  });

  it("answers 500 instead of a bundle with a part missing", async () => {
    const ctx = await setup();
    vi.spyOn(packingListRepo, "listPackingItemsForTrip").mockResolvedValue(null);
    const { response, body } = await offline(ctx.trip.id, ctx.owner);
    expect(response.status).toBe(500);
    expect(body).toMatchObject({ data: null, error: { code: "server_error" } });
  });
});
