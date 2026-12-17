import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCopyReader } from "@/lib/offline/copyReader";
import { isConnectionPoor, liveReader, resetConnectionMonitor, subscribeToConnection } from "@/lib/offline/connectionMonitor";
import { offlineBundle } from "./helpers/offlineFixtures";

/** Story 17.1. Reads answered from the copy, and the watch on the live ones (AC 5, 7, 8). */

const bundle = offlineBundle();
const viewer = offlineBundle({ tripId: "trip-2", role: "viewer" });
const reader = createCopyReader([
  { bundle, language: "de" },
  { bundle: viewer, language: "de" },
]);
const read = async (path: string, init?: RequestInit) => {
  const response = await reader(path, init);
  return { status: response.status, ok: response.ok, body: (await response.json()) as { data: unknown; error: { code: string } | null } };
};

describe("createCopyReader", () => {
  const day = "tripDayId=day-1";
  const stay = `${day}&accommodationId=stay-1`;

  it.each([
    ["/api/trips", { totalCount: 2, trips: [bundle.summary, viewer.summary] }],
    ["/api/trips/trip-1", bundle.trip],
    ["/api/trips/trip-1/packing-items", bundle.packing],
    ["/api/trips/trip-1/bucket-list-items", bundle.bucketList],
    [`/api/trips/trip-1/accommodations/images?${stay}`, { images: bundle.media["day-1"].stay!.images }],
    [`/api/trips/trip-1/accommodations/documents?${stay}`, { documents: bundle.media["day-1"].stay!.documents }],
    [`/api/trips/trip-1/day-plan-items/images?${day}`, { images: bundle.media["day-1"].items.images }],
    [`/api/trips/trip-1/day-plan-items/documents?${day}`, { documents: bundle.media["day-1"].items.documents }],
  ])("answers %s from the copy", async (path, data) => {
    expect(await read(path, { method: "GET", cache: "no-store" })).toEqual({ status: 200, ok: true, body: { data, error: null } });
  });

  it.each([
    "/api/trips/trip-2/bucket-list-items",
    "/api/trips/trip-1/accommodations/images?tripDayId=day-1&accommodationId=stay-9",
    "/api/trips/trip-1/accommodations/images?tripDayId=day-2&accommodationId=stay-1",
    "/api/trips/trip-1/day-plan-items/images?tripDayId=constructor",
    "/api/trips/trip-1/day-plan-items/images?tripDayId=day-1&dayPlanItemId=item-1",
    "/api/trips/trip-1/days/day-1/route",
    "/api/trips/trip-1/ai-changes",
    "/api/trips/unknown",
    "/api/trips/%E0%A4%A",
    "/api/exchange-rates",
  ])("answers %s with offline_unavailable", async (path) => {
    expect(await read(path)).toMatchObject({ status: 503, ok: false, body: { data: null, error: { code: "offline_unavailable" } } });
  });

  it("refuses a write", async () => {
    expect(await read("/api/trips/trip-1", { method: "PATCH" })).toMatchObject({ status: 503 });
  });
});

describe("the live reader", () => {
  const fetchMock = vi.fn<(...args: unknown[]) => Promise<Response>>();
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", fetchMock.mockReset());
    resetConnectionMonitor();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("passes the arguments on unchanged", async () => {
    const response = new Response("{}");
    fetchMock.mockResolvedValue(response);
    const init = { method: "GET" };
    expect(await liveReader("/a", init)).toBe(response);
    await liveReader("/b");
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock.mock.calls).toEqual([["/a", init], ["/b"]]);
    expect(isConnectionPoor()).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("is poor after five seconds of silence and clear with the answer", async () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToConnection(listener);
    let respond: (response: Response) => void = () => undefined;
    fetchMock.mockImplementation(() => new Promise((resolve) => (respond = resolve)));
    void liveReader("/a");
    await vi.advanceTimersByTimeAsync(4900);
    expect(isConnectionPoor()).toBe(false);
    await vi.advanceTimersByTimeAsync(200);
    expect(isConnectionPoor()).toBe(true);
    respond(new Response("{}"));
    await vi.advanceTimersByTimeAsync(0);
    expect(isConnectionPoor()).toBe(false);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  /** An answer whose headers are here and whose body is under the test's control. */
  const openAnswer = () => {
    let body!: ReadableStreamDefaultController<Uint8Array>;
    const response = new Response(new ReadableStream<Uint8Array>({ start: (controller) => void (body = controller) }));
    return { response, body };
  };

  it("counts a read as arrived with its body, not with its headers", async () => {
    const stalled = openAnswer();
    fetchMock.mockResolvedValueOnce(stalled.response);
    const page = (await liveReader("/a")).text();
    await vi.advanceTimersByTimeAsync(5100);
    expect(isConnectionPoor()).toBe(true);
    stalled.body.enqueue(new TextEncoder().encode("late"));
    stalled.body.close();
    expect(await page).toBe("late");
    await vi.advanceTimersByTimeAsync(0);
    expect(isConnectionPoor()).toBe(false);

    const broken = openAnswer();
    fetchMock.mockResolvedValueOnce(broken.response);
    const lost = (await liveReader("/a")).text();
    broken.body.error(new TypeError("connection lost"));
    await expect(lost).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(0);
    expect(isConnectionPoor()).toBe(true);
  });

  it("stays poor while the slow read is still missing, whatever else arrives", async () => {
    fetchMock.mockImplementationOnce(() => new Promise(() => undefined));
    void liveReader("/trip");
    await vi.advanceTimersByTimeAsync(5100);
    fetchMock.mockResolvedValueOnce(new Response("{}"));
    await liveReader("/packing");
    await vi.advanceTimersByTimeAsync(0);
    expect(isConnectionPoor()).toBe(true);
  });

  it("ignores what a previous page's reads do after the move to the next page", async () => {
    let reject: (error: Error) => void = () => undefined;
    fetchMock.mockImplementationOnce(() => new Promise((_, fail) => (reject = fail)));
    const left = liveReader("/a").catch(() => undefined);
    resetConnectionMonitor();
    await vi.advanceTimersByTimeAsync(5100);
    expect(isConnectionPoor()).toBe(false);
    reject(new TypeError("offline"));
    await left;
    await vi.advanceTimersByTimeAsync(0);
    expect(isConnectionPoor()).toBe(false);
  });

  it("is poor after a failure or a server error, not after a 404 or a read the page gave up", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await expect(liveReader("/a")).rejects.toThrow();
    expect(isConnectionPoor()).toBe(true);
    fetchMock.mockResolvedValueOnce(new Response("", { status: 404 }));
    await liveReader("/a");
    await vi.advanceTimersByTimeAsync(0);
    expect(isConnectionPoor()).toBe(false);
    fetchMock.mockResolvedValueOnce(new Response("", { status: 500 }));
    await liveReader("/a");
    expect(isConnectionPoor()).toBe(true);
    resetConnectionMonitor();
    fetchMock.mockRejectedValueOnce(new DOMException("gone", "AbortError"));
    await expect(liveReader("/a")).rejects.toThrow();
    expect(isConnectionPoor()).toBe(false);
  });
});
