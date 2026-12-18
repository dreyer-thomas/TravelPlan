// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { StrictMode, useSyncExternalStore } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OfflineShell from "@/components/features/offline/OfflineShell";
import type { TripAccessRole } from "@/lib/auth/tripAccessRole";
import { OFFLINE_TRIPS_CACHE, OFFLINE_TRIP_KEY_PREFIX } from "@/lib/offline/config";
import { beginFirstSave, writeFirstCopy } from "@/lib/offline/copyStore";
import { stubCaches } from "./helpers/memoryCaches";
import { offlineBundle, removeServiceWorkerStub, stubServiceWorker } from "./helpers/offlineFixtures";
import { Providers } from "./helpers/renderWithProviders";

/**
 * Story 17.4 (AC 5). The start of the home-screen app without a connection: the worker serves the offline shell
 * under `/trips`, and the list there opens today's day of the one running saved trip, from the copy only and
 * without the router.
 */

const { appStart, routerPush } = vi.hoisted(() => ({
  appStart: { start: true, handled: false },
  routerPush: vi.fn(),
}));

vi.mock("@/lib/browser/appStart", () => ({
  isAppStart: () => appStart.start && !appStart.handled,
  markAppStartHandled: () => {
    appStart.handled = true;
  },
}));
vi.mock("@/lib/browser/assignLocation", () => ({ assignLocation: vi.fn() }));
vi.mock("@/lib/browser/reloadPage", () => ({ reloadPage: vi.fn() }));

// Like Next: the hooks follow `history.pushState` and `replaceState`.
const locationListeners = new Set<() => void>();
const notifyLocation = () => locationListeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  locationListeners.add(listener);
  return () => locationListeners.delete(listener);
};
vi.mock("next/navigation", () => ({
  usePathname: () => useSyncExternalStore(subscribe, () => window.location.pathname, () => "/offline"),
  useSearchParams: () => new URLSearchParams(useSyncExternalStore(subscribe, () => window.location.search, () => "")),
  useRouter: () => ({ push: routerPush, replace: routerPush, back: routerPush, refresh: routerPush }),
}));

const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();
const originalPush = window.history.pushState;
const originalReplace = window.history.replaceState;

/** The fixture trip runs 2027-06-01 (day-1, "Arrival") to 2027-06-02 (day-2, "Departure"). */
const save = async (tripId = "trip-1", role: TripAccessRole = "owner", { later = false } = {}) => {
  const bundle = offlineBundle({ tripId, name: tripId === "trip-1" ? "Iceland" : "Norway", role });
  if (later) {
    // A month on: not running on the fixture's "today".
    for (const dated of [bundle.summary, bundle.trip.trip]) {
      dated.startDate = "2027-07-01T00:00:00.000Z";
      dated.endDate = "2027-07-02T00:00:00.000Z";
    }
  }
  expect(await writeFirstCopy({ bundle, language: "en" }, await beginFirstSave())).toBe("written");
};

/** Damages a saved copy in place, as an interrupted write or an old format would leave it. */
const breakCopy = async (tripId: string) => {
  const cache = await caches.open(OFFLINE_TRIPS_CACHE);
  await cache.put(`${OFFLINE_TRIP_KEY_PREFIX}${tripId}`, new Response("{broken", { headers: { "X-Offline-Account": "user-1" } }));
};

const open = async (address: string, { strict = false } = {}) => {
  window.history.replaceState(null, "", address);
  const shell = (
    <Providers>
      <OfflineShell />
    </Providers>
  );
  render(strict ? <StrictMode>{shell}</StrictMode> : shell);
  await waitFor(() => expect(screen.queryByTestId("offline-shell-loading")).not.toBeInTheDocument());
};

/** Only the probe may ask the network in the shell. */
const nonProbeRequests = () => fetchMock.mock.calls.map(([input]) => String(input)).filter((url) => url !== "/sw.js");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2027, 5, 2, 9, 0) });
  appStart.start = true;
  appStart.handled = false;
  routerPush.mockReset();
  stubCaches();
  stubServiceWorker();
  fetchMock.mockReset();
  fetchMock.mockRejectedValue(new TypeError("offline"));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("scrollTo", vi.fn());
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
});

describe("start on today's day, offline", () => {
  it.each(["owner", "contributor", "viewer"] as TripAccessRole[])(
    "opens today's day of the saved running trip from the copy (%s)",
    async (role) => {
      await save("trip-1", role);
      await open("/trips");
      expect(await screen.findByText(/Day 2: Departure/)).toBeInTheDocument();
      expect(window.location.pathname).toBe("/trips/trip-1/days/day-2");
      expect(routerPush).not.toHaveBeenCalled();
      expect(nonProbeRequests()).toEqual([]);
    },
  );

  it("also from an icon added at /", async () => {
    await save();
    await open("/");
    expect(await screen.findByText(/Day 2: Departure/)).toBeInTheDocument();
    expect(window.location.pathname).toBe("/trips/trip-1/days/day-2");
  });

  it("shows the offline list when the saved trip is not running today (the running one is not saved)", async () => {
    vi.setSystemTime(new Date(2027, 5, 3, 9, 0));
    await save();
    await open("/trips");
    expect(await screen.findByRole("link", { name: "Open trip Iceland" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/trips");
    expect(appStart.handled).toBe(true);
  });

  it("shows the offline list with two saved trips running today", async () => {
    await save("trip-1");
    await save("trip-2");
    await open("/trips");
    expect(await screen.findAllByRole("link", { name: /^Open trip / })).toHaveLength(2);
    expect(window.location.pathname).toBe("/trips");
    expect(appStart.handled).toBe(true);
    expect(nonProbeRequests()).toEqual([]);
  });

  it("shows the offline list when the running trip's copy cannot be read", async () => {
    await save("trip-1");
    await save("trip-2", "owner", { later: true });
    await breakCopy("trip-1");
    await open("/trips");
    expect(await screen.findAllByRole("link", { name: /^Open trip / })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Open trip Norway" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/trips");
    expect(appStart.handled).toBe(true);
    expect(nonProbeRequests()).toEqual([]);
  });

  it("never shows the list before the jump", async () => {
    await save();
    let listSeen = false;
    const observer = new MutationObserver(() => {
      if (screen.queryAllByRole("link", { name: /^Open trip / }).length > 0) listSeen = true;
    });
    observer.observe(document.body, { childList: true, subtree: true });
    try {
      await open("/trips");
      expect(await screen.findByText(/Day 2: Departure/)).toBeInTheDocument();
    } finally {
      observer.disconnect();
    }
    expect(listSeen).toBe(false);
  });

  it("pushes the day once under StrictMode, which runs every effect twice", async () => {
    await save();
    const push = vi.spyOn(window.history, "pushState");
    await open("/trips", { strict: true });
    expect(await screen.findByText(/Day 2: Departure/)).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(push.mock.calls.filter(([, , url]) => url === "/trips/trip-1/days/day-2")).toHaveLength(1);
  });

  it("does nothing when this is not a start", async () => {
    appStart.start = false;
    await save();
    await open("/trips");
    expect(await screen.findByRole("link", { name: "Open trip Iceland" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/trips");
  });
});
