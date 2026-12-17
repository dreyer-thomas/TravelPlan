// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StoredCopy } from "@/lib/offline/tripBundle";
import { MemoryCacheStorage, stubCaches } from "./helpers/memoryCaches";
import { offlineBundle, removeServiceWorkerStub, stubServiceWorker } from "./helpers/offlineFixtures";

/** Story 17.1. Saving, refreshing and deleting the copies (AC 1, 9, 10, 11). */

const TRIPS = "travelplan-offline-trips";
const SHELL = "travelplan-offline-shell-x";
const OLD = "2020-01-01T00:00:00.000Z";

let storage: MemoryCacheStorage;
let worker: ReturnType<typeof stubServiceWorker>;
let store: typeof import("@/lib/offline/copyStore");
let sync: typeof import("@/lib/offline/copySync");

const envelope = (data: unknown) => Response.json({ data, error: null });
const notFound = () => Response.json({ data: null, error: { code: "not_found", message: "x" } }, { status: 404 });
const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();

const deferred = () => {
  let resolve: (response: Response) => void = () => undefined;
  const promise = new Promise<Response>((done) => (resolve = done));
  return { promise, resolve };
};

const save = async (options: Parameters<typeof offlineBundle>[0] = {}) => {
  fetchMock.mockResolvedValueOnce(envelope(offlineBundle(options)));
  expect(await sync.saveTripOffline(options.tripId ?? "trip-1", "de")).toEqual({ ok: true });
  fetchMock.mockClear();
};

const stored = async (tripId = "trip-1"): Promise<StoredCopy | null> => {
  const entry = await store.readCopy(tripId);
  return entry?.state === "ok" ? entry.copy : null;
};

beforeEach(async () => {
  vi.resetModules();
  storage = stubCaches();
  worker = stubServiceWorker();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  store = await import("@/lib/offline/copyStore");
  sync = await import("@/lib/offline/copySync");
});

afterEach(() => {
  removeServiceWorkerStub();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("saving", () => {
  it("registers the worker, fetches once and stores bundle and language", async () => {
    const bundle = offlineBundle();
    fetchMock.mockResolvedValueOnce(envelope(bundle));
    expect(await sync.saveTripOffline("trip-1", "de")).toEqual({ ok: true });

    expect(worker.container.register).toHaveBeenCalledWith("/sw.js", { scope: "/", updateViaCache: "none" });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0][0]).toBe("/api/trips/trip-1/offline");
    expect(await stored()).toEqual({ bundle, language: "de" });
    expect(sync.getSaveState("trip-1")).toEqual({ pending: false, failure: null });
  });

  it("does not start a second save while one is running", async () => {
    const answer = deferred();
    fetchMock.mockReturnValueOnce(answer.promise);
    const first = sync.saveTripOffline("trip-1", "de");
    expect(sync.getSaveState("trip-1").pending).toBe(true);
    expect(await sync.saveTripOffline("trip-1", "de")).toBeNull();
    answer.resolve(envelope(offlineBundle()));
    expect(await first).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it.each([
    ["network", () => Promise.reject(new TypeError("offline"))],
    ["network", async () => new Response('{"data":{"formatVersion":1', { status: 200 })],
    ["unauthorized", async () => new Response("{}", { status: 401 })],
    ["server", async () => new Response("", { status: 500 })],
    ["server", async () => envelope({ ...offlineBundle(), packing: undefined })],
    ["server", async () => envelope(offlineBundle({ tripId: "another-trip" }))],
  ] as const)("reports %s, keeps nothing and removes the worker again", async (reason, answer) => {
    fetchMock.mockImplementationOnce(answer);
    await storage.open(SHELL);
    expect(await sync.saveTripOffline("trip-1", "de")).toEqual({ ok: false, reason });
    expect(await store.listCopies()).toEqual([]);
    expect(worker.unregister).toHaveBeenCalledOnce();
    expect(await storage.keys()).not.toContain(SHELL);
  });

  it.each(["network", "storage"] as const)("reports a failed worker install as %s and fetches nothing", async (reason) => {
    worker.state.installFails = reason;
    expect(await sync.saveTripOffline("trip-1", "de")).toEqual({ ok: false, reason });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not call a trip saved when the shell is missing", async () => {
    worker.state.shellFails = "storage";
    expect(await sync.saveTripOffline("trip-1", "de")).toEqual({ ok: false, reason: "storage" });
    expect(await store.listCopies()).toEqual([]);
  });

  it("reports a full device while writing the copy", async () => {
    fetchMock.mockImplementationOnce(async () => {
      storage.quotaExceeded = true;
      return envelope(offlineBundle());
    });
    expect(await sync.saveTripOffline("trip-1", "de")).toEqual({ ok: false, reason: "storage" });
    expect(await store.listCopies()).toEqual([]);
  });

  it("keeps the worker when a second trip fails", async () => {
    await save();
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    expect(await sync.saveTripOffline("trip-2", "de")).toMatchObject({ ok: false });
    expect(worker.unregister).not.toHaveBeenCalled();
    expect(await stored()).not.toBeNull();
  });

  it("keeps the worker for a save still running when another one fails or the last copy goes", async () => {
    await save({ tripId: "trip-0" });
    const answer = deferred();
    fetchMock.mockReturnValueOnce(answer.promise);
    const saving = sync.saveTripOffline("trip-1", "de");
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    await sync.removeTripCopy("trip-0");
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    expect(await sync.saveTripOffline("trip-2", "de")).toMatchObject({ ok: false });
    expect(worker.unregister).not.toHaveBeenCalled();
    answer.resolve(envelope(offlineBundle()));
    expect(await saving).toEqual({ ok: true });
    expect(worker.state.registered).toBe(true);
  });

  it("brings the worker back when another tab removed it during the save", async () => {
    fetchMock.mockImplementationOnce(async () => {
      worker.state.registered = false;
      return envelope(offlineBundle());
    });
    expect(await sync.saveTripOffline("trip-1", "de")).toEqual({ ok: true });
    expect(worker.state.registered).toBe(true);
  });

  it("does not call a trip saved when the worker cannot be brought back", async () => {
    fetchMock.mockImplementationOnce(async () => {
      worker.state.shellFails = "network";
      return envelope(offlineBundle());
    });
    expect(await sync.saveTripOffline("trip-1", "de")).toEqual({ ok: false, reason: "network" });
    expect(await store.listCopies()).toEqual([]);
  });

  it("writes nothing when everything was deleted meanwhile (sign-out in another tab)", async () => {
    const answer = deferred();
    fetchMock.mockReturnValueOnce(answer.promise);
    const saving = sync.saveTripOffline("trip-1", "de");
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await sync.removeAllCopies();
    answer.resolve(envelope(offlineBundle()));
    expect(await saving).toMatchObject({ ok: false });
    expect(await store.listCopies()).toEqual([]);
  });

  it("writes nothing for an account that is no longer signed in", async () => {
    const answer = deferred();
    fetchMock.mockReturnValueOnce(answer.promise);
    const saving = sync.saveTripOffline("trip-1", "de");
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await sync.claimCopiesForAccount("user-2");
    answer.resolve(envelope(offlineBundle({ accountId: "user-1" })));
    expect(await saving).toMatchObject({ ok: false });
    expect(await store.listCopies()).toEqual([]);
  });
});

describe("refreshing", () => {
  it("leaves young copies alone and replaces old ones", async () => {
    await save({ tripId: "young", generatedAt: new Date().toISOString() });
    await save({ tripId: "old", generatedAt: OLD });
    const fresh = offlineBundle({ tripId: "old", generatedAt: new Date().toISOString(), name: "New name" });
    fetchMock.mockResolvedValueOnce(envelope(fresh));
    await sync.refreshCopies("de");
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(["/api/trips/old/offline"]);
    expect(await stored("old")).toEqual({ bundle: fresh, language: "de" });
  });

  it("refreshes a young copy in another language, and with an account only that account's", async () => {
    await save({ generatedAt: new Date().toISOString() });
    await sync.refreshCopies("en", { accountId: "user-2" });
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(envelope(offlineBundle({ generatedAt: new Date().toISOString() })));
    await sync.refreshCopies("en", { accountId: "user-1" });
    expect((await stored())?.language).toBe("en");
  });

  it("does not replace a newer copy by an older answer, unless its date is in the future", async () => {
    const at = (offset: number) => new Date(Date.now() + offset).toISOString();
    const older = { bundle: offlineBundle({ generatedAt: at(-60_000) }), language: "de" as const };
    await save({ generatedAt: at(-1000) });
    expect(await store.writeRefreshedCopy(older)).toBe("discarded");
    await save({ generatedAt: at(3_600_000) });
    expect(await store.writeRefreshedCopy(older)).toBe("written");
  });

  it("treats a date in the future as old", async () => {
    await save({ generatedAt: new Date(Date.now() + 3_600_000).toISOString() });
    fetchMock.mockResolvedValueOnce(envelope(offlineBundle()));
    await sync.refreshCopies("de");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it.each([
    ["no session", async () => new Response("{}", { status: 401 })],
    ["a 404 that is not the app's", async () => new Response("<html>nginx</html>", { status: 404 })],
    ["a 404 with another code", async () => Response.json({ data: null, error: { code: "other" } }, { status: 404 })],
    ["a server error", async () => new Response("", { status: 500 })],
    ["no connection", () => Promise.reject(new TypeError("offline"))],
    ["an answer that breaks off", async () => new Response('{"data":{"formatVersion":1,"trip"', { status: 200 })],
    ["an incomplete bundle", async () => envelope({ ...offlineBundle(), media: {} })],
    ["another account's bundle", async () => envelope(offlineBundle({ accountId: "user-2" }))],
  ])("keeps the copy with its old date on %s", async (_name, answer) => {
    await save({ generatedAt: OLD });
    fetchMock.mockImplementationOnce(answer);
    await sync.refreshCopies("de");
    expect(fetchMock).toHaveBeenCalledOnce();
    expect((await stored())?.bundle.generatedAt).toBe(OLD);
    expect(worker.unregister).not.toHaveBeenCalled();
  });

  it("deletes the copy, and the worker with the last one, when the app says the trip is gone", async () => {
    await save({ generatedAt: OLD });
    fetchMock.mockResolvedValueOnce(notFound());
    await sync.refreshCopies("de");
    expect(await store.listCopies()).toEqual([]);
    expect(worker.unregister).toHaveBeenCalledOnce();
  });

  it("keeps the old copy when the device is full", async () => {
    await save({ generatedAt: OLD });
    storage.quotaExceeded = true;
    fetchMock.mockResolvedValueOnce(envelope(offlineBundle({ generatedAt: new Date().toISOString() })));
    await sync.refreshCopies("de");
    expect((await stored())?.bundle.generatedAt).toBe(OLD);
  });

  it("does not bring a copy back that was deleted while the refresh was running", async () => {
    await save({ generatedAt: OLD });
    const answer = deferred();
    fetchMock.mockReturnValueOnce(answer.promise);
    const refreshing = sync.refreshCopies("de");
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    // The deletion does not wait for the hanging request.
    await sync.removeAllCopies();
    answer.resolve(envelope(offlineBundle()));
    await refreshing;
    expect(await store.listCopies()).toEqual([]);
  });

  it("runs one refresh per trip at a time, and one more for another language", async () => {
    await save({ generatedAt: OLD });
    const answer = deferred();
    fetchMock.mockReturnValueOnce(answer.promise);
    fetchMock.mockImplementation(async () => envelope(offlineBundle({ generatedAt: OLD })));
    const running = [sync.refreshCopies("de"), sync.refreshCopies("de")];
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const english = sync.refreshCopies("en", { force: true });
    answer.resolve(envelope(offlineBundle({ generatedAt: OLD })));
    await Promise.all([...running, english]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect((await stored())?.language).toBe("en");
  });

  it("replaces an entry that cannot be read", async () => {
    await save();
    const key = "/__offline/trips/trip-1";
    const cache = await storage.open(TRIPS);
    await cache.put(key, new Response("{broken", { headers: { "X-Offline-Account": "user-1" } }));
    expect(await store.readCopy("trip-1")).toEqual({ tripId: "trip-1", state: "unreadable", accountId: "user-1" });
    fetchMock.mockResolvedValueOnce(envelope(offlineBundle()));
    await sync.refreshCopies("de");
    expect(await stored()).not.toBeNull();
  });

  it("calls a copy in another format unreadable, not missing", async () => {
    await save();
    const copy = await stored();
    const other = { ...copy, bundle: { ...copy!.bundle, formatVersion: 2 } };
    await (await storage.open(TRIPS)).put("/__offline/trips/trip-1", Response.json(other));
    expect(await store.readCopy("trip-1")).toMatchObject({ state: "unreadable" });
  });
});

describe("ownership and deletion", () => {
  it("deletes only the copies of other accounts, and unreadable ones of unknown owners", async () => {
    await save({ tripId: "mine", accountId: "user-1" });
    const copy = { bundle: offlineBundle({ tripId: "theirs", accountId: "user-2" }), language: "de" };
    const cache = await storage.open(TRIPS);
    await cache.put("/__offline/trips/theirs", Response.json(copy));
    await cache.put("/__offline/trips/unknown", new Response("{broken"));
    await sync.claimCopiesForAccount("user-1");
    expect((await store.listCopies()).map((entry) => entry.tripId)).toEqual(["mine"]);
    expect(worker.unregister).not.toHaveBeenCalled();

    await sync.claimCopiesForAccount("user-2");
    expect(await store.listCopies()).toEqual([]);
    expect(worker.unregister).toHaveBeenCalledOnce();
  });

  it("removes the worker and its files with the last copy only", async () => {
    await save({ tripId: "a" });
    await save({ tripId: "b" });
    await storage.open(SHELL);
    await sync.removeTripCopy("a");
    expect(worker.unregister).not.toHaveBeenCalled();
    await sync.removeTripCopy("b");
    expect(worker.unregister).toHaveBeenCalledOnce();
    expect(await storage.keys()).not.toContain(SHELL);
  });

  it("deletes everything, worker included, even if the counter cannot be written", async () => {
    await save();
    const listener = vi.fn();
    store.subscribeToCopies(listener);
    const answer = deferred();
    fetchMock.mockReturnValueOnce(answer.promise);
    const saving = sync.saveTripOffline("trip-2", "de");
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    storage.quotaExceeded = true;
    await sync.removeAllCopies();
    storage.quotaExceeded = false;
    expect(await store.listCopies()).toEqual([]);
    expect(listener).toHaveBeenCalled();
    expect(worker.unregister).toHaveBeenCalled();
    // A save on its way must not bring data back after signing out.
    answer.resolve(envelope(offlineBundle({ tripId: "trip-2" })));
    expect(await saving).toMatchObject({ ok: false });
    expect(await store.listCopies()).toEqual([]);
  });

  it("creates nothing on a device without copies", async () => {
    expect(await store.listCopies()).toEqual([]);
    expect(await store.readCopy("trip-1")).toBeNull();
    await sync.claimCopiesForAccount("user-1");
    await sync.removeAllCopies();
    await sync.refreshCopies("de");
    await sync.reconcileWorker();
    expect(await storage.keys()).toEqual([]);
    expect(worker.container.register).not.toHaveBeenCalled();
  });

  it("registers a missing worker again, and removes one without copies", async () => {
    await save();
    worker.state.registered = false;
    await sync.reconcileWorker();
    expect(worker.state.registered).toBe(true);

    await store.deleteCopy("trip-1");
    await sync.reconcileWorker();
    expect(worker.state.registered).toBe(false);
  });

  it("tells other tabs about a change, and hears about theirs", async () => {
    const channels: FakeChannel[] = [];
    class FakeChannel {
      onmessage: (() => void) | null = null;
      postMessage = vi.fn();
      constructor(readonly name: string) {
        channels.push(this);
      }
    }
    vi.stubGlobal("BroadcastChannel", FakeChannel);
    const listener = vi.fn();
    store.subscribeToCopies(listener);
    await save();
    expect(channels).toHaveLength(1);
    expect(channels[0].postMessage).toHaveBeenCalledOnce();
    listener.mockClear();
    channels[0].onmessage?.();
    expect(listener).toHaveBeenCalledOnce();
  });

  it("tells listeners about every change", async () => {
    const listener = vi.fn();
    const unsubscribe = store.subscribeToCopies(listener);
    await save();
    expect(listener).toHaveBeenCalledTimes(1);
    await sync.removeTripCopy("trip-1");
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    await save();
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
