import { OFFLINE_AUTO_PARAMETER, OFFLINE_LIVE_PARAMETER } from "@/lib/offline/config";
import { isHomeScreenApp } from "@/lib/offline/platform";

/**
 * Story 17.4 (FR63). Whether this page is the start of the home-screen app, so the trips list may open today's
 * day of the one running trip instead.
 *
 * Recognised here, in the page, and not by a new `start_url`: iOS keeps the `start_url` an icon was added with,
 * and the icons already on people's phones must work without being added again. Every signal rules out one case
 * that is not a start:
 * - home-screen app: a browser tab never jumps;
 * - navigation type `navigate`: a reload or back/forward stays where it is;
 * - `history.length === 1`: the full page loads of the offline copy (Story 17.3's automatic switch, "Load
 *   current data", "Try again" from `/offline`) and the client navigation after sign-in all add history;
 * - `/trips` or `/`: the manifest's `start_url`, or an icon added at `/` (live, the proxy redirects a signed-in
 *   `/` to `/trips` on the server, which adds no history; offline the shell shows the list there);
 * - none of the offline copy's parameters in the address.
 *
 * Once handled, never again in the same document: the trips list mounts anew on every client navigation to it.
 */

let handled = false;

const COPY_PARAMETERS = ["offline", OFFLINE_LIVE_PARAMETER, OFFLINE_AUTO_PARAMETER];

const navigationType = (): string | null => {
  if (typeof performance === "undefined" || typeof performance.getEntriesByType !== "function") return null;
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return entry?.type ?? null;
};

/** Pure: asking twice gives the same answer, so a `useState` initializer may call it. */
export const isAppStart = (): boolean => {
  if (handled || typeof window === "undefined") return false;
  try {
    const { pathname, search } = window.location;
    if (pathname !== "/trips" && pathname !== "/") return false;
    const query = new URLSearchParams(search);
    if (COPY_PARAMETERS.some((name) => query.has(name))) return false;
    return isHomeScreenApp() && navigationType() === "navigate" && window.history.length === 1;
  } catch {
    return false;
  }
};

/** The decision of this document is made (jump or not); later mounts of the list leave it alone. */
export const markAppStartHandled = (): void => {
  handled = true;
};
