// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "@/app/(auth)/auth/login/page";
import HeaderMenu from "@/components/HeaderMenu";
import OfflineCopyKeeper from "@/components/features/offline/OfflineCopyKeeper";
import OfflineSaveDialog from "@/components/features/offline/OfflineSaveDialog";
import OfflineTripAction from "@/components/features/offline/OfflineTripAction";
import { useOpenInstanceKey } from "@/components/ui/DialogShell";
import type { Language } from "@/i18n";
import { liveReader, resetConnectionMonitor } from "@/lib/offline/connectionMonitor";
import { claimCopiesForAccount, removeAllCopies } from "@/lib/offline/copySync";
import { beginFirstSave, listCopies, readCopy, writeFirstCopy } from "@/lib/offline/copyStore";
import { startFileRuns } from "@/lib/offline/fileSync";
import { formatCopyDate } from "@/lib/offline/formatCopyDate";
import type { FileChoice } from "@/lib/offline/tripBundle";
import { MemoryCacheStorage, stubCaches } from "./helpers/memoryCaches";
import { offlineBundle, offlineFiles, removeServiceWorkerStub, stubServiceWorker } from "./helpers/offlineFixtures";
import { Providers, renderWithProviders } from "./helpers/renderWithProviders";

/** Story 17.1. What the live app does: the trip action, the keeper and its offer, sign-in, sign-out, language. */

const nav = vi.hoisted(() => ({ pathname: "/trips/trip-1", push: vi.fn(), refresh: vi.fn() }));
const { assignLocation } = vi.hoisted(() => ({ assignLocation: vi.fn() }));
vi.mock("@/lib/browser/assignLocation", () => ({ assignLocation }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: nav.push, refresh: nav.refresh }),
}));

const OLD = "2020-01-01T00:00:00.000Z";
const FRESH = new Date().toISOString();
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Safari/604.1";

let storage: MemoryCacheStorage;
let worker: ReturnType<typeof stubServiceWorker>;
let answers: Record<string, (init?: RequestInit) => Promise<Response> | Response>;
const requests: string[] = [];

const envelope = (data: unknown) => Response.json({ data, error: null });
const failure = (status: number, code: string) => Response.json({ data: null, error: { code, message: "x" } }, { status });
const save = async (
  options: Parameters<typeof offlineBundle>[0] = {},
  language: Language = "en",
  extra: { choice?: FileChoice; paused?: "cancelled" | "storage" } = {},
) => {
  worker.state.registered = true;
  expect(await writeFirstCopy({ bundle: offlineBundle(options), language, ...extra }, await beginFirstSave())).toBe("written");
};
const savedTrips = async () => (await listCopies()).map((entry) => entry.tripId);
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 20)));
const deferred = () => {
  let resolve: (response: Response) => void = () => undefined;
  let reject: (error: Error) => void = () => undefined;
  const promise = new Promise<Response>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
};

beforeEach(() => {
  storage = stubCaches();
  worker = stubServiceWorker();
  requests.length = 0;
  answers = {};
  nav.pathname = "/trips/trip-1";
  nav.push.mockReset();
  nav.refresh.mockReset();
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    requests.push(`${init?.method ?? "GET"} ${url}`);
    const answer = answers[url];
    if (!answer) throw new TypeError(`no answer for ${url}`);
    return answer(init);
  });
  resetConnectionMonitor();
});

afterEach(() => {
  cleanup();
  removeServiceWorkerStub();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the trip action", () => {
  let tripId = "";
  let next = 0;
  const SAVE = "Make available offline";
  const CHANGE = "Change documents and photos";
  const REMOVE = "Remove offline copy";
  const LOAD = "Download missing files";
  const CANCEL = "Cancel download";
  const BOTH: FileChoice = { documents: true, photos: true };
  const bundleUrl = () => `/api/trips/${tripId}/offline`;

  /** As in `TripTimeline`: the dialog beside the action. `split` puts the action at its other place. */
  const Host = ({ split = false }: { split?: boolean }) => {
    const [open, setOpen] = useState(false);
    const dialogKey = useOpenInstanceKey(open);
    const action = (
      <OfflineTripAction tripId={tripId} onChoose={() => setOpen(true)} buttonRef={null} onFocus={() => undefined} />
    );
    return (
      <>
        {split ? <section>{action}</section> : action}
        <OfflineSaveDialog key={dialogKey} open={open} tripId={tripId} onClose={() => setOpen(false)} />
      </>
    );
  };
  const show = (language: Language = "en") => renderWithProviders(<Host />, { language });
  const button = (name: string) => screen.findByRole("button", { name });
  const press = async (name: string) => fireEvent.click(await button(name));
  const buttons = () => within(screen.getByTestId("offline-trip-action")).getAllByRole("button").map((item) => item.textContent);
  const dialog = async () => within(await screen.findByRole("dialog"));
  const option = async (name: RegExp) => (await dialog()).getByRole("checkbox", { name });
  const confirm = async (name = "Save") => {
    const confirmButton = (await dialog()).getByRole("button", { name });
    await waitFor(() => expect(confirmButton).toBeEnabled());
    fireEvent.click(confirmButton);
  };
  const saveWithDefaults = async () => {
    await press(SAVE);
    await confirm();
  };
  const copy = async () => {
    const entry = await readCopy(tripId);
    return entry?.state === "ok" ? entry.copy : null;
  };
  const fileRequests = () => requests.filter((request) => request.includes("/uploads/"));
  const serveFiles = () =>
    offlineFiles(tripId).forEach((file) => {
      answers[file.path] = () => new Response(new Uint8Array(file.bytes), { headers: { ETag: file.version } });
    });

  // The state of a save outlives the component on purpose, so every test takes its own trip.
  beforeEach(() => {
    tripId = `action-${++next}`;
    answers[bundleUrl()] = () => envelope(offlineBundle({ tripId, generatedAt: FRESH }));
    serveFiles();
  });

  it("asks what to save, with documents ticked, numbers and sizes, and leaves nothing on the device by asking", async () => {
    show();
    await press(SAVE);
    expect(await screen.findByRole("heading", { name: SAVE })).toBeInTheDocument();
    expect((await dialog()).getByText("The trip plan is always saved. You can add:")).toBeInTheDocument();
    await waitFor(async () => expect((await dialog()).getByTestId("offline-documents-size")).toHaveTextContent("2 files, 0.1 MB"));
    expect((await dialog()).getByTestId("offline-photos-size")).toHaveTextContent("5 files, 0.1 MB");
    expect(await option(/Documents/)).toBeChecked();
    expect(await option(/Photos/)).not.toBeChecked();
    fireEvent.click((await dialog()).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(await caches.keys()).toEqual([]);
    expect(worker.container.register).not.toHaveBeenCalled();
    expect(await button(SAVE)).toBeEnabled();
  });

  it("names a single file in the singular, in German, and disables an option without files", async () => {
    const bundle = offlineBundle({ tripId });
    bundle.files = [{ ...bundle.files![0], bytes: 1_250_000 }];
    answers[bundleUrl()] = () => envelope(bundle);
    show("de");
    await press("Offline verfügbar machen");
    expect(await screen.findByText(/^1 Datei, 1,3\sMB$/)).toBeInTheDocument();
    expect(await option(/Fotos/)).toBeDisabled();
    expect((await dialog()).getByTestId("offline-photos-size")).toHaveTextContent("Keine Dateien vorhanden");
    expect(await option(/Dokumente/)).toBeEnabled();
  });

  it("does not save before the sizes are known; says why they are not, and tries again", async () => {
    const good = answers[bundleUrl()];
    answers[bundleUrl()] = () => failure(401, "unauthorized");
    show();
    await press(SAVE);
    expect(await screen.findByRole("alert")).toHaveTextContent(/sign in/i);
    expect((await dialog()).getByRole("button", { name: "Save" })).toBeDisabled();
    answers[bundleUrl()] = good;
    fireEvent.click((await dialog()).getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("2 files, 0.1 MB")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("saves the plan, then the documents, and shows the date", async () => {
    show();
    await saveWithDefaults();
    expect(await button(CHANGE)).toBeInTheDocument();
    expect(screen.getByText(`Saved offline, as of ${formatCopyDate(FRESH, "en")}`)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("All chosen files are saved.");
    expect(buttons()).toEqual([CHANGE, REMOVE]);
    expect(fileRequests()).toHaveLength(2);
    expect((await copy())?.choice).toEqual({ documents: true, photos: false });
  });

  it("is busy while the plan is saved, also after it was remounted at its other place", async () => {
    const view = show();
    await press(SAVE);
    await screen.findByText("2 files, 0.1 MB");
    const answer = deferred();
    answers[bundleUrl()] = () => answer.promise;
    await confirm();
    await waitFor(() => expect(screen.getByTestId("offline-trip-action")).toHaveTextContent("Saving for offline use …"));
    view.rerender(
      <Providers>
        <Host split />
      </Providers>,
    );
    const busy = await button(SAVE);
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute("aria-busy", "true");
    answer.resolve(envelope(offlineBundle({ tripId, generatedAt: FRESH })));
    expect(await button(CHANGE)).toBeEnabled();
  });

  it("shows the progress, keeps the focus, and cancels", async () => {
    const ticket = deferred();
    answers[`/uploads/trips/${tripId}/t.pdf`] = () => ticket.promise;
    show();
    (await button(SAVE)).focus();
    await saveWithDefaults();
    const cancel = await button(CANCEL);
    expect(buttons()).toEqual([CANCEL]);
    expect(await screen.findByText("1 of 2 files, 0.1 MB of 0.1 MB")).toBeInTheDocument();
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAccessibleName("Saving for offline use …");
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuetext", "1 of 2 files, 0.1 MB of 0.1 MB");
    expect(screen.getByRole("status")).not.toHaveTextContent("1 of 2");
    await waitFor(() => expect(cancel).toHaveFocus());
    fireEvent.click(cancel);
    // The request itself ends with the click; this one answers only now.
    ticket.reject(new Error("aborted"));
    expect(await screen.findByText("1 file is still missing.")).toBeInTheDocument();
    expect(buttons()).toEqual([LOAD, CHANGE, REMOVE]);
    expect(cancel).toHaveFocus();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    serveFiles();
    fireEvent.click(await button(LOAD));
    await button(CHANGE);
    await waitFor(() => expect(buttons()).toEqual([CHANGE, REMOVE]));
    expect(fileRequests().filter((request) => request.endsWith("v.pdf"))).toHaveLength(1);
  });

  it("says that the connection was lost when the user asked for the files", async () => {
    await save({ tripId, generatedAt: FRESH }, "en", { choice: BOTH, paused: "cancelled" });
    answers[`/uploads/trips/${tripId}/v.pdf`] = () => Promise.reject(new TypeError("offline"));
    show();
    expect(await screen.findByText("7 files are still missing.")).toBeInTheDocument();
    await press(LOAD);
    expect(await screen.findByRole("alert")).toHaveTextContent("no connection");
    expect(screen.getByText("7 files are still missing.")).toBeInTheDocument();
  });

  it("says that the device is full, and lets the user leave the photos out", async () => {
    storage.quotaExceededFor = (url) => url.endsWith("hero.jpg");
    await save({ tripId, generatedAt: FRESH }, "en", { choice: BOTH, paused: "cancelled" });
    show();
    await press(LOAD);
    expect(await screen.findByText(/There is not enough space on this device for all files/)).toBeInTheDocument();
    expect(screen.getByText("5 files are still missing.")).toBeInTheDocument();
    await press(CHANGE);
    const photos = await option(/Photos/);
    expect(photos).toBeChecked();
    fireEvent.click(photos);
    await confirm();
    await waitFor(() => expect(buttons()).toEqual([CHANGE, REMOVE]));
    expect(screen.queryByText(/not enough space/)).not.toBeInTheDocument();
    expect((await copy())?.choice).toEqual({ documents: true, photos: false });
  });

  it("opens with the current choice for a saved trip, with the numbers from the copy", async () => {
    await save({ tripId, generatedAt: FRESH }, "en", { choice: { documents: false, photos: true } });
    show();
    await press(CHANGE);
    expect(await option(/Documents/)).not.toBeChecked();
    expect(await option(/Photos/)).toBeChecked();
    expect((await dialog()).getByTestId("offline-photos-size")).toHaveTextContent("5 files");
    expect(requests).toEqual([]);
  });

  it("counts a copy from Story 17.1 as complete, and offers its files in the dialog", async () => {
    const old = offlineBundle({ tripId, generatedAt: FRESH });
    delete old.files;
    worker.state.registered = true;
    await writeFirstCopy({ bundle: old, language: "en" }, await beginFirstSave());
    show();
    await waitFor(() => expect(buttons()).toEqual([CHANGE, REMOVE]));
    expect(screen.getByRole("status")).not.toHaveTextContent("All chosen files");
    await press(CHANGE);
    expect(await screen.findByText("2 files, 0.1 MB")).toBeInTheDocument();
    const documents = await option(/Documents/);
    expect(documents).not.toBeChecked();
    fireEvent.click(documents);
    await confirm();
    await waitFor(() => expect(fileRequests()).toHaveLength(2));
  });

  it("removes the copy again, keeps the focus, and with the last one removes the worker", async () => {
    await save({ tripId });
    show();
    const remove = await button(REMOVE);
    act(() => remove.focus());
    fireEvent.click(remove);
    expect(await button(SAVE)).toHaveFocus();
    expect(await savedTrips()).toEqual([]);
    await waitFor(() => expect(worker.unregister).toHaveBeenCalled());
  });

  it("names a lost connection, and offers to try again", async () => {
    show();
    await press(SAVE);
    await screen.findByText("2 files, 0.1 MB");
    delete answers[bundleUrl()];
    await confirm();
    expect(await screen.findByText("Saving failed: no connection. Please try again.")).toBeInTheDocument();
    expect(await button(SAVE)).toBeEnabled();
    expect(screen.queryByText(/Saved offline/)).not.toBeInTheDocument();
  });

  it("drops the message of a failed first save once there is a copy, for example from another tab", async () => {
    show();
    await press(SAVE);
    await screen.findByText("2 files, 0.1 MB");
    delete answers[bundleUrl()];
    await confirm();
    await screen.findByText("Saving failed: no connection. Please try again.");
    await act(() => save({ tripId, generatedAt: FRESH }));
    expect(await button(CHANGE)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("leaves the focus alone when the user has clicked somewhere else during the download", async () => {
    const ticket = deferred();
    answers[`/uploads/trips/${tripId}/t.pdf`] = () => ticket.promise;
    show();
    (await button(SAVE)).focus();
    await saveWithDefaults();
    const cancel = await button(CANCEL);
    await waitFor(() => expect(cancel).toHaveFocus());
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    fireEvent.pointerDown(document.body);
    act(() => cancel.blur());
    ticket.resolve(new Response(new Uint8Array(30)));
    await button(CHANGE);
    await settle();
    expect(document.body).toHaveFocus();
  });

  it("says that another tab is already downloading, until that one has ended", async () => {
    let otherTabEnds: () => void = () => undefined;
    const otherTab = new Promise<void>((resolve) => (otherTabEnds = resolve));
    const request = async (name: string, ...rest: unknown[]) => {
      const work = rest.at(-1) as (lock: unknown) => Promise<unknown>;
      if (!name.startsWith("travelplan-offline-files-")) return work({});
      if ((rest[0] as { ifAvailable?: boolean }).ifAvailable) return work(null);
      await otherTab;
      return work({});
    };
    Object.defineProperty(window.navigator, "locks", { configurable: true, value: { request } });
    try {
      await save({ tripId, generatedAt: FRESH }, "en", { choice: BOTH });
      show();
      await press(LOAD);
      expect(await screen.findByText("The download is already running in another tab.")).toBeInTheDocument();
      expect(fileRequests()).toEqual([]);
      // An automatic run does not take the message away.
      await act(() => startFileRuns("user-1"));
      expect(screen.getByText("The download is already running in another tab.")).toBeInTheDocument();
      otherTabEnds();
      await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
      expect(await button(LOAD)).toBeEnabled();
    } finally {
      Reflect.deleteProperty(window.navigator, "locks");
    }
  });

  it("names a full device", async () => {
    show();
    await press(SAVE);
    await screen.findByText("2 files, 0.1 MB");
    storage.quotaExceeded = true;
    await confirm();
    expect(await screen.findByText("Saving failed: there is not enough free space on this device.")).toBeInTheDocument();
  });

  it("is not offered where the browser cannot do it", async () => {
    removeServiceWorkerStub();
    show();
    await settle();
    expect(screen.queryByTestId("offline-trip-action")).not.toBeInTheDocument();
  });

  describe("in a Safari tab on an iPhone", () => {
    beforeEach(() => void vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(IPHONE));

    it("explains the home screen in the dialog, and still saves", async () => {
      show("de");
      await press("Offline verfügbar machen");
      expect(await screen.findByText(/Füge TravelPlan zuerst zum Home-Bildschirm hinzu/)).toBeInTheDocument();
      await confirm("Trotzdem hier speichern");
      expect(await button("Offline-Kopie entfernen")).toBeInTheDocument();
    });

    it("says nothing about it in the home-screen app", async () => {
      Object.defineProperty(window.navigator, "standalone", { configurable: true, value: true });
      show();
      await saveWithDefaults();
      expect(screen.queryByText(/home screen/)).not.toBeInTheDocument();
      expect(await button(REMOVE)).toBeInTheDocument();
      Reflect.deleteProperty(window.navigator, "standalone");
    });
  });
});

describe("the keeper", () => {
  it("does nothing on a device without copies", async () => {
    renderWithProviders(<OfflineCopyKeeper accountId="user-1" />);
    await settle();
    expect(requests).toEqual([]);
    expect(worker.container.register).not.toHaveBeenCalled();
    expect(await caches.keys()).toEqual([]);
  });

  it("refreshes an old copy, in the current language, and leaves a fresh one alone", async () => {
    await save({ generatedAt: OLD });
    await save({ tripId: "trip-2", generatedAt: FRESH }, "de");
    answers["/api/trips/trip-1/offline"] = () => envelope(offlineBundle({ name: "Iceland, new", generatedAt: FRESH }));
    renderWithProviders(<OfflineCopyKeeper accountId="user-1" />, { language: "de" });
    await waitFor(async () => {
      const entry = (await listCopies()).find((candidate) => candidate.tripId === "trip-1");
      expect(entry?.state === "ok" && [entry.copy.bundle.summary.name, entry.copy.language]).toEqual(["Iceland, new", "de"]);
    });
    expect(requests).toEqual(["GET /api/trips/trip-1/offline"]);
  });

  it("runs again when the app comes to the foreground and when the connection returns", async () => {
    await save({ generatedAt: OLD });
    answers["/api/trips/trip-1/offline"] = () => failure(500, "server_error");
    renderWithProviders(<OfflineCopyKeeper accountId="user-1" />);
    await waitFor(() => expect(requests).toHaveLength(1));
    await settle();
    document.dispatchEvent(new Event("visibilitychange"));
    await waitFor(() => expect(requests).toHaveLength(2));
    await settle();
    window.dispatchEvent(new Event("online"));
    await waitFor(() => expect(requests).toHaveLength(3));
    expect(await savedTrips()).toEqual(["trip-1"]);
  });

  it("deletes another account's copies before it refreshes anything", async () => {
    await save({ accountId: "someone-else", generatedAt: OLD });
    renderWithProviders(<OfflineCopyKeeper accountId="user-1" />);
    await waitFor(async () => expect(await savedTrips()).toEqual([]));
    await settle();
    expect(requests).toEqual([]);
  });

  it("leaves the copies of an account that signed in later in another tab alone", async () => {
    await save({ generatedAt: FRESH });
    renderWithProviders(<OfflineCopyKeeper accountId="user-1" />);
    await settle();
    // Another tab: user-1 signs out, user-2 signs in and saves.
    await removeAllCopies();
    await claimCopiesForAccount("user-2");
    await save({ tripId: "trip-2", accountId: "user-2", generatedAt: OLD });
    document.dispatchEvent(new Event("visibilitychange"));
    await settle();
    expect(await savedTrips()).toEqual(["trip-2"]);
    expect(requests).toEqual([]);
  });

  it("takes ?live=1 out of the address", async () => {
    window.history.replaceState(null, "", "/trips/trip-1?live=1&x=1");
    renderWithProviders(<OfflineCopyKeeper accountId="user-1" />);
    await waitFor(() => expect(window.location.search).toBe("?x=1"));
    window.history.replaceState(null, "", "/");
  });

  it("takes ?auto=1 out of the address, the marker of the offline pages' automatic switch", async () => {
    window.history.replaceState(null, "", "/trips/trip-1/days/day-1?auto=1&x=1");
    renderWithProviders(<OfflineCopyKeeper accountId="user-1" />);
    await waitFor(() => expect(window.location.search).toBe("?x=1"));
    expect(window.location.pathname).toBe("/trips/trip-1/days/day-1");
    window.history.replaceState(null, "", "/");
  });

  it("continues missing files after a refresh, without waiting for them before the next one", async () => {
    await save({ generatedAt: OLD }, "en", { choice: { documents: true, photos: false } });
    answers["/api/trips/trip-1/offline"] = () => envelope(offlineBundle({ generatedAt: OLD }));
    answers["/uploads/trips/trip-1/v.pdf"] = () => new Promise<Response>(() => undefined);
    renderWithProviders(<OfflineCopyKeeper accountId="user-1" />);
    await waitFor(() => expect(requests).toEqual(["GET /api/trips/trip-1/offline", "GET /uploads/trips/trip-1/v.pdf"]));
    document.dispatchEvent(new Event("visibilitychange"));
    await waitFor(() => expect(requests).toHaveLength(3));
    expect(requests[2]).toBe("GET /api/trips/trip-1/offline");
  });

  it("downloads no files for another account's copy", async () => {
    await save({ accountId: "someone-else", generatedAt: FRESH }, "en", { choice: { documents: true, photos: true } });
    renderWithProviders(<OfflineCopyKeeper accountId="user-1" />);
    await waitFor(async () => expect(await savedTrips()).toEqual([]));
    await settle();
    expect(requests).toEqual([]);
  });

  it("registers a missing worker for copies that exist", async () => {
    await save({ generatedAt: FRESH });
    worker.state.registered = false;
    renderWithProviders(<OfflineCopyKeeper accountId="user-1" />);
    await waitFor(() => expect(worker.container.register).toHaveBeenCalled());
  });
});

describe("the offer to open the copy", () => {
  const OFFER = "offline-copy-offer";
  const keeper = () => renderWithProviders(<OfflineCopyKeeper accountId="user-1" />);

  it("appears when the page's data fails, and goes when it arrives", async () => {
    await save({ generatedAt: FRESH });
    keeper();
    await settle();
    expect(screen.queryByTestId(OFFER)).not.toBeInTheDocument();
    await act(async () => void (await liveReader("/api/trips/trip-1").catch(() => undefined)));
    expect(await screen.findByTestId(OFFER)).toHaveTextContent("The connection is poor.");
    expect(screen.getByRole("link", { name: "Open offline copy" })).toHaveAttribute("href", "/trips/trip-1?offline=1");
    answers["/api/trips/trip-1"] = () => envelope({});
    await act(async () => void (await liveReader("/api/trips/trip-1")));
    await waitFor(() => expect(screen.queryByTestId(OFFER)).not.toBeInTheDocument());
  });

  it("appears after 5 seconds without an answer", async () => {
    await save({ generatedAt: FRESH });
    keeper();
    await settle();
    vi.useFakeTimers();
    answers["/api/trips/trip-1"] = () => new Promise<Response>(() => undefined);
    void liveReader("/api/trips/trip-1");
    await act(() => vi.advanceTimersByTimeAsync(4900));
    expect(screen.queryByTestId(OFFER)).not.toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(200));
    expect(screen.getByTestId(OFFER)).toBeInTheDocument();
  });

  it.each([
    ["a trip that is not saved", "/trips/trip-2"],
    ["a page that is not in the copy", "/trips/trip-1/map"],
    ["a page that is not a trip page", "/account"],
  ])("does not appear on %s", async (_name, pathname) => {
    nav.pathname = pathname;
    await save({ generatedAt: FRESH });
    keeper();
    await settle();
    await act(async () => void (await liveReader("/api/x").catch(() => undefined)));
    await settle();
    expect(screen.queryByTestId(OFFER)).not.toBeInTheDocument();
  });

  it("forgets a failure of the previous page", async () => {
    await save({ generatedAt: FRESH });
    let go: (pathname: string) => void = () => undefined;
    const Host = () => {
      const [, setPathname] = useState("");
      go = (pathname) => {
        nav.pathname = pathname;
        setPathname(pathname);
      };
      return <OfflineCopyKeeper key="keeper" accountId="user-1" />;
    };
    renderWithProviders(<Host />);
    await settle();
    await act(async () => void (await liveReader("/api/x").catch(() => undefined)));
    expect(await screen.findByTestId(OFFER)).toBeInTheDocument();
    act(() => go("/trips/trip-1/costs"));
    await waitFor(() => expect(screen.queryByTestId(OFFER)).not.toBeInTheDocument());
  });
});

describe("signing in and out, and the language", () => {
  const CSRF = "/api/auth/csrf";
  const signIn = async () => {
    renderWithProviders(<LoginPage />);
    await settle();
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "a@example.com" } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "correctpassword" } });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
  };
  const openMenu = async () => {
    renderWithProviders(<HeaderMenu isAuthenticated />);
    await settle();
    fireEvent.click(screen.getByRole("button", { name: /open menu/i }));
    await settle();
  };

  beforeEach(() => {
    answers[CSRF] = () => envelope({ csrfToken: "token", authenticated: true });
  });

  it.each([
    ["the start page", false, "/"],
    ["the forced password change", true, "/auth/first-login-password"],
  ])("deletes another account's copies before going on to %s", async (_name, mustChangePassword, target) => {
    await save({ accountId: "someone-else" });
    answers["/api/auth/login"] = () => envelope({ userId: "user-1", mustChangePassword });
    let copiesWhenLeaving: Promise<string[]> | null = null;
    nav.push.mockImplementation(() => void (copiesWhenLeaving = savedTrips()));
    await signIn();
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith(target));
    expect(await copiesWhenLeaving).toEqual([]);
  });

  it("deletes another account's copies before going on to the connector's consent page", async () => {
    const target = "/oauth/authorize?client_id=x&state=s";
    window.history.replaceState(null, "", `/auth/login?returnTo=${encodeURIComponent(target)}`);
    await save({ accountId: "someone-else" });
    answers["/api/auth/login"] = () => envelope({ userId: "user-1", mustChangePassword: false });
    let copiesWhenLeaving: Promise<string[]> | null = null;
    assignLocation.mockImplementation(() => void (copiesWhenLeaving = savedTrips()));
    await signIn();
    await waitFor(() => expect(assignLocation).toHaveBeenCalledWith(target));
    expect(await copiesWhenLeaving).toEqual([]);
    window.history.replaceState(null, "", "/");
  });

  it("keeps the copies of whoever signs in again", async () => {
    await save({ accountId: "user-1" });
    answers["/api/auth/login"] = () => envelope({ userId: "user-1", mustChangePassword: false });
    await signIn();
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/"));
    expect(await savedTrips()).toEqual(["trip-1"]);
  });

  it("still signs in when the storage fails", async () => {
    await save({ accountId: "someone-else" });
    vi.spyOn(caches, "has").mockRejectedValue(new Error("broken"));
    answers["/api/auth/login"] = () => envelope({ userId: "user-1", mustChangePassword: false });
    await signIn();
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/"));
  });

  it("deletes everything on sign-out, before leaving", async () => {
    await save();
    answers["/api/auth/logout"] = () => envelope({ success: true });
    let copiesWhenLeaving: Promise<string[]> | null = null;
    nav.push.mockImplementation(() => void (copiesWhenLeaving = savedTrips()));
    await openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /sign out|log out/i }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/"));
    expect(await copiesWhenLeaving).toEqual([]);
    expect(worker.unregister).toHaveBeenCalled();
  });

  it("keeps everything when the sign-out fails", async () => {
    await save();
    answers["/api/auth/logout"] = () => failure(500, "server_error");
    await openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /sign out|log out/i }));
    await settle();
    expect(nav.push).not.toHaveBeenCalled();
    expect(await savedTrips()).toEqual(["trip-1"]);
  });

  it("still signs out when the deletion fails", async () => {
    await save();
    answers["/api/auth/logout"] = () => envelope({ success: true });
    await openMenu();
    vi.spyOn(caches, "has").mockRejectedValue(new Error("broken"));
    fireEvent.click(screen.getByRole("menuitem", { name: /sign out|log out/i }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/"));
  });

  it("keeps the copies when the session has expired", async () => {
    await save();
    answers[CSRF] = () => envelope({ csrfToken: "token", authenticated: false });
    await openMenu();
    expect(screen.queryByRole("menuitem", { name: /sign out|log out/i })).not.toBeInTheDocument();
    expect(await savedTrips()).toEqual(["trip-1"]);
  });

  it("saves the copies again after a change of the language, also fresh ones", async () => {
    await save({ generatedAt: FRESH }, "en");
    answers["/api/users/me/language"] = () => envelope({ userId: "user-1", preferredLanguage: "de" });
    answers["/api/trips/trip-1/offline"] = () => envelope(offlineBundle({ generatedAt: FRESH }));
    await openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /language/i }));
    fireEvent.click(await screen.findByRole("menuitem", { name: /deutsch|german/i }));
    await waitFor(async () => {
      const [entry] = await listCopies();
      expect(entry.state === "ok" && entry.copy.language).toBe("de");
    });
  });
});
