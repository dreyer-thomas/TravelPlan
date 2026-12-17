---
baseline_commit: b7cc95be8985ed25a91a36970e0df3084163249f
---

# Story 17.1: Read the Trip Offline

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a traveller without a signal,
I want to open TravelPlan on my phone and read the trip I saved before,
so that I know where to be, when, and where we sleep, wherever I am.

*FRs covered: FR62 (without documents and photos; those are 17.2), NFR2 as amended. Depends on nothing open. Source: `epics.md` → Epic 17 / Story 17.1; `architecture.md` → Frontend Architecture → "Offline copy" (binding, Winston 2026-12-17); `sprint-change-proposal-2026-12-17-offline-trip.md` (approved by Tommy 2026-12-17, all **[default]** points included). Tommy's rulings: read only; saved on purpose per trip; every role with read access; sign-out deletes the copies; no maps, AI or routing offline.*

## Read this first

**Start with Task 0 (the iPhone test) and stop for Tommy's answers.** Nothing else in this story is built before (a) and (b) are answered "yes".

These points come from reading the code and from measuring the current build. Each one breaks the feature if missed:

1. **A redirect is not a failure.** A navigation reaches the worker with `redirect: "manual"`. When the session has expired, `/trips` answers 307 and the worker's `fetch` returns a response with `type: "opaqueredirect"` and **`status: 0`, `ok: false`**. Hand it back unchanged. A test like `if (!response.ok) return shell` would show the offline copy to everybody who is signed out, with a perfectly good connection. Only a rejected fetch, the 5 s timeout, and the statuses 502, 503 and 504 lead to the shell.
2. **`Vary` makes the stored shell invisible.** Next sends `Vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch` on its HTML (measured). Look the shell up by its string key `/offline` with `{ ignoreVary: true }`, never with the navigation's own request.
3. **The page HTML lists every script the shell needs, except lazily loaded ones.** Measured on the current build with `/auth/login`: the 16 `/_next/static/...` URLs found in the HTML include all 9 chunks of the page's client manifest. Chunks behind `next/dynamic` are not in there. Today these are only the two Leaflet maps, and the shell must not load them anyway (AC 7). **Rule: nothing rendered in the shell may use `next/dynamic` or `import()`.**
4. **A refresh can bring a deleted copy back.** A refresh that is in flight when the user signs out would write the copy again after the deletion. See "Copy store" in the Dev Notes: check and write under one lock, and never create an entry from a refresh.
5. **`accessRole` cannot simply be turned into `viewer` offline.** Owners and contributors still see the bucket list offline (AC 5), and that panel is gated on the same `canEditPlanning` flag as every edit control. "May edit" and "may see the bucket list" have to become two flags.
6. **`TripBucketListPanel` and `TripDayBucketListPanel` have no read-only mode.** Until now they were only mounted for planners, so their add, edit, delete and schedule buttons are unconditional.
7. **A deleted worker file does not switch the worker off.** If `/sw.js` answers 404, browsers keep the old worker running. The emergency switch has to *serve* a worker that removes itself (AC 12).
8. **The 5 s limit must not hit trips that are not saved.** The worker runs on the whole device as soon as one trip is saved. For a trip without a copy, a slow server must stay just slow. The worker applies the timeout only if it has something to show (Task 4).

## Acceptance Criteria

1. **Saving.** On the trip overview, online, the trip actions offer *Offline verfügbar machen* / *Make available offline* to owner, contributor and viewer.
   - While saving, the action shows a pending state (spinner, `disabled`, `aria-busy`, accessible name kept) and cannot be triggered twice.
   - Once saved, it shows *Offline gespeichert, Stand: <date, time>* / *Saved offline, as of <date, time>*, with an action to remove the copy from this device.
   - If saving fails, a message names the reason: connection lost, or storage full. No half-saved copy is offered as complete: "saved" requires the copy **and** an active worker with a complete shell.
   - Where the browser has no service worker or no Cache Storage, the action is not offered.

2. **One request.** Saving and refreshing use one request, `GET /api/trips/[id]/offline`. It is guarded like the trip read (`requireSession`; read access, otherwise 404 `not_found`). It returns the trip with its days, the trip's row for the trips list, the packing list, the bucket list (owner and contributor only, `null` for a viewer), the picture and document lists of all days, the account id, the format version and the time it was built. A test proves for all three roles that each part equals what the existing read route returns for the same user.

3. **iPhone and iPad hint [default].** In a browser tab on iPhone or iPad (not opened from the home screen), choosing to save first shows a short hint: add TravelPlan to the home screen, and save the trip **there**. *Trotzdem hier speichern* / *Save here anyway* still saves in Safari.

4. **Home-screen app [default].** A web app manifest with name, icons, `display: standalone` and start page `/trips` lets TravelPlan be added to the home screen on iPhone, iPad and Android and opens it without browser bars.

5. **Opening without a connection.** With a saved trip and no connection:
   - the trips list shows only the saved trips and says that other trips need a connection;
   - the trip overview, **every** day, the cost overview and the packing list open, including days never opened before, by tapping, by reload and by direct address;
   - owners and contributors see the bucket list, a viewer does not, as online;
   - all this works after the session has expired and after a newer version of the app has been deployed.

6. **The notice.** Every offline page shows *Offline – Stand: <date, time>* / *Offline – as of <date, time>* at the top: persistent, not dismissible, not in a warning colour.

7. **Nothing that writes or needs the server.**
   - Not offered offline: edit, add, delete, move, park, tick off, share, undo, AI suggestions, email, print, PDF or ZIP download, export, import, language change, sign-out. These controls are absent, not disabled.
   - One action remains: *Offline-Daten von diesem Gerät löschen* / *Delete offline data from this device*. It asks for confirmation and removes all copies.
   - Map areas show *Karte nur mit Internetverbindung* / *Map needs a connection*. Places, addresses, distances and travel times of the legs stay readable.
   - Documents and photos show a neutral placeholder with their name, never a broken image or a dead link (until 17.2).
   - A page that is not part of the copy (map pages, print, anything unknown) says that it needs a connection.

8. **A connection that does not respond.**
   - For a saved trip, the copy is shown after 5 seconds **[default]** with the same notice, and a retry is offered. Moving on within the copy does not wait for the network again.
   - 502, 503 and 504 count as no connection.
   - If a live page has opened but its trip data fails or takes longer than 5 seconds, the page offers to open the offline copy.

9. **With a working connection** the app always shows live data from the server, never the copy.
   - When the app is opened or comes back to the foreground, copies older than 15 minutes **[default]** are refreshed in the background.
   - A refresh replaces the copy only when it is complete. If it breaks off, the previous copy stays usable with its old date.
   - When the connection returns while I read offline, the app offers to switch to live data. It does not reload by itself.

10. **What a refresh does with the server's answer.** 401 keeps the copy, and it is refreshed after the next sign-in. The app's own "trip not found" (404 **with** error code `not_found`) deletes the copy. Any other 404, and any server error, keeps it.

11. **Ownership.** Signing out deletes all offline copies on this device. If a different account signs in, the previous account's copies are deleted before anything is shown.

12. **The service worker.**
    - It is registered only when the first trip is saved, and removed together with the last copy. A device without a saved trip never runs it.
    - It handles only `GET` requests of this origin, and never writes, uploads, `/api/*`, `/oauth/*` or `/admin/*`.
    - Personal data is stored only for trips the user chose to save.
    - `/sw.js` is served `Cache-Control: no-cache` and contains the build id. A new shell is used only once all its files are stored; until then the old one stays complete.
    - `experimental.useOffline` stays off: a comment in `next.config.ts` says why, and a test pins it.
    - The deployment guide describes how to switch the worker off on all devices with one deploy, and this has been tried once.

13. **Language.** All strings are in `en.ts` and `de.ts`. The copy appears in the language it was saved in. A language change made online refreshes the copies.

14. **Tests** cover: saving, a failed save, refreshing, the interrupted refresh, 401, both kinds of 404, server error, sign-out, deleting from the offline view, change of account, the timeout, writes never being intercepted, registration and removal of the worker, and the offline screens without editing controls for all three roles.

15. **Production check (Tommy, manual, after the deploy).** A real trip saved in the home-screen app on the iPhone opens in airplane mode after the app was fully closed, with all days readable. The same is checked once on the tablet and once on the Mac.

**Out of scope:** editing offline or syncing changes; documents and photos (17.2); map backgrounds; saving all trips automatically; push notifications; a native app.

## Tasks / Subtasks

- [x] **Task 0: the iPhone test. HALT until Tommy has answered.** (AC 5, 15)
  - [x] Build a throwaway page outside the app and outside git (scratchpad): a folder `offline-test/` with `index.html`, `sw.js`, `manifest.webmanifest`, an icon and a PDF of about 5 MB with several pages. No Next, no build step. The worker's scope is `/offline-test/`.
  - [x] Use the shell pattern: the worker stores `index.html` once and answers every failed navigation under `/offline-test/*` with it. The page renders by `location.pathname` and moves on with `history.pushState`. Link at least one page that was never visited.
  - [x] Save a JSON value in Cache Storage and set a cookie, and show both on the page (for question d). Offer the saved PDF in two ways: as a link in a new tab, and through `navigator.share({ files: [file] })`.
  - [x] Give Tommy the folder and the steps: put it behind HTTPS on his server (an nginx `location ^~ /offline-test/` with an `alias`), add it to the home screen, open it once, fully close it, switch on airplane mode, open it again. **Tommy hosts it. Do not upload it to an outside service.**
  - [x] Enter the answers in "iPhone test results" below.
  - [x] **(a) or (b) fails → stop, the story goes back to Tommy.** Only (c) fails, both ways → continue; 17.2 is decided again.
  - [x] Ask Tommy to remove the folder and the nginx block afterwards.

- [x] **Task 1: the bundle read** (AC 2)
  - [x] Extract the response mapping of the existing `GET`s into shared, non-route modules, so the bundle cannot drift from them. A `route.ts` may only export handlers, hence separate files (the existing precedent is `packing-items/shared.ts`):
    - the `GET` mapping of `api/trips/[id]/route.ts` → `toTripDetailWire(trip, userId)`. Leave `PATCH` alone: its answer deliberately differs (no `packing`).
    - `toWire` of `bucket-list-items/route.ts`, and the image and document mappings of the four gallery routes.
    - the row mapping of `GET /api/trips` → `toTripSummaryWire`.
  - [x] Add `getTripSummaryForUser(userId, tripId)` to `tripRepo.ts`, sharing the aggregate and role code with `listTripsForUser`. Do not search in `listTripsForUser`'s result: that list is capped, so an old trip could be missing from it.
  - [x] `src/app/api/trips/[id]/offline/route.ts`: `runtime = "nodejs"`, guards as in the trip read, `Cache-Control: no-store`. Build it from the existing repository functions. Per day: `listAccommodationImages`/`Documents` for the day's stay, and `listDayPlanItemImagesForTripDay`/`DocumentsForTripDay`. Run them in a plain loop; the database is local.
  - [x] If any part cannot be read, answer 500. Never send a bundle with a part missing.
  - [x] No change to `proxy.ts`: its matcher already covers the route.

- [x] **Task 2: the copy store and the save logic** (AC 1, 9, 10, 11, 13)
  - [x] `src/lib/offline/`: configuration, bundle types, copy store, refresh, worker registration, platform detection. See the Dev Notes.
  - [x] Save, in this order: register the worker and wait until it is active (its install stores the shell) → fetch the bundle → write the copy → ask for `navigator.storage.persist()` (best effort, the result is ignored). If a step fails and no other copy exists, remove the worker again.
  - [x] Refresh: the rules of AC 10, the 15 minutes, one refresh per trip at a time.
  - [x] Removing the last copy unregisters the worker and deletes its shell.

- [x] **Task 3: the read seam** (AC 5, 7, 8)
  - [x] `useTripReader()` from a React context whose **default value is the live reader**, so every existing component and test works without a provider.
  - [x] Replace `fetch(` with the reader in the `GET`s listed in the Dev Notes, with identical arguments. Writes keep calling `fetch` directly.
  - [x] The offline reader answers from the copy with a real `Response` in the app's `{ data, error }` envelope, so the components' parsing stays untouched. A read that is not part of the copy gets 503 with the code `offline_unavailable`. It never throws.
  - [x] Handle `offline_unavailable` in the components' error mapping (`errors.offlineUnavailable`).

- [x] **Task 4: the worker** (AC 5, 8, 12)
  - [x] The worker source as a plain `.js` file with a build-id placeholder, plus the self-removing variant. `src/app/sw.js/route.ts` serves it.
  - [x] Install, activate and fetch rules exactly as in the Dev Notes ("The worker").
  - [x] `next.config.ts`: the comment on `experimental.useOffline`.

- [x] **Task 5: the offline shell** (AC 5, 6, 7, 8, 9, 13)
  - [x] `src/app/offline/page.tsx`, outside `(routes)`, client-only, `robots: noindex`.
  - [x] The first render is a neutral skeleton, the same on server and client. Read the address and the copy only after mounting. Otherwise the stored HTML (rendered for `/offline`) does not match the address it is shown under.
  - [x] Pages by address: list (`/trips`, `/`, `/offline`), overview, day, costs, packing list, otherwise "needs a connection". Reuse the trip components with the same `Container` spacing as their pages.
  - [x] Handle links, the notice, retry, the return of the connection, deletion, an unreadable copy and an unsaved trip as in the Dev Notes.

- [x] **Task 6: the trip components offline** (AC 5, 7)
  - [x] Work through the table "Component changes" in the Dev Notes.

- [x] **Task 7: the online side** (AC 1, 3, 8, 9, 11, 13)
  - [x] `OfflineTripAction` in `tripControlsCard` of `TripTimeline`. The card is mounted at one of two positions and remounts when the width crosses `md`. Keep the pending state outside the component (store), and add the button to the focus-restore refs (DW-107).
  - [x] `OfflineCopyKeeper`, rendered by `AppHeader` with the signed-in user's id: deletes foreign copies first, then refreshes; runs on mount, on `visibilitychange` to visible and on `online`; keeps worker and copies consistent; shows the "open the offline copy" offer.
  - [x] Login page: after a successful sign-in, delete copies of other accounts **before** any of the three ways on (first-login password, `returnTo`, `/`).
  - [x] `HeaderMenu`: delete everything after a successful logout and before `router.push("/")`; refresh all copies after a successful language change. A failed deletion must not block signing out.

- [x] **Task 8: manifest and icons** (AC 4)
  - [x] `src/app/manifest.ts`: `id` and `start_url` `/trips`, `scope` `/`, `display` `standalone`, colours from the theme (`#F7F4EC` background). Icons 192 and 512, plus 512 `maskable`. `src/app/apple-icon.png` (180, no transparency). `appleWebApp` in the root metadata.
  - [x] Icon **[default]**: a simple white mark (map pin or route) on the accent green `#4B6358`, drawn as SVG and rendered to PNG once with `sharp` (already installed). Show it to Tommy before the review.

- [x] **Task 9: strings** (AC 13): see the table in the Dev Notes. Real umlauts in `de.ts`.

- [x] **Task 10: documentation** (AC 12)
  - [x] `docs/deployment-guide.md`: new section "Offline reading and the service worker": what `/sw.js` is, the check after a deploy (`curl -I https://<host>/sw.js` → 200, `text/javascript`, `no-cache`), and the emergency switch step by step, including the warning that deleting the route does **not** work.
  - [x] `docs/deployment-configuration.md`: nginx must pass `/sw.js`, `/manifest.webmanifest` and `/offline` to the app and must not add `expires`. An extension-based block for `.js` would break this, as it did for `/uploads/`.
  - [x] Short entry in `deploy/README.md`.

- [x] **Task 11: tests and checks** (AC 14, 12): see "Testing". Full suite, typecheck, lint (0 errors), build.
  - [x] Browser check against a **production build** (the worker and the shell do not work like this under `next dev`): save, stop the server, open by address, reload, links, back, a day never visited. Then build again and repeat with the new build. Then try the emergency switch once, and note the result in the Completion Notes.

### Review Findings

bmad-code-review, 2026-12-17 (Blind Hunter, Edge Case Hunter, Acceptance Auditor; baseline `b7cc95b`, uncommitted tree).

- [x] [Review][Decision] Stay notes and activity addresses are in the copy but shown nowhere offline (medium, AC 7) — Stay notes appear online only in the map marker's dialog (`TripDayView.tsx:5468`), activity addresses only in the edit dialog; neither is mounted offline. The stay's address is on the overview, not on the day page. Where should they appear? **Tommy, 2026-12-17: on the day page's cards, offline only; nothing changes online.** Now a patch below.
- [x] [Review][Decision] "Load current data" runs into the same 5 s limit (medium, AC 9) — If the live page steadily needs more than 5 s, every reload of a saved trip returns the copy, even while the notice says the connection is back. The Dev Notes define both buttons as a plain reload. **Tommy, 2026-12-17: "Load current data" waits without a limit; "Try again" keeps the 5 s.** Now a patch below.

- [x] [Review][Patch] Show stay notes, the stay's address and activity addresses on the day page's cards, offline only; assert them in the shell test (medium, AC 7, decision 1a) [travelplan/src/components/features/trips/TripDayView.tsx]
- [x] [Review][Patch] "Load current data" asks the network without the 5 s limit; "Try again" keeps it (medium, AC 9, decision 2a) [travelplan/src/components/features/offline/OfflineShell.tsx:54]
- [x] [Review][Patch] A tab left open by account A deletes account B's copies on return to the foreground; claim only once per mounted session (medium, AC 11) [travelplan/src/components/features/offline/OfflineCopyKeeper.tsx:43]
- [x] [Review][Patch] Worker can be removed while another save is running, so "saved" without a worker; skip while a save is pending and ensure the worker again after the write (medium, AC 1) [travelplan/src/lib/offline/copySync.ts:59]
- [x] [Review][Patch] No offer of the copy when the body stalls or breaks off after the headers, or when another read's answer clears the slow one (medium, AC 8) [travelplan/src/lib/offline/connectionMonitor.ts:38]
- [x] [Review][Patch] The failure memory is one global value: a failure on another trip, or a request the page cancelled itself, shows the copy on a good connection (medium, AC 9) [travelplan/src/lib/offline/worker/offlineWorker.js:100]
- [x] [Review][Patch] The 5 s limit also hits map and print pages of a saved trip, which are not in the copy: "needs a connection" replaces a page that is only slow (medium, AC 8) [travelplan/src/lib/offline/worker/offlineWorker.js:99]
- [x] [Review][Patch] Copies can stay in the old language: the age check ignores the language, so a failed refresh or a change on the sign-in page is not made up for (low, AC 13) [travelplan/src/lib/offline/copySync.ts:152]
- [x] [Review][Patch] A read still hanging from the previous page marks the new page's connection as poor (low) [travelplan/src/lib/offline/connectionMonitor.ts:32]
- [x] [Review][Patch] A slower refresh from another tab can overwrite a newer copy; compare `generatedAt` (low, AC 9) [travelplan/src/lib/offline/copyStore.ts:203]
- [x] [Review][Patch] If writing `meta` fails, "delete all" stops halfway: no change event, worker stays, counter not raised (low, AC 11) [travelplan/src/lib/offline/copyStore.ts:240]
- [x] [Review][Patch] An offline page that was frozen can keep showing deleted trips; read the copies again on `pageshow` and on becoming visible (low, AC 11) [travelplan/src/components/features/offline/useTripCopies.ts:31]
- [x] [Review][Patch] Deleting a trip leaves its copy on this device until the next refresh (low) [travelplan/src/components/features/trips/TripTimeline.tsx:536]
- [x] [Review][Patch] `next dev` with a saved trip serves old scripts from the stored shell, because the build id never changes (low, development only) [travelplan/src/lib/offline/worker/offlineWorker.js:187]
- [x] [Review][Patch] Missing tests: save action in `TripTimeline` for all three roles and its focus restore, keeper in `AppHeader`, sign-in with `returnTo`, change event to other tabs, app side of the emergency switch (low, AC 14) [travelplan/test/offlineOnlineSide.test.tsx]

- [x] [Review][Defer] The worker counts an unreadable copy as a copy [travelplan/src/lib/offline/worker/offlineWorker.js:59] — deferred, only matters once the format version is raised (DW-459)

All 15 patches applied 2026-12-17. While adding the missing tests one more defect was found and fixed: the save action lost the keyboard focus when the layout crossed `md`, because its button appears only after the copies were read. Checked afterwards: 281 files / 4787 tests green, typecheck and lint without errors, production build, and in Chromium with the connection up, down and slow (7 s). Dev Notes superseded here: "switch to live data" is no longer a plain reload but `?live=1`; the worker's limit applies only to pages the copy holds; the monitor counts a read as arrived with its body. AC 15 is still open: Tommy's check on his devices after the deploy.

## iPhone test results

*To be filled in from Tommy's test. Device and iOS version: iPhone 16 Pro, iOS 27.3 (2026-12-17). Hosted from Tommy's Mac over HTTPS on the home network instead of the server, at Tommy's request.*

| Question | Answer |
|---|---|
| (a) The app starts after being fully closed, in airplane mode | **Yes** |
| (b) Moving between pages works, including a page never visited | **Yes**: tap, reload and full page load |
| (c1) The saved PDF opens as a link in a new tab, and one can get back | **No**: it opens, but there is no navigation and no way back to the app |
| (c2) The saved PDF opens through the share sheet, and one can get back | **Yes** |
| (d) The home-screen app shares saved data and sign-in with Safari | **Saved data: no. Cookie: carried over** (the mark set in Safari before adding the app was there; whether later changes are shared was not seen). A trip must therefore be saved in the home-screen app itself, as AC 3's hint says |

## Dev Notes

### The parts

```
Trip page (live)                        Offline shell (/offline, shown under any trip address)
  trip components ── useTripReader() ── live reader: fetch
                                     └─ offline reader: the saved copy
  OfflineTripAction, OfflineCopyKeeper ── copy store (Cache Storage) ── GET /api/trips/{id}/offline
  worker: failed navigation → stored shell; the shell's own /_next/static files → cache first
```

Two kinds of storage, strictly apart:

| Cache | Content | Written by |
|---|---|---|
| `travelplan-offline-shell-<buildId>` | `/offline` HTML and its static files | the worker's `install` only |
| `travelplan-offline-trips` | one entry per saved trip, one `meta` entry | the app only |

**Use Cache Storage for the trips too, not IndexedDB.** One `put` replaces one entry as a whole, which is exactly "replaced only when complete". The worker can read it, 17.2 will store files the same way, and it needs no dependency and no hand-written database code.

### New files (proposed)

| File | Purpose |
|---|---|
| `src/lib/offline/config.ts` | `OFFLINE_READING_ENABLED = true` (the emergency switch), `OFFLINE_FORMAT_VERSION = 1`, 15 min, 5 s, cache names |
| `src/lib/offline/tripBundle.ts` | types of the bundle and the stored copy |
| `src/lib/offline/copyStore.ts` | list, read, write, delete, change event |
| `src/lib/offline/copyReader.ts` | pure: copies + path → `Response` |
| `src/lib/offline/copySync.ts` | save, refresh, delete, ownership |
| `src/lib/offline/workerRegistration.ts`, `platform.ts` | register/unregister; support, iPhone/iPad, home-screen mode |
| `src/lib/offline/worker/offlineWorker.js`, `removeWorker.js` | the worker and its self-removing variant |
| `src/app/sw.js/route.ts`, `src/app/manifest.ts`, `src/app/offline/page.tsx` | routes |
| `src/app/api/trips/[id]/offline/route.ts` | the bundle |
| `src/components/features/offline/` | `TripReadProvider`, `OfflineShell`, `OfflineNotice`, `OfflineTripAction`, `OfflineCopyKeeper`, `OfflineMediaPlaceholder` |

### Bundle and copy

```ts
type TripOfflineBundle = {
  formatVersion: 1;
  generatedAt: string;              // server time, ISO; this is "Stand"
  accountId: string;
  summary: TripSummaryWire;         // the trip's row of GET /api/trips
  trip: TripDetailWire;             // = data of GET /api/trips/{id}
  packing: { accessRole: TripAccessRole; items: PackingItemWire[] };
  bucketList: { items: BucketListItemWire[] } | null;   // null for a viewer
  media: {                          // every day of the trip has a key
    [dayId: string]: {
      stay: { images: ImageWire[]; documents: DocumentWire[] } | null;
      items: { images: ImageWire[]; documents: DocumentWire[] };
    };
  };
};
type StoredCopy = { bundle: TripOfflineBundle; language: Language };
```

`summary` goes beyond the list in the epic. The offline trips list needs the start and destination labels, and these are not in the trip read. `formatVersion` is raised only for a breaking change. Additive fields (17.2's file sizes) do not raise it.

### Copy store

- The key of a copy is a URL that is never requested: `/__offline/trips/<tripId>`.
- **Write only under a lock** (`navigator.locks.request("travelplan-offline", …)`; a simple in-page queue where Web Locks are missing). The lock covers "check, then write" and deletions. **Never hold it during a request**, or signing out would wait for a hanging refresh.
- A **refresh** writes only if the entry still exists and has the same `accountId`. It never creates one.
- A **first save** remembers a counter from `meta` before its request, and writes only if the counter is unchanged. "Delete all" raises the counter. This covers signing out in a second tab.
- If the write throws `QuotaExceededError`, the old entry stays. Report "storage full".
- Validate a bundle before writing (version, ids, all parts present). A truncated answer already fails in `response.json()`.
- An entry that cannot be read, or has another format version, counts as "unreadable", not as missing. The shell then says *open once online*. The next refresh replaces it.
- After each change, tell the page and other tabs (an event plus `BroadcastChannel`), so the date in the trip actions updates after a background refresh.
- `generatedAt` in the future (wrong device clock) counts as old.
- On devices without copies, look with `caches.has(...)` first. `caches.open` creates an empty cache.

### The worker

**Served by** `src/app/sw.js/route.ts`, rendered per request (`force-dynamic`):
- `Content-Type: text/javascript; charset=utf-8`, `Cache-Control: no-cache`, and a header `X-TravelPlan-Build: <build id>`.
- The build id comes from `.next/BUILD_ID` (`development` if the file is missing). It stands in the source, because a byte-identical worker is never updated.
- With `OFFLINE_READING_ENABLED = false` it serves `removeWorker.js`: `skipWaiting`, delete every cache that starts with `travelplan-offline-`, unregister. The app then hides the save action, and the keeper does nothing except clean up.

Register with `{ scope: "/", updateViaCache: "none" }`.

**Install:** fetch `/offline` with `cache: "no-store"`. Require status 200 and `redirected === false`. Collect all `/_next/static/...` URLs from the HTML (in the embedded flight data they are followed by `"` or `\`; pattern `/\/_next\/static\/[^"\\ ]+/g`). Fetch all of them, require 200 for each, and only then write them and the HTML into this build's cache. On any error, delete that cache and let the install fail: the old worker and its complete shell stay. Afterwards `skipWaiting()`.

**Activate:** delete the shells of other builds, then `clients.claim()`. Never touch `travelplan-offline-trips` here.

**Fetch:** everything not listed is **not** answered (return without `respondWith`).

| Request | Rule |
|---|---|
| not `GET`, or another origin | not handled |
| `mode: "navigate"` to `/`, `/trips`, `/trips/…` | network first; the shell on a rejected fetch or on 502/503/504. The 5 s limit applies only if a copy exists: for `/trips/<id>…` that trip's copy, for the list any copy |
| the same addresses with `?offline=1` | the shell at once, without network |
| an RSC request (`RSC` header, **without** a `next-router-prefetch` or `next-router-segment-prefetch` header) to `/trips…` | the same limit; on failure or timeout `Response.error()` |
| `/_next/static/…` | from this build's shell cache if stored there, otherwise the network. Never add anything |

- The network answer is returned as it is, whatever its status, including `opaqueredirect`.
- If the shell is missing (storage cleared), return the network's answer or let the error through.
- Clear the timer when the network answers first.

**Why RSC requests (an addition to the architecture text):** a tap on a link in a live page is not a navigation for the browser. Next requests `?_rsc=` with `fetch`. If that fails, Next falls back to a real navigation (`fetch-server-response.js`, with `useOffline` off) and the shell appears. If it **hangs**, nothing happens at all, and AC 8's five seconds would not hold for the most common way of moving around. `Response.error()` triggers the same fallback. So that the follow-up navigation does not wait another 5 s, the worker remembers the time of the last timeout or network error in a variable and answers navigations within the next 10 s with the shell directly, if a copy exists. A successful answer clears the variable.

**Why `?offline=1` (also an addition):** for "open the offline copy" from a live page, the connection is often half alive, so a normal navigation might bring the same stuck page again. The shell removes the parameter from the address right after starting (`history.replaceState`). Reload and "switch to live data" then try the network again.

### The shell

- **Not in `(routes)`**, so no `AppHeader` and no request for session or CSRF. Its own small header: brand, linked to `/trips`.
- **Language:** wrap the content in a nested `I18nProvider` with the copy's `language`, mounted once the copy has been read, and set `document.documentElement.lang`. Both dictionaries are in the client bundle already.
- **Links:** one click handler in the capture phase around the content. For a plain left click on an `<a>` of this origin without `target`, `download` or a modifier key: `preventDefault()`, `history.pushState(null, "", href)`, scroll to the top. `next/link` does nothing when `defaultPrevented` is already set (`client/app-dir/link.js`). `usePathname()` follows `pushState`. External links keep working as links.
- **Back buttons:** `TripDayMapBackButton` falls back to `router.push` when there is no history (direct address), and that would go to the network. The shell renders a plain link to the trip instead.
- **Query:** `TripDayView` uses `useSearchParams`, so the page needs a `Suspense` boundary.
- **Notice:** the date of the open trip's copy. On the trips list: the **oldest** date of the copies shown **[default]**, so it never promises more than it should.
- **Retry** and **switch to live data** are both `location.reload()`.
- **Return of the connection:** on `online`, on becoming visible, and every 60 s while visible, request `/sw.js` with `no-store` and a 5 s limit. Connected means 200 **and** the `X-TravelPlan-Build` header: `navigator.onLine` is unreliable, and a hotel login page also answers 200. Then offer, never reload.
- **Unsaved trip, unreadable copy, no copies at all:** one short text each, with a way back to the saved trips and the retry.
- **After deletion:** show "no offline data on this device". `/offline` can also be opened directly while online. This is how one can delete the data when the session has expired but a connection is there.

### Reads that go through the seam

| Place | Read | In the copy |
|---|---|---|
| `TripsDashboard.tsx:149` | `/api/trips` | yes, from the `summary` parts |
| `TripTimeline.tsx:355`, `TripCostOverview.tsx:376`, `TripDayView.tsx:1049` | `/api/trips/{id}` | yes |
| `TripDayView.tsx:1164`, `TripBucketListPanel.tsx:148` | `/bucket-list-items` | yes; `null` → `offline_unavailable` |
| `TripDayView.tsx:2055–2167` (six requests) | `accommodations/` and `day-plan-items/` `images`, `documents` | yes; check `tripDayId` **and** `accommodationId` |
| `TripPackingList.tsx:316`, `TripDayPackingSection.tsx:119` | `/packing-items` | yes |
| `TripDayView.tsx:3597` | `/days/{id}/route` | no; do not request it offline (the map is not shown) |
| `AiChangesNotice.tsx:165` | `/ai-changes` | no; not mounted offline |

Not part of the seam: everything in dialogs (not mounted offline), the map pages, the print page, `/api/auth/*`, all writes. Line numbers are those of commit `b7cc95b`.

The live reader also reports to a small store: "slow" after 5 s, "failed" on a network error or a status from 500, and all clear when an answer arrives. `OfflineCopyKeeper` shows the offer from it, if a copy for the trip in the address exists. This way no screen needs its own wiring.

### Component changes

`useOfflineState()` returns `{ offline: boolean }` from the same context (default `false`). 17.2 will add "is this file here?".

| File | Today | Change | Keep |
|---|---|---|---|
| `TripsDashboard` | import and create always offered; image per row | offline: no import, no create, no dialogs; a line "other trips need a connection"; own text for an empty list | sorting, status pills, role pill |
| `TripTimeline` | `isOwner`, `canEditPlanning`, `canReadTrip` from the role | offline: no share, no controls card, no dialogs. Split `canEditPlanning` into "may edit" and "may see the bucket list" | costs, distances, packing card, gap alert, day rows |
| `TripBucketListPanel` | edit controls unconditional | `readOnly`: no add, edit, delete, no dialogs; collapsing stays | height cap |
| `TripDayView` | `canEditPlanning` gates editing, the bucket list **and** its loading (`:1157`); print, packet and email for everybody (`:891`) | the same split; offline the menu holds only "back to trip"; no `AiChangesNotice`, no dialogs; no route request | conflicts, costs, travel legs, orphaned legs, previous/next day |
| `TripDayBucketListPanel` | schedule button unconditional | `onSchedule` optional, like `onAdd` and `onEdit` | |
| `TripDayPackingSection`, `TripPackingList` | `canEdit` from the role | offline `false` | filters and chips |
| `TripDayMapPanel`, `TripOverviewMapPanel` | Leaflet through `next/dynamic`, links to the map page | offline: the text instead of map, expand button and caption; do not render the dynamic component | the list of entries without a place |
| `MiniImageStrip`, `PlanItemRichContent` (inline images), `BucketItemThumbnail`, heroes and row photos | `<img>` or CSS background | offline: `OfflineMediaPlaceholder` with the image's `alt` text as its name; decorative images (`alt=""`) become a plain token-coloured area. Request **neither** `/uploads/…` **nor** `/images/world-map-placeholder.svg`: the worker does not store them | sizes |
| `DocChip`, document overflow menu in `TripDayView` | link to the file | offline: the same chip as plain text with the file name and "not available offline" for screen readers | file name, KI/AI badge |

Do not change what anyone sees online, apart from the new action and the offer. The existing suites for these components are the proof and should pass without edits.

### Strings

| Key | de | en |
|---|---|---|
| `offline.save` | Offline verfügbar machen | Make available offline |
| `offline.saving` | Wird offline gespeichert … | Saving for offline use … |
| `offline.saved` | Offline gespeichert, Stand: {date} | Saved offline, as of {date} |
| `offline.remove` | Offline-Kopie entfernen | Remove offline copy |
| `offline.saveErrorNetwork` | Speichern fehlgeschlagen: keine Verbindung. Bitte erneut versuchen. | Saving failed: no connection. Please try again. |
| `offline.saveErrorStorage` | Speichern fehlgeschlagen: Auf diesem Gerät ist nicht genug Speicherplatz frei. | Saving failed: there is not enough free space on this device. |
| `offline.iosHint` | Füge TravelPlan zuerst zum Home-Bildschirm hinzu (Teilen → Zum Home-Bildschirm) und speichere die Reise dort. Safari kann gespeicherte Daten nach einer Weile löschen. | First add TravelPlan to your home screen (Share → Add to Home Screen) and save the trip there. Safari may delete saved data after a while. |
| `offline.iosSaveAnyway` | Trotzdem hier speichern | Save here anyway |
| `offline.notice` | Offline – Stand: {date} | Offline – as of {date} |
| `offline.retry` | Erneut versuchen | Try again |
| `offline.backOnline` / `offline.switchToLive` | Die Verbindung ist wieder da. / Aktuelle Daten laden | The connection is back. / Load current data |
| `offline.openCopyHint` / `offline.openCopy` | Die Verbindung ist schlecht. / Offline-Kopie öffnen | The connection is poor. / Open offline copy |
| `offline.otherTrips` | Andere Reisen brauchen eine Internetverbindung. | Other trips need a connection. |
| `offline.tripNotSaved` | Diese Reise ist nicht auf diesem Gerät gespeichert. Sie braucht eine Internetverbindung. | This trip is not saved on this device. It needs a connection. |
| `offline.pageUnavailable` | Diese Seite braucht eine Internetverbindung. | This page needs a connection. |
| `offline.copyUnreadable` | Die Offline-Kopie kann nicht gelesen werden. Öffne TravelPlan einmal mit Internetverbindung. | The offline copy cannot be read. Open TravelPlan once with a connection. |
| `offline.none` | Auf diesem Gerät sind keine Offline-Daten gespeichert. | There is no offline data on this device. |
| `offline.map` | Karte nur mit Internetverbindung | Map needs a connection |
| `offline.fileUnavailable` | Offline nicht verfügbar | Not available offline |
| `offline.deleteAll` | Offline-Daten von diesem Gerät löschen | Delete offline data from this device |
| `offline.deleteAllConfirm` | Alle offline gespeicherten Reisen werden von diesem Gerät gelöscht. Ohne Internetverbindung kannst du sie danach nicht mehr lesen. | All trips saved offline will be deleted from this device. Without a connection you will not be able to read them any more. |
| `offline.deleteAllKeep` | Offline-Daten behalten | Keep offline data |
| `errors.offlineUnavailable` | Das ist nur mit Internetverbindung verfügbar. | This is only available with a connection. |

Format dates with `INTL_LOCALES` in the device's time zone: date and time, no seconds.

### Security checklist

- The bundle contains only what the role sees in the app. `bucketList` is `null` for a viewer, and a test also checks the raw JSON for a bucket-list title.
- The shell HTML contains no personal data: no user, no trip, no session state.
- Copies of the previous account disappear at sign-in **and** again in the keeper, because a session can also change without the login page.
- No file contents are stored in 17.1. The lists contain addresses under `/uploads`, and these still need a session.
- Nothing of a trip is logged: no trip names, no bundle contents, neither in the worker nor in the app.

### What this story changes in existing files

- `TripTimeline.tsx`, `TripDayView.tsx`, `TripsDashboard.tsx`, the panels above: only the seam, the two flags and the offline branches. `TripDayView` is 5,482 lines long; do not restructure it.
- `AppHeader.tsx`: `resolveAuthState` must also return the user id. Its two separate `try` blocks have a reason (see the comment there); keep them.
- `HeaderMenu.tsx`: `handleLogout` deletes only after `response.ok`. The menu also learns about an expired session (`authenticated: false`); **this must not delete anything**, because the copy has to survive an expired session.
- `auth/login/page.tsx`: the answer already contains `userId`.
- `next.config.ts`, `src/app/layout.tsx`: additions only.
- `proxy.ts`: unchanged. `/offline`, `/sw.js` and `/manifest.webmanifest` are outside its matcher and thus reachable without a session, as they must be. A test pins this.
- The deploy script checks that an anonymous `/trips` answers 307. This stays true.

### Testing

Vitest, files in `travelplan/test/`, jsdom per file (`// @vitest-environment jsdom`), helpers `mockFetch`, `renderWithProviders`, `routeContext`. New helper: an in-memory `CacheStorage` with `put`, `match` (including `Vary` and `ignoreVary`), `delete`, `keys`, and a switch for `QuotaExceededError`. No new dependency, also not for tests.

- **Bundle route:** 401; 403 with a pending password change; non-member and unknown trip 404 `not_found`; for owner, contributor and viewer, each part deep-equal to the answer of the existing route; a trip beyond the list's cap; a day without a stay; `no-store`.
- **Worker:** run the **served source** with fake `self`, `caches` and `fetch`, so the test covers what is delivered, including the inserted build id. Cases: not handled (`POST`, `/api/…`, `/uploads/…`, `/oauth/…`, `/admin/…`, `/auth/…`, other origins, prefetches); `opaqueredirect`, 404 and 500 passed through; 502/503/504, rejected fetch and timeout → shell; no timeout for an unsaved trip; `?offline=1`; RSC timeout → error; the 10 s memory; an install with one missing file fails and leaves nothing behind; activate deletes old shells but no trips; the self-removing variant.
- **Store and sync:** every rule of "Copy store" and AC 10, above all: a refresh finishing after a sign-out writes nothing; a failed write keeps the old copy; another account's copy is deleted; the worker goes with the last copy.
- **Offline reader:** every row of the seam table, the wrong accommodation id, the viewer's bucket list, an unknown path.
- **Shell, for all three roles:** list, overview, day, costs and packing list from one fixture. Global `fetch` is a spy, and **no call other than the probe** is allowed. No button or link from AC 7's list, no `<img>`, no `/uploads` in the HTML. Also links, unsaved trip, unreadable copy, unknown page, deletion, language of the copy, returning connection without a reload.
- **Online side:** action (pending, double click, saved, remove, both errors, iPhone hint), offer, sign-out, login, language change, expired session keeps the copies.
- **Guards:** `experimental.useOffline` is not set; `proxy`'s matcher does not cover the three new addresses; no `next/dynamic` or `import()` is reachable offline (the map panels do not render theirs).
- **Still green without edits:** `tripDetailRoute`, `packingListRoute`, `bucketListRoute`, `tripsDashboard`, `tripTimeline*`, `tripDayView*`, `headerMenu*`, `loginPage`, `i18nDictionaries`.

**Running a production build locally.** `next start` refuses to start without `MEDIA_STORAGE_ROOT` (absolute path) and the mail settings. For a check, dummy values are enough: `SMTP_HOST=127.0.0.1 SMTP_PORT=465 SMTP_USER=x SMTP_PASS=x MAIL_FROM=x@example.invalid MCP_ENABLED=false`. Service workers are allowed on `http://localhost`. In production mode the session cookie is `Secure`; if a browser refuses it on localhost, use Chromium.

### Decisions made here (defaults; the questions for Tommy are at the end)

- **D1** RSC requests get the 5 s limit too. An addition to the architecture note; see "The worker".
- **D2** `?offline=1` opens the copy directly. Also an addition.
- **D3** The trips list's notice shows the oldest date of the saved trips.
- **D4** Printing is hidden offline. The epic's list does not name it, but the print page needs the server.
- **D5** No new environment variable: the emergency switch is a constant in the code, as "with one deploy" implies.
- **D6** If D1 and D2 are confirmed, add both to "Offline copy" in `architecture.md`.

### External facts

- Safari deletes a site's stored data after 7 days of Safari use without a visit. Home-screen apps are treated better: well supported, but not stated outright by Apple ([Apple forum](https://developer.apple.com/forums/thread/710157)). Hence AC 3.
- `navigator.storage.persist()` is granted by WebKit based on signals such as being a home-screen app ([WebKit storage policy](https://webkit.org/?p=14403)). Ask for it, but do not rely on it.
- Safari refuses a page if a worker answers a navigation with a response that was redirected ([WebKit 190041](https://bugs.webkit.org/show_bug.cgi?id=190041)). Hence the `redirected === false` check during install.
- Whether the home-screen app shares its storage with Safari could not be settled from sources for current iOS versions. Question (d) of Task 0 answers it.

### From recent work

- Story 9.4: a double click is stopped by a ref, not by state, because state is still old in the same tick. The trip controls card shows for all roles, including viewers.
- Story 8.11: Next 16.4.5 and later remove a handler's `Content-Length` (DW-458), so do not build a progress display on it (relevant for 17.2).
- Reviews of recent stories found mostly: races after leaving a view, missing messages for single error codes, and tests that did not test what they claimed.

### Project Structure Notes

- All code under `travelplan/src`, tests under `travelplan/test`. No migration, no new dependency, no new environment variable.
- `src/app/sw.js/` is a folder with a dot in its name. This is intended: it makes the route's address `/sw.js`, and only from there may the worker control the whole site.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story 17.1: Read the Trip Offline]
- [Source: _bmad-output/planning-artifacts/architecture.md#Frontend Architecture, "Offline copy"]
- [Source: _bmad-output/planning-artifacts/sprint-change-proposal-2026-12-17-offline-trip.md]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-TravelPlan-2026-07-27/EXPERIENCE.md, states "Reading offline" and "Trip saved offline"]
- [Source: _bmad-output/planning-artifacts/prd.md, FR62 and NFR2]
- [Source: travelplan/src/proxy.ts; travelplan/src/app/api/trips/[id]/route.ts; travelplan/src/components/HeaderMenu.tsx; travelplan/src/components/AppHeader.tsx]
- [Source: travelplan/node_modules/next/dist/client/components/router-reducer/fetch-server-response.js; client/app-dir/link.js (Next 16.4.6)]
- [Source: deploy/deploy-travelplan.sh; docs/deployment-configuration.md#Reverse proxy]

## Questions for Tommy

None of these blocks Task 0. The default applies unless you say otherwise.

1. **App icon:** a white map pin on the app's green. Fine, or do you have your own?
2. **Date on the offline trips list:** with several saved trips, the oldest date. Fine?
3. **Two additions to Winston's architecture** (D1, D2). Both are needed for "after 5 seconds" and for "open the offline copy". Fine, or should Winston look first?

## Dev Agent Record

### Agent Model Used

Claude Opus 5.5 (claude-opus-5-5)

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created
- 2026-12-17, Task 0: test page built in the session scratchpad (outside git): `index.html`, `sw.js`, `manifest.webmanifest`, two icons, `ticket.pdf` (6 pages, 5.1 MB). Checked with the server stopped in Playwright's Chromium and WebKit: start, a page never visited by tap and by full page load, back, reload, saved mark, stored PDF. This does not replace the iPhone: full app close, opening the PDF and the share sheet, and the shared storage can only be tested there. The test worker treats 404 as "no page" because the folder is static; the real worker must not.
- 2026-12-17: Tommy answered (a) yes, (b) yes, (c1) no way back, (c2) yes. The gate for Task 1 onwards is open. For 17.2: open stored PDFs through the share sheet, not in a new tab. (d): saved data is not shared with Safari, the cookie was carried over when the app was added.
- 2026-12-17, Tasks 1-11 implemented. The three questions for Tommy: no objection, so the defaults apply (white pin on green, oldest date on the offline list, D1 and D2 as written). D1 and D2 are added to "Offline copy" in `architecture.md`.
- **Deviation, the worker's 10 s memory.** It is set only by a failed page data request (RSC), not by a failed navigation, and the first navigation afterwards uses it up. Otherwise "try again" within 10 s would have shown the copy without asking the network. 502, 503 and 504 count as failed for page data requests too.
- **Deviation, documents offline.** On a day card all document names are shown as chips; there is no "+N" menu, because it only exists to open the files.
- **Addition.** `offline.backToTrips` ("Zu den gespeicherten Reisen") for the way back from a page that cannot be shown. The offer to open the copy also appears on the trips list if any trip is saved, as the worker does it.
- The saved copy keeps one small entry after deletion: a counter and, while signed in, the account id. It contains nothing of a trip and prevents a save still under way from bringing data back after sign-out.
- **Browser check, production build, Chromium, 2026-12-17**, through a local proxy that could be up, down, silent or answer 503. All passed:
  - No worker before the first save. After saving: 27 files of the shell stored.
  - Server away: list, overview, days (one never visited), costs and packing list by direct address; links, next day, back, forward, reload, day menu; map page says it needs a connection; unsaved trip not in the list; no picture requested; no sideways scrolling at 390 px.
  - Session cookies removed: still opens offline. With a connection and no session: the sign-in page, not the copy.
  - Silent connection: tap on a live page shows the copy after 5.4 s, moving on takes under 0.1 s, reload 5.1 s, an unsaved trip just waits. 503 shows the copy.
  - Connection back: offered, no reload by itself. Failed trip data on a live page: the offer appears and opens the copy.
  - Second build: the old shell still opens after the deploy, is replaced at the next visit, and the offline tour passes again.
  - **Emergency switch tried once:** `OFFLINE_READING_ENABLED = false`, build, one visit: worker gone, copies gone, action not offered. Set back to `true`, saving works again. Sign-out deletes copies and worker.
- Not checked here: WebKit with the real app (it refuses the `Secure` session cookie on localhost). The shell pattern itself was checked in WebKit and on the iPhone in Task 0. The real app on iPhone, tablet and Mac is AC 15, after the deploy.
- Checks: 280 test files, 4,753 tests passed, no existing test changed; typecheck clean; lint 0 errors; build passed. No migration, no new dependency, no new environment variable.

### File List

New:

- `_bmad-output/implementation-artifacts/17-1-read-the-trip-offline.md`
- `travelplan/public/icons/icon-192.png`
- `travelplan/public/icons/icon-512.png`
- `travelplan/public/icons/icon-maskable-512.png`
- `travelplan/src/app/api/trips/[id]/offline/route.ts`
- `travelplan/src/app/apple-icon.png`
- `travelplan/src/app/manifest.ts`
- `travelplan/src/app/offline/page.tsx`
- `travelplan/src/app/sw.js/route.ts`
- `travelplan/src/components/features/offline/OfflineCopyKeeper.tsx`
- `travelplan/src/components/features/offline/OfflineMediaPlaceholder.tsx`
- `travelplan/src/components/features/offline/OfflineNotice.tsx`
- `travelplan/src/components/features/offline/OfflineShell.tsx`
- `travelplan/src/components/features/offline/OfflineTripAction.tsx`
- `travelplan/src/components/features/offline/TripReadProvider.tsx`
- `travelplan/src/components/features/offline/useConnectionReturned.ts`
- `travelplan/src/components/features/offline/useTripCopies.ts`
- `travelplan/src/lib/browser/reloadPage.ts`
- `travelplan/src/lib/offline/addressParameter.ts` (review)
- `travelplan/src/lib/offline/config.ts`
- `travelplan/src/lib/offline/connectionMonitor.ts`
- `travelplan/src/lib/offline/copyReader.ts`
- `travelplan/src/lib/offline/copyStore.ts`
- `travelplan/src/lib/offline/copySync.ts`
- `travelplan/src/lib/offline/formatCopyDate.ts`
- `travelplan/src/lib/offline/offlineRoute.ts`
- `travelplan/src/lib/offline/platform.ts`
- `travelplan/src/lib/offline/tripBundle.ts`
- `travelplan/src/lib/offline/worker/offlineWorker.js`
- `travelplan/src/lib/offline/worker/removeWorker.js`
- `travelplan/src/lib/offline/workerRegistration.ts`
- `travelplan/src/lib/trips/bucketListWire.ts`
- `travelplan/src/lib/trips/mediaWire.ts`
- `travelplan/src/lib/trips/tripWire.ts`
- `travelplan/test/helpers/memoryCaches.ts`
- `travelplan/test/helpers/offlineFixtures.ts`
- `travelplan/test/offlineCopyReader.test.ts`
- `travelplan/test/offlineCopyStore.test.ts`
- `travelplan/test/offlineGuards.test.ts`
- `travelplan/test/offlineMounting.test.tsx` (review)
- `travelplan/test/offlineOnlineSide.test.tsx`
- `travelplan/test/offlineShell.test.tsx`
- `travelplan/test/offlineWorker.test.ts`
- `travelplan/test/tripOfflineRoute.test.ts`

Modified:

- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/planning-artifacts/architecture.md`
- `deploy/README.md`
- `docs/deployment-configuration.md`
- `docs/deployment-guide.md`
- `travelplan/next.config.ts`
- `travelplan/src/app/(auth)/auth/login/page.tsx`
- `travelplan/src/app/api/trips/[id]/accommodations/documents/route.ts`
- `travelplan/src/app/api/trips/[id]/accommodations/images/route.ts`
- `travelplan/src/app/api/trips/[id]/bucket-list-items/route.ts`
- `travelplan/src/app/api/trips/[id]/day-plan-items/documents/route.ts`
- `travelplan/src/app/api/trips/[id]/day-plan-items/images/route.ts`
- `travelplan/src/app/api/trips/[id]/packing-items/shared.ts`
- `travelplan/src/app/api/trips/[id]/route.ts`
- `travelplan/src/app/api/trips/route.ts`
- `travelplan/src/app/layout.tsx`
- `travelplan/src/components/AppHeader.tsx`
- `travelplan/src/components/HeaderMenu.tsx`
- `travelplan/src/components/features/trips/BucketItemThumbnail.tsx`
- `travelplan/src/components/features/trips/TripBucketListPanel.tsx`
- `travelplan/src/components/features/trips/TripCostOverview.tsx`
- `travelplan/src/components/features/trips/TripDayBucketListPanel.tsx`
- `travelplan/src/components/features/trips/TripDayMapPanel.tsx`
- `travelplan/src/components/features/trips/TripDayPackingSection.tsx`
- `travelplan/src/components/features/trips/TripDayPlanItemContent.tsx`
- `travelplan/src/components/features/trips/TripDayView.tsx`
- `travelplan/src/components/features/trips/TripOverviewMapPanel.tsx`
- `travelplan/src/components/features/trips/TripPackingList.tsx`
- `travelplan/src/components/features/trips/TripTimeline.tsx`
- `travelplan/src/components/features/trips/TripsDashboard.tsx`
- `travelplan/src/components/ui/DocChip.tsx`
- `travelplan/src/i18n/de.ts`
- `travelplan/src/i18n/en.ts`
- `travelplan/src/lib/repositories/tripRepo.ts`

## Change Log

| Date | Change |
|---|---|
| 2026-12-17 | Story 17.1 implemented: save a trip on the device and read it without a connection. Status: review. |
| 2026-12-17 | Code review: 2 decisions (1a, 2a), 15 patches applied, 1 deferred (DW-459), 14 dismissed. Status: done; AC 15 follows the deploy |
