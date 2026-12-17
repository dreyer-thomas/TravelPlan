// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OfflineShell from "@/components/features/offline/OfflineShell";
import { beginFirstSave, writeFirstCopy } from "@/lib/offline/copyStore";
import { notifyFilesChanged } from "@/lib/offline/fileStore";
import { MemoryCacheStorage, stubCaches } from "./helpers/memoryCaches";
import { offlineBundle, offlineFiles, removeServiceWorkerStub, stubServiceWorker } from "./helpers/offlineFixtures";
import { Providers } from "./helpers/renderWithProviders";

/** Story 17.2 (AC 6-8). Documents and photos on the offline pages. */

vi.mock("next/navigation", () => ({
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), refresh: vi.fn() }),
}));

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_3 like Mac OS X) AppleWebKit/605.1.15 Version/27.3 Safari/604.1";
const ALL = offlineFiles().map((file) => file.path.split("/").pop()!);
const at = (name: string) => `/uploads/trips/trip-1/${name}`;
const FILES = "travelplan-offline-files-trip-1";

let storage: MemoryCacheStorage;
const fetchMock = vi.fn<() => Promise<Response>>();

/** A saved trip with these files on the device. */
const save = async (names: string[], bundle = offlineBundle()) => {
  const copy = { bundle, language: "en" as const, choice: { documents: true, photos: true } };
  expect(await writeFirstCopy(copy, await beginFirstSave())).toBe("written");
  if (names.length === 0) return;
  const cache = await storage.open(FILES);
  for (const name of names) await cache.put(at(name), new Response(`content of ${name}`));
};

const open = async (address: string) => {
  window.history.replaceState(null, "", address);
  render(
    <Providers>
      <OfflineShell />
    </Providers>,
  );
  await waitFor(() => expect(screen.queryByTestId("offline-shell-loading")).not.toBeInTheDocument());
};
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 30)));
const openDay = async () => {
  await open("/trips/trip-1/days/day-1");
  await screen.findByText("Ticket");
  await settle();
};
const sources = () => [...document.querySelectorAll("img")].map((image) => image.getAttribute("src"));

beforeEach(() => {
  storage = stubCaches();
  stubServiceWorker();
  fetchMock.mockReset().mockRejectedValue(new TypeError("offline"));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  cleanup();
  // No page asks the network for anything.
  expect(fetchMock).not.toHaveBeenCalled();
  removeServiceWorkerStub();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window.navigator, "share");
  Reflect.deleteProperty(window.navigator, "canShare");
});

describe("photos", () => {
  it("shows the trip picture in the list, from the device", async () => {
    await save(ALL);
    await open("/trips");
    expect((await screen.findByTestId("trip-row-photo")).getAttribute("src")).toMatch(
      /^\/uploads\/trips\/trip-1\/hero\.jpg\?v=\w+&offline=1$/,
    );
  });

  it("shows trip and day pictures and the bucket list's small picture on the overview", async () => {
    await save(ALL);
    await open("/trips/trip-1");
    await screen.findByRole("heading", { name: /Iceland/ });
    fireEvent.click(screen.getByRole("button", { name: "Expand bucket list" }));
    await screen.findByText("Secret hot spring");
    expect(sources()).toEqual([
      expect.stringMatching(/day-1\.jpg\?v=.+&offline=1$/),
      expect.stringMatching(/idea\.jpg\?offline=1$/),
    ]);
    // A day without a picture keeps the plain area; the world map is not on the device.
    expect(screen.getAllByTestId("day-row-photo").map((photo) => photo.tagName)).toEqual(["IMG", "SPAN"]);
    expect(document.head.innerHTML).toMatch(/hero\.jpg\?v=\w+&offline=1/);
    expect(document.documentElement.outerHTML).not.toContain("world-map-placeholder");
  });

  it("shows the photos of stay and activity on the day, and opens them full screen", async () => {
    await save(ALL);
    await openDay();
    expect(sources()).toEqual(expect.arrayContaining([`${at("item.jpg")}?offline=1`, `${at("stay.jpg")}?offline=1`]));
    fireEvent.click(document.querySelector(`img[src^="${at("item.jpg")}"]`)!.closest("button")!);
    const viewer = within(await screen.findByRole("dialog"));
    expect(viewer.getByRole("img")).toHaveAttribute("src", `${at("item.jpg")}?offline=1`);
    fireEvent.click(viewer.getByRole("button", { name: /close/i }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("keeps the order in the full-screen view when a photo before it is missing", async () => {
    const bundle = offlineBundle();
    const [first] = bundle.media["day-1"].items.images;
    bundle.media["day-1"].items.images = [first, { ...first, id: "i2", sortOrder: 2, imageUrl: at("second.jpg") }];
    await save(["second.jpg"], bundle);
    await openDay();
    const missing = screen.getByRole("button", { name: /1 - Not saved offline/ });
    const second = document.querySelector(`img[src^="${at("second.jpg")}"]`)!;
    fireEvent.click(second.closest("button")!);
    const viewer = within(await screen.findByRole("dialog"));
    expect(viewer.getByRole("img")).toHaveAttribute("src", `${at("second.jpg")}?offline=1`);
    expect(viewer.getByRole("status")).toHaveTextContent("2");
    fireEvent.click(viewer.getByRole("button", { name: /previous/i }));
    expect(viewer.getByRole("img")).toHaveAccessibleName(/Not saved offline$/);
    expect(viewer.getByText("Not saved offline")).toBeVisible();
    expect(viewer.getByRole("status")).toHaveTextContent("1");
    expect(missing).toBeInTheDocument();
  });

  it("replaces a picture the browser has removed meanwhile", async () => {
    await save(ALL);
    await openDay();
    fireEvent.error(document.querySelector(`img[src^="${at("stay.jpg")}"]`)!);
    expect(sources()).not.toContain(`${at("stay.jpg")}?offline=1`);
    expect(screen.getByRole("img", { name: /1 - Not saved offline$/ })).toBeInTheDocument();
  });

  it("says visibly beside the photos that none of them is on the device", async () => {
    await save(["t.pdf", "v.pdf"]);
    await openDay();
    expect(screen.getAllByText("Not saved offline").length).toBeGreaterThanOrEqual(2);
    screen.getAllByText("Not saved offline").forEach((text) => expect(text).toBeVisible());
  });

  it("shows a picture again once its file is back", async () => {
    await save(ALL);
    await openDay();
    const source = `${at("stay.jpg")}?offline=1`;
    fireEvent.error(document.querySelector(`img[src="${source}"]`)!);
    expect(sources()).not.toContain(source);
    await act(async () => {
      await (await storage.open(FILES)).put(at("another.jpg"), new Response("x"));
      await notifyFilesChanged();
    });
    await waitFor(() => expect(sources()).toContain(source));
  });

  it("follows the files on the device while the page is open, without reading the trip again", async () => {
    await save(ALL);
    await openDay();
    const card = screen.getAllByTestId("day-plan-item-card")[0];
    await act(async () => {
      await storage.delete(FILES);
      await notifyFilesChanged();
    });
    await waitFor(() => expect(sources()).toEqual([]));
    expect(card).toBeInTheDocument();
  });

  it("shows a copy from Story 17.1 as before", async () => {
    const bundle = offlineBundle();
    delete bundle.files;
    await save([], bundle);
    await openDay();
    expect(document.querySelector("img")).toBeNull();
    expect(document.body.innerHTML).not.toContain("/uploads");
  });
});

describe("documents", () => {
  it("says visibly that a document is not on the device, and links nowhere", async () => {
    await save(["t.pdf"]);
    await openDay();
    const voucher = screen.getByText("Voucher").parentElement!;
    expect(within(voucher).getByText("Not saved offline")).toBeVisible();
    expect(voucher.closest("a, button")).toBeNull();
  });

  it("opens in a new tab, from the device, except on iPhone and iPad", async () => {
    await save(ALL);
    await openDay();
    const link = screen.getByRole("link", { name: /Ticket/ });
    expect(link).toHaveAttribute("href", `${at("t.pdf")}?offline=1`);
    expect(link).toHaveAttribute("target", "_blank");
  });

  describe("on an iPhone", () => {
    const share = vi.fn<(data: { files: File[] }) => Promise<void>>();
    const refusal = (name: string) => new DOMException("x", name);
    const ticket = () => screen.findByRole("button", { name: /Ticket/ });

    beforeEach(() => {
      vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(IPHONE);
      share.mockReset().mockResolvedValue(undefined);
      Object.defineProperty(window.navigator, "share", { configurable: true, value: share });
      Object.defineProperty(window.navigator, "canShare", { configurable: true, value: () => true });
    });

    it("opens a PDF through the share sheet, with its name and type", async () => {
      await save(ALL);
      await openDay();
      const button = await ticket();
      fireEvent.pointerDown(button);
      await settle();
      fireEvent.click(button);
      // In the same step as the tap, or iOS may refuse it.
      expect(share).toHaveBeenCalledOnce();
      const [file] = share.mock.calls[0][0].files;
      expect([file.name, file.type]).toEqual(["Ticket.pdf", "application/pdf"]);
      expect(file.size).toBe("content of t.pdf".length);
      await settle();
      expect(screen.queryByText("Tap again to open")).not.toBeInTheDocument();
    });

    it("works without a pointer, and ignores a second tap while the sheet is open", async () => {
      await save(ALL);
      await openDay();
      let close: () => void = () => undefined;
      share.mockReturnValueOnce(new Promise((resolve) => (close = resolve)));
      const button = await ticket();
      fireEvent.click(button);
      fireEvent.click(button);
      await settle();
      fireEvent.click(button);
      await settle();
      expect(share).toHaveBeenCalledOnce();
      close();
      await settle();
      fireEvent.click(button);
      await settle();
      expect(share).toHaveBeenCalledTimes(2);
    });

    it("says nothing when the sheet is closed", async () => {
      await save(ALL);
      await openDay();
      share.mockRejectedValueOnce(refusal("AbortError"));
      fireEvent.click(await ticket());
      await settle();
      expect(share).toHaveBeenCalledOnce();
      expect(screen.queryByText("Tap again to open")).not.toBeInTheDocument();
    });

    it("asks for a second tap when iOS refuses, and shares at once then", async () => {
      await save(ALL);
      await openDay();
      share.mockRejectedValueOnce(refusal("NotAllowedError"));
      const button = await ticket();
      fireEvent.click(button);
      expect(await screen.findByText("Tap again to open")).toBeInTheDocument();
      fireEvent.pointerDown(button);
      fireEvent.click(button);
      expect(share).toHaveBeenCalledTimes(2);
      await waitFor(() => expect(screen.queryByText("Tap again to open")).not.toBeInTheDocument());
    });

    it("falls back to the link when the share sheet does not take the file", async () => {
      await save(ALL);
      await openDay();
      share.mockRejectedValueOnce(refusal("DataError"));
      fireEvent.click(await ticket());
      expect(await screen.findByRole("link", { name: /Ticket/ })).toHaveAttribute("href", `${at("t.pdf")}?offline=1`);
      expect(screen.getByText("Tap again to open")).toBeInTheDocument();
    });

    it("offers the document again once its file is back", async () => {
      await save(ALL);
      await openDay();
      await storage.delete(FILES);
      fireEvent.click(await ticket());
      await waitFor(() => expect(screen.queryByRole("button", { name: /Ticket/ })).not.toBeInTheDocument());
      await act(async () => {
        await (await storage.open(FILES)).put(at("t.pdf"), new Response("new"));
        await notifyFilesChanged();
      });
      expect(await ticket()).toBeInTheDocument();
    });

    it("says so when the browser has removed the file", async () => {
      await save(ALL);
      await openDay();
      await storage.delete(FILES);
      fireEvent.click(await ticket());
      await waitFor(() => expect(screen.queryByRole("button", { name: /Ticket/ })).not.toBeInTheDocument());
      expect(within(screen.getByText("Ticket").parentElement!).getByText("Not saved offline")).toBeInTheDocument();
      expect(share).not.toHaveBeenCalled();
    });

    it.each([
      ["refuses files", () => Object.defineProperty(window.navigator, "canShare", { configurable: true, value: () => false })],
      ["has no canShare", () => Reflect.deleteProperty(window.navigator, "canShare")],
      ["has no share sheet", () => Reflect.deleteProperty(window.navigator, "share")],
    ])("falls back to the link where the browser %s", async (_name, arrange) => {
      arrange();
      await save(ALL);
      await openDay();
      expect(screen.getByRole("link", { name: /Ticket/ })).toHaveAttribute("href", `${at("t.pdf")}?offline=1`);
    });

    it("shows a document that is an image full screen, alone", async () => {
      const bundle = offlineBundle();
      bundle.media["day-1"].items.documents[0].documentUrl = at("qr.png");
      await save([...ALL, "qr.png"], bundle);
      await openDay();
      fireEvent.click(await ticket());
      const viewer = within(await screen.findByRole("dialog"));
      expect(viewer.getByRole("img", { name: "Ticket" })).toHaveAttribute("src", `${at("qr.png")}?offline=1`);
      expect(viewer.queryByRole("button", { name: /next/i })).not.toBeInTheDocument();
      expect(share).not.toHaveBeenCalled();
    });

    it("says visibly that a document is not on the device", async () => {
      await save([]);
      await openDay();
      expect(screen.queryByRole("button", { name: /Ticket/ })).not.toBeInTheDocument();
      expect(within(screen.getByText("Ticket").parentElement!).getByText("Not saved offline")).toBeVisible();
    });
  });
});
