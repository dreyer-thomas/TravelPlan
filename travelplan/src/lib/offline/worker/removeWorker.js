/*
 * Story 17.1 (AC 12). The emergency switch. Served at /sw.js while `OFFLINE_READING_ENABLED` is false: a
 * browser that still runs the offline worker replaces it with this one, which deletes all offline data and
 * removes itself. Answering 404 instead would keep the old worker running.
 */
const SETTINGS = "__OFFLINE_SETTINGS__";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name.startsWith(SETTINGS.cachePrefix)).map((name) => caches.delete(name)));
      await self.registration.unregister();
    })(),
  );
});
