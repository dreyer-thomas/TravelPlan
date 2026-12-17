/*
 * Story 17.1 (FR62). The service worker that opens the saved trips without a connection.
 *
 * Served by `src/app/sw.js/route.ts`, which replaces the settings below. The build id in them is what makes a
 * browser notice a new version. Plain JavaScript: no build step touches this file.
 *
 * It never writes into the saved trips and their files, and logs nothing about them.
 */
const SETTINGS = "__OFFLINE_SETTINGS__";

const SHELL_CACHE = SETTINGS.shellCachePrefix + SETTINGS.buildId;
const SHELL_URL = "/offline";
const GATEWAY_ERRORS = [502, 503, 504];
const FAILURE_MEMORY_MS = 10000;

// Which page's data request failed last, and when. Next then falls back to a real navigation to that page; it
// is answered from the copy at once instead of waiting another five seconds. Used up by that navigation, so
// "try again" always asks the network.
let lastDataFailure = null;

const failureReason = (error) => (error && error.name === "QuotaExceededError" ? "storage" : "network");

const fetchForShell = async (url) => {
  const response = await fetch(url, { cache: "no-store" });
  // Safari refuses a navigation answered with a response that was redirected.
  if (response.status !== 200 || response.redirected) {
    throw new Error("Offline shell file not available");
  }
  return response;
};

const storeShell = async () => {
  try {
    const page = await fetchForShell(SHELL_URL);
    const html = await page.clone().text();
    const files = [...new Set(html.match(/\/_next\/static\/[^"\\ ]+/g) || [])];
    const responses = await Promise.all(files.map(fetchForShell));
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(files.map((file, index) => cache.put(file, responses[index])));
    // Last: where the page is stored, all its files are.
    await cache.put(SHELL_URL, page);
  } catch (error) {
    await caches.delete(SHELL_CACHE);
    throw error;
  }
};

// Broken storage must never break a page that has a connection: both lookups then answer "not there".
const readFromShell = async (key) => {
  try {
    if (!(await caches.has(SHELL_CACHE))) return undefined;
    // Next varies its HTML by request headers, so a plain lookup would find nothing.
    return await (await caches.open(SHELL_CACHE)).match(key, { ignoreVary: true });
  } catch {
    return undefined;
  }
};

const hasCopyFor = async (pathname) => {
  try {
    if (!(await caches.has(SETTINGS.tripsCache))) return false;
    const cache = await caches.open(SETTINGS.tripsCache);
    const trip = /^\/trips\/([^/]+)/.exec(pathname);
    if (trip) return Boolean(await cache.match(SETTINGS.tripKeyPrefix + trip[1]));
    const keys = await cache.keys();
    return keys.some((key) => new URL(key.url).pathname.startsWith(SETTINGS.tripKeyPrefix));
  } catch {
    return false;
  }
};

// The pages the copy holds. Any other page of a saved trip (the maps, print) can only say that it needs a
// connection, so it gets all the time it needs. Same pages as `parseOfflineRoute`.
const isPageInCopy = (pathname) =>
  pathname === "/" || /^\/trips(\/[^/]+(\/(costs|packing|days\/[^/]+))?)?\/?$/.test(pathname);

const hasSomethingToShow = async (pathname) => isPageInCopy(pathname) && (await hasCopyFor(pathname));

// Resolves with the network's answer, or with `null` for a gateway error, a failure or the time limit.
// A trip that is not saved gets no limit: a slow server must stay just slow.
// `giveUp`: an AbortController that ends the request when the limit is reached.
const fetchWithinLimit = async (request, limited, giveUp) => {
  const network = (giveUp ? fetch(request, { signal: giveUp.signal }) : fetch(request)).then(
    (response) => ({ response }),
    (error) => ({ error }),
  );
  let timer;
  const result = await (limited
    ? Promise.race([
        network,
        new Promise((resolve) => {
          timer = setTimeout(() => {
            resolve({});
            if (giveUp) giveUp.abort();
          }, SETTINGS.timeoutMs);
        }),
      ])
    : network);
  clearTimeout(timer);
  const usable = Boolean(result.response) && !GATEWAY_ERRORS.includes(result.response.status);
  // `network` stays available for the case that there is no shell to show.
  const aborted = Boolean(result.error) && result.error.name === "AbortError";
  return { answer: usable ? result.response : null, aborted, network };
};

const answerNavigation = async (request, url) => {
  if (url.searchParams.get("offline") === "1") {
    return (await readFromShell(SHELL_URL)) || fetch(request);
  }

  // "Load current data": the connection is back, so wait for the live page however slow the server is.
  const limited = url.searchParams.get(SETTINGS.liveParameter) !== "1" && (await hasSomethingToShow(url.pathname));
  const isFollowUp = lastDataFailure !== null && lastDataFailure.pathname === url.pathname;
  const failedJustNow = isFollowUp && Date.now() - lastDataFailure.at < FAILURE_MEMORY_MS;
  if (isFollowUp) lastDataFailure = null;
  if (limited && failedJustNow) {
    const shell = await readFromShell(SHELL_URL);
    if (shell) return shell;
  }

  // Whatever the server answered goes back unchanged, including the redirect to the sign-in page
  // (`type: "opaqueredirect"`, `status: 0`, `ok: false`).
  const { answer, network } = await fetchWithinLimit(request, limited);
  if (answer) return answer;

  const shell = await readFromShell(SHELL_URL);
  if (shell) return shell;
  const result = await network;
  if (result.response) return result.response;
  throw result.error;
};

// A tap on a link in a live page is a `fetch` by Next, not a navigation. If it fails, Next navigates for real
// and the copy appears; if it hangs, nothing would ever happen. Hence the same limit here.
const answerDataRequest = async (request, url) => {
  const { answer, aborted } = await fetchWithinLimit(request, await hasSomethingToShow(url.pathname));
  if (answer) {
    lastDataFailure = null;
    return answer;
  }
  // A request the page itself gave up (a reload, another link) says nothing about the connection.
  if (!aborted) lastDataFailure = { pathname: url.pathname, at: Date.now() };
  return Response.error();
};

// Story 17.2. The documents and photos of a saved trip, one cache per trip, keyed by the address without a query.
const readStoredFile = async (tripId, pathname) => {
  try {
    const name = SETTINGS.filesCachePrefix + tripId;
    if (!(await caches.has(name))) return undefined;
    return await (await caches.open(name)).match(pathname, { ignoreVary: true });
  } catch {
    return undefined;
  }
};

// A picture or an opened document of the offline pages. If the browser has removed the file and there is no
// connection either, a new tab shows the app's own page instead of the browser's error.
const answerStoredFile = async (request, tripId, pathname) => {
  const stored = await readStoredFile(tripId, pathname);
  if (stored) return stored;
  try {
    return await fetch(request);
  } catch (error) {
    const shell = request.mode === "navigate" ? await readFromShell(SHELL_URL) : undefined;
    if (shell) return shell;
    throw error;
  }
};

// A picture or an opened document of a live page. 401, 403 and 404 are answers like any other. Nothing here
// touches `lastDataFailure`: a failed picture says nothing about the next page.
const answerLiveFile = async (request, tripId, pathname) => {
  const stored = await readStoredFile(tripId, pathname);
  if (!stored) return fetch(request);
  // The stored file is shown after the limit, so the request has to end there: a page full of slow pictures
  // would otherwise hold every connection to the server, and the next page could not be loaded.
  const giveUp = new AbortController();
  request.signal.addEventListener("abort", () => giveUp.abort());
  if (request.signal.aborted) giveUp.abort();
  const { answer } = await fetchWithinLimit(request, true, giveUp);
  return answer || stored;
};

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        await storeShell();
      } catch (error) {
        // Tell the page that is saving a trip why. Then fail, so an older worker and its shell stay.
        const pages = await self.clients.matchAll({ includeUncontrolled: true, type: "window" });
        pages.forEach((page) => page.postMessage({ type: "offline-shell-failed", reason: failureReason(error) }));
        throw error;
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(SETTINGS.shellCachePrefix) && name !== SHELL_CACHE)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  const port = event.ports && event.ports[0];
  if (!event.data || event.data.type !== "ensure-offline-shell" || !port) return;
  event.waitUntil(
    (async () => {
      try {
        if (!(await readFromShell(SHELL_URL))) await storeShell();
        port.postMessage({ ok: true });
      } catch (error) {
        port.postMessage({ ok: false, reason: failureReason(error) });
      }
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const file = /^\/uploads\/trips\/([^/]+)\/./.exec(url.pathname);
  if (file) {
    if (url.searchParams.get("offline") === "1") {
      event.respondWith(answerStoredFile(request, file[1], url.pathname));
      return;
    }
    // Only what a page shows. The app's own downloads have no destination: answered from here, an old stored
    // file would come back as the new one.
    const isShown = request.destination === "image" || request.mode === "navigate";
    if (isShown && !request.headers.has("Range")) event.respondWith(answerLiveFile(request, file[1], url.pathname));
    return;
  }

  const isTripPage = url.pathname === "/trips" || url.pathname.startsWith("/trips/");
  if (request.mode === "navigate") {
    if (isTripPage || url.pathname === "/") event.respondWith(answerNavigation(request, url));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      (async () => {
        const read = () => readFromShell(url.pathname + url.search);
        if (SETTINGS.filesNeverChange) return (await read()) || fetch(request);
        // `next dev` changes files under the same name: there the stored ones are only the fallback.
        try {
          return await fetch(request);
        } catch (error) {
          const stored = await read();
          if (stored) return stored;
          throw error;
        }
      })(),
    );
    return;
  }
  const isPrefetch =
    request.headers.has("next-router-prefetch") || request.headers.has("next-router-segment-prefetch");
  if (isTripPage && request.headers.has("RSC") && !isPrefetch) {
    event.respondWith(answerDataRequest(request, url));
  }
});
