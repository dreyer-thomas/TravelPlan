// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TripsDashboard from "@/components/features/trips/TripsDashboard";
import { OFFLINE_TIMEOUT_MS } from "@/lib/offline/config";
import { renderWithProviders } from "./helpers/renderWithProviders";

/**
 * Story 17.4 (FR63). The trips list at the start of the home-screen app, live. Whether this page is a start is
 * `isAppStart`'s business (see `appStart.test.ts`); here it is set, with the same once-per-document flag.
 */

const { appStart, routerPush } = vi.hoisted(() => ({
  appStart: { start: true, handled: false, handledCalls: 0 },
  routerPush: vi.fn(),
}));

vi.mock("@/lib/browser/appStart", () => ({
  isAppStart: () => appStart.start && !appStart.handled,
  markAppStartHandled: () => {
    appStart.handled = true;
    appStart.handledCalls += 1;
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerPush, replace: routerPush, back: vi.fn(), refresh: vi.fn() }),
}));

/** Midday local time; "today" is the device's date. */
const NOW = new Date(2026, 7, 10, 12, 0);

const summary = (overrides: Record<string, unknown>) => ({
  id: "trip-x",
  name: "Trip",
  accessRole: "owner",
  startDate: "2026-08-08T00:00:00.000Z",
  endDate: "2026-08-14T00:00:00.000Z",
  dayCount: 7,
  heroImageUrl: null,
  updatedAt: "2026-07-01T00:00:00.000Z",
  openDayCount: 0,
  planItemCount: 3,
  plannedCostTotal: 0,
  ...overrides,
});

const daysOf = (tripId: string, from: string, count: number) =>
  Array.from({ length: count }, (_, index) => {
    const date = new Date(from);
    date.setUTCDate(date.getUTCDate() + index);
    return { id: `${tripId}-day-${index + 1}`, dayIndex: index + 1, date: date.toISOString() };
  });

let trips: ReturnType<typeof summary>[] = [];
let detail: Record<string, { status: number; body: unknown } | "throw" | "hang"> = {};
const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();

const detailRequests = () =>
  fetchMock.mock.calls.map(([input]) => String(input)).filter((url) => /^\/api\/trips\/[^/?]+$/.test(url));

const listShown = () => screen.findAllByRole("link", { name: /^Open trip / });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  appStart.start = true;
  appStart.handled = false;
  appStart.handledCalls = 0;
  routerPush.mockReset();
  trips = [];
  detail = {};
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (input) => {
    const url = String(input);
    if (url === "/api/trips") return Response.json({ data: { trips, totalCount: trips.length }, error: null });
    const match = /^\/api\/trips\/([^/?]+)$/.exec(url);
    const answer = match ? detail[decodeURIComponent(match[1])] : undefined;
    if (answer === "throw") throw new TypeError("network");
    if (answer === "hang") return new Promise<Response>(() => {});
    if (answer) return Response.json(answer.body, { status: answer.status });
    return Response.json({ data: null, error: { code: "not_found", message: "no" } }, { status: 404 });
  });
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const running = (id = "running", overrides: Record<string, unknown> = {}) => {
  const trip = summary({ id, name: `Trip ${id}`, ...overrides });
  detail[id] = { status: 200, body: { data: { trip: {}, days: daysOf(id, trip.startDate as string, 7) }, error: null } };
  return trip;
};

describe("start on today's day, live", () => {
  it("opens today's day of the one running trip", async () => {
    trips = [running(), summary({ id: "later", name: "Later", startDate: "2026-09-01T00:00:00.000Z", endDate: "2026-09-03T00:00:00.000Z" })];
    renderWithProviders(<TripsDashboard />);
    // 2026-08-10 is the third day of a trip from 2026-08-08.
    await waitFor(() => expect(routerPush).toHaveBeenCalledWith("/trips/running/days/running-day-3"));
    expect(routerPush).toHaveBeenCalledTimes(1);
    expect(appStart.handledCalls).toBe(1);
  });

  it("does not show the list before or after deciding to jump", async () => {
    trips = [running()];
    renderWithProviders(<TripsDashboard />);
    expect(screen.getAllByTestId("trip-row-skeleton").length).toBeGreaterThan(0);
    await waitFor(() => expect(routerPush).toHaveBeenCalled());
    expect(screen.queryByRole("link", { name: /^Open trip / })).not.toBeInTheDocument();
    expect(screen.getAllByTestId("trip-row-skeleton").length).toBeGreaterThan(0);
  });

  it("stays on the list with two running trips, without reading either", async () => {
    trips = [running("a"), running("b", { startDate: "2026-08-10T00:00:00.000Z", endDate: "2026-08-11T00:00:00.000Z" })];
    renderWithProviders(<TripsDashboard />);
    expect(await listShown()).toHaveLength(2);
    expect(routerPush).not.toHaveBeenCalled();
    expect(detailRequests()).toEqual([]);
    expect(appStart.handled).toBe(true);
  });

  it("stays on the list with no running trip", async () => {
    trips = [
      summary({ id: "past", name: "Past", startDate: "2026-08-01T00:00:00.000Z", endDate: "2026-08-09T00:00:00.000Z" }),
      summary({ id: "next", name: "Next", startDate: "2026-08-11T00:00:00.000Z", endDate: "2026-08-12T00:00:00.000Z" }),
    ];
    renderWithProviders(<TripsDashboard />);
    expect(await listShown()).toHaveLength(2);
    expect(routerPush).not.toHaveBeenCalled();
    expect(detailRequests()).toEqual([]);
  });

  it("stays on the list without any trip", async () => {
    renderWithProviders(<TripsDashboard />);
    expect(await screen.findByText(/No trips yet/i)).toBeInTheDocument();
    expect(routerPush).not.toHaveBeenCalled();
  });

  it("opens the first day of a trip starting today", async () => {
    trips = [running("starts", { startDate: "2026-08-10T00:00:00.000Z", endDate: "2026-08-12T00:00:00.000Z" })];
    renderWithProviders(<TripsDashboard />);
    await waitFor(() => expect(routerPush).toHaveBeenCalledWith("/trips/starts/days/starts-day-1"));
  });

  it("opens the last day of a trip ending today", async () => {
    trips = [running("ends", { startDate: "2026-08-04T00:00:00.000Z", endDate: "2026-08-10T00:00:00.000Z" })];
    renderWithProviders(<TripsDashboard />);
    await waitFor(() => expect(routerPush).toHaveBeenCalledWith("/trips/ends/days/ends-day-7"));
  });

  it("goes by the device's date just after midnight, not by UTC", async () => {
    // Pinned east of Greenwich, so the case also tells the two dates apart where the suite runs in UTC.
    const zone = process.env.TZ;
    process.env.TZ = "Pacific/Auckland";
    try {
      // 00:30 on 2026-08-11 on the device; the UTC date is still the 10th.
      vi.setSystemTime(new Date(2026, 7, 11, 0, 30));
      expect(new Date().getUTCDate()).toBe(10);
      trips = [running("ends", { startDate: "2026-08-04T00:00:00.000Z", endDate: "2026-08-10T00:00:00.000Z" }), running()];
      renderWithProviders(<TripsDashboard />);
      // The trip that ended on the 10th is over; the other one is on its fourth day.
      await waitFor(() => expect(routerPush).toHaveBeenCalledWith("/trips/running/days/running-day-4"));
    } finally {
      if (zone === undefined) delete process.env.TZ;
      else process.env.TZ = zone;
    }
  });

  it("gives up on a trip read that does not answer and shows the list", async () => {
    // Installed afresh: a second `useFakeTimers` over the `beforeEach` one would leave `setTimeout` real.
    vi.useRealTimers();
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"], now: NOW });
    trips = [running()];
    detail.running = "hang";
    renderWithProviders(<TripsDashboard />);
    await vi.waitFor(() => expect(detailRequests()).toHaveLength(1));
    expect(screen.queryByRole("link", { name: /^Open trip / })).not.toBeInTheDocument();
    await vi.advanceTimersByTimeAsync(OFFLINE_TIMEOUT_MS);
    vi.useRealTimers();
    expect(await listShown()).toHaveLength(1);
    expect(routerPush).not.toHaveBeenCalled();
    expect(appStart.handled).toBe(true);
    expect(screen.getByRole("button", { name: "Add trip" })).toBeEnabled();
  });

  it("keeps Add trip and Import backup disabled while deciding, so a jump cannot close a dialog", async () => {
    trips = [running()];
    detail.running = "hang";
    renderWithProviders(<TripsDashboard />);
    await waitFor(() => expect(detailRequests()).toHaveLength(1));
    expect(screen.getByRole("button", { name: "Add trip" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Import backup" })).toBeDisabled();
  });

  it("spends the start when the list goes away before deciding", async () => {
    trips = [running()];
    detail.running = "hang";
    const first = renderWithProviders(<TripsDashboard />);
    await waitFor(() => expect(detailRequests()).toHaveLength(1));
    first.unmount();
    expect(appStart.handled).toBe(true);

    detail = {};
    trips = [running()];
    renderWithProviders(<TripsDashboard />);
    expect(await listShown()).toHaveLength(1);
    expect(routerPush).not.toHaveBeenCalled();
  });

  it.each(["contributor", "viewer"])("works the same for a %s", async (accessRole) => {
    trips = [running("shared", { accessRole })];
    renderWithProviders(<TripsDashboard />);
    await waitFor(() => expect(routerPush).toHaveBeenCalledWith("/trips/shared/days/shared-day-3"));
  });

  it.each([
    ["the trip cannot be read", { status: 500, body: { data: null, error: { code: "server_error", message: "no" } } }],
    [
      "the answer carries an error",
      { status: 200, body: { data: { trip: {}, days: daysOf("running", "2026-08-08T00:00:00.000Z", 7) }, error: { code: "x", message: "no" } } },
    ],
    ["the trip has no day for today", { status: 200, body: { data: { trip: {}, days: [] }, error: null } }],
  ])("stays on the list when %s", async (_, answer) => {
    trips = [running()];
    detail.running = answer;
    renderWithProviders(<TripsDashboard />);
    expect(await listShown()).toHaveLength(1);
    expect(routerPush).not.toHaveBeenCalled();
    expect(appStart.handled).toBe(true);
  });

  it("stays on the list when reading the trip throws", async () => {
    trips = [running()];
    detail.running = "throw";
    renderWithProviders(<TripsDashboard />);
    expect(await listShown()).toHaveLength(1);
    expect(routerPush).not.toHaveBeenCalled();
  });

  it("stays on the list when the list itself fails", async () => {
    fetchMock.mockImplementation(async () => Response.json({ data: null, error: { code: "x", message: "Broken" } }, { status: 500 }));
    renderWithProviders(<TripsDashboard />);
    expect(await screen.findByText("Broken")).toBeInTheDocument();
    expect(routerPush).not.toHaveBeenCalled();
  });

  it("pushes the day once under StrictMode, which runs every effect twice", async () => {
    trips = [running()];
    renderWithProviders(
      <StrictMode>
        <TripsDashboard />
      </StrictMode>,
    );
    await waitFor(() => expect(routerPush).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(routerPush).toHaveBeenCalledTimes(1);
  });

  it("jumps only once per document: the list visited again later stays", async () => {
    trips = [running()];
    const first = renderWithProviders(<TripsDashboard />);
    await waitFor(() => expect(routerPush).toHaveBeenCalledTimes(1));
    first.unmount();

    renderWithProviders(<TripsDashboard />);
    expect(await listShown()).toHaveLength(1);
    expect(routerPush).toHaveBeenCalledTimes(1);
  });

  it("does nothing when this is not a start (browser tab, reload, later visit)", async () => {
    appStart.start = false;
    trips = [running()];
    renderWithProviders(<TripsDashboard />);
    expect(await listShown()).toHaveLength(1);
    expect(routerPush).not.toHaveBeenCalled();
    expect(detailRequests()).toEqual([]);
    expect(appStart.handledCalls).toBe(0);
  });
});
