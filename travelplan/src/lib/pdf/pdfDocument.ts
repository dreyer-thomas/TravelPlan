// Order matters: the worker module sets `globalThis.pdfjsWorker`, so pdf.js runs its worker in the page.
import "pdfjs-dist/legacy/build/pdf.worker.min.mjs";
import { getDocument, type RenderTask } from "pdfjs-dist/legacy/build/pdf.mjs";

/**
 * Story 17.5 (FR38). The only module that imports pdf.js (`architecture.md`, "Offline copy", *PDF viewer*).
 *
 * - **No separate worker file.** Importing pdf.js's worker module sets `globalThis.pdfjsWorker`, and `PDFWorker`
 *   then runs it in the page instead of constructing a `Worker` (checked in the source of 6.5.438). A `workerSrc`
 *   URL would be a file the offline shell does not name in its HTML, so the service worker would not store it.
 * - **Bytes, not a URL.** pdf.js would ask for byte ranges, and the service worker does not answer `Range`
 *   requests from the stored copy. The viewer fetches the whole file (at most 10 MB) and passes it here.
 * - **Nothing else is fetched.** Without `wasmUrl`, `standardFontDataUrl` and `cMapUrl`, pdf.js asks for no further
 *   files: JPEG 2000 images and ICC colour need its wasm files, non-embedded standard fonts fall back to the
 *   device's fonts, CJK text needs the CMaps. None of those is stored offline, and tickets do not need them.
 * - `isEvalSupported` no longer exists in pdf.js 6 (it no longer compiles fonts with `eval`).
 * - **The `legacy/` build** (Tommy, code review 2026-12-19): the offline shell imports this module statically, so
 *   a Safari that cannot run the modern build would lose the whole offline copy, not only the viewer. The legacy
 *   build runs on older iOS versions too, for about 120 KB more.
 *
 * Only the viewer imports this module: on live pages loaded on the first tap (`LiveDocumentViewerProvider`), in the
 * offline shell statically.
 */

export class PdfUnreadableError extends Error {
  constructor(cause?: unknown) {
    super("This PDF cannot be shown", { cause });
    this.name = "PdfUnreadableError";
  }
}

export type PdfPageSize = { width: number; height: number };

export type PdfRenderTask = { promise: Promise<void>; cancel: () => void };

export type PdfDocument = {
  pageCount: number;
  /** In CSS pixels at scale 1 (1/72 inch), rotation applied. */
  pageSize: (pageNumber: number) => PdfPageSize;
  /** Draws a page into the canvas, filling it. The canvas must already have its pixel size. */
  render: (pageNumber: number, canvas: HTMLCanvasElement) => PdfRenderTask;
  destroy: () => Promise<void>;
};

/**
 * Opens the document and reads the size of every page, so the viewer can lay the pages out before drawing.
 * `signal`: the viewer was closed; pdf.js stops at once instead of reading on for nobody.
 */
export const openPdfDocument = async (data: Uint8Array, signal?: AbortSignal): Promise<PdfDocument> => {
  // pdf.js takes ownership of the buffer; the caller keeps its own copy for sharing.
  const task = getDocument({ data: data.slice(), disableRange: true, disableStream: true, disableAutoFetch: true });
  const stop = () => void task.destroy();
  signal?.addEventListener("abort", stop, { once: true });
  if (signal?.aborted) stop();
  let pages;
  try {
    const document = await task.promise;
    pages = await Promise.all(Array.from({ length: document.numPages }, (_, index) => document.getPage(index + 1)));
  } catch (error) {
    // Also the answer when the viewer destroyed the task while it loaded; the viewer then ignores it.
    void task.destroy();
    throw new PdfUnreadableError(error);
  } finally {
    signal?.removeEventListener("abort", stop);
  }

  return {
    pageCount: pages.length,
    pageSize: (pageNumber) => {
      const viewport = pages[pageNumber - 1].getViewport({ scale: 1 });
      return { width: viewport.width, height: viewport.height };
    },
    render: (pageNumber, canvas) => {
      const page = pages[pageNumber - 1];
      const scale = canvas.width / page.getViewport({ scale: 1 }).width;
      let task: RenderTask;
      try {
        task = page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport: page.getViewport({ scale }) });
      } catch (error) {
        return { promise: Promise.reject(new PdfUnreadableError(error)), cancel: () => undefined };
      }
      return { promise: task.promise, cancel: () => task.cancel() };
    },
    // The loading task ends the document and its worker; `PDFDocumentProxy.destroy` is gone in pdf.js 6.
    destroy: () => task.destroy(),
  };
};
