"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { DocumentViewerFrame, DocumentViewerMessage, viewerButtonSx } from "@/components/ui/DocumentViewerFrame";
import { formatMessage } from "@/i18n";
import { useI18n } from "@/i18n/provider";
import { canSharePdf, shareFile, type ShareOutcome } from "@/lib/browser/shareFile";
import { OFFLINE_TIMEOUT_MS } from "@/lib/offline/config";
import { notifyFilesChanged, readStoredFile } from "@/lib/offline/fileStore";
import { canvasBudget } from "@/lib/pdf/canvasBudget";
import { openPdfDocument, type PdfDocument } from "@/lib/pdf/pdfDocument";
import { ensureExtension, uploadContentType } from "@/lib/trips/documentUploads";

/**
 * Story 17.5 (FR38). A PDF document full screen inside the app, on iPhone and iPad, online and offline: the name,
 * *Teilen* and *Schließen* at the top, all pages below one another, pinch to zoom. Closing changes nothing
 * underneath: no navigation, so the day is where it was.
 *
 * Rules (`architecture.md`, "Offline copy", *PDF viewer*):
 * - this module imports pdf.js through `pdfDocument.ts`, so it is never imported statically by a live page; live
 *   pages load it on the first tap, the offline shell statically (see `DocumentViewerProvider.tsx`);
 * - the whole file is fetched once and serves display and *Teilen*. In the shell `src` carries `?offline=1`. On a
 *   live page a saved trip's file is also on the device; the worker does not answer this request (it has no
 *   destination), so the viewer falls back to the stored file itself when the network fails or is slow;
 * - pages are drawn as they come near the screen and released far away; no canvas exceeds the `canvasBudget`.
 *
 * The provider mounts one per opened document, so every opening starts from "loading" and the file is dropped on
 * close.
 */

export type ViewedDocument = {
  /** The address to fetch: the chip's `fileSrc(documentUrl)`. */
  src: string;
  /** The stored address, for the file's type and extension. */
  documentUrl: string;
  fileName: string;
  /** Opened from the offline copy: the file can only come from the device. */
  offline: boolean;
};

export type DocumentViewerProps = { document: ViewedDocument; onClose: () => void };

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
/** At zoom 1; gaps and padding grow with the zoom, so the point between the fingers stays where it was. */
const PAGE_GAP = 10;
const SIDE_PADDING = 8;
const TOP_PADDING = 8;

type Phase =
  | { kind: "loading" }
  | { kind: "ready"; pdf: PdfDocument }
  | { kind: "loadFailed" }
  | { kind: "notStored" }
  | { kind: "unreadable" };

const clampZoom = (zoom: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));

const httpBytes = async (src: string, signal: AbortSignal): Promise<ArrayBuffer> => {
  const response = await fetch(src, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.arrayBuffer();
};

/**
 * The file's bytes. Offline from the address the worker answers from the device. Live from the network, unless
 * the file is also stored on the device and the network fails or takes longer than the worker would wait.
 */
const loadBytes = async ({ src, documentUrl, offline }: ViewedDocument, signal: AbortSignal): Promise<Uint8Array<ArrayBuffer>> => {
  if (offline) return new Uint8Array(await httpBytes(src, signal));
  const stored = await readStoredFile(documentUrl);
  if (signal.aborted) throw new DOMException("closed", "AbortError");
  if (!stored) return new Uint8Array(await httpBytes(src, signal));

  const network = new AbortController();
  const stop = () => network.abort();
  signal.addEventListener("abort", stop, { once: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const fromNetwork = httpBytes(src, network.signal);
    // Lost to the timer, it would reject unobserved.
    fromNetwork.catch(() => undefined);
    const slow = new Promise<null>((resolve) => (timer = setTimeout(() => resolve(null), OFFLINE_TIMEOUT_MS)));
    const winner = await Promise.race([fromNetwork, slow]);
    if (winner) return new Uint8Array(winner);
  } catch {
    if (signal.aborted) throw new DOMException("closed", "AbortError");
  } finally {
    clearTimeout(timer);
    stop();
    signal.removeEventListener("abort", stop);
  }
  return new Uint8Array(await stored.arrayBuffer());
};

/** One page: its box is always laid out; its canvas is drawn only while near the screen. */
function PdfPage({
  pdf,
  pageNumber,
  width,
  height,
  zoom,
  near,
  kept,
  label,
}: {
  pdf: PdfDocument;
  pageNumber: number;
  width: number;
  height: number;
  zoom: number;
  near: boolean;
  kept: boolean;
  label: string;
}) {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // What the canvas shows: drawn at this width and zoom. A rotation changes the width, a pinch the zoom.
  const drawnRef = useRef<string | null>(null);
  const [failedAt, setFailedAt] = useState<string | null>(null);
  const key = `${width}:${zoom}`;
  const failed = failedAt === key;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Far away, or out of sight and drawn at another size: give the memory back. iOS counts every canvas of the
    // page, and a canvas kept at an earlier zoom would add to the new ones.
    if (!kept || failed || (!near && drawnRef.current !== null && drawnRef.current !== key)) {
      canvas.width = 0;
      canvas.height = 0;
      drawnRef.current = null;
      return;
    }
    if (!near || drawnRef.current === key) return;
    const { pixelWidth, pixelHeight } = canvasBudget(width, height, window.devicePixelRatio || 1, zoom);
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    drawnRef.current = key;
    const task = pdf.render(pageNumber, canvas);
    let cancelled = false;
    let done = false;
    task.promise
      .then(() => {
        done = true;
      })
      .catch((error: unknown) => {
        // A newer drawing or the page leaving cancelled this one; only a real failure counts, and only for this
        // page: the others stay. Another width or zoom tries again.
        if (cancelled || (error as { name?: string } | null)?.name === "RenderingCancelledException") return;
        drawnRef.current = null;
        setFailedAt(key);
      });
    return () => {
      cancelled = true;
      if (done) return;
      task.cancel();
      // Interrupted: drawn again when it comes back near.
      if (drawnRef.current === key) drawnRef.current = null;
    };
  }, [failed, height, key, kept, near, pageNumber, pdf, width, zoom]);

  return (
    <Box
      data-page={pageNumber}
      role="img"
      aria-label={label}
      sx={{
        width: width * zoom,
        height: height * zoom,
        mx: "auto",
        mb: `${PAGE_GAP * zoom}px`,
        backgroundColor: "#FFFFFF",
        position: "relative",
      }}
    >
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
      {failed ? (
        <Typography
          sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", p: 2, color: "#5A5F66", fontSize: 14, textAlign: "center" }}
        >
          {t("documents.viewer.pageFailed")}
        </Typography>
      ) : null}
    </Box>
  );
}

function PdfPages({ pdf }: { pdf: PdfDocument }) {
  const { t } = useI18n();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState<number | null>(null);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [near, setNear] = useState<ReadonlySet<number>>(() => new Set());
  const [kept, setKept] = useState<ReadonlySet<number>>(() => new Set());
  // Where to scroll once the new zoom is laid out, so the point between the fingers stays put.
  const pendingScrollRef = useRef<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const measure = () => setAvailableWidth(Math.max(0, scroller.clientWidth - 2 * SIDE_PADDING) || window.innerWidth - 2 * SIDE_PADDING);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const pending = pendingScrollRef.current;
    if (!scroller || !pending) return;
    pendingScrollRef.current = null;
    scroller.scrollLeft = pending.left;
    scroller.scrollTop = pending.top;
  }, [zoom]);

  // Two observers: drawing starts about a screen ahead; a canvas is released about three screens away.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const pages = pagesRef.current;
    if (!scroller || !pages || availableWidth === null || typeof IntersectionObserver !== "function") return;
    const track = (margin: string, setter: typeof setNear) =>
      new IntersectionObserver(
        (entries) =>
          setter((previous) => {
            const next = new Set(previous);
            for (const entry of entries) {
              const pageNumber = Number((entry.target as HTMLElement).dataset.page);
              if (entry.isIntersecting) next.add(pageNumber);
              else next.delete(pageNumber);
            }
            return next;
          }),
        { root: scroller, rootMargin: margin },
      );
    const drawing = track("100% 0px", setNear);
    const keeping = track("300% 0px", setKept);
    for (const page of pages.querySelectorAll<HTMLElement>("[data-page]")) {
      drawing.observe(page);
      keeping.observe(page);
    }
    return () => {
      drawing.disconnect();
      keeping.disconnect();
    };
  }, [availableWidth, pdf]);

  // Pinch: a CSS scale while the fingers move, the pages redrawn at the new zoom when they lift. One finger scrolls
  // natively. Safari's own page zoom is switched off while the viewer is open, or the two would fight.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const pages = pagesRef.current;
    if (!scroller || !pages) return;
    let pinch: { start: number; zoom: number; scale: number; x: number; y: number; left: number; top: number } | null = null;
    const distance = (touches: TouchList) =>
      Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);

    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 2) return;
      const rect = scroller.getBoundingClientRect();
      pinch = {
        start: distance(event.touches) || 1,
        zoom: Number(pages.dataset.zoom) || MIN_ZOOM,
        scale: 1,
        x: (event.touches[0].clientX + event.touches[1].clientX) / 2 - rect.left,
        y: (event.touches[0].clientY + event.touches[1].clientY) / 2 - rect.top,
        left: scroller.scrollLeft,
        top: scroller.scrollTop,
      };
    };
    const onMove = (event: TouchEvent) => {
      if (!pinch || event.touches.length !== 2) return;
      event.preventDefault();
      const next = clampZoom((pinch.zoom * distance(event.touches)) / pinch.start);
      pinch.scale = next / pinch.zoom;
      pages.style.transformOrigin = `${pinch.left + pinch.x}px ${pinch.top + pinch.y}px`;
      pages.style.transform = `scale(${pinch.scale})`;
    };
    const onEnd = (event: TouchEvent) => {
      if (!pinch || event.touches.length >= 2) return;
      const { scale, zoom: from, x, y, left, top } = pinch;
      pinch = null;
      pages.style.transform = "";
      const to = clampZoom(from * scale);
      if (to === from) return;
      // Everything above and beside the point scales with the zoom (pages, gaps, padding), so this keeps it put.
      const factor = to / from;
      pendingScrollRef.current = { left: (left + x) * factor - x, top: (top + y) * factor - y };
      setZoom(to);
    };
    const preventPageZoom = (event: Event) => event.preventDefault();

    scroller.addEventListener("touchstart", onStart, { passive: true });
    scroller.addEventListener("touchmove", onMove, { passive: false });
    scroller.addEventListener("touchend", onEnd);
    scroller.addEventListener("touchcancel", onEnd);
    document.addEventListener("gesturestart", preventPageZoom);
    return () => {
      scroller.removeEventListener("touchstart", onStart);
      scroller.removeEventListener("touchmove", onMove);
      scroller.removeEventListener("touchend", onEnd);
      scroller.removeEventListener("touchcancel", onEnd);
      document.removeEventListener("gesturestart", preventPageZoom);
    };
  }, []);

  const pageNumbers = Array.from({ length: pdf.pageCount }, (_, index) => index + 1);

  return (
    <Box
      ref={scrollerRef}
      data-testid="document-viewer-pages"
      sx={{ flex: 1, minHeight: 0, overflow: "auto", WebkitOverflowScrolling: "touch", touchAction: "pan-x pan-y" }}
    >
      <Box
        ref={pagesRef}
        data-zoom={zoom}
        sx={{
          px: `${SIDE_PADDING * zoom}px`,
          pt: `${TOP_PADDING * zoom}px`,
          pb: 5,
          width: "max-content",
          minWidth: "100%",
          boxSizing: "border-box",
        }}
      >
        {availableWidth === null
          ? null
          : pageNumbers.map((pageNumber) => {
              const size = pdf.pageSize(pageNumber);
              const width = availableWidth;
              const height = size.width > 0 ? (size.height / size.width) * width : width;
              return (
                <PdfPage
                  key={pageNumber}
                  pdf={pdf}
                  pageNumber={pageNumber}
                  width={width}
                  height={height}
                  zoom={zoom}
                  near={near.has(pageNumber)}
                  kept={kept.has(pageNumber)}
                  label={formatMessage(t("documents.viewer.page"), { index: pageNumber, total: pdf.pageCount })}
                />
              );
            })}
      </Box>
    </Box>
  );
}

const SHARE_MESSAGES: Partial<Record<ShareOutcome, string>> = {
  tapAgain: "documents.viewer.tapAgain",
  failed: "documents.viewer.shareFailed",
};

export default function DocumentViewer({ document: viewed, onClose }: DocumentViewerProps) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [file, setFile] = useState<File | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  // A ref, because a second tap may come before the next render.
  const sharingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let opened: PdfDocument | null = null;
    void (async () => {
      let bytes: Uint8Array<ArrayBuffer>;
      try {
        bytes = await loadBytes(viewed, controller.signal);
      } catch {
        if (!active) return;
        if (viewed.offline) {
          // The browser removed the file from the device. Tell the offline pages, so the chip says so again.
          setPhase({ kind: "notStored" });
          void notifyFilesChanged();
        } else {
          setPhase({ kind: "loadFailed" });
        }
        return;
      }
      if (!active) return;
      // iOS recognises a shared file by its extension. `File` copies the bytes.
      setFile(new File([bytes], ensureExtension(viewed.fileName, viewed.documentUrl), { type: uploadContentType(viewed.documentUrl) }));
      try {
        opened = await openPdfDocument(bytes, controller.signal);
      } catch {
        // `PdfUnreadableError`: damaged, not a PDF, or more than the device can hold.
        if (active) setPhase({ kind: "unreadable" });
        return;
      }
      if (!active) {
        void opened.destroy();
        return;
      }
      setPhase({ kind: "ready", pdf: opened });
    })();
    return () => {
      active = false;
      controller.abort();
      if (opened) void opened.destroy();
    };
  }, [attempt, viewed]);

  const handleShare = () => {
    if (!file || sharingRef.current) return;
    sharingRef.current = true;
    // Called straight from the tap: nothing may be awaited before the share sheet opens.
    void shareFile(file).then((outcome) => {
      sharingRef.current = false;
      setShareMessage(SHARE_MESSAGES[outcome] ?? null);
    });
  };

  return (
    <DocumentViewerFrame
      fileName={viewed.fileName}
      onClose={onClose}
      actions={
        file !== null && canSharePdf() ? (
          <Button onClick={handleShare} sx={viewerButtonSx}>
            {t("documents.viewer.share")}
          </Button>
        ) : null
      }
      notice={shareMessage ? t(shareMessage) : null}
    >
      {phase.kind === "ready" ? (
        <PdfPages pdf={phase.pdf} />
      ) : (
        <DocumentViewerMessage busy={phase.kind === "loading"}>
          {phase.kind === "loading" ? (
            <>
              <CircularProgress size={32} sx={{ color: "#FFFFFF" }} />
              <Typography>{t("documents.viewer.loading")}</Typography>
            </>
          ) : phase.kind === "loadFailed" ? (
            <>
              <Typography>{t("documents.viewer.loadFailed")}</Typography>
              <Button
                onClick={() => {
                  setPhase({ kind: "loading" });
                  setAttempt((count) => count + 1);
                }}
                sx={viewerButtonSx}
              >
                {t("offline.retry")}
              </Button>
            </>
          ) : phase.kind === "notStored" ? (
            <Typography>{t("documents.viewer.notStored")}</Typography>
          ) : (
            <Typography>{t("documents.viewer.cannotShow")}</Typography>
          )}
        </DocumentViewerMessage>
      )}
    </DocumentViewerFrame>
  );
}
