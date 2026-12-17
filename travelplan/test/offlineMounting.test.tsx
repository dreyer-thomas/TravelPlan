// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppHeader from "@/components/AppHeader";
import TripTimeline from "@/components/features/trips/TripTimeline";
import type { TripAccessRole } from "@/lib/auth/tripAccessRole";
import { resetConnectionMonitor } from "@/lib/offline/connectionMonitor";
import { beginFirstSave, listCopies, writeFirstCopy } from "@/lib/offline/copyStore";
import { stubCaches } from "./helpers/memoryCaches";
import { offlineBundle, removeServiceWorkerStub, stubServiceWorker } from "./helpers/offlineFixtures";
import { Providers, renderWithProviders } from "./helpers/renderWithProviders";

/** Story 17.1 (review). That the live pages really carry the trip action and the keeper, and the emergency switch. */

const mocks = vi.hoisted(() => ({ enabled: true, twoColumns: true, push: vi.fn(), verify: vi.fn(), token: "token" as string | null }));

vi.mock("@/lib/offline/config", async (original) => ({
  ...(await original<typeof import("@/lib/offline/config")>()),
  get OFFLINE_READING_ENABLED() {
    return mocks.enabled;
  },
}));
vi.mock("@mui/material", async (original) => ({
  ...(await original<typeof import("@mui/material")>()),
  useMediaQuery: () => mocks.twoColumns,
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/trips/trip-1",
  useRouter: () => ({ push: mocks.push, refresh: vi.fn() }),
}));
vi.mock("@/components/features/trips/TripOverviewMapPanel", () => ({ default: () => null }));
vi.mock("@/components/features/trips/TripBucketListPanel", () => ({ default: () => null }));
vi.mock("@/components/features/trips/TripDeleteDialog", () => ({
  default: ({ open, onDeleted }: { open: boolean; onDeleted: () => void }) =>
    open ? <button onClick={onDeleted}>Confirm deletion</button> : null,
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (mocks.token ? { value: mocks.token } : undefined) }),
}));
vi.mock("@/lib/auth/jwt", () => ({ verifySessionJwt: mocks.verify }));
vi.mock("@/lib/auth/adminAccess", () => ({ isAdminUser: async () => false }));
vi.mock("@/i18n/server", () => ({ getServerT: async () => (key: string) => key }));
vi.mock("@/components/HeaderMenu", () => ({ default: () => null }));

let worker: ReturnType<typeof stubServiceWorker>;

const save = async (options: Parameters<typeof offlineBundle>[0] = {}) => {
  worker.state.registered = true;
  const bundle = offlineBundle({ generatedAt: new Date().toISOString(), ...options });
  expect(await writeFirstCopy({ bundle, language: "en" }, await beginFirstSave())).toBe("written");
};
const savedTrips = async () => (await listCopies()).map((entry) => entry.tripId);
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 30)));

const serveTrip = (role: TripAccessRole) =>
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
    if (String(input) !== "/api/trips/trip-1") throw new TypeError(`no answer for ${String(input)}`);
    return Response.json({ data: offlineBundle({ role }).trip, error: null });
  });

beforeEach(() => {
  stubCaches();
  worker = stubServiceWorker();
  mocks.enabled = true;
  mocks.twoColumns = true;
  mocks.token = "token";
  mocks.push.mockReset();
  mocks.verify.mockReset().mockResolvedValue({ sub: "user-1" });
  resetConnectionMonitor();
  serveTrip("owner");
});

afterEach(() => {
  cleanup();
  removeServiceWorkerStub();
  vi.unstubAllGlobals();
});

describe("the trip overview", () => {
  it.each(["owner", "contributor", "viewer"] as const)("offers saving to the %s", async (role) => {
    serveTrip(role);
    renderWithProviders(<TripTimeline tripId="trip-1" />);
    const button = await screen.findByRole("button", { name: "Make available offline" });
    expect(screen.getByTestId("trip-controls-card")).toContainElement(button);
  });

  it("keeps the focus on the action when the layout crosses md", async () => {
    const view = renderWithProviders(<TripTimeline tripId="trip-1" />);
    const before = await screen.findByRole("button", { name: "Make available offline" });
    act(() => before.focus());
    mocks.twoColumns = false;
    view.rerender(
      <Providers>
        <TripTimeline tripId="trip-1" />
      </Providers>,
    );
    await waitFor(() => {
      const after = screen.getByRole("button", { name: "Make available offline" });
      expect(after).not.toBe(before);
      expect(after).toHaveFocus();
    });
  });

  it("keeps the dialog and its choice when the layout crosses md (Story 17.2)", async () => {
    const bundle = offlineBundle();
    vi.stubGlobal("fetch", async (input: RequestInfo | URL) =>
      Response.json({ data: String(input).endsWith("/offline") ? bundle : bundle.trip, error: null }),
    );
    const view = renderWithProviders(<TripTimeline tripId="trip-1" />);
    fireEvent.click(await screen.findByRole("button", { name: "Make available offline" }));
    const photos = await screen.findByRole("checkbox", { name: /Photos/ });
    fireEvent.click(photos);
    mocks.twoColumns = false;
    view.rerender(
      <Providers>
        <TripTimeline tripId="trip-1" />
      </Providers>,
    );
    await settle();
    expect(photos).toBeInTheDocument();
    expect(photos).toBeChecked();
  });

  it("removes the offline copy with the trip", async () => {
    await save();
    await save({ tripId: "trip-2" });
    renderWithProviders(<TripTimeline tripId="trip-1" />);
    fireEvent.click(await screen.findByRole("button", { name: "Delete trip" }));
    fireEvent.click(await screen.findByText("Confirm deletion"));
    expect(mocks.push).toHaveBeenCalledWith("/trips");
    await waitFor(async () => expect(await savedTrips()).toEqual(["trip-2"]));
  });
});

describe("the header of every live page", () => {
  const show = async () => {
    render(<Providers>{await AppHeader()}</Providers>);
    await settle();
  };

  it("keeps the copies for the signed-in account", async () => {
    await save({ accountId: "someone-else" });
    await show();
    expect(await savedTrips()).toEqual([]);
  });

  it.each([
    ["without a session", () => void (mocks.token = null)],
    ["with an expired one", () => void mocks.verify.mockRejectedValue(new Error("expired"))],
  ])("deletes nothing %s", async (_name, arrange) => {
    arrange();
    await save({ accountId: "someone-else" });
    await show();
    expect(await savedTrips()).toEqual(["trip-1"]);
  });

  it("only cleans up once the emergency switch is off", async () => {
    await save();
    mocks.enabled = false;
    await show();
    expect(await savedTrips()).toEqual([]);
    expect(worker.unregister).toHaveBeenCalled();
    expect(worker.container.register).not.toHaveBeenCalled();
    renderWithProviders(<TripTimeline tripId="trip-1" />);
    await screen.findByTestId("trip-controls-card");
    await settle();
    expect(screen.queryByTestId("offline-trip-action")).not.toBeInTheDocument();
  });
});
