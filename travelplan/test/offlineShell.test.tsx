// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { useSyncExternalStore } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OfflineShell, { OfflineShellSkeleton } from "@/components/features/offline/OfflineShell";
import type { Language } from "@/i18n";
import type { TripAccessRole } from "@/lib/auth/tripAccessRole";
import { beginFirstSave, listCopies, writeFirstCopy } from "@/lib/offline/copyStore";
import { OFFLINE_PROBE_INTERVAL_MS } from "@/lib/offline/config";
import { holdAutomaticSwitch } from "@/lib/offline/switchHold";
import { formatCopyDate } from "@/lib/offline/formatCopyDate";
import { MemoryCacheStorage, stubCaches } from "./helpers/memoryCaches";
import { offlineBundle, removeServiceWorkerStub, stubServiceWorker } from "./helpers/offlineFixtures";
import { Providers } from "./helpers/renderWithProviders";

/** Story 17.1. The offline pages (AC 5-9, 13), reading from a saved copy. */

const { assignLocation, reloadPage } = vi.hoisted(() => ({ assignLocation: vi.fn(), reloadPage: vi.fn() }));
vi.mock("@/lib/browser/assignLocation", () => ({ assignLocation }));
vi.mock("@/lib/browser/reloadPage", () => ({ reloadPage }));

// Like Next: the hooks follow `history.pushState` and `replaceState`.
const locationListeners = new Set<() => void>();
const notifyLocation = () => locationListeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  locationListeners.add(listener);
  return () => locationListeners.delete(listener);
};
const routerPush = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => useSyncExternalStore(subscribe, () => window.location.pathname, () => "/offline"),
  useSearchParams: () => new URLSearchParams(useSyncExternalStore(subscribe, () => window.location.search, () => "")),
  useRouter: () => ({ push: routerPush, replace: routerPush, back: routerPush, refresh: routerPush }),
}));

const ROLES: TripAccessRole[] = ["owner", "contributor", "viewer"];
const AS_OF = "2026-12-17T08:30:00.000Z";

let storage: MemoryCacheStorage;
let worker: ReturnType<typeof stubServiceWorker>;
const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();
const originalPush = window.history.pushState;
const originalReplace = window.history.replaceState;

const save = async (options: Parameters<typeof offlineBundle>[0] = {}, language: Language = "en") =>
  expect(await writeFirstCopy({ bundle: offlineBundle(options), language }, await beginFirstSave())).toBe("written");

const open = async (address: string, pageLanguage: Language = "en") => {
  window.history.replaceState(null, "", address);
  const view = render(
    <Providers language={pageLanguage}>
      <OfflineShell />
    </Providers>,
  );
  await waitFor(() => expect(screen.queryByTestId("offline-shell-loading")).not.toBeInTheDocument());
  return view;
};

const visibleText = () => document.body.textContent ?? "";

beforeEach(() => {
  storage = stubCaches();
  worker = stubServiceWorker();
  fetchMock.mockReset();
  fetchMock.mockRejectedValue(new TypeError("offline"));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("scrollTo", vi.fn());
  assignLocation.mockReset();
  reloadPage.mockReset();
  routerPush.mockReset();
  window.sessionStorage.clear();
  window.history.pushState = function (...args) {
    originalPush.apply(window.history, args);
    notifyLocation();
  };
  window.history.replaceState = function (...args) {
    originalReplace.apply(window.history, args);
    notifyLocation();
  };
});

afterEach(() => {
  cleanup();
  window.history.pushState = originalPush;
  window.history.replaceState = originalReplace;
  removeServiceWorkerStub();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.documentElement.lang = "";
});

/** Every button and link a person can use, sorted. Compared with `CONTROLS` below. */
const controls = () =>
  [...document.querySelectorAll<HTMLElement>("button, a, input, select, textarea, [role=button], [role=menuitem], [role=checkbox]")]
    .map((element) => `${element.tagName.toLowerCase()}: ${(element.getAttribute("aria-label") ?? element.textContent ?? "").trim()}`)
    .sort();

const PAGES = {
  list: { address: "/trips", ready: () => screen.findByText("Iceland") },
  overview: { address: "/trips/trip-1", ready: () => screen.findByRole("heading", { name: /Iceland/ }) },
  day: { address: "/trips/trip-1/days/day-1", ready: () => screen.findByText("Bring the tickets") },
  emptyDay: { address: "/trips/trip-1/days/day-2", ready: () => screen.findByText(/Day 2: Departure/) },
  costs: { address: "/trips/trip-1/costs", ready: () => screen.findByText(/Museum visit/) },
  packing: { address: "/trips/trip-1/packing", ready: () => screen.findByText("Passport") },
} as const;

const EVERYWHERE = ["a: TravelPlan", "button: Delete offline data from this device", "button: Try again"];
/** All there is, per page. A control that is new offline has to be added here on purpose. */
const CONTROLS: Record<keyof typeof PAGES, (role: TripAccessRole) => string[]> = {
  list: (role) => [
    role === "owner"
      ? "a: Open trip Iceland"
      : `a: Open trip Iceland, shared with you as ${role === "viewer" ? "Viewer" : "Contributor"}`,
  ],
  overview: (role) => [
    "a: Harbour Hotel",
    "a: Harbour walk",
    "a: Open cost overview",
    "a: Open day view: Day 1: Arrival",
    "a: Open day view: Day 2: Departure",
    "a: Open packing list, 0 of 1 packed",
    ...(role === "viewer" ? [] : ["button: Expand bucket list"]),
  ],
  day: () => ["a: Go to next day", "a: Open link", "a: Open link", "button: More actions"],
  emptyDay: () => ["a: Go to previous day", "a: Open link", "button: More actions"],
  costs: () => ["a: ← Back to trip", "button: Days", "button: Months"],
  packing: () => ["a: ← Back to trip", "button: All", "button: Not packed yet", "div: All tags", "div: hand luggage"],
};

describe.each(ROLES)("as %s", (role) => {
  beforeEach(() => save({ role, generatedAt: AS_OF }));

  it.each(Object.keys(PAGES) as (keyof typeof PAGES)[])("%s: opens from the copy, without a request, picture or write", async (page) => {
    await open(PAGES[page].address);
    await PAGES[page].ready();
    // The media lists and the bucket list arrive after the page.
    await act(() => new Promise((resolve) => setTimeout(resolve, 30)));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(document.querySelector("img")).toBeNull();
    const html = document.documentElement.outerHTML;
    expect(html).not.toContain("/uploads");
    expect(html).not.toContain("world-map-placeholder");
    expect(html).not.toContain("<form");
    expect(screen.getByTestId("offline-notice")).toHaveTextContent(`Offline – as of ${formatCopyDate(AS_OF, "en")}`);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(controls()).toEqual([...EVERYWHERE, ...CONTROLS[page](role)].sort());
  });

  it("shows the bucket list to those who see it online", async () => {
    await open("/trips/trip-1");
    await PAGES.overview.ready();
    if (role === "viewer") {
      await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
      expect(visibleText()).not.toContain("Secret hot spring");
    } else {
      fireEvent.click(screen.getByRole("button", { name: "Expand bucket list" }));
      expect(await screen.findByText("Secret hot spring")).toBeInTheDocument();
    }
    cleanup();
    await open("/trips/trip-1/days/day-1");
    await PAGES.day.ready();
    if (role === "viewer") {
      await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
      expect(visibleText()).not.toContain("Secret hot spring");
    } else {
      expect(await screen.findByText("Secret hot spring")).toBeInTheDocument();
    }
  });

  it("has only the way back in the day's menu", async () => {
    await open("/trips/trip-1/days/day-1?open=stay");
    await PAGES.day.ready();
    fireEvent.click(screen.getByTestId("day-hero-overflow"));
    expect(within(await screen.findByRole("menu")).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Back to trip"]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("the day offline", () => {
  beforeEach(() => save());

  it("keeps places, legs, notes and links readable, and names photos and documents", async () => {
    await open("/trips/trip-1/days/day-1");
    await PAGES.day.ready();
    expect(await screen.findByText("Ticket")).toBeInTheDocument();
    expect(screen.getByText("Voucher")).toBeInTheDocument();
    expect(screen.getByText("Ticket").closest("a")).toBeNull();
    expect(visibleText()).toContain("Bring the tickets");
    // Where to be and where to sleep: online these are on the map marker and in the edit dialogs.
    const stay = within(screen.getByTestId("timeline-current-stay"));
    expect(stay.getByTestId("offline-place")).toHaveTextContent("Old Harbour");
    expect(stay.getByTestId("offline-stay-notes")).toHaveTextContent("Ring the bell");
    const [museum, walk] = screen.getAllByTestId("day-plan-item-card");
    expect(within(museum).getByTestId("offline-place")).toHaveTextContent("Museum Street 1");
    expect(within(walk).queryByTestId("offline-place")).not.toBeInTheDocument();
    expect(visibleText()).toContain("Car · 25m · 12.5 km");
    expect(screen.getByRole("img", { name: "Inline map - Not saved offline" })).toBeInTheDocument();
    expect(screen.getByTestId("offline-map-note")).toHaveTextContent("Map needs a connection");
    expect(document.querySelector('a[href="https://museum.example"]')).toHaveAttribute("target", "_blank");
  });
});

describe("the day after a stay, offline", () => {
  it("shows the previous night's address and notes too", async () => {
    await save();
    await open("/trips/trip-1/days/day-2");
    await PAGES.emptyDay.ready();
    const stay = within(screen.getByTestId("timeline-previous-stay"));
    expect(stay.getByTestId("offline-place")).toHaveTextContent("Old Harbour");
    expect(stay.getByTestId("offline-stay-notes")).toHaveTextContent("Ring the bell");
  });
});

describe("moving around", () => {
  beforeEach(() => save());

  it("follows its own links without the router or the network", async () => {
    await open("/trips");
    fireEvent.click(await screen.findByRole("link", { name: /Iceland/ }));
    expect(window.location.pathname).toBe("/trips/trip-1");
    await PAGES.overview.ready();
    act(() => window.history.pushState(null, "", "/trips/trip-1/days/day-1"));
    await PAGES.day.ready();
    fireEvent.click(screen.getByTestId("day-hero-next"));
    await PAGES.emptyDay.ready();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);

    act(() => window.history.pushState(null, "", "/trips/trip-1/costs"));
    fireEvent.click(await screen.findByRole("link", { name: /Back to trip/ }));
    expect(window.location.pathname).toBe("/trips/trip-1");
    fireEvent.click(screen.getByRole("link", { name: "TravelPlan" }));
    expect(window.location.pathname).toBe("/trips");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(routerPush).not.toHaveBeenCalled();
  });

  it("leaves external links, and clicks for a new tab, to the browser", async () => {
    await open("/trips/trip-1/days/day-1");
    await PAGES.day.ready();
    const before = window.location.href;
    // `true`: nobody called `preventDefault()`. The listener keeps jsdom from trying to navigate.
    const reached: boolean[] = [];
    const stop = (event: Event) => {
      reached.push(!event.defaultPrevented);
      event.preventDefault();
    };
    window.addEventListener("click", stop);
    fireEvent.click(document.querySelector('a[href="https://museum.example"]')!);
    fireEvent.click(screen.getByTestId("day-hero-next"), { metaKey: true });
    window.removeEventListener("click", stop);
    expect(reached).toEqual([true, true]);
    expect(window.location.href).toBe(before);
  });

  it.each(["offline", "live"])("removes ?%s=1, so that a reload asks the network, with the limit", async (parameter) => {
    await open(`/trips/trip-1?${parameter}=1&x=1`);
    await waitFor(() => expect(window.location.search).toBe("?x=1"));
  });
});

describe("addresses that cannot be shown", () => {
  it.each(["/trips/trip-1/map", "/trips/trip-1/days/day-1/map", "/trips/trip-1/days/day-1/print", "/trips/trip-1/nonsense", "/somewhere"])(
    "%s needs a connection",
    async (address) => {
      await save();
      await open(address);
      expect(screen.getByRole("heading", { name: "This page needs a connection." })).toBeInTheDocument();
      fireEvent.click(screen.getByRole("link", { name: "To the saved trips" }));
      expect(await screen.findByText("Iceland")).toBeInTheDocument();
    },
  );

  it("says that a trip is not saved", async () => {
    await save();
    await open("/trips/trip-2/costs");
    expect(screen.getByTestId("offline-message")).toHaveTextContent("This trip is not saved on this device.");
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("says that a copy cannot be read, on the trip and on the list", async () => {
    const cache = await storage.open("travelplan-offline-trips");
    await cache.put("/__offline/trips/trip-1", new Response("{ broken"));
    await open("/trips/trip-1");
    expect(screen.getByTestId("offline-message")).toHaveTextContent("The offline copy cannot be read.");
    expect(screen.queryByRole("link", { name: "To the saved trips" })).not.toBeInTheDocument();
    cleanup();
    await open("/trips");
    expect(screen.getByTestId("offline-message")).toHaveTextContent("The offline copy cannot be read.");
  });

  it("says that there is no offline data, and offers nothing to delete", async () => {
    await open("/offline");
    expect(screen.getByTestId("offline-message")).toHaveTextContent("There is no offline data on this device.");
    expect(screen.queryByRole("button", { name: /Delete offline data/ })).not.toBeInTheDocument();
  });

  it("says that a day does not exist in the saved trip", async () => {
    await save();
    await open("/trips/trip-1/days/unknown");
    expect(await screen.findByRole("link", { name: "Back to trip" })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("the list", () => {
  it("shows the saved trips, the oldest date, and that others need a connection", async () => {
    await save({ generatedAt: AS_OF });
    await save({ tripId: "trip-2", name: "Norway", generatedAt: "2026-12-10T10:00:00.000Z" });
    await open("/trips");
    expect(await screen.findByText("Norway")).toBeInTheDocument();
    expect(screen.getByText("Iceland")).toBeInTheDocument();
    expect(screen.getByText("Other trips need a connection.")).toBeInTheDocument();
    expect(screen.getByTestId("offline-notice")).toHaveTextContent(formatCopyDate("2026-12-10T10:00:00.000Z", "en"));
  });
});

describe("language", () => {
  it("is the copy's, whatever the stored page was rendered in", async () => {
    await save({ generatedAt: AS_OF }, "de");
    await open("/trips/trip-1", "en");
    expect(screen.getByTestId("offline-notice")).toHaveTextContent(`Offline – Stand: ${formatCopyDate(AS_OF, "de")}`);
    expect(screen.getByRole("button", { name: "Erneut versuchen" })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("de");
  });

  it("changes with the trip", async () => {
    await save({}, "de");
    await save({ tripId: "trip-2", name: "Norway" }, "en");
    await open("/trips/trip-1");
    expect(screen.getByRole("button", { name: "Erneut versuchen" })).toBeInTheDocument();
    act(() => window.history.pushState(null, "", "/trips/trip-2"));
    expect(await screen.findByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
  });
});

describe("retry and the return of the connection", () => {
  beforeEach(() => save());
  const probeAnswer = (headers: Record<string, string>, status = 200) => new Response("x", { status, headers });

  it("retries by loading the page again", async () => {
    await open("/trips/trip-1");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(reloadPage).toHaveBeenCalledOnce();
  });

  it("goes to the live trips list from /offline, which the worker does not answer", async () => {
    await open("/offline");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(assignLocation).toHaveBeenCalledWith("/trips");
    expect(reloadPage).not.toHaveBeenCalled();
  });

  it("offers the live data when the app answers, and does not reload by itself", async () => {
    await open("/trips/trip-1");
    fetchMock.mockResolvedValue(probeAnswer({ "X-TravelPlan-Build": "b2" }));
    act(() => void window.dispatchEvent(new Event("online")));
    expect(await screen.findByText("The connection is back.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/sw.js", expect.objectContaining({ cache: "no-store" }));
    expect(reloadPage).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Load current data" }));
    // Not a plain reload: that has the 5 s limit, and a slow server would only ever show the copy again.
    expect(assignLocation).toHaveBeenCalledExactlyOnceWith("/trips/trip-1?live=1");
    expect(reloadPage).not.toHaveBeenCalled();
  });

  it.each([
    ["/offline", "/trips?live=1"],
    ["/", "/trips?live=1"],
    ["/trips/trip-1/days/day-1?x=1", "/trips/trip-1/days/day-1?x=1&live=1"],
  ])("loads the live page for %s", async (address, target) => {
    await open(address);
    fetchMock.mockResolvedValue(probeAnswer({ "X-TravelPlan-Build": "b2" }));
    act(() => void window.dispatchEvent(new Event("online")));
    fireEvent.click(await screen.findByRole("button", { name: "Load current data" }));
    expect(assignLocation).toHaveBeenCalledExactlyOnceWith(target);
  });

  it.each([
    ["a hotel's sign-in page", () => probeAnswer({})],
    ["an error with the header", () => probeAnswer({ "X-TravelPlan-Build": "b2" }, 503)],
  ])("is not fooled by %s", async (_name, answer) => {
    await open("/trips/trip-1");
    fetchMock.mockImplementation(async () => answer());
    act(() => void window.dispatchEvent(new Event("online")));
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)));
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(screen.queryByText("The connection is back.")).not.toBeInTheDocument();
  });

  it("looks every 15 seconds, gives up a silent answer after 5 seconds, and stops with the page", async () => {
    const view = await open("/trips/trip-1");
    view.unmount();
    vi.useFakeTimers();
    render(
      <Providers>
        <OfflineShell />
      </Providers>,
    );
    await act(() => vi.advanceTimersByTimeAsync(10));
    fetchMock.mockImplementation(
      (_input, init) => new Promise((_, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("aborted")))),
    );
    // Story 17.3: every 15 s, so the live page is back within about half a minute.
    expect(OFFLINE_PROBE_INTERVAL_MS).toBe(15_000);
    await act(() => vi.advanceTimersByTimeAsync(OFFLINE_PROBE_INTERVAL_MS));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(false);
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
    await act(() => vi.advanceTimersByTimeAsync(OFFLINE_PROBE_INTERVAL_MS));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    cleanup();
    await vi.advanceTimersByTimeAsync(OFFLINE_PROBE_INTERVAL_MS * 3);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not look while the page is hidden", async () => {
    await open("/trips/trip-1");
    const hidden = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    act(() => void window.dispatchEvent(new Event("online")));
    expect(fetchMock).not.toHaveBeenCalled();
    hidden.mockReturnValue("visible");
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    expect(fetchMock).toHaveBeenCalledOnce();
    hidden.mockRestore();
    await act(() => new Promise((resolve) => setTimeout(resolve, 5)));
  });
});

/** Story 17.3. Back to the live page by itself, once the connection holds. */
describe("switching back by itself", () => {
  beforeEach(() => save());
  const good = () => new Response("x", { status: 200, headers: { "X-TravelPlan-Build": "b2" } });
  const SECOND = 1000;

  /** Under fake timers from the start, so the probe's interval is a fake one too. */
  const openTimed = async (address: string) => {
    window.history.replaceState(null, "", address);
    vi.useFakeTimers();
    render(
      <Providers>
        <OfflineShell />
      </Providers>,
    );
    await act(() => vi.advanceTimersByTimeAsync(10));
    expect(screen.queryByTestId("offline-shell-loading")).not.toBeInTheDocument();
  };
  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
  const online = () => act(() => void window.dispatchEvent(new Event("online")));
  const setVisibility = (spy: ReturnType<typeof vi.spyOn>, state: "visible" | "hidden") => {
    spy.mockReturnValue(state);
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
  };
  /** Good answers from now on; `online` at once and the interval 15 s later make two good checks. */
  const confirmConnection = async () => {
    fetchMock.mockImplementation(async () => good());
    await online();
    await wait(OFFLINE_PROBE_INTERVAL_MS);
  };

  it("switches on the second good check of the interval, not on the first", async () => {
    await openTimed("/trips/trip-1");
    fetchMock.mockImplementation(async () => good());
    await wait(OFFLINE_PROBE_INTERVAL_MS - 10);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByText("The connection is back.")).toBeInTheDocument();
    expect(assignLocation).not.toHaveBeenCalled();
    await wait(OFFLINE_PROBE_INTERVAL_MS);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    // A normal navigation, so the worker keeps its 5 s limit; never `live=1`.
    expect(assignLocation).toHaveBeenCalledExactlyOnceWith("/trips/trip-1?auto=1");
    expect(reloadPage).not.toHaveBeenCalled();
  });

  it("switches only once, however many good checks follow, also after a new run of them", async () => {
    await openTimed("/trips/trip-1");
    await confirmConnection();
    expect(assignLocation).toHaveBeenCalledOnce();
    // The page may take a moment to go; meanwhile the connection drops and returns.
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    // One interval at a time: React renders the states in between only at the end of each step.
    await wait(OFFLINE_PROBE_INTERVAL_MS);
    expect(screen.queryByText("The connection is back.")).not.toBeInTheDocument();
    for (let step = 0; step < 3; step += 1) await wait(OFFLINE_PROBE_INTERVAL_MS);
    expect(screen.getByText("The connection is back.")).toBeInTheDocument();
    expect(assignLocation).toHaveBeenCalledOnce();
  });

  it("does not count two good checks less than 10 seconds apart as two", async () => {
    await openTimed("/trips/trip-1");
    const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    fetchMock.mockImplementation(async () => good());
    await online();
    await wait(2 * SECOND);
    setVisibility(visibility, "visible");
    await wait(10);
    await online();
    await wait(7 * SECOND);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(assignLocation).not.toHaveBeenCalled();
    // The interval, 15 s after the first good check.
    await wait(6 * SECOND);
    expect(assignLocation).toHaveBeenCalledExactlyOnceWith("/trips/trip-1?auto=1");
    visibility.mockRestore();
  });

  it("starts counting again after a failed check", async () => {
    await openTimed("/trips/trip-1");
    fetchMock.mockImplementation(async () => good());
    await online();
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await wait(OFFLINE_PROBE_INTERVAL_MS);
    expect(screen.queryByText("The connection is back.")).not.toBeInTheDocument();
    await wait(OFFLINE_PROBE_INTERVAL_MS);
    expect(screen.getByText("The connection is back.")).toBeInTheDocument();
    expect(assignLocation).not.toHaveBeenCalled();
    await wait(OFFLINE_PROBE_INTERVAL_MS);
    expect(assignLocation).toHaveBeenCalledOnce();
  });

  it("starts counting again when the page was hidden, and neither looks nor switches while hidden", async () => {
    await openTimed("/trips/trip-1");
    const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    fetchMock.mockImplementation(async () => good());
    await online();
    await wait(5 * SECOND);
    setVisibility(visibility, "hidden");
    await wait(OFFLINE_PROBE_INTERVAL_MS * 4);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(assignLocation).not.toHaveBeenCalled();
    // Back in front: a check at once, which is the first of a new run.
    setVisibility(visibility, "visible");
    await wait(10);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await wait(OFFLINE_PROBE_INTERVAL_MS);
    expect(assignLocation).not.toHaveBeenCalled();
    await wait(OFFLINE_PROBE_INTERVAL_MS);
    expect(assignLocation).toHaveBeenCalledOnce();
    visibility.mockRestore();
  });

  it.each([
    ["/trips", "/trips?auto=1"],
    ["/offline", "/trips?auto=1"],
    ["/", "/trips?auto=1"],
    ["/trips/trip-1", "/trips/trip-1?auto=1"],
    ["/trips/trip-1/days/day-1?x=1", "/trips/trip-1/days/day-1?x=1&auto=1"],
    ["/trips/trip-1/costs", "/trips/trip-1/costs?auto=1"],
    ["/trips/trip-1/packing?tag=a", "/trips/trip-1/packing?tag=a&auto=1"],
  ])("opens the live version of %s", async (address, target) => {
    await openTimed(address);
    await confirmConnection();
    expect(assignLocation).toHaveBeenCalledExactlyOnceWith(target);
  });

  it("follows the page the reader has moved to", async () => {
    await openTimed("/trips/trip-1");
    act(() => window.history.pushState(null, "", "/trips/trip-1/days/day-2"));
    await confirmConnection();
    expect(assignLocation).toHaveBeenCalledExactlyOnceWith("/trips/trip-1/days/day-2?auto=1");
  });

  it("waits while the delete confirmation is open, and switches within a second of closing it, without asking again", async () => {
    await openTimed("/trips/trip-1");
    fireEvent.click(screen.getByRole("button", { name: "Delete offline data from this device" }));
    await wait(500);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await confirmConnection();
    await wait(10 * SECOND);
    expect(assignLocation).not.toHaveBeenCalled();
    const checks = fetchMock.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Keep offline data" }));
    // The closing animation, then the next look a second later at most.
    await wait(1500);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await wait(500);
    expect(assignLocation).toHaveBeenCalledExactlyOnceWith("/trips/trip-1?auto=1");
    expect(fetchMock).toHaveBeenCalledTimes(checks);
  });

  it("waits while a menu is open", async () => {
    await openTimed("/trips/trip-1/days/day-1");
    await wait(30);
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    await wait(500);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await confirmConnection();
    await wait(5 * SECOND);
    expect(assignLocation).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    // The menu's closing animation, then the next look a second later at most.
    await wait(2000);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await wait(1000);
    expect(assignLocation).toHaveBeenCalledOnce();
  });

  it("waits while the share sheet is open, and switches once it is closed", async () => {
    await openTimed("/trips/trip-1");
    const release = holdAutomaticSwitch();
    await confirmConnection();
    await wait(30 * SECOND);
    expect(assignLocation).not.toHaveBeenCalled();
    release();
    await wait(1000);
    expect(assignLocation).toHaveBeenCalledOnce();
  });

  it("does not switch when the connection fails again while it waits", async () => {
    await openTimed("/trips/trip-1");
    const release = holdAutomaticSwitch();
    await confirmConnection();
    fetchMock.mockRejectedValue(new TypeError("offline"));
    await wait(OFFLINE_PROBE_INTERVAL_MS);
    release();
    await wait(5 * SECOND);
    expect(assignLocation).not.toHaveBeenCalled();
  });

  it("pauses for 2 minutes after a switch that ended in the copy, offering the live data meanwhile", async () => {
    await openTimed("/trips/trip-1/days/day-1?x=1&auto=1");
    // The marker is read and gone; a reload acts normally.
    expect(window.location.search).toBe("?x=1");
    await confirmConnection();
    const checksBefore = fetchMock.mock.calls.length;
    await wait(OFFLINE_PROBE_INTERVAL_MS * 6);
    expect(assignLocation).not.toHaveBeenCalled();
    // It keeps checking during the pause (AC 4).
    expect(fetchMock.mock.calls.length).toBe(checksBefore + 6);
    expect(screen.getByText("The connection is back.")).toBeInTheDocument();
    // 2 minutes after the page opened.
    await wait(2 * 60 * SECOND - OFFLINE_PROBE_INTERVAL_MS * 7);
    expect(assignLocation).toHaveBeenCalledExactlyOnceWith("/trips/trip-1/days/day-1?x=1&auto=1");
  });

  it("keeps the button for the live data during the pause, waiting without a limit", async () => {
    await openTimed("/trips/trip-1?auto=1");
    await confirmConnection();
    fireEvent.click(screen.getByRole("button", { name: "Load current data" }));
    expect(assignLocation).toHaveBeenCalledExactlyOnceWith("/trips/trip-1?live=1");
  });
});

describe("deleting the offline data", () => {
  beforeEach(async () => {
    worker.state.registered = true;
    await save();
    await save({ tripId: "trip-2", name: "Norway" });
  });

  it("asks first, then removes every copy and the worker", async () => {
    await open("/trips/trip-1/days/day-1");
    await PAGES.day.ready();
    fireEvent.click(screen.getByRole("button", { name: "Delete offline data from this device" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("All trips saved offline will be deleted from this device.");
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete offline data from this device" }));
    expect(await screen.findByText("There is no offline data on this device.")).toBeInTheDocument();
    expect(await listCopies()).toEqual([]);
    await waitFor(() => expect(worker.unregister).toHaveBeenCalled());
    expect(visibleText()).not.toContain("Museum visit");
  });

  it("notices on return that another tab deleted everything while this one was frozen", async () => {
    await open("/trips/trip-1");
    await PAGES.overview.ready();
    // Behind the store's back: a frozen page gets no message.
    await storage.delete("travelplan-offline-trips");
    act(() => void window.dispatchEvent(new Event("pageshow")));
    expect(await screen.findByText("There is no offline data on this device.")).toBeInTheDocument();
  });

  it("does not read the page again on return when nothing changed", async () => {
    await open("/trips/trip-1/days/day-1");
    await PAGES.day.ready();
    const card = screen.getAllByTestId("day-plan-item-card")[0];
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
    expect(card).toBeInTheDocument();
  });

  it("keeps everything when asked to", async () => {
    await open("/trips");
    fireEvent.click(await screen.findByRole("button", { name: "Delete offline data from this device" }));
    fireEvent.click(await screen.findByRole("button", { name: "Keep offline data" }));
    expect(await listCopies()).toHaveLength(2);
    expect(worker.unregister).not.toHaveBeenCalled();
  });
});

describe("the stored page", () => {
  it("is the same skeleton under every address, with nothing personal in it", async () => {
    await save();
    window.history.replaceState(null, "", "/trips/trip-1");
    const html = renderToString(
      <Providers>
        <OfflineShell />
      </Providers>,
    );
    expect(html).toContain("offline-shell-loading");
    expect(html).toBe(
      renderToString(
        <Providers>
          <OfflineShellSkeleton />
        </Providers>,
      ),
    );
  });
});
