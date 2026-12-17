// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "@/app/(auth)/auth/login/page";
import HeaderMenu from "@/components/HeaderMenu";
import OfflineCopyKeeper from "@/components/features/offline/OfflineCopyKeeper";
import OfflineTripAction from "@/components/features/offline/OfflineTripAction";
import type { Language } from "@/i18n";
import { liveReader, resetConnectionMonitor } from "@/lib/offline/connectionMonitor";
import { claimCopiesForAccount, removeAllCopies } from "@/lib/offline/copySync";
import { beginFirstSave, listCopies, writeFirstCopy } from "@/lib/offline/copyStore";
import { formatCopyDate } from "@/lib/offline/formatCopyDate";
import { MemoryCacheStorage, stubCaches } from "./helpers/memoryCaches";
import { offlineBundle, removeServiceWorkerStub, stubServiceWorker } from "./helpers/offlineFixtures";
import { renderWithProviders } from "./helpers/renderWithProviders";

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
const save = async (options: Parameters<typeof offlineBundle>[0] = {}, language: Language = "en") => {
  worker.state.registered = true;
  expect(await writeFirstCopy({ bundle: offlineBundle(options), language }, await beginFirstSave())).toBe("written");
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
  const show = (language: Language = "en") =>
    renderWithProviders(<OfflineTripAction tripId={tripId} buttonRef={null} onFocus={() => undefined} />, { language });
  // The state of a save outlives the component on purpose, so every test takes its own trip.
  beforeEach(() => {
    tripId = `action-${++next}`;
  });

  it("saves once however often it is pressed, shows the progress, then the date", async () => {
    const answer = deferred();
    answers[`/api/trips/${tripId}/offline`] = () => answer.promise;
    show();
    const button = await screen.findByRole("button", { name: "Make available offline" });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAccessibleName("Make available offline");
    expect(screen.getByRole("status")).toHaveTextContent("Saving for offline use …");
    await settle();
    answer.resolve(envelope(offlineBundle({ tripId, generatedAt: FRESH })));
    expect(await screen.findByText(`Saved offline, as of ${formatCopyDate(FRESH, "en")}`)).toBeInTheDocument();
    expect(requests).toEqual([`GET /api/trips/${tripId}/offline`]);
  });

  it("keeps the progress when it is remounted at its other place", async () => {
    const answer = deferred();
    answers[`/api/trips/${tripId}/offline`] = () => answer.promise;
    const view = show();
    fireEvent.click(await screen.findByRole("button", { name: "Make available offline" }));
    view.unmount();
    show();
    expect(await screen.findByRole("button", { name: "Make available offline" })).toBeDisabled();
    await settle();
    answer.resolve(envelope(offlineBundle({ tripId })));
    expect(await screen.findByRole("button", { name: "Remove offline copy" })).toBeEnabled();
  });

  it("removes the copy again, and with the last one the worker", async () => {
    await save({ tripId });
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Remove offline copy" }));
    expect(await screen.findByRole("button", { name: "Make available offline" })).toBeInTheDocument();
    expect(await savedTrips()).toEqual([]);
    await waitFor(() => expect(worker.unregister).toHaveBeenCalled());
  });

  it("names a lost connection, and offers to try again", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Make available offline" }));
    expect(await screen.findByText("Saving failed: no connection. Please try again.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Make available offline" })).toBeEnabled();
    expect(screen.queryByText(/Saved offline/)).not.toBeInTheDocument();
  });

  it("names a full device", async () => {
    answers[`/api/trips/${tripId}/offline`] = () => {
      storage.quotaExceeded = true;
      return envelope(offlineBundle({ tripId }));
    };
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Make available offline" }));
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

    it("first explains the home screen, and still saves when asked again", async () => {
      answers[`/api/trips/${tripId}/offline`] = () => envelope(offlineBundle({ tripId }));
      show("de");
      fireEvent.click(await screen.findByRole("button", { name: "Offline verfügbar machen" }));
      expect(await screen.findByText(/Füge TravelPlan zuerst zum Home-Bildschirm hinzu/)).toBeInTheDocument();
      expect(requests).toEqual([]);
      fireEvent.click(screen.getByRole("button", { name: "Trotzdem hier speichern" }));
      expect(await screen.findByRole("button", { name: "Offline-Kopie entfernen" })).toBeInTheDocument();
    });

    it("saves at once in the home-screen app", async () => {
      Object.defineProperty(window.navigator, "standalone", { configurable: true, value: true });
      answers[`/api/trips/${tripId}/offline`] = () => envelope(offlineBundle({ tripId }));
      show();
      fireEvent.click(await screen.findByRole("button", { name: "Make available offline" }));
      expect(await screen.findByRole("button", { name: "Remove offline copy" })).toBeInTheDocument();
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
