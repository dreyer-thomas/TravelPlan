import fs from "node:fs/promises";
import path from "node:path";
import {
  OFFLINE_BUILD_HEADER,
  OFFLINE_CACHE_PREFIX,
  OFFLINE_FILES_CACHE_PREFIX,
  OFFLINE_LIVE_PARAMETER,
  OFFLINE_READING_ENABLED,
  OFFLINE_SHELL_CACHE_PREFIX,
  OFFLINE_TIMEOUT_MS,
  OFFLINE_TRIP_KEY_PREFIX,
  OFFLINE_TRIPS_CACHE,
} from "@/lib/offline/config";

/**
 * Story 17.1 (AC 12). The service worker at `/sw.js`; only from this address may it serve the whole site.
 *
 * Never delete this route to switch the worker off: browsers keep an old worker when its file answers 404.
 * Set `OFFLINE_READING_ENABLED` to `false` instead (see `docs/deployment-guide.md`).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const readBuildId = async (): Promise<string> => {
  try {
    return (await fs.readFile(path.join(process.cwd(), ".next", "BUILD_ID"), "utf8")).trim() || "development";
  } catch {
    return "development";
  }
};

export const GET = async () => {
  const buildId = await readBuildId();
  const file = OFFLINE_READING_ENABLED ? "offlineWorker.js" : "removeWorker.js";
  const source = await fs.readFile(path.join(process.cwd(), "src", "lib", "offline", "worker", file), "utf8");
  const settings = JSON.stringify({
    // In the source because a browser never replaces a worker by a byte-identical one.
    buildId,
    cachePrefix: OFFLINE_CACHE_PREFIX,
    shellCachePrefix: OFFLINE_SHELL_CACHE_PREFIX,
    tripsCache: OFFLINE_TRIPS_CACHE,
    tripKeyPrefix: OFFLINE_TRIP_KEY_PREFIX,
    filesCachePrefix: OFFLINE_FILES_CACHE_PREFIX,
    timeoutMs: OFFLINE_TIMEOUT_MS,
    liveParameter: OFFLINE_LIVE_PARAMETER,
    filesNeverChange: process.env.NODE_ENV !== "development",
  });
  return new Response(
    source.replace('"__OFFLINE_SETTINGS__"', () => settings),
    {
      headers: {
        "Content-Type": "text/javascript; charset=utf-8",
        "Cache-Control": "no-cache",
        [OFFLINE_BUILD_HEADER]: buildId,
      },
    },
  );
};
