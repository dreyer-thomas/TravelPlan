import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/trips/[id]/offline/route";
import { GET as GET_UPLOAD } from "@/app/uploads/[...path]/route";
import { createSessionJwt } from "@/lib/auth/jwt";
import { prisma } from "@/lib/db/prisma";
import type { TripOfflineBundle } from "@/lib/offline/tripBundle";
import { getMediaRoot, getTripsUploadRoot } from "@/lib/trips/uploadPaths";
import { routeContext } from "./helpers/routeContext";

/** Story 17.2 (AC 2). The file list in `GET /api/trips/[id]/offline`. */

const DOC = JSON.stringify({ type: "doc", content: [] });

const writeUpload = async (url: string, bytes: number) => {
  const file = path.join(getMediaRoot(), url);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, Buffer.alloc(bytes, 7));
};

const request = (address: string, session?: string) =>
  new NextRequest(`http://localhost${address}`, { headers: session ? { cookie: `session=${session}` } : {} });

const offline = async (tripId: string, session?: string) => {
  const response = await GET(request(`/api/trips/${tripId}/offline`, session), routeContext(tripId));
  const text = await response.text();
  return { status: response.status, text, bundle: (JSON.parse(text) as { data: TripOfflineBundle | null }).data };
};

const setup = async () => {
  const [owner, contributor, viewer, stranger] = await Promise.all(
    ["owner", "contributor", "viewer", "stranger"].map((label) =>
      prisma.user.create({
        data: { email: `files-${label}@example.com`, passwordHash: "x", role: "OWNER", mustChangePassword: false },
      }),
    ),
  );
  const trip = await prisma.trip.create({
    data: {
      userId: owner.id,
      name: "Iceland",
      startDate: new Date("2027-06-01T00:00:00.000Z"),
      endDate: new Date("2027-06-01T00:00:00.000Z"),
      members: { create: [{ userId: contributor.id, role: "CONTRIBUTOR" }, { userId: viewer.id, role: "VIEWER" }] },
    },
  });
  const at = (file: string) => `/uploads/trips/${trip.id}/${file}`;
  await prisma.trip.update({ where: { id: trip.id }, data: { heroImageUrl: at("hero.jpg") } });
  const day = await prisma.tripDay.create({
    data: { tripId: trip.id, dayIndex: 1, date: new Date("2027-06-01T00:00:00.000Z"), imageUrl: at("days/d/day.png") },
  });
  const stay = await prisma.accommodation.create({
    data: {
      tripDayId: day.id,
      name: "Hotel",
      images: { create: { imageUrl: at("stay.jpg"), sortOrder: 1 } },
      documents: { create: { documentUrl: at("stay.pdf"), fileName: "Voucher.pdf", sortOrder: 1 } },
    },
  });
  const item = await prisma.dayPlanItem.create({
    data: {
      tripId: trip.id,
      tripDayId: day.id,
      title: "Museum",
      contentJson: DOC,
      images: { create: { imageUrl: at("item.jpg"), sortOrder: 1 } },
      documents: { create: { documentUrl: at("item.pdf"), fileName: "Ticket.pdf", sortOrder: 1 } },
    },
  });
  await prisma.dayPlanItem.create({
    data: {
      tripId: trip.id,
      title: "Hot spring",
      contentJson: DOC,
      scheduleMode: "FLEXIBLE",
      images: { create: { imageUrl: at("parked/idea.jpg"), sortOrder: 1 } },
      documents: { create: { documentUrl: at("parked/idea.pdf"), fileName: "Idea.pdf", sortOrder: 1 } },
    },
  });
  const sizes: Record<string, number> = {
    "hero.jpg": 11,
    "days/d/day.png": 12,
    "stay.jpg": 13,
    "stay.pdf": 14,
    "item.jpg": 15,
    "item.pdf": 16,
    "parked/idea.jpg": 17,
    "parked/idea.pdf": 18,
  };
  for (const [file, bytes] of Object.entries(sizes)) await writeUpload(at(file), bytes);
  const token = (user: { id: string }) => createSessionJwt({ sub: user.id, role: "OWNER", mustChangePassword: false });
  return {
    trip, day, stay, item, at,
    owner: await token(owner),
    contributor: await token(contributor),
    viewer: await token(viewer),
    stranger: await token(stranger),
  };
};

const pathsOf = (bundle: TripOfflineBundle | null) => (bundle?.files ?? []).map((file) => file.path).sort();

beforeEach(async () => {
  vi.restoreAllMocks();
  await prisma.trip.deleteMany();
  await prisma.user.deleteMany();
  await fs.rm(getTripsUploadRoot(), { recursive: true, force: true });
});

describe("the file list of the offline copy", () => {
  it.each(["owner", "contributor", "viewer"] as const)("gives the %s every file their offline pages show, with its size", async (role) => {
    const ctx = await setup();
    const { bundle, text } = await offline(ctx.trip.id, ctx[role]);
    const expected = [
      { path: ctx.at("stay.pdf"), kind: "document", bytes: 14 },
      { path: ctx.at("item.pdf"), kind: "document", bytes: 16 },
      { path: ctx.at("hero.jpg"), kind: "photo", bytes: 11 },
      { path: ctx.at("days/d/day.png"), kind: "photo", bytes: 12 },
      { path: ctx.at("stay.jpg"), kind: "photo", bytes: 13 },
      { path: ctx.at("item.jpg"), kind: "photo", bytes: 15 },
      ...(role === "viewer" ? [] : [{ path: ctx.at("parked/idea.jpg"), kind: "photo", bytes: 17 }]),
    ];
    const listed = bundle!.files!.map(({ path: address, kind, bytes }) => ({ path: address, kind, bytes }));
    expect(listed).toHaveLength(expected.length);
    expect(listed).toEqual(expect.arrayContaining(expected));
    expect(bundle!.formatVersion).toBe(1);
    // D2: documents of bucket-list entries cannot be opened offline.
    expect(text).not.toContain("idea.pdf");
    if (role === "viewer") expect(text).not.toContain("parked/");
  });

  it("is not given to anybody else", async () => {
    const ctx = await setup();
    const refused = await offline(ctx.trip.id, ctx.stranger);
    expect(refused.status).toBe(404);
    expect(refused.text).not.toContain("/uploads");
    expect((await offline(ctx.trip.id)).status).toBe(401);
  });

  it("names size and version exactly as /uploads answers them", async () => {
    const ctx = await setup();
    const { bundle } = await offline(ctx.trip.id, ctx.owner);
    for (const file of bundle!.files!) {
      const segments = file.path.replace("/uploads/", "").split("/");
      const answer = await GET_UPLOAD(request(file.path, ctx.owner), { params: Promise.resolve({ path: segments }) });
      expect(answer.status).toBe(200);
      expect(answer.headers.get("etag")).toBe(file.version);
      expect((await answer.arrayBuffer()).byteLength).toBe(file.bytes);
    }
  });

  it("changes the version with a file replaced under the same address", async () => {
    const ctx = await setup();
    const versionOf = async () =>
      (await offline(ctx.trip.id, ctx.owner)).bundle!.files!.find((file) => file.path === ctx.at("hero.jpg"))!.version;
    const before = await versionOf();
    await fs.utimes(path.join(getMediaRoot(), ctx.at("hero.jpg")), new Date(), new Date(Date.now() + 5000));
    expect(await versionOf()).not.toBe(before);
  });

  it("leaves out a missing file, a folder and an external address, without failing or logging", async () => {
    const ctx = await setup();
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await fs.rm(path.join(getMediaRoot(), ctx.at("item.pdf")));
    await fs.mkdir(path.join(getMediaRoot(), ctx.at("folder.jpg")));
    await prisma.trip.update({ where: { id: ctx.trip.id }, data: { heroImageUrl: "https://photos.example/a.jpg" } });
    await prisma.tripDay.update({ where: { id: ctx.day.id }, data: { imageUrl: ctx.at("folder.jpg") } });
    const { status, bundle } = await offline(ctx.trip.id, ctx.viewer);
    expect(status).toBe(200);
    expect(pathsOf(bundle)).toEqual(["item.jpg", "stay.jpg", "stay.pdf"].map(ctx.at).sort());
    expect(log).not.toHaveBeenCalled();
    // Still named by the plan, so a device that has it keeps it. A folder and an external address are no files.
    expect(bundle!.filesUnavailable).toEqual([{ path: ctx.at("item.pdf"), kind: "document" }]);
  });

  it.each([
    ["the media folder is not there", async (root: string) => fs.rename(root, `${root}-away`), async (root: string) => fs.rename(`${root}-away`, root)],
    [
      "the disk fails",
      async () => void vi.spyOn(fs, "stat").mockRejectedValue(Object.assign(new Error("EIO"), { code: "EIO" })),
      async () => void vi.restoreAllMocks(),
    ],
  ])("names every file as unavailable while %s", async (_name, breakIt, repair) => {
    const ctx = await setup();
    const all = pathsOf((await offline(ctx.trip.id, ctx.viewer)).bundle);
    await breakIt(getTripsUploadRoot());
    const { status, bundle, text } = await offline(ctx.trip.id, ctx.viewer).finally(() => repair(getTripsUploadRoot()));
    expect(status).toBe(200);
    expect(bundle!.files).toEqual([]);
    expect(bundle!.filesUnavailable!.map((file) => file.path).sort()).toEqual(all);
    expect(text).not.toContain("parked/");
  });

  it("leaves out files of another trip, also through a symlink, and logs that without the trip's contents", async () => {
    const ctx = await setup();
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await writeUpload("/uploads/trips/other/secret.jpg", 9);
    await prisma.trip.update({ where: { id: ctx.trip.id }, data: { heroImageUrl: "/uploads/trips/other/secret.jpg" } });
    await prisma.tripDay.update({ where: { id: ctx.day.id }, data: { imageUrl: ctx.at("link.jpg") } });
    await fs.symlink(path.join(getMediaRoot(), "/uploads/trips/other/secret.jpg"), path.join(getMediaRoot(), ctx.at("link.jpg")));
    const { bundle } = await offline(ctx.trip.id, ctx.viewer);
    expect(pathsOf(bundle)).toEqual(["item.jpg", "item.pdf", "stay.jpg", "stay.pdf"].map(ctx.at).sort());
    expect(log).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/secret|link\.jpg|Iceland/);
  });

  it("leaves out an address the browser would ask for differently", async () => {
    const ctx = await setup();
    await writeUpload(ctx.at("a b.jpg"), 5);
    await prisma.trip.update({ where: { id: ctx.trip.id }, data: { heroImageUrl: ctx.at("a b.jpg") } });
    await prisma.tripDay.update({ where: { id: ctx.day.id }, data: { imageUrl: ctx.at("x/../stay.jpg") } });
    expect(pathsOf((await offline(ctx.trip.id, ctx.viewer)).bundle)).toEqual(
      ["item.jpg", "item.pdf", "stay.jpg", "stay.pdf"].map(ctx.at).sort(),
    );
  });

  it("lists each file once, as a document if it is both", async () => {
    const ctx = await setup();
    await prisma.trip.update({ where: { id: ctx.trip.id }, data: { heroImageUrl: ctx.at("stay.pdf") } });
    await prisma.tripDay.update({ where: { id: ctx.day.id }, data: { imageUrl: ctx.at("stay.jpg") } });
    const files = (await offline(ctx.trip.id, ctx.viewer)).bundle!.files!;
    expect(files.filter((file) => file.path === ctx.at("stay.pdf"))).toMatchObject([{ kind: "document" }]);
    expect(files.filter((file) => file.path === ctx.at("stay.jpg"))).toHaveLength(1);
  });
});
