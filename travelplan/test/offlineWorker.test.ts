import fs from "node:fs/promises";
import vm from "node:vm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OFFLINE_FILES_CACHE_PREFIX, OFFLINE_TRIP_KEY_PREFIX, OFFLINE_TRIPS_CACHE } from "@/lib/offline/config";
import { MemoryCacheStorage } from "./helpers/memoryCaches";

/**
 * Story 17.1. The service worker, run from the source `/sw.js` really serves, with fake `self`, `caches` and
 * `fetch`.
 */

const HTML =
  '<script src="/_next/static/chunks/a.js?dpl=1"></script><script>self.__next_f.push([1,"\\"/_next/static/chunks/b.js\\""])</script>';
const FILES = ["/_next/static/chunks/a.js?dpl=1", "/_next/static/chunks/b.js"];
const SHELL = "travelplan-offline-shell-build-1";

type FakeRequest = { url: string; method: string; mode: string; destination: string; headers: Headers; signal: AbortSignal };
type Listener = (event: Record<string, unknown>) => void;

const request = (path: string, init: { method?: string; mode?: string; destination?: string; headers?: Record<string, string>; signal?: AbortSignal } = {}): FakeRequest => ({
  url: new URL(path, "http://localhost").href,
  method: init.method ?? "GET",
  mode: init.mode ?? "cors",
  // Empty for a `fetch` by a page, as in a browser.
  destination: init.destination ?? "",
  headers: new Headers(init.headers),
  signal: init.signal ?? new AbortController().signal,
});
const navigation = (path: string) => request(path, { mode: "navigate" });
const data = (path: string, headers: Record<string, string> = {}) => request(path, { headers: { RSC: "1", ...headers } });

const loadSource = async () => {
  const { GET } = await import("@/app/sw.js/route");
  const response = await GET();
  return { response, source: await response.text() };
};

const startWorker = async (storage = new MemoryCacheStorage()) => {
  const { source } = await loadSource();
  const listeners = new Map<string, Listener>();
  const pages = [{ postMessage: vi.fn() }];
  const fetchMock = vi.fn<(input: FakeRequest | string, init?: RequestInit) => Promise<Response>>();
  const self = {
    location: { origin: "http://localhost" },
    addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
    skipWaiting: vi.fn(async () => undefined),
    clients: { claim: vi.fn(async () => undefined), matchAll: vi.fn(async () => pages) },
    registration: { unregister: vi.fn(async () => true) },
  };
  vm.runInNewContext(source, {
    self,
    caches: storage,
    fetch: fetchMock,
    Response,
    URL,
    Promise,
    AbortController,
    // Looked up on each call, so fake timers work.
    Date: { now: () => Date.now() },
    setTimeout: (...args: Parameters<typeof setTimeout>) => setTimeout(...args),
    clearTimeout: (timer: ReturnType<typeof setTimeout>) => clearTimeout(timer),
  });

  const runLifecycle = async (type: "install" | "activate") => {
    let work: Promise<unknown> = Promise.resolve();
    listeners.get(type)!({ waitUntil: (promise: Promise<unknown>) => (work = promise) });
    await work;
  };
  /** `null` when the worker leaves the request alone. */
  const send = (sent: FakeRequest): Promise<Response> | null => {
    let answer: Promise<Response> | null = null;
    listeners.get("fetch")?.({ request: sent, respondWith: (promise: Promise<Response>) => (answer = promise) });
    return answer;
  };
  const serveShell = (missing?: string) =>
    fetchMock.mockImplementation(async (input) => {
      const path = String(input);
      if (path === missing) return new Response("", { status: 404 });
      return path === "/offline"
        ? new Response(HTML, { headers: { Vary: "rsc, next-router-state-tree" } })
        : new Response(`file ${path}`);
    });
  return { self, pages, storage, fetchMock, listeners, runLifecycle, send, serveShell };
};

/** Installed and activated, with trip `saved` on the device; `fetch` is then free for the test. */
const installed = async () => {
  const worker = await startWorker();
  worker.serveShell();
  await worker.runLifecycle("install");
  await worker.runLifecycle("activate");
  await (await worker.storage.open(OFFLINE_TRIPS_CACHE)).put(`${OFFLINE_TRIP_KEY_PREFIX}saved`, new Response("{}"));
  worker.fetchMock.mockReset();
  return worker;
};

const never = () => new Promise<Response>(() => undefined);
const opaqueRedirect = { type: "opaqueredirect", status: 0, ok: false } as Response;

const readFile = fs.readFile;
let buildId: string | null;

beforeEach(() => {
  vi.resetModules();
  buildId = "build-1";
  vi.spyOn(fs, "readFile").mockImplementation((async (file: string, encoding: BufferEncoding) => {
    if (!String(file).endsWith("BUILD_ID")) return readFile(file, encoding);
    if (buildId === null) throw new Error("ENOENT");
    return `${buildId}\n`;
  }) as typeof fs.readFile);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.doUnmock("@/lib/offline/config");
});

describe("/sw.js", () => {
  it("is served uncached, as JavaScript, with the build id in the source", async () => {
    const { response, source } = await loadSource();
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/javascript; charset=utf-8");
    expect(response.headers.get("Cache-Control")).toBe("no-cache");
    expect(response.headers.get("X-TravelPlan-Build")).toBe("build-1");
    expect(source).toContain('"buildId":"build-1"');
    expect(source).not.toContain("__OFFLINE_SETTINGS__");
  });

  it("differs from build to build, and still works without a build", async () => {
    const first = await loadSource();
    buildId = "build-2";
    const second = await loadSource();
    expect(second.source).not.toBe(first.source);
    buildId = null;
    expect((await loadSource()).response.headers.get("X-TravelPlan-Build")).toBe("development");
  });
});

describe("the offline worker: install and activate", () => {
  it("stores the page and every file it names, then takes over", async () => {
    const worker = await startWorker();
    worker.serveShell();
    await worker.runLifecycle("install");

    expect(worker.storage.paths(SHELL).sort()).toEqual([...FILES, "/offline"].sort());
    expect(worker.fetchMock).toHaveBeenCalledWith("/offline", { cache: "no-store" });
    expect(worker.self.skipWaiting).toHaveBeenCalledOnce();
  });

  it("fails with one file missing, leaves nothing behind and does not take over", async () => {
    const worker = await startWorker();
    await (await worker.storage.open("travelplan-offline-shell-old")).put("/offline", new Response("old"));
    worker.serveShell(FILES[1]);

    await expect(worker.runLifecycle("install")).rejects.toThrow();
    expect(await worker.storage.keys()).toEqual(["travelplan-offline-shell-old"]);
    expect(worker.self.skipWaiting).not.toHaveBeenCalled();
    expect(worker.pages[0].postMessage).toHaveBeenCalledWith({ type: "offline-shell-failed", reason: "network" });
  });

  it("refuses a redirected page", async () => {
    const worker = await startWorker();
    const redirected = new Response(HTML);
    Object.defineProperty(redirected, "redirected", { value: true });
    worker.fetchMock.mockResolvedValue(redirected);
    await expect(worker.runLifecycle("install")).rejects.toThrow();
    expect(await worker.storage.keys()).toEqual([]);
  });

  it("names a full device as the reason", async () => {
    const worker = await startWorker();
    worker.storage.quotaExceeded = true;
    worker.serveShell();
    await expect(worker.runLifecycle("install")).rejects.toThrow();
    expect(worker.pages[0].postMessage).toHaveBeenCalledWith({ type: "offline-shell-failed", reason: "storage" });
  });

  it("deletes the shells of other builds on activate, never the trips", async () => {
    const worker = await startWorker();
    for (const name of ["travelplan-offline-shell-old", SHELL, OFFLINE_TRIPS_CACHE, "something-else"]) await worker.storage.open(name);
    await worker.runLifecycle("activate");
    expect((await worker.storage.keys()).sort()).toEqual([SHELL, OFFLINE_TRIPS_CACHE, "something-else"].sort());
    expect(worker.self.clients.claim).toHaveBeenCalledOnce();
  });

  it("stores a lost shell again when asked", async () => {
    const worker = await installed();
    await worker.storage.delete(SHELL);
    worker.serveShell();
    const port = { postMessage: vi.fn() };
    let work: Promise<unknown> = Promise.resolve();
    worker.listeners.get("message")!({
      data: { type: "ensure-offline-shell" },
      ports: [port],
      waitUntil: (promise: Promise<unknown>) => (work = promise),
    });
    await work;
    expect(port.postMessage).toHaveBeenCalledWith({ ok: true });
    expect(worker.storage.paths(SHELL)).toContain("/offline");
  });
});

describe("the offline worker: requests it leaves alone", () => {
  it.each([
    ["a write", request("/api/trips/saved", { method: "POST" })],
    ["a write to a page address", request("/trips/saved", { method: "POST", mode: "navigate" })],
    ["an API read", request("/api/trips/saved")],
    ["an API address opened directly", navigation("/api/trips/saved/export")],
    ["an upload", request("/uploads/trips/a.jpg")],
    ["an opened upload", navigation("/uploads/trips/a.pdf")],
    ["OAuth", navigation("/oauth/authorize")],
    ["admin", navigation("/admin/users")],
    ["sign-in", navigation("/auth/login")],
    ["an address that only starts like a trip page", navigation("/tripsy")],
    ["the worker itself", request("/sw.js")],
    ["another origin", request("https://tile.example/_next/static/a.js")],
    ["a prefetch", data("/trips/saved", { "next-router-prefetch": "1" })],
    ["a segment prefetch", data("/trips/saved", { "next-router-segment-prefetch": "/_tree" })],
    ["RSC data of another page", data("/account")],
    ["a plain read of a page address", request("/trips/saved")],
  ])("%s", async (_name, sent) => {
    const worker = await installed();
    expect(worker.send(sent)).toBeNull();
    expect(worker.fetchMock).not.toHaveBeenCalled();
  });
});

describe("the offline worker: navigations", () => {
  it.each([
    ["a page", new Response("live")],
    ["a redirect to the sign-in page", opaqueRedirect],
    ["a 404", new Response("", { status: 404 })],
    ["a 500", new Response("", { status: 500 })],
  ])("hands back %s unchanged", async (_name, live) => {
    const worker = await installed();
    worker.fetchMock.mockResolvedValue(live);
    expect(await worker.send(navigation("/trips/saved"))).toBe(live);
  });

  it.each([502, 503, 504])("shows the copy on a %i", async (status) => {
    const worker = await installed();
    worker.fetchMock.mockResolvedValue(new Response("gateway", { status }));
    expect(await (await worker.send(navigation("/trips/saved")))!.text()).toBe(HTML);
  });

  it.each(["/", "/trips", "/trips/saved", "/trips/saved/days/d1?open=x", "/trips/not-saved"])(
    "shows the shell for %s without a connection",
    async (path) => {
      const worker = await installed();
      worker.fetchMock.mockRejectedValue(new TypeError("offline"));
      expect(await (await worker.send(navigation(path)))!.text()).toBe(HTML);
    },
  );

  it("shows the copy after five seconds of silence, not before", async () => {
    const worker = await installed();
    vi.useFakeTimers();
    worker.fetchMock.mockImplementation(never);
    const settled = vi.fn();
    const answer = worker.send(navigation("/trips/saved/costs"))!;
    void answer.then(settled);
    await vi.advanceTimersByTimeAsync(4900);
    expect(settled).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(200);
    expect(await (await answer).text()).toBe(HTML);
  });

  it("applies the limit to the list as soon as any trip is saved", async () => {
    const worker = await installed();
    vi.useFakeTimers();
    worker.fetchMock.mockImplementation(never);
    const answer = worker.send(navigation("/trips"))!;
    await vi.advanceTimersByTimeAsync(5100);
    expect(await (await answer).text()).toBe(HTML);
  });

  it("gives a trip that is not saved all the time it needs, and leaves no timer behind", async () => {
    const worker = await installed();
    vi.useFakeTimers();
    let respond: (response: Response) => void = () => undefined;
    worker.fetchMock.mockImplementation(() => new Promise((resolve) => (respond = resolve)));
    const answer = worker.send(navigation("/trips/not-saved"))!;
    await vi.advanceTimersByTimeAsync(30_000);
    const live = new Response("slow but live");
    respond(live);
    expect(await answer).toBe(live);

    const quick = new Response("quick");
    worker.fetchMock.mockResolvedValue(quick);
    expect(await worker.send(navigation("/trips/saved"))).toBe(quick);
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(["/trips/saved/map", "/trips/saved/days/d1/map", "/trips/saved/days/d1/print"])(
    "gives %s all the time it needs, because the copy does not hold it",
    async (path) => {
      const worker = await installed();
      vi.useFakeTimers();
      let respond: (response: Response) => void = () => undefined;
      worker.fetchMock.mockImplementation(() => new Promise((resolve) => (respond = resolve)));
      const live = new Response("slow but live");
      for (const sent of [navigation(path), data(path)]) {
        const answer = worker.send(sent)!;
        await vi.advanceTimersByTimeAsync(30_000);
        respond(live);
        expect(await answer).toBe(live);
      }
      worker.fetchMock.mockRejectedValue(new TypeError("offline"));
      expect(await (await worker.send(navigation(path)))!.text()).toBe(HTML);
    },
  );

  it("waits without a limit with ?live=1, and still shows the copy when the connection fails", async () => {
    const worker = await installed();
    vi.useFakeTimers();
    let respond: (response: Response) => void = () => undefined;
    worker.fetchMock.mockImplementation(() => new Promise((resolve) => (respond = resolve)));
    const answer = worker.send(navigation("/trips/saved?live=1"))!;
    await vi.advanceTimersByTimeAsync(30_000);
    const live = new Response("slow but live");
    respond(live);
    expect(await answer).toBe(live);
    worker.fetchMock.mockRejectedValue(new TypeError("offline"));
    expect(await (await worker.send(navigation("/trips/saved?live=1")))!.text()).toBe(HTML);
  });

  it("opens the copy at once with ?offline=1", async () => {
    const worker = await installed();
    expect(await (await worker.send(navigation("/trips/saved?offline=1")))!.text()).toBe(HTML);
    expect(worker.fetchMock).not.toHaveBeenCalled();
  });

  it("falls back to the network's own answer when the shell is gone", async () => {
    const worker = await installed();
    await worker.storage.delete(SHELL);
    const gateway = new Response("", { status: 502 });
    worker.fetchMock.mockResolvedValue(gateway);
    expect(await worker.send(navigation("/trips/saved"))).toBe(gateway);
    worker.fetchMock.mockRejectedValue(new TypeError("offline"));
    await expect(worker.send(navigation("/trips/saved"))).rejects.toThrow("offline");
  });

  it("still answers live when the storage is broken", async () => {
    const worker = await installed();
    vi.spyOn(worker.storage, "has").mockRejectedValue(new Error("broken"));
    const live = new Response("live");
    worker.fetchMock.mockResolvedValue(live);
    expect(await worker.send(navigation("/trips/saved"))).toBe(live);
  });
});

describe("the offline worker: page data and files", () => {
  it("fails page data after five seconds, and answers the navigation that follows at once", async () => {
    const worker = await installed();
    vi.useFakeTimers();
    worker.fetchMock.mockImplementation(never);
    const answer = worker.send(data("/trips/saved/days/d1?_rsc=1"))!;
    await vi.advanceTimersByTimeAsync(5100);
    expect((await answer).type).toBe("error");

    worker.fetchMock.mockClear();
    expect(await (await worker.send(navigation("/trips/saved/days/d1")))!.text()).toBe(HTML);
    expect(worker.fetchMock).not.toHaveBeenCalled();

    // Used up: "try again" a moment later asks the network.
    const live = new Response("live");
    worker.fetchMock.mockResolvedValue(live);
    expect(await worker.send(navigation("/trips/saved/days/d1"))).toBe(live);
  });

  it("forgets the failure after ten seconds, and after a successful answer", async () => {
    const worker = await installed();
    vi.useFakeTimers();
    const live = new Response("live");

    worker.fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    expect((await worker.send(data("/trips/saved")))!.type).toBe("error");
    await vi.advanceTimersByTimeAsync(10_100);
    worker.fetchMock.mockResolvedValue(live);
    expect(await worker.send(navigation("/trips/saved"))).toBe(live);

    worker.fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await worker.send(data("/trips/saved"));
    expect(await worker.send(data("/trips/saved"))).toBe(live);
    expect(await worker.send(navigation("/trips/saved"))).toBe(live);
  });

  it("does not skip the network for a trip without a copy", async () => {
    const worker = await installed();
    worker.fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await worker.send(data("/trips/not-saved"));
    const live = new Response("live");
    worker.fetchMock.mockResolvedValue(live);
    expect(await worker.send(navigation("/trips/not-saved"))).toBe(live);
  });

  it("does not take another page's failure, or a request the page gave up, for a lost connection", async () => {
    const worker = await installed();
    const live = new Response("live");
    worker.fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await worker.send(data("/trips/not-saved"));
    worker.fetchMock.mockRejectedValueOnce(new DOMException("gone", "AbortError"));
    await worker.send(data("/trips/saved"));
    worker.fetchMock.mockResolvedValue(live);
    expect(await worker.send(navigation("/trips/saved"))).toBe(live);
  });

  it("asks the network first for files in `next dev`, where they change under the same name", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const worker = await installed();
    worker.fetchMock.mockResolvedValueOnce(new Response("edited"));
    expect(await (await worker.send(request(FILES[0])))!.text()).toBe("edited");
    worker.fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    expect(await (await worker.send(request(FILES[0])))!.text()).toBe(`file ${FILES[0]}`);
  });

  it("serves the shell's own files from the device and never adds others", async () => {
    const worker = await installed();
    expect(await (await worker.send(request(FILES[0])))!.text()).toBe(`file ${FILES[0]}`);
    expect(worker.fetchMock).not.toHaveBeenCalled();

    worker.fetchMock.mockResolvedValue(new Response("other"));
    expect(await (await worker.send(request("/_next/static/chunks/other.js")))!.text()).toBe("other");
    expect(worker.storage.paths(SHELL)).toHaveLength(3);
  });
});

describe("the emergency switch", () => {
  it("serves a worker that deletes the offline data and removes itself", async () => {
    vi.doMock("@/lib/offline/config", async (original) => ({
      ...(await original<typeof import("@/lib/offline/config")>()),
      OFFLINE_READING_ENABLED: false,
    }));
    const storage = new MemoryCacheStorage();
    for (const name of [SHELL, OFFLINE_TRIPS_CACHE, `${OFFLINE_FILES_CACHE_PREFIX}saved`, "something-else"]) await storage.open(name);
    const worker = await startWorker(storage);
    expect(worker.listeners.has("fetch")).toBe(false);
    await worker.runLifecycle("install");
    await worker.runLifecycle("activate");
    expect(worker.self.skipWaiting).toHaveBeenCalledOnce();
    expect(await storage.keys()).toEqual(["something-else"]);
    expect(worker.self.registration.unregister).toHaveBeenCalledOnce();
  });
});

describe("the offline worker: documents and photos (Story 17.2)", () => {
  const TICKET = "/uploads/trips/saved/days/d/t.pdf";
  const PHOTO = "/uploads/trips/saved/hero.jpg";
  const image = (path: string, headers?: Record<string, string>) => request(path, { mode: "no-cors", destination: "image", headers });
  const withFiles = async () => {
    const worker = await installed();
    const cache = await worker.storage.open(`${OFFLINE_FILES_CACHE_PREFIX}saved`);
    for (const path of [TICKET, PHOTO]) await cache.put(path, new Response(`stored ${path}`, { headers: { Vary: "Cookie" } }));
    return worker;
  };
  const textOf = async (answer: Promise<Response> | null) => (await answer!).text();

  it.each([
    ["a picture", image(`${PHOTO}?v=1&offline=1`), PHOTO],
    ["a document in a new tab", navigation(`${TICKET}?offline=1`), TICKET],
  ])("answers %s with ?offline=1 from the device, without the network", async (_name, sent, path) => {
    const worker = await withFiles();
    expect(await textOf(worker.send(sent))).toBe(`stored ${path}`);
    expect(worker.fetchMock).not.toHaveBeenCalled();
  });

  it("shows the app's page instead of the browser's error for a document that is gone, without a connection", async () => {
    const worker = await withFiles();
    const shell = await textOf(worker.send(navigation("/trips?offline=1")));
    worker.fetchMock.mockRejectedValue(new TypeError("offline"));
    expect(await textOf(worker.send(navigation("/uploads/trips/saved/gone.pdf?offline=1")))).toBe(shell);
    await expect(worker.send(image("/uploads/trips/saved/gone.jpg?offline=1"))).rejects.toThrow("offline");
  });

  it("asks the network for ?offline=1 when the file is not stored, or the storage is broken", async () => {
    const worker = await withFiles();
    worker.fetchMock.mockImplementation(async () => new Response("live"));
    expect(await textOf(worker.send(image("/uploads/trips/saved/other.jpg?offline=1")))).toBe("live");
    expect(await textOf(worker.send(image("/uploads/trips/unsaved/a.jpg?offline=1")))).toBe("live");
    expect(await worker.storage.keys()).not.toContain(`${OFFLINE_FILES_CACHE_PREFIX}unsaved`);
    vi.spyOn(worker.storage, "has").mockRejectedValue(new Error("broken"));
    expect(await textOf(worker.send(image(`${PHOTO}?offline=1`)))).toBe("live");
  });

  it.each([
    ["a picture", image(`${PHOTO}?v=1`), PHOTO],
    ["an opened document", navigation(TICKET), TICKET],
  ])("gives a live page the server's answer for %s, and the stored file only if that fails", async (_name, sent, path) => {
    const worker = await withFiles();
    for (const status of [200, 304, 401, 403, 404, 500]) {
      const live = new Response(null, { status });
      worker.fetchMock.mockResolvedValueOnce(live);
      expect(await worker.send(sent)).toBe(live);
    }
    for (const status of [502, 503, 504]) {
      worker.fetchMock.mockResolvedValueOnce(new Response("", { status }));
      expect(await textOf(worker.send(sent))).toBe(`stored ${path}`);
    }
    worker.fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    expect(await textOf(worker.send(sent))).toBe(`stored ${path}`);
  });

  it("waits 5 seconds for a stored file, and without a limit for any other", async () => {
    const worker = await withFiles();
    vi.useFakeTimers();
    worker.fetchMock.mockImplementation(never);
    let stored: string | null = null;
    let other: string | null = null;
    void textOf(worker.send(image(PHOTO))).then((text) => (stored = text));
    void textOf(worker.send(image("/uploads/trips/saved/other.jpg"))).then((text) => (other = text));
    await vi.advanceTimersByTimeAsync(4900);
    expect(stored).toBeNull();
    await vi.advanceTimersByTimeAsync(200);
    expect(stored).toBe(`stored ${PHOTO}`);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(other).toBeNull();
  });

  // Otherwise a few slow pictures hold all connections to the server, and the next page cannot be loaded.
  it("gives up the request once the stored file is shown, or when the page gives it up", async () => {
    const worker = await withFiles();
    vi.useFakeTimers();
    worker.fetchMock.mockImplementation(never);
    const signalOf = (call: number) => worker.fetchMock.mock.calls[call][1]!.signal!;
    const shown = textOf(worker.send(image(PHOTO)));
    await vi.advanceTimersByTimeAsync(4900);
    expect(signalOf(0).aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(200);
    expect(await shown).toBe(`stored ${PHOTO}`);
    expect(signalOf(0).aborted).toBe(true);

    const page = new AbortController();
    void worker.send(request(PHOTO, { mode: "no-cors", destination: "image", signal: page.signal }));
    await vi.advanceTimersByTimeAsync(100);
    page.abort();
    expect(signalOf(1).aborted).toBe(true);

    // An answer that came in time must be read to its end.
    worker.fetchMock.mockResolvedValueOnce(new Response("live"));
    expect(await textOf(worker.send(image(PHOTO)))).toBe("live");
    await vi.advanceTimersByTimeAsync(60_000);
    expect(signalOf(2).aborted).toBe(false);
  });

  it("passes failures through when the file is not stored", async () => {
    const worker = await withFiles();
    const sent = image("/uploads/trips/saved/other.jpg");
    worker.fetchMock.mockResolvedValueOnce(new Response("", { status: 503 }));
    expect((await worker.send(sent)!).status).toBe(503);
    worker.fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await expect(worker.send(sent)).rejects.toThrow("offline");
  });

  it.each([
    // Otherwise an old stored file would come back as the new one.
    ["the app's own download", request(TICKET)],
    ["a part of a file", image(PHOTO, { Range: "bytes=0-1" })],
    ["a part of an opened file", request(TICKET, { mode: "navigate", headers: { Range: "bytes=0-1" } })],
    ["a write", request(TICKET, { method: "POST" })],
    ["a file outside a trip", image("/uploads/other/a.jpg")],
  ])("leaves %s alone", async (_name, sent) => {
    const worker = await withFiles();
    expect(worker.send(sent)).toBeNull();
  });

  it("does not let a failed picture change how the next page is answered", async () => {
    const worker = await withFiles();
    worker.fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await worker.send(image(PHOTO));
    worker.fetchMock.mockResolvedValueOnce(new Response("live page"));
    expect(await textOf(worker.send(navigation("/trips/saved")))).toBe("live page");
  });
});
