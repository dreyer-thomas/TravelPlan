"use client";

import { useCallback, useRef, useState } from "react";
import { readStoredFile } from "@/lib/offline/fileStore";
import { holdAutomaticSwitch } from "@/lib/offline/switchHold";
import { ensureExtension, uploadContentType } from "@/lib/trips/documentUploads";

/** Whether this browser has a share sheet that takes a PDF. Needs no tap. */
export const canSharePdf = (): boolean => {
  try {
    const probe = new File(["%PDF-"], "document.pdf", { type: "application/pdf" });
    return typeof navigator.share === "function" && navigator.canShare?.({ files: [probe] }) === true;
  } catch {
    return false;
  }
};

/**
 * `tapAgain`: the system refused because reading the file took too long after the tap. `failed`: it will not take
 * this file, however often one taps. `gone`: no such file.
 */
export type ShareState = "idle" | "tapAgain" | "failed" | "gone";

/**
 * Story 17.2 (AC 6). Opens a stored document through the share sheet of iPhone and iPad. In the home-screen app a
 * new tab has no way back; the share sheet has one (tested on iOS 27.3).
 *
 * The share sheet needs a fresh tap, and WebKit may refuse it when the file was read in between. So reading
 * starts when the finger touches the screen, and the file is kept for a second tap.
 *
 * `files` changes with the files on the device. What went wrong before then no longer counts.
 */
export const useShareDocument = (documentUrl: string, fileName: string, files: unknown) => {
  const [last, setLast] = useState<{ state: ShareState; files: unknown }>({ state: "idle", files });
  const state = last.files === files ? last.state : "idle";
  const setState = useCallback((next: ShareState) => setLast({ state: next, files }), [files]);
  const readingRef = useRef<Promise<File | null> | null>(null);
  const fileRef = useRef<File | null>(null);
  // A ref, because a second tap may come before the next render.
  const busyRef = useRef(false);

  const prepare = useCallback((): Promise<File | null> => {
    readingRef.current ??= (async () => {
      const response = await readStoredFile(documentUrl);
      const blob = await response?.blob().catch(() => null);
      if (!blob) {
        readingRef.current = null;
        return null;
      }
      // iOS recognises a file by its extension.
      fileRef.current = new File([blob], ensureExtension(fileName, documentUrl), { type: uploadContentType(documentUrl) });
      return fileRef.current;
    })();
    return readingRef.current;
  }, [documentUrl, fileName]);

  const share = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    // Story 17.3: the share sheet is not in the DOM, so it holds the automatic switch to the live page itself.
    let release: () => void = () => undefined;
    try {
      // No `await` when the file is ready: the tap would not be fresh any more.
      const file = fileRef.current ?? (await prepare());
      if (!file) {
        setState("gone");
        return;
      }
      release = holdAutomaticSwitch();
      await navigator.share({ files: [file] });
    } catch (error) {
      const name = (error as { name?: string } | null)?.name;
      if (name !== "AbortError") {
        setState(name === "NotAllowedError" ? "tapAgain" : "failed");
        return;
      }
      // The user closed the sheet.
    } finally {
      release();
      busyRef.current = false;
    }
    // Opened: a later tap reads the file again instead of keeping it in memory.
    fileRef.current = null;
    readingRef.current = null;
    setState("idle");
  }, [prepare, setState]);

  return { state, prepare, share };
};
