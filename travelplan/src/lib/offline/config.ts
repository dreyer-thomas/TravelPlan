/**
 * Story 17.1 (FR62). Settings of the offline copy of a trip.
 *
 * `OFFLINE_READING_ENABLED` is the emergency switch: with `false`, `/sw.js` serves a worker that removes
 * itself and every offline cache, and the app no longer offers the copy. Deleting the route instead does NOT
 * work: browsers keep an old worker when its file answers 404. See `docs/deployment-guide.md`.
 */
export const OFFLINE_READING_ENABLED: boolean = true;

/** Raised only for a breaking change of the bundle; additive fields do not raise it. */
export const OFFLINE_FORMAT_VERSION = 1;

/** Copies older than this are refreshed in the background. */
export const OFFLINE_REFRESH_AFTER_MS = 15 * 60 * 1000;

/** How long a connection may stay silent before the copy is shown or offered. */
export const OFFLINE_TIMEOUT_MS = 5000;

/** How often the offline pages look whether the connection is back. Story 17.3: 15 s, so the switch is quick. */
export const OFFLINE_PROBE_INTERVAL_MS = 15 * 1000;

/** Story 17.3. Two good checks count as "back" only this far apart; checks close together prove nothing. */
export const OFFLINE_SWITCH_MIN_GAP_MS = 10 * 1000;

/** Story 17.3. After an automatic switch that ended in the copy again, no further one for this long. */
export const OFFLINE_SWITCH_PAUSE_MS = 2 * 60 * 1000;

export const OFFLINE_CACHE_PREFIX = "travelplan-offline-";
/** The saved trips, written by the app only. */
export const OFFLINE_TRIPS_CACHE = "travelplan-offline-trips";
/** One cache per build with the offline page and its files, written by the worker's `install` only. */
export const OFFLINE_SHELL_CACHE_PREFIX = "travelplan-offline-shell-";
/** Story 17.2. One cache per saved trip with its documents and photos, written by the app only. */
export const OFFLINE_FILES_CACHE_PREFIX = "travelplan-offline-files-";
/** How long a file download may stay silent. Not a total time: 10 MB can take minutes. */
export const OFFLINE_FILE_STALL_MS = 30 * 1000;

/** Keys in `OFFLINE_TRIPS_CACHE`: addresses that are never requested. */
export const OFFLINE_TRIP_KEY_PREFIX = "/__offline/trips/";
export const OFFLINE_META_KEY = "/__offline/meta";

/** `?live=1`: a page load the worker gives all the time it needs ("load current data"). */
export const OFFLINE_LIVE_PARAMETER = "live";

/** Story 17.3. `?auto=1`: the app switched to the live page by itself; an offline page with it is a failed switch. */
export const OFFLINE_AUTO_PARAMETER = "auto";

export const OFFLINE_WORKER_URL = "/sw.js";
export const OFFLINE_BUILD_HEADER = "X-TravelPlan-Build";
