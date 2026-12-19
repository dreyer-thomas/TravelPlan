import { holdAutomaticSwitch } from "@/lib/offline/switchHold";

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
 * `tapAgain`: the system refused because the tap was no longer fresh. `failed`: it will not take this file.
 */
export type ShareOutcome = "shared" | "closed" | "tapAgain" | "failed";

/**
 * Story 17.5 (from 17.2's `useShareDocument`). Opens the share sheet of iPhone and iPad with a file that is
 * already in memory: call it directly from the tap, with nothing awaited before, or WebKit refuses it.
 *
 * Story 17.3: the share sheet is not in the DOM, so it holds the automatic switch to the live page itself.
 */
export const shareFile = async (file: File): Promise<ShareOutcome> => {
  const release = holdAutomaticSwitch();
  try {
    await navigator.share({ files: [file] });
    return "shared";
  } catch (error) {
    const name = (error as { name?: string } | null)?.name;
    if (name === "AbortError") return "closed";
    return name === "NotAllowedError" ? "tapAgain" : "failed";
  } finally {
    release();
  }
};
