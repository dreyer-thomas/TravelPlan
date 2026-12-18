import { OFFLINE_READING_ENABLED } from "@/lib/offline/config";

/** Whether this browser can keep a trip offline: it needs a service worker and Cache Storage. */
export const isOfflineReadingSupported = (): boolean =>
  OFFLINE_READING_ENABLED &&
  typeof navigator !== "undefined" &&
  "serviceWorker" in navigator &&
  Boolean(navigator.serviceWorker) &&
  typeof caches !== "undefined";

export const isIosDevice = (): boolean =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  // iPadOS calls itself a Mac; no Mac has a touch screen.
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Opened from the home screen (or as an installed desktop app), not in a browser tab. */
export const isHomeScreenApp = (): boolean =>
  (navigator as Navigator & { standalone?: boolean }).standalone === true ||
  (typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches);

/**
 * A browser tab on iPhone or iPad. The home-screen app has its own storage there (tested on iOS 27.3), so a
 * trip saved in the tab is not in the app; and Safari may delete a tab's data after a while.
 */
export const isIosBrowserTab = (): boolean => isIosDevice() && !isHomeScreenApp();
