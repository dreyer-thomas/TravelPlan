// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FileChoice, OfflineFile, StoredCopy, TripOfflineBundle } from "@/lib/offline/tripBundle";
import { MemoryCacheStorage, stubCaches } from "./helpers/memoryCaches";
import { offlineBundle, offlineFiles, removeServiceWorkerStub, stubServiceWorker } from "./helpers/offlineFixtures";

/** Story 17.2. Storing, downloading, refreshing and deleting the files of a saved trip (AC 3-5, 9, 10). */

const FILES = "travelplan-offline-files-trip-1";
const OLD = "2020-01-01T00:00:00.000Z";
const BOTH: FileChoice = { documents: true, photos: true };
const DOCUMENTS: FileChoice = { documents: true, photos: false };
const at = (name: string) => `/uploads/trips/trip-1/${name}`;

let storage: MemoryCacheStorage;
let store: typeof import("@/lib/offline/copyStore");
let sync: typeof import("@/lib/offline/copySync");
let fileStore: typeof import("@/lib/offline/fileStore");
let fileSync: typeof import("@/lib/offline/fileSync");

/** What the server has now. */
let bundle: TripOfflineBundle;
/** Answers for single files; everything else is delivered as listed. */
let fileAnswers: Record<string, (init?: RequestInit) => Promise<Response> | Response>;
let bundleAnswer: () => Promise<Response> | Response;
let requested: string[];

const bodyOf = (file: OfflineFile) => new Uint8Array(file.bytes).fill(file.path.length);
const deliver = (file: OfflineFile, init: ResponseInit = {}) =>
  new Response(bodyOf(file), {
    status: 200,
    headers: { ETag: file.version, "Content-Type": "application/pdf", Vary: "Cookie" },
    ...init,
  });
const listed = (name: string) => bundle.files!.find((file) => file.path === at(name))!;
const storedNames = () => storage.paths(FILES).map((path) => path.replace(at(""), ""));
const copy = async (): Promise<StoredCopy> => {
  const entry = await store.readCopy("trip-1");
  if (entry?.state !== "ok") throw new Error("no copy");
  return entry.copy;
};
const missing = async () =>
  fileSync.missingFiles(await copy(), await fileStore.listStoredFiles("trip-1")).map((file) => file.path.replace(at(""), ""));
const state = () => fileSync.getFileRunState("trip-1");
const idle = () => vi.waitFor(() => expect([state().running || state().checking, sync.getSaveState("trip-1").pending]).toEqual([false, false]));
/** An automatic run, as the keeper starts it. */
const keep = () => fileSync.startFileRuns("user-1");

const save = async (choice?: FileChoice) => {
  expect(await sync.saveTripOffline("trip-1", "en", choice)).toEqual({ ok: true });
  await keep();
  await idle();
};

/** Holds one file back until `release`. Ends with the request's signal, like a real `fetch`. */
const holdBack = (name: string) => {
  let release = () => undefined as void;
  fileAnswers[at(name)] = (init) =>
    new Promise<Response>((resolve, reject) => {
      release = () => resolve(deliver(listed(name)));
      init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
    });
  return { release: () => release(), reached: () => vi.waitFor(() => expect(requested).toContain(at(name))) };
};

/** Like `holdBack`, but the answer arrives even after the request was given up. */
const holdBackStubborn = (name: string) => {
  let release = () => undefined as void;
  fileAnswers[at(name)] = () => new Promise<Response>((resolve) => (release = () => resolve(deliver(listed(name)))));
  return { release: () => release(), reached: () => vi.waitFor(() => expect(requested).toContain(at(name))) };
};

const loadModules = async () => {
  vi.resetModules();
  store = await import("@/lib/offline/copyStore");
  sync = await import("@/lib/offline/copySync");
  fileStore = await import("@/lib/offline/fileStore");
  fileSync = await import("@/lib/offline/fileSync");
};

beforeEach(async () => {
  storage = stubCaches();
  stubServiceWorker();
  bundle = offlineBundle({ generatedAt: OLD });
  fileAnswers = {};
  bundleAnswer = () => Response.json({ data: bundle, error: null });
  requested = [];
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url === "/api/trips/trip-1/offline") return bundleAnswer();
    requested.push(url);
    if (fileAnswers[url]) return fileAnswers[url](init);
    const file = bundle.files!.find((candidate) => candidate.path === url);
    return file ? deliver(file) : new Response("", { status: 404 });
  });
  await loadModules();
});

afterEach(() => {
  removeServiceWorkerStub();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window.navigator, "locks");
});

describe("downloading", () => {
  it("stores the chosen files, documents first, with only the headers it needs", async () => {
    // The list itself starts with a photo.
    bundle.files = [...offlineFiles()].reverse();
    await save(BOTH);
    expect(requested.slice(0, 2).sort()).toEqual([at("t.pdf"), at("v.pdf")]);
    expect(requested).toHaveLength(7);
    expect(storedNames().sort()).toEqual(offlineFiles().map((file) => file.path.replace(at(""), "")).sort());
    expect(await missing()).toEqual([]);

    const ticket = (await fileStore.readStoredFile(`${at("t.pdf")}?offline=1`))!;
    expect([...ticket.headers.keys()].sort()).toEqual([
      "content-disposition",
      "content-type",
      "x-content-type-options",
      "x-offline-version",
    ]);
    expect(ticket.headers.get("Content-Type")).toBe("application/pdf");
    expect(ticket.headers.get("Content-Disposition")).toBe("inline");
    expect(new Uint8Array(await ticket.arrayBuffer())).toEqual(bodyOf(listed("t.pdf")));
    expect((await fileStore.readStoredFile(at("hero.jpg")))!.headers.get("Content-Type")).toBe("image/jpeg");
  });

  it("asks with the session, past the browser's cache", async () => {
    const seen: RequestInit[] = [];
    fileAnswers[at("t.pdf")] = (init) => {
      seen.push(init!);
      return deliver(listed("t.pdf"));
    };
    await save(DOCUMENTS);
    expect(seen).toEqual([expect.objectContaining({ credentials: "include", cache: "no-store" })]);
    expect(requested).not.toContain(at("hero.jpg"));
  });

  it("calls the trip saved as soon as the plan is stored", async () => {
    const ticket = holdBack("v.pdf");
    expect(await sync.saveTripOffline("trip-1", "en", BOTH)).toEqual({ ok: true });
    await ticket.reached();
    expect((await copy()).bundle.summary.name).toBe("Iceland");
    expect(sync.getSaveState("trip-1")).toEqual({ pending: false, failure: null });
    await vi.waitFor(() => expect(state()).toMatchObject({ running: true, done: 0, total: 7, totalBytes: 350 }));
    ticket.release();
    await idle();
    expect(await missing()).toEqual([]);
  });

  it("downloads nothing without a choice, and counts as complete", async () => {
    await save();
    expect(requested).toEqual([]);
    expect(await missing()).toEqual([]);
    expect(await storage.keys()).not.toContain(FILES);
  });

  it("publishes the bytes of a file on its way, at most four times a second", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    bundle.files = offlineFiles().slice(0, 1);
    const chunks: ReadableStreamDefaultController<Uint8Array>[] = [];
    fileAnswers[at("v.pdf")] = () =>
      new Response(new ReadableStream<Uint8Array>({ start: (controller) => void chunks.push(controller) }));
    await sync.saveTripOffline("trip-1", "en", DOCUMENTS);
    await vi.waitFor(() => expect(chunks).toHaveLength(1));
    const listener = vi.fn();
    fileSync.subscribeToFileRuns(listener);
    for (let byte = 0; byte < 8; byte += 1) {
      chunks[0].enqueue(new Uint8Array(1));
      await vi.advanceTimersByTimeAsync(10);
    }
    await vi.advanceTimersByTimeAsync(250);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(state()).toEqual({ checking: false, running: true, done: 0, total: 1, doneBytes: 8, totalBytes: 20, failure: null });
    chunks[0].enqueue(new Uint8Array(12));
    chunks[0].close();
    await vi.waitFor(() => expect(state().running).toBe(false));
    expect(await missing()).toEqual([]);
  });

  it.each([
    ["404", () => new Response("", { status: 404 })],
    ["500", () => new Response("", { status: 500 })],
    ["a file that is cut short", () => new Response(new Uint8Array(29), { headers: { ETag: `W/"t.pdf-1"` } })],
    ["a file that is too long", () => new Response(new Uint8Array(31))],
    ["another version", () => new Response(new Uint8Array(30), { headers: { ETag: `W/"t.pdf-2"` } })],
    ["a hotel's sign-in page", () => new Response("<html>please sign in to the hotel's network</html>")],
  ])("skips a file on %s, goes on, and asks again only after the list was refreshed", async (_name, answer) => {
    fileAnswers[at("t.pdf")] = answer;
    await save(BOTH);
    expect(await missing()).toEqual(["t.pdf"]);
    expect(storedNames()).toHaveLength(6);
    expect((await copy()).paused).toBeUndefined();

    requested = [];
    await keep();
    expect(requested).toEqual([]);

    delete fileAnswers[at("t.pdf")];
    bundle = { ...bundle, generatedAt: "2020-01-02T00:00:00.000Z" };
    await sync.refreshCopies("en");
    await keep();
    expect(requested).toEqual([at("t.pdf")]);
    expect(await missing()).toEqual([]);
  });

  it.each([
    ["no connection", () => Promise.reject(new TypeError("offline")), "network"],
    ["502", () => new Response("", { status: 502 }), "server"],
    ["503", () => new Response("", { status: 503 }), "server"],
    ["504", () => new Response("", { status: 504 }), "server"],
    ["403", () => new Response("", { status: 403 }), "server"],
    ["401", () => new Response("", { status: 401 }), "unauthorized"],
    [
      "a redirect",
      () => Object.defineProperty(new Response(new Uint8Array(30)), "redirected", { value: true }) as Response,
      "network",
    ],
    [
      "a body that breaks off",
      () =>
        new Response(
          new ReadableStream({
            start(controller) {
              controller.enqueue(new Uint8Array(5));
              setTimeout(() => controller.error(new TypeError("lost")), 0);
            },
          }),
        ),
      "network",
    ],
  ] as const)("stops on %s and continues by itself next time, without the files it has", async (_name, answer, reason) => {
    fileAnswers[at("t.pdf")] = answer as () => Promise<Response>;
    expect(await sync.saveTripOffline("trip-1", "en", BOTH)).toEqual({ ok: true });
    await vi.waitFor(() => expect(state()).toMatchObject({ running: false, failure: reason }));
    expect(requested).toEqual([at("v.pdf"), at("t.pdf")]);
    expect(storedNames()).toEqual(["v.pdf"]);

    // The next visit of the app, in a new page.
    await loadModules();
    delete fileAnswers[at("t.pdf")];
    requested = [];
    await keep();
    expect(requested).not.toContain(at("v.pdf"));
    expect(requested).toHaveLength(6);
    expect(await missing()).toEqual([]);
    expect(state().failure).toBeNull();
  });

  it("keeps quiet about a lost connection the user did not ask about", async () => {
    await save();
    await store.writeFileChoice("trip-1", "user-1", BOTH);
    fileAnswers[at("v.pdf")] = () => Promise.reject(new TypeError("offline"));
    await keep();
    expect(requested).toEqual([at("v.pdf")]);
    expect(state()).toMatchObject({ running: false, failure: null });
  });

  it("gives up after 30 seconds of silence, but not on a slow file", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    let body!: ReadableStreamDefaultController<Uint8Array>;
    fileAnswers[at("v.pdf")] = (init) =>
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            body = controller;
            init?.signal?.addEventListener("abort", () => controller.error(new DOMException("aborted", "AbortError")));
          },
        }),
      );
    await sync.saveTripOffline("trip-1", "en", DOCUMENTS);
    await vi.waitFor(() => expect(body).toBeDefined());
    for (let part = 0; part < 4; part += 1) {
      await vi.advanceTimersByTimeAsync(29_000);
      body.enqueue(new Uint8Array(1));
    }
    await vi.advanceTimersByTimeAsync(29_000);
    expect(state().running).toBe(true);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(state()).toMatchObject({ running: false, failure: "network" });
    expect(storedNames()).toEqual([]);
  });

  it("tries once more when the app came back while the connection was being lost", async () => {
    let lose: () => void = () => undefined;
    fileAnswers[at("v.pdf")] = () =>
      new Promise<Response>((_, reject) => {
        lose = () => reject(new TypeError("suspended"));
      });
    await sync.saveTripOffline("trip-1", "en", DOCUMENTS);
    await vi.waitFor(() => expect(requested).toEqual([at("v.pdf")]));
    const joined = keep();
    await vi.waitFor(() => Promise.resolve());
    await new Promise((resolve) => setTimeout(resolve, 10));
    delete fileAnswers[at("v.pdf")];
    lose();
    await joined;
    expect(requested).toEqual([at("v.pdf"), at("v.pdf"), at("t.pdf")]);
    expect(await missing()).toEqual([]);
  });

  it("leaves the download to another tab that is already doing it", async () => {
    const request = vi.fn(async (name: string, options: unknown, work?: (lock: unknown) => Promise<unknown>) =>
      typeof options === "function" ? (options as () => Promise<unknown>)() : work!(name.endsWith("trip-1") ? null : {}),
    );
    Object.defineProperty(window.navigator, "locks", { configurable: true, value: { request } });
    await save(BOTH);
    expect(request).toHaveBeenCalledWith("travelplan-offline-files-trip-1", { ifAvailable: true }, expect.any(Function));
    expect(requested).toEqual([]);
    expect(state().running).toBe(false);
  });

  it("hands a change made in another tab over to the tab that is downloading", async () => {
    const ticket = holdBack("t.pdf");
    await sync.saveTripOffline("trip-1", "en", DOCUMENTS);
    await ticket.reached();
    // The other tab: it only writes the choice, because it does not get the lock.
    await store.writeFileChoice("trip-1", "user-1", BOTH);
    ticket.release();
    await vi.waitFor(async () => expect(await missing()).toEqual([]));
    expect(storedNames()).toHaveLength(7);
  });
});

describe("starting again while a run is busy", () => {
  it("continues when the pause ends after an automatic run has already seen it", async () => {
    const ticket = holdBack("v.pdf");
    await sync.saveTripOffline("trip-1", "en", DOCUMENTS);
    await ticket.reached();
    await fileSync.cancelFileRun("trip-1");
    fileAnswers = {};
    requested = [];
    // The keeper's run stops right after it has read the paused copy.
    const keys = storage.has.bind(storage);
    let goOn: () => void = () => undefined;
    const reached = new Promise<void>((seen) => {
      vi.spyOn(storage, "has").mockImplementation(async (name) => {
        if (name === FILES && (await copy()).paused) {
          vi.mocked(storage.has).mockImplementation(keys);
          seen();
          await new Promise<void>((resolve) => (goOn = resolve));
        }
        return keys(name);
      });
    });
    // Outside the lock, or ending the pause would have to wait for it.
    vi.spyOn(store, "deleteUnwantedFiles").mockResolvedValue(undefined);
    const automatic = keep();
    await reached;
    const asked = sync.loadMissingFiles("trip-1", "en");
    await vi.waitFor(async () => expect((await copy()).paused).toBeUndefined());
    await vi.waitFor(() => expect(sync.getSaveState("trip-1").pending).toBe(false));
    goOn();
    await Promise.all([automatic, asked]);
    expect(requested).toEqual([at("v.pdf"), at("t.pdf")]);
    expect(await missing()).toEqual([]);
  });

  it("downloads a new choice that comes while the run is ending", async () => {
    await sync.saveTripOffline("trip-1", "en");
    let second: Promise<void> | null = null;
    // Called at the very end of a download, when the run has looked for the last time.
    const unsubscribe = fileStore.subscribeToFiles(async () => {
      if (second || storedNames().length < 2) return;
      await store.writeFileChoice("trip-1", "user-1", BOTH);
      second = fileSync.startFileRun("trip-1", "user-1", { byUser: true });
    });
    await sync.changeFileChoice("trip-1", DOCUMENTS, "en");
    await second;
    unsubscribe();
    expect(await missing()).toEqual([]);
    expect(storedNames()).toHaveLength(7);
    expect(state()).toMatchObject({ checking: false, running: false, failure: null });
  });

  it("says that the server does not deliver a file the user asked for", async () => {
    fileAnswers[at("t.pdf")] = () => new Response("", { status: 500 });
    await sync.saveTripOffline("trip-1", "en", DOCUMENTS);
    await vi.waitFor(() => expect(state()).toMatchObject({ checking: false, running: false, failure: "server" }));
    bundle = { ...bundle, generatedAt: "2020-01-02T00:00:00.000Z" };
    await sync.loadMissingFiles("trip-1", "en");
    expect(state().failure).toBe("server");
    expect(await missing()).toEqual(["t.pdf"]);
  });
});

describe("cancelling", () => {
  it("stops, stays stopped across visits and refreshes, and continues when asked", async () => {
    const ticket = holdBack("t.pdf");
    await sync.saveTripOffline("trip-1", "en", BOTH);
    await ticket.reached();
    await fileSync.cancelFileRun("trip-1");
    expect(state()).toMatchObject({ running: false, failure: null });
    expect((await copy()).paused).toBe("cancelled");
    expect(storedNames()).toEqual(["v.pdf"]);
    expect(await missing()).toHaveLength(6);

    await loadModules();
    requested = [];
    await keep();
    bundle = { ...bundle, generatedAt: "2020-01-02T00:00:00.000Z" };
    await sync.refreshCopies("en");
    await keep();
    expect(requested).toEqual([]);
    expect((await copy()).paused).toBe("cancelled");

    delete fileAnswers[at("t.pdf")];
    await sync.loadMissingFiles("trip-1", "en");
    expect(requested).toHaveLength(6);
    expect(await missing()).toEqual([]);
    expect((await copy()).paused).toBeUndefined();
  });

  it("still removes files deleted from the trip while it is stopped", async () => {
    const photo = holdBack("hero.jpg");
    await sync.saveTripOffline("trip-1", "en", BOTH);
    await photo.reached();
    await fileSync.cancelFileRun("trip-1");
    expect(storedNames()).toEqual(["v.pdf", "t.pdf"]);
    bundle = { ...bundle, generatedAt: "2020-01-02T00:00:00.000Z", files: bundle.files!.filter((file) => file.path !== at("v.pdf")) };
    await sync.refreshCopies("en");
    await keep();
    expect(storedNames()).toEqual(["t.pdf"]);
  });

  it("asks for a new list first when the server did not deliver a file as listed", async () => {
    fileAnswers[at("t.pdf")] = () => new Response("", { status: 404 });
    await save(DOCUMENTS);
    delete fileAnswers[at("t.pdf")];
    bundle = { ...bundle, generatedAt: "2020-01-02T00:00:00.000Z" };
    requested = [];
    await sync.loadMissingFiles("trip-1", "en");
    expect(requested).toEqual([at("t.pdf")]);
    expect(await missing()).toEqual([]);
  });
});

describe("a full device", () => {
  const fullFrom = (name: string) => {
    storage.quotaExceededFor = (url) => url.endsWith(name);
  };

  it("keeps the plan and the stored files, says so, and does not try again by itself", async () => {
    fullFrom("hero.jpg");
    await save(BOTH);
    expect(state()).toMatchObject({ running: false, failure: "storage" });
    expect((await copy()).paused).toBe("storage");
    expect(storedNames()).toEqual(["v.pdf", "t.pdf"]);
    requested = [];
    await loadModules();
    await keep();
    expect(requested).toEqual([]);

    await sync.changeFileChoice("trip-1", DOCUMENTS, "en");
    expect((await copy()).paused).toBeUndefined();
    expect(await missing()).toEqual([]);
    expect(state().failure).toBeNull();
  });

  it("does not try again in this page even if it cannot write down why", async () => {
    storage.quotaExceededFor = (url) => url.endsWith("hero.jpg");
    const photo = holdBack("hero.jpg");
    await sync.saveTripOffline("trip-1", "en", BOTH);
    await photo.reached();
    storage.quotaExceeded = true;
    photo.release();
    await vi.waitFor(() => expect(state()).toMatchObject({ running: false, failure: "storage" }));
    expect((await copy()).paused).toBeUndefined();
    requested = [];
    await keep();
    expect(requested).toEqual([]);
    // The message stays, too.
    expect(state().failure).toBe("storage");

    // The copy goes in another tab, and the trip is saved again here: a new start.
    storage.quotaExceeded = false;
    storage.quotaExceededFor = () => false;
    fileAnswers = {};
    await store.deleteCopy("trip-1");
    await sync.saveTripOffline("trip-1", "en", DOCUMENTS);
    await vi.waitFor(() => expect(storedNames()).toEqual(["v.pdf", "t.pdf"]));
  });

  it("makes room by leaving out the photos even if nothing more can be written", async () => {
    await save(BOTH);
    const full = () => storedNames().some((name) => name.endsWith(".jpg") || name.endsWith(".png"));
    storage.quotaExceededFor = full;
    await sync.changeFileChoice("trip-1", DOCUMENTS, "en");
    expect((await copy()).choice).toEqual(DOCUMENTS);
    expect(storedNames()).toEqual(["v.pdf", "t.pdf"]);
    expect(sync.getSaveState("trip-1").failure).toBeNull();
  });

  it("changes nothing, and stays paused, if leaving something out makes no room", async () => {
    await save(DOCUMENTS);
    storage.quotaExceeded = true;
    await sync.changeFileChoice("trip-1", BOTH, "en");
    expect(sync.getSaveState("trip-1").failure).toBe("storage");
    expect((await copy()).choice).toEqual(DOCUMENTS);
    expect(storedNames()).toEqual(["v.pdf", "t.pdf"]);
  });
});

describe("changing the choice", () => {
  it("removes what is no longer chosen and downloads what is", async () => {
    await save(BOTH);
    requested = [];
    await sync.changeFileChoice("trip-1", DOCUMENTS, "en");
    expect(storedNames()).toEqual(["v.pdf", "t.pdf"]);
    expect(requested).toEqual([]);
    await sync.changeFileChoice("trip-1", { documents: false, photos: true }, "en");
    expect(storedNames()).toHaveLength(5);
    expect(storedNames()).not.toContain("t.pdf");
    await sync.changeFileChoice("trip-1", { documents: false, photos: false }, "en");
    expect(await storage.keys()).not.toContain(FILES);
    expect((await copy()).choice).toEqual({ documents: false, photos: false });
  });

  it("asks for the list first for a copy saved with Story 17.1", async () => {
    const files = bundle.files;
    delete bundle.files;
    await save();
    expect(await missing()).toEqual([]);
    bundle = { ...bundle, files };
    await sync.changeFileChoice("trip-1", DOCUMENTS, "en");
    expect(storedNames()).toEqual(["v.pdf", "t.pdf"]);
  });

  it("changes nothing, and says why, if that list cannot be had", async () => {
    delete bundle.files;
    await save();
    bundleAnswer = () => Promise.reject(new TypeError("offline"));
    await sync.changeFileChoice("trip-1", DOCUMENTS, "en");
    expect(sync.getSaveState("trip-1")).toEqual({ pending: false, failure: "network" });
    expect((await copy()).choice).toBeUndefined();
  });

  it("does not store a file that is no longer chosen when it arrives, and goes on with the rest", async () => {
    const photo = holdBack("hero.jpg");
    await sync.saveTripOffline("trip-1", "en", BOTH);
    await photo.reached();
    const changed = sync.changeFileChoice("trip-1", DOCUMENTS, "en");
    await vi.waitFor(async () => expect((await copy()).choice).toEqual(DOCUMENTS));
    photo.release();
    await changed;
    expect(storedNames()).toEqual(["v.pdf", "t.pdf"]);
    expect(requested).toHaveLength(3);
  });

  it("is kept by a refresh that started before it", async () => {
    await save(DOCUMENTS);
    let answer: (response: Response) => void = () => undefined;
    bundleAnswer = () => new Promise<Response>((resolve) => (answer = resolve));
    const refreshing = sync.refreshCopies("de");
    await new Promise((resolve) => setTimeout(resolve, 5));
    await store.writeFileChoice("trip-1", "user-1", BOTH);
    answer(Response.json({ data: { ...bundle, generatedAt: "2020-01-02T00:00:00.000Z" }, error: null }));
    await refreshing;
    expect(await copy()).toMatchObject({ choice: BOTH, language: "de", bundle: { generatedAt: "2020-01-02T00:00:00.000Z" } });
  });
});

describe("refreshing", () => {
  const NEWER = "2020-01-02T00:00:00.000Z";

  it("keeps stored files the server cannot read for now, and removes those the plan no longer names", async () => {
    await save(BOTH);
    const [first, ...rest] = bundle.files!;
    bundle = { ...bundle, generatedAt: NEWER, files: [], filesUnavailable: rest.map(({ path, kind }) => ({ path, kind })) };
    requested = [];
    await sync.refreshCopies("en");
    await keep();
    expect(storedNames()).toHaveLength(6);
    expect(storedNames()).not.toContain(first.path.replace(at(""), ""));
    expect(requested).toEqual([]);
    // Not chosen any more: goes all the same.
    await sync.changeFileChoice("trip-1", DOCUMENTS, "en");
    expect(storedNames().every((name) => name.endsWith(".pdf"))).toBe(true);
  });

  it("deletes nothing when the answer has no list at all", async () => {
    await save(BOTH);
    bundle = { ...bundle, generatedAt: NEWER };
    delete bundle.files;
    await sync.refreshCopies("en");
    await keep();
    expect(storedNames()).toHaveLength(7);
  });

  it("brings the files up to date after a change of the language", async () => {
    await save(DOCUMENTS);
    const [gone, changed] = bundle.files!;
    bundle = { ...bundle, generatedAt: NEWER, files: [{ ...changed, version: 'W/"new"' }] };
    requested = [];
    await sync.refreshCopiesForLanguage("de");
    await vi.waitFor(async () => expect(await missing()).toEqual([]));
    expect(requested).toEqual([changed.path]);
    expect(storedNames()).not.toContain(gone.path.replace(at(""), ""));
  });

  it("clears an old failure once the copy could be refreshed", async () => {
    await save(DOCUMENTS);
    delete fileAnswers[at("t.pdf")];
    const good = bundleAnswer;
    bundleAnswer = () => Promise.reject(new TypeError("offline"));
    const files = bundle.files;
    delete bundle.files;
    await store.writeRefreshedCopy({ bundle: { ...bundle, generatedAt: NEWER }, language: "en" });
    await sync.changeFileChoice("trip-1", BOTH, "en");
    expect(sync.getSaveState("trip-1").failure).toBe("network");
    bundle = { ...bundle, files, generatedAt: "2020-01-03T00:00:00.000Z" };
    bundleAnswer = good;
    await sync.refreshCopies("en");
    expect(sync.getSaveState("trip-1").failure).toBeNull();
  });

  it("downloads only new and changed files, and removes deleted ones", async () => {
    await save(BOTH);
    const changed = { ...listed("hero.jpg"), bytes: 44, version: 'W/"hero.jpg-2"' };
    const added: OfflineFile = { path: at("new.pdf"), kind: "document", bytes: 9, version: 'W/"new-1"' };
    bundle = {
      ...bundle,
      generatedAt: "2020-01-02T00:00:00.000Z",
      files: [...bundle.files!.filter((file) => ![at("hero.jpg"), at("stay.jpg")].includes(file.path)), changed, added],
    };
    requested = [];
    const hero = holdBack("hero.jpg");
    await sync.refreshCopies("en");
    expect(await missing()).toEqual(["hero.jpg", "new.pdf"]);
    const running = keep();
    await hero.reached();
    // The old picture stays until the new one is complete, but the trip is not complete.
    expect((await fileStore.readStoredFile(at("hero.jpg")))!.headers.get("X-Offline-Version")).toBe('W/"hero.jpg-1"');
    expect(storedNames()).not.toContain("stay.jpg");
    hero.release();
    await running;
    expect(requested).toEqual([at("new.pdf"), at("hero.jpg")]);
    expect((await (await fileStore.readStoredFile(at("hero.jpg")))!.arrayBuffer()).byteLength).toBe(44);
    expect(await missing()).toEqual([]);
  });

  it("keeps the old version when the new one does not arrive completely", async () => {
    await save(BOTH);
    bundle = {
      ...bundle,
      generatedAt: "2020-01-02T00:00:00.000Z",
      files: bundle.files!.map((file) => (file.path === at("hero.jpg") ? { ...file, bytes: 44, version: "new" } : file)),
    };
    fileAnswers[at("hero.jpg")] = () => new Response(new Uint8Array(43));
    await sync.refreshCopies("en");
    await keep();
    expect((await (await fileStore.readStoredFile(at("hero.jpg")))!.arrayBuffer()).byteLength).toBe(40);
    expect(await missing()).toEqual(["hero.jpg"]);
  });

  it("compares once more when the list changed during a download", async () => {
    const ticket = holdBack("v.pdf");
    await sync.saveTripOffline("trip-1", "en", DOCUMENTS);
    await ticket.reached();
    const added: OfflineFile = { path: at("new.pdf"), kind: "document", bytes: 9, version: "n" };
    bundle = { ...bundle, generatedAt: "2020-01-02T00:00:00.000Z", files: [...bundle.files!, added] };
    await sync.refreshCopies("en");
    ticket.release();
    await idle();
    expect(storedNames()).toEqual(["v.pdf", "t.pdf", "new.pdf"]);
  });
});

describe("deletion", () => {
  const wipes: [string, () => Promise<unknown>][] = [
    ["signing out", () => sync.removeAllCopies()],
    ["removing the copy", () => sync.removeTripCopy("trip-1")],
    ["another account", () => sync.claimCopiesForAccount("user-2")],
    [
      "removed access",
      () => {
        bundleAnswer = () => Response.json({ data: null, error: { code: "not_found", message: "x" } }, { status: 404 });
        return sync.refreshCopies("en");
      },
    ],
  ];
  const fileCaches = async () => (await storage.keys()).filter((name) => name.startsWith("travelplan-offline-files-"));

  it.each(wipes)("%s deletes every file", async (_name, wipe) => {
    await save(BOTH);
    const listener = vi.fn();
    fileStore.subscribeToFiles(listener);
    await wipe();
    expect(await fileCaches()).toEqual([]);
    expect(await store.listCopies()).toEqual([]);
    expect(listener).toHaveBeenCalled();
  });

  it.each(wipes)("%s during a download leaves nothing behind, even if the file still arrives", async (_name, wipe) => {
    const ticket = holdBackStubborn("t.pdf");
    await sync.saveTripOffline("trip-1", "en", BOTH);
    await ticket.reached();
    // Does not wait for the hanging download.
    await wipe();
    ticket.release();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(await fileCaches()).toEqual([]);
    expect(requested).toEqual([at("v.pdf"), at("t.pdf")]);
    expect(state()).toMatchObject({ running: false, failure: null });
  });

  // Nobody stops the download here: only the check at the moment of writing helps.
  it.each([
    ["signs out", () => store.deleteAllCopies()],
    ["removes the copy", () => store.deleteCopy("trip-1")],
    ["signs in as somebody else", () => store.deleteForeignCopies("user-2")],
  ])("stores nothing that arrives after another tab %s", async (_name, wipe) => {
    const ticket = holdBackStubborn("t.pdf");
    await sync.saveTripOffline("trip-1", "en", BOTH);
    await ticket.reached();
    await wipe();
    ticket.release();
    await idle();
    expect(await fileCaches()).toEqual([]);
    expect(requested).toEqual([at("v.pdf"), at("t.pdf")]);
  });

  it("stores nothing for a copy that now belongs to another account", async () => {
    const ticket = holdBackStubborn("t.pdf");
    await sync.saveTripOffline("trip-1", "en", BOTH);
    await ticket.reached();
    await store.deleteForeignCopies("user-2");
    const theirs = { bundle: offlineBundle({ accountId: "user-2" }), language: "en" as const, choice: BOTH };
    expect(await store.writeFirstCopy(theirs, await store.beginFirstSave())).toBe("written");
    ticket.release();
    await idle();
    expect(await fileCaches()).toEqual([]);
  });

  it("does not start a download for another account's copy", async () => {
    await save();
    await store.writeFileChoice("trip-1", "user-1", BOTH);
    await fileSync.startFileRuns("user-2");
    await fileSync.startFileRun("trip-1", "user-2");
    expect(requested).toEqual([]);
  });

  it("waits for a file that is being written, and then deletes it too", async () => {
    // Real exclusive locks, as in a browser.
    const tails = new Map<string, Promise<unknown>>();
    const request = (name: string, ...rest: unknown[]) => {
      const work = rest.at(-1) as (lock: unknown) => Promise<unknown>;
      const result = (tails.get(name) ?? Promise.resolve()).then(() => work({}));
      tails.set(name, result.catch(() => undefined));
      return result;
    };
    Object.defineProperty(window.navigator, "locks", { configurable: true, value: { request } });
    const files = await storage.open(FILES);
    const put = files.put.bind(files);
    let finishWriting: () => void = () => undefined;
    const writing = new Promise<void>((started) => {
      vi.spyOn(files, "put").mockImplementation(async (key, response) => {
        started();
        await new Promise<void>((resolve) => (finishWriting = resolve));
        await put(key, response);
      });
    });
    await sync.saveTripOffline("trip-1", "en", DOCUMENTS);
    await writing;
    let deleted = false;
    const wiping = store.deleteAllCopies().then(() => (deleted = true));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(deleted).toBe(false);
    finishWriting();
    await wiping;
    await idle();
    expect(await fileCaches()).toEqual([]);
  });

  it("does not go on to the next trip's files when signing out ends the first download", async () => {
    await save();
    await store.writeFileChoice("trip-1", "user-1", DOCUMENTS);
    const second = offlineBundle({ tripId: "trip-2", generatedAt: OLD });
    expect(
      await store.writeFirstCopy({ bundle: second, language: "en", choice: DOCUMENTS }, await store.beginFirstSave()),
    ).toBe("written");
    const ticket = holdBack("v.pdf");
    const automatic = keep();
    await ticket.reached();
    // Before the copies are gone: as if another tab still held the lock.
    fileSync.dropAllFileRuns();
    await automatic;
    expect(requested).toEqual([at("v.pdf")]);
  });

  it("removes the worker when the user's own step finds out that access is gone", async () => {
    fileAnswers[at("t.pdf")] = () => new Response("", { status: 404 });
    await save(DOCUMENTS);
    bundleAnswer = () => Response.json({ data: null, error: { code: "not_found", message: "x" } }, { status: 404 });
    await sync.loadMissingFiles("trip-1", "en");
    expect(await store.listCopies()).toEqual([]);
    expect(await navigator.serviceWorker.getRegistration("/")).toBeUndefined();
  });

  it("saves again right after a removal", async () => {
    const ticket = holdBackStubborn("v.pdf");
    await sync.saveTripOffline("trip-1", "en", DOCUMENTS);
    await ticket.reached();
    await sync.removeTripCopy("trip-1");
    expect(await sync.saveTripOffline("trip-1", "en", DOCUMENTS)).toEqual({ ok: true });
    delete fileAnswers[at("v.pdf")];
    ticket.release();
    await vi.waitFor(async () => expect(storedNames()).toEqual(["v.pdf", "t.pdf"]));
  });

  it("deletes files also when the trips are missing or cannot be read", async () => {
    await save(BOTH);
    await storage.delete("travelplan-offline-trips");
    await sync.removeAllCopies();
    expect(await fileCaches()).toEqual([]);

    await save(BOTH);
    const open = storage.open.bind(storage);
    vi.spyOn(storage, "open").mockImplementation(async (name) => {
      if (name === "travelplan-offline-trips") throw new Error("broken");
      return open(name);
    });
    await sync.removeAllCopies().catch(() => undefined);
    expect(await fileCaches()).toEqual([]);
  });

  it("removes files without a copy, and only those", async () => {
    await save(DOCUMENTS);
    await (await storage.open("travelplan-offline-files-gone")).put("/uploads/trips/gone/a.pdf", new Response("x"));
    await sync.reconcileWorker();
    expect(await fileCaches()).toEqual([FILES]);
  });
});
