// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Story 17.4. The start of the home-screen app is recognised in the page, from signals the existing icon
 * already gives: each one alone must be able to turn it off.
 */

type Signals = {
  standalone: boolean;
  displayModeStandalone: boolean;
  navigationType: string | null;
  historyLength: number;
  address: string;
};

const START: Signals = {
  standalone: true,
  displayModeStandalone: false,
  navigationType: "navigate",
  historyLength: 1,
  address: "/trips",
};

const loadModule = async () => {
  vi.resetModules();
  return import("@/lib/browser/appStart");
};

const arrange = (overrides: Partial<Signals> = {}) => {
  const signals = { ...START, ...overrides };
  Object.defineProperty(navigator, "standalone", { configurable: true, value: signals.standalone });
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query === "(display-mode: standalone)" && signals.displayModeStandalone,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
  vi.spyOn(performance, "getEntriesByType").mockImplementation((kind: string) =>
    kind === "navigation" && signals.navigationType !== null
      ? ([{ type: signals.navigationType }] as unknown as PerformanceEntryList)
      : [],
  );
  vi.spyOn(window.history, "length", "get").mockReturnValue(signals.historyLength);
  window.history.replaceState(null, "", signals.address);
};

describe("isAppStart", () => {
  beforeEach(() => arrange());

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, "standalone");
    window.history.replaceState(null, "", "/");
  });

  it("is true for a fresh start of the home-screen app at /trips", async () => {
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(true);
  });

  it("also counts an icon added with / (offline the shell shows the list there)", async () => {
    arrange({ address: "/" });
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(true);
  });

  it("recognises the home-screen app by display-mode as well as by navigator.standalone", async () => {
    arrange({ standalone: false, displayModeStandalone: true });
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(true);
  });

  it("is false in a browser tab", async () => {
    arrange({ standalone: false, displayModeStandalone: false });
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(false);
  });

  it.each(["reload", "back_forward", "prerender"])("is false for navigation type %s", async (navigationType) => {
    arrange({ navigationType });
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(false);
  });

  it("is false without a navigation entry", async () => {
    arrange({ navigationType: null });
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(false);
  });

  it("is false when the app already has history (17.3's switch, Load current data, Try again)", async () => {
    arrange({ historyLength: 2 });
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(false);
  });

  it.each(["/trips/t1", "/trips/t1/days/d1", "/offline", "/auth/login"])("is false at %s", async (address) => {
    arrange({ address });
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(false);
  });

  it.each(["/trips?auto=1", "/trips?live=1", "/trips?offline=1", "/?auto=1"])(
    "is false with a parameter of the offline copy: %s",
    async (address) => {
      arrange({ address });
      const { isAppStart } = await loadModule();
      expect(isAppStart()).toBe(false);
    },
  );

  it("ignores an unrelated parameter", async () => {
    arrange({ address: "/trips?utm_source=homescreen" });
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(true);
  });

  it("is pure: asking twice gives the same answer", async () => {
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(true);
    expect(isAppStart()).toBe(true);
  });

  it("is false once the start was handled in this document", async () => {
    const { isAppStart, markAppStartHandled } = await loadModule();
    markAppStartHandled();
    expect(isAppStart()).toBe(false);
  });

  it("does not throw where matchMedia is missing", async () => {
    arrange({ standalone: false });
    Reflect.deleteProperty(window, "matchMedia");
    const { isAppStart } = await loadModule();
    expect(isAppStart()).toBe(false);
  });
});
