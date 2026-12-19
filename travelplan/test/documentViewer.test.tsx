// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "@mui/material";
import DocumentViewerProvider, { useDocumentViewer } from "@/components/features/documents/DocumentViewerProvider";
import { createLazyDocumentViewer } from "@/components/features/documents/LiveDocumentViewerProvider";
import DocChip from "@/components/ui/DocChip";
import DocumentViewer, { type ViewedDocument } from "@/components/ui/DocumentViewer";
import { MAX_CANVAS_PIXELS } from "@/lib/pdf/canvasBudget";
import { isAutomaticSwitchHeld } from "@/lib/offline/switchHold";
import { Providers } from "./helpers/renderWithProviders";

/** Story 17.5 (AC 1-3, 5, 9, 10). The full-screen document viewer. pdf.js is replaced: jsdom has no canvas. */

const { openPdfDocument, readStoredFile, notifyFilesChanged, pathname } = vi.hoisted(() => ({
  openPdfDocument: vi.fn(),
  readStoredFile: vi.fn(),
  notifyFilesChanged: vi.fn(),
  pathname: { current: "/trips/trip-1/days/day-1" as string | null },
}));
vi.mock("@/lib/pdf/pdfDocument", () => ({ openPdfDocument, PdfUnreadableError: class extends Error {} }));
vi.mock("@/lib/offline/fileStore", () => ({ readStoredFile, notifyFilesChanged }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

/** Opened from the offline copy. */
const TICKET: ViewedDocument = {
  src: "/uploads/trips/trip-1/t.pdf?offline=1",
  documentUrl: "/uploads/trips/trip-1/t.pdf",
  fileName: "Ticket Rom.pdf",
  offline: true,
};
/** Opened from a live page. */
const LIVE: ViewedDocument = { ...TICKET, src: "/uploads/trips/trip-1/t.pdf", offline: false };

/** An `IntersectionObserver` whose pages are all near the screen as soon as they are observed. */
class AllVisibleObserver {
  static instances: AllVisibleObserver[] = [];
  constructor(private readonly callback: IntersectionObserverCallback) {
    AllVisibleObserver.instances.push(this);
  }
  observe(target: Element) {
    queueMicrotask(() =>
      this.callback([{ target, isIntersecting: true } as unknown as IntersectionObserverEntry], this as unknown as IntersectionObserver),
    );
  }
  disconnect() {}
  unobserve() {}
}

type FakePdf = {
  pageCount: number;
  pageSize: () => { width: number; height: number };
  render: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
};
const fakePdf = (pageCount = 3, render = () => ({ promise: Promise.resolve(), cancel: () => undefined })): FakePdf => ({
  pageCount,
  pageSize: () => ({ width: 595, height: 842 }),
  render: vi.fn(render),
  destroy: vi.fn(async () => undefined),
});

const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();
const share = vi.fn<(data: { files: File[] }) => Promise<void>>();
const onClose = vi.fn();

const show = (document = TICKET) =>
  render(
    <Providers>
      <DocumentViewer document={document} onClose={onClose} />
    </Providers>,
  );

beforeEach(() => {
  AllVisibleObserver.instances = [];
  vi.stubGlobal("IntersectionObserver", AllVisibleObserver);
  fetchMock.mockReset().mockImplementation(async () => new Response("%PDF-1.7 ticket"));
  vi.stubGlobal("fetch", fetchMock);
  openPdfDocument.mockReset().mockImplementation(async () => fakePdf());
  share.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(window.navigator, "share", { configurable: true, value: share });
  Object.defineProperty(window.navigator, "canShare", { configurable: true, value: () => true });
  onClose.mockReset();
  readStoredFile.mockReset().mockResolvedValue(null);
  notifyFilesChanged.mockReset().mockResolvedValue(undefined);
  pathname.current = "/trips/trip-1/days/day-1";
  window.history.replaceState(null, "", "/trips/trip-1/days/day-1");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window.navigator, "share");
  Reflect.deleteProperty(window.navigator, "canShare");
});

describe("showing a PDF", () => {
  it("names the document and lays out every page, drawing those near the screen", async () => {
    const pdf = fakePdf(3);
    openPdfDocument.mockResolvedValue(pdf);
    show();
    expect(screen.getByRole("dialog", { name: "Document Ticket Rom" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Ticket Rom" })).toBeInTheDocument();
    expect(await screen.findAllByRole("img", { name: /^Page \d of 3$/ })).toHaveLength(3);
    await waitFor(() => expect(pdf.render).toHaveBeenCalledTimes(3));
    expect(pdf.render.mock.calls.map(([page]) => page)).toEqual([1, 2, 3]);
    for (const [, canvas] of pdf.render.mock.calls as [number, HTMLCanvasElement][]) {
      expect(canvas.width * canvas.height).toBeGreaterThan(0);
      expect(canvas.width * canvas.height).toBeLessThanOrEqual(MAX_CANVAS_PIXELS);
    }
  });

  it("fetches the whole file once from the address it was given", async () => {
    show();
    await screen.findAllByRole("img", { name: /^Page/ });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0][0]).toBe(TICKET.src);
    const [bytes] = openPdfDocument.mock.calls[0] as [Uint8Array];
    expect(new TextDecoder().decode(bytes)).toBe("%PDF-1.7 ticket");
  });

  it("shows that it is loading", () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));
    show();
    expect(screen.getByText("Loading the document …")).toBeInTheDocument();
  });

  it("holds the automatic switch to live data while it is open", () => {
    const view = show();
    expect(isAutomaticSwitchHeld()).toBe(true);
    view.unmount();
    expect(isAutomaticSwitchHeld()).toBe(false);
  });
});

describe("closing", () => {
  it("closes with Close and with Escape", async () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledOnce();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("stops a download that is still running, and ignores what arrives later", async () => {
    let answer: (response: Response) => void = () => undefined;
    let signal: AbortSignal | undefined;
    fetchMock.mockImplementation((_input, init) => {
      signal = init?.signal ?? undefined;
      return new Promise((resolve) => (answer = resolve));
    });
    const view = show();
    view.unmount();
    expect(signal?.aborted).toBe(true);
    await act(async () => answer(new Response("%PDF-")));
    expect(openPdfDocument).not.toHaveBeenCalled();
  });

  it("stops pdf.js at once when closed while the document opens (review)", async () => {
    openPdfDocument.mockReturnValue(new Promise(() => undefined));
    const view = show();
    await waitFor(() => expect(openPdfDocument).toHaveBeenCalled());
    const [, signal] = openPdfDocument.mock.calls[0] as [Uint8Array, AbortSignal];
    expect(signal.aborted).toBe(false);
    view.unmount();
    expect(signal.aborted).toBe(true);
  });

  it("ends a document that finishes opening after the viewer was closed", async () => {
    const pdf = fakePdf();
    let opened: (value: FakePdf) => void = () => undefined;
    openPdfDocument.mockReturnValue(new Promise((resolve) => (opened = resolve)));
    const view = show();
    await waitFor(() => expect(openPdfDocument).toHaveBeenCalled());
    view.unmount();
    await act(async () => opened(pdf));
    expect(pdf.destroy).toHaveBeenCalledOnce();
  });

  it("ends the open document when it closes", async () => {
    const pdf = fakePdf();
    openPdfDocument.mockResolvedValue(pdf);
    const view = show();
    await screen.findAllByRole("img", { name: /^Page/ });
    view.unmount();
    expect(pdf.destroy).toHaveBeenCalledOnce();
  });
});

describe("a document that cannot be shown", () => {
  it.each([
    ["the server answers with an error", () => fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }))],
    ["the connection fails", () => fetchMock.mockRejectedValueOnce(new TypeError("offline"))],
  ])("says on a live page that it could not be loaded when %s, and loads it again on Try again", async (_name, arrange) => {
    arrange();
    show(LIVE);
    expect(await screen.findByText("The document could not be loaded.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Share" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findAllByRole("img", { name: /^Page/ })).toHaveLength(3);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("says so for a damaged file, and still offers to share it", async () => {
    openPdfDocument.mockRejectedValue(new Error("Invalid PDF structure"));
    show();
    expect(await screen.findByText("This document cannot be shown here.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(share).toHaveBeenCalledOnce();
  });

  it("says so for a page that cannot be drawn, and keeps the other pages (review)", async () => {
    const pdf = fakePdf(3);
    pdf.render.mockImplementation((page: number) => ({
      promise: page === 2 ? Promise.reject(new Error("out of memory")) : Promise.resolve(),
      cancel: () => undefined,
    }));
    openPdfDocument.mockResolvedValue(pdf);
    show();
    const pages = await screen.findAllByRole("img", { name: /^Page \d of 3$/ });
    expect(await screen.findByText("This page cannot be shown.")).toBeInTheDocument();
    expect(pages[1]).toHaveTextContent("This page cannot be shown.");
    expect(pages[0]).not.toHaveTextContent("This page cannot be shown.");
    expect(screen.queryByText("This document cannot be shown here.")).not.toBeInTheDocument();
  });

  it("says offline that the file is no longer on the device, without Try again, and tells the offline pages (review)", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));
    show(TICKET);
    expect(await screen.findByText("This document is no longer saved offline.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
    expect(notifyFilesChanged).toHaveBeenCalledOnce();
  });

  it("does not count a drawing that was cancelled", async () => {
    const cancelled = Object.assign(new Error("cancelled"), { name: "RenderingCancelledException" });
    openPdfDocument.mockResolvedValue(fakePdf(1, () => ({ promise: Promise.reject(cancelled), cancel: () => undefined })));
    show();
    await screen.findAllByRole("img", { name: /^Page/ });
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(screen.queryByText("This document cannot be shown here.")).not.toBeInTheDocument();
  });
});

describe("sharing", () => {
  const shareButton = () => screen.findByRole("button", { name: "Share" });

  it("opens the share sheet with the file, its name and type, straight from the tap", async () => {
    show();
    fireEvent.click(await shareButton());
    expect(share).toHaveBeenCalledOnce();
    const [file] = share.mock.calls[0][0].files;
    expect([file.name, file.type, file.size]).toEqual(["Ticket Rom.pdf", "application/pdf", "%PDF-1.7 ticket".length]);
  });

  it("says nothing when the sheet is closed", async () => {
    share.mockRejectedValueOnce(new DOMException("x", "AbortError"));
    show();
    fireEvent.click(await shareButton());
    await act(() => Promise.resolve());
    expect(screen.queryByText("Tap again to open")).not.toBeInTheDocument();
  });

  it("asks for a second tap when iOS refuses the first", async () => {
    share.mockRejectedValueOnce(new DOMException("x", "NotAllowedError"));
    show();
    fireEvent.click(await shareButton());
    expect(await screen.findByText("Tap again to share")).toBeInTheDocument();
    fireEvent.click(await shareButton());
    await waitFor(() => expect(screen.queryByText("Tap again to share")).not.toBeInTheDocument());
    expect(share).toHaveBeenCalledTimes(2);
  });

  it("ignores a second tap while the sheet is opening (review)", async () => {
    let close: () => void = () => undefined;
    share.mockReturnValueOnce(new Promise((resolve) => (close = resolve)));
    show();
    const button = await shareButton();
    fireEvent.click(button);
    fireEvent.click(button);
    expect(share).toHaveBeenCalledOnce();
    await act(async () => close());
    fireEvent.click(button);
    expect(share).toHaveBeenCalledTimes(2);
  });

  it("says so when the share sheet does not take the file (review)", async () => {
    share.mockRejectedValueOnce(new DOMException("x", "DataError"));
    show();
    fireEvent.click(await shareButton());
    expect(await screen.findByText("This document cannot be shared here.")).toBeInTheDocument();
  });

  it("offers no Share button where the browser has no share sheet for files", async () => {
    Object.defineProperty(window.navigator, "canShare", { configurable: true, value: () => false });
    show();
    await screen.findAllByRole("img", { name: /^Page/ });
    expect(screen.queryByRole("button", { name: "Share" })).not.toBeInTheDocument();
  });
});

describe("inside an edit dialog (AC 2)", () => {
  it("opens on top of the dialog, and closing it leaves the dialog open", async () => {
    vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 27_3 like Mac OS X) AppleWebKit/605.1.15 Version/27.3 Safari/604.1",
    );
    render(
      <Providers>
        <DocumentViewerProvider viewer={DocumentViewer}>
          <Dialog open slotProps={{ paper: { "aria-label": "Edit activity" } }}>
            <DocChip documentUrl={TICKET.documentUrl} fileName={TICKET.fileName} index={0} total={1} />
          </Dialog>
        </DocumentViewerProvider>
      </Providers>,
    );
    const chip = screen.getByRole("button", { name: /Ticket Rom/ });
    // As with a keyboard: focus returns to what had it when the viewer opened.
    chip.focus();
    fireEvent.click(chip);
    expect(await screen.findByRole("dialog", { name: "Document Ticket Rom" })).toBeInTheDocument();
    await screen.findAllByRole("img", { name: /^Page/ });
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Document Ticket Rom" })).not.toBeInTheDocument());
    expect(screen.getByRole("dialog", { name: "Edit activity" })).toBeInTheDocument();
    expect(chip).toHaveFocus();
    vi.restoreAllMocks();
  });
});

describe("review follow-ups", () => {
  it("draws the pages again when the width changes, as after turning the phone", async () => {
    const pdf = fakePdf(1);
    openPdfDocument.mockResolvedValue(pdf);
    show();
    await waitFor(() => expect(pdf.render).toHaveBeenCalledTimes(1));
    const before = (pdf.render.mock.calls[0][1] as HTMLCanvasElement).width;
    const width = window.innerWidth;
    try {
      await act(async () => {
        window.innerWidth = width + 300;
        window.dispatchEvent(new Event("resize"));
      });
      await waitFor(() => expect(pdf.render).toHaveBeenCalledTimes(2));
      expect((pdf.render.mock.calls[1][1] as HTMLCanvasElement).width).toBeGreaterThan(before);
    } finally {
      window.innerWidth = width;
    }
  });

  it("opens a saved trip's file from the device on a live page whose connection failed", async () => {
    fetchMock.mockRejectedValue(new TypeError("offline"));
    readStoredFile.mockResolvedValue(new Response("%PDF- stored"));
    show(LIVE);
    expect(await screen.findAllByRole("img", { name: /^Page/ })).toHaveLength(3);
    expect(readStoredFile).toHaveBeenCalledWith(LIVE.documentUrl);
    const [bytes] = openPdfDocument.mock.calls[0] as [Uint8Array];
    expect(new TextDecoder().decode(bytes)).toBe("%PDF- stored");
  });

  it("does not wait longer than the worker would for a slow network when the file is on the device", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      let signal: AbortSignal | undefined;
      fetchMock.mockImplementation((_input, init) => {
        signal = init?.signal ?? undefined;
        return new Promise(() => undefined);
      });
      readStoredFile.mockResolvedValue(new Response("%PDF- stored"));
      show(LIVE);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(4900);
      });
      expect(openPdfDocument).not.toHaveBeenCalled();
      // `waitFor` would wait on a faked timer: let the fake time run on instead.
      for (let step = 0; step < 10 && openPdfDocument.mock.calls.length === 0; step += 1) {
        await act(async () => {
          await vi.advanceTimersByTimeAsync(50);
        });
      }
      expect(openPdfDocument).toHaveBeenCalled();
      expect(signal?.aborted).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("uses the network, not the device, when it answers in time", async () => {
    readStoredFile.mockResolvedValue(new Response("%PDF- stored"));
    show(LIVE);
    await screen.findAllByRole("img", { name: /^Page/ });
    const [bytes] = openPdfDocument.mock.calls[0] as [Uint8Array];
    expect(new TextDecoder().decode(bytes)).toBe("%PDF-1.7 ticket");
  });

  it("closes when the page changes underneath", async () => {
    function Opener() {
      const viewer = useDocumentViewer();
      return (
        <button type="button" onClick={() => viewer?.openPdf(LIVE)}>
          open
        </button>
      );
    }
    const tree = () => (
      <Providers>
        <DocumentViewerProvider viewer={DocumentViewer}>
          <Opener />
        </DocumentViewerProvider>
      </Providers>
    );
    const view = render(tree());
    fireEvent.click(screen.getByRole("button", { name: "open" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    pathname.current = "/trips/trip-1";
    view.rerender(tree());
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    pathname.current = "/trips/trip-1/days/day-1";
    view.rerender(tree());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("loading the viewer on a live page (review)", () => {
  const Loaded = ({ document }: { document: ViewedDocument }) => <p>viewer for {document.fileName}</p>;
  const showLazy = (Viewer: ReturnType<typeof createLazyDocumentViewer>) =>
    render(
      <Providers>
        <Viewer document={LIVE} onClose={onClose} />
      </Providers>,
    );

  it("shows the frame while it loads, then the viewer", async () => {
    let resolve: (module: { default: typeof Loaded }) => void = () => undefined;
    const Viewer = createLazyDocumentViewer(() => new Promise((done) => (resolve = done)));
    showLazy(Viewer);
    expect(screen.getByRole("dialog", { name: "Document Ticket Rom" })).toBeInTheDocument();
    expect(screen.getByText("Loading the document …")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledOnce();
    await act(async () => resolve({ default: Loaded }));
    expect(await screen.findByText("viewer for Ticket Rom.pdf")).toBeInTheDocument();
  });

  it("says so when it cannot be loaded, without taking the page down, and loads again on Try again", async () => {
    const load = vi
      .fn<() => Promise<{ default: typeof Loaded }>>()
      .mockRejectedValueOnce(new Error("ChunkLoadError"))
      .mockResolvedValue({ default: Loaded });
    const Viewer = createLazyDocumentViewer(load);
    showLazy(Viewer);
    expect(await screen.findByText("The document could not be loaded.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("viewer for Ticket Rom.pdf")).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("loads again on the next tap after a failure", async () => {
    const load = vi
      .fn<() => Promise<{ default: typeof Loaded }>>()
      .mockRejectedValueOnce(new Error("ChunkLoadError"))
      .mockResolvedValue({ default: Loaded });
    const Viewer = createLazyDocumentViewer(load);
    const first = showLazy(Viewer);
    expect(await screen.findByText("The document could not be loaded.")).toBeInTheDocument();
    first.unmount();
    showLazy(Viewer);
    expect(await screen.findByText("viewer for Ticket Rom.pdf")).toBeInTheDocument();
  });
});
