---
baseline_commit: b75765c8bb7c6d433f7689457c57cb62139e7a08
---

# Story 17.4: Start on Today's Day

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a traveller opening TravelPlan during a trip,
I want to land on today's day of that trip,
so that I do not have to tap through the trips list and the overview first.

*FRs covered: FR63 (added 2026-12-19). Depends on 17.1 (done) for the offline part. Source: `epics.md` → Epic 17 / Story 17.4; `sprint-change-proposal-2026-12-19-offline-follow-ups.md`; `architecture.md` → "Offline copy" → *Follow-ups (2026-12-19)* (2); `EXPERIENCE.md` row "Starting during a trip".*

*Tommy, 2026-12-19: while travelling, the day he needs is almost always today's. Only at app start; several running trips → stay on the list; "today" is the device's date. The existing home-screen icon must work without being added again.*

## Read this first

Each of these points breaks the feature if missed:

1. **Do not touch the manifest's `start_url`.** iOS keeps the `start_url` the icon was added with. The start must be recognised **in the page**, from signals the existing icon already produces (see D1).
2. **"App start" is a fresh document, not a mount.** `TripsDashboard` mounts again on every client navigation to `/trips` (link, back swipe). Mount alone must never jump. Detection reads the document's own navigation, once per document (D1, D2).
3. **17.3's switches are full page loads too.** The automatic switch (`?auto=1`), *Aktuelle Daten laden* (`?live=1`) and *Erneut versuchen* from `/offline` all load `/trips` as a new document. None of them is an app start. `history.length > 1` and the parameters rule them out; test each.
4. **No router in the offline shell.** The shell moves on with `history.pushState` (see `OfflineShell.tsx`, `handleLinkClick`); `useRouter` would ask the network. Live uses `router.push`. Branch on `useOfflineState().offline`.
5. **"Today" is the device's local date.** Use `startOfTodayUtc(new Date())` from `src/lib/trips/tripStatus.ts`, exactly as the dashboard already does. Never `toISOString().slice(0, 10)` of `now`: just after midnight in Germany, the UTC date is still yesterday.
6. **No flash of the list.** When this is an app start, the list stays in its loading state until the decision is made; otherwise the user sees the list for a moment and then the jump.

## Acceptance Criteria

1. **Jump.** Given I open TravelPlan from the home screen (the app was closed, or iOS restarts it from its icon), and exactly one trip in my trips list runs today (its first day ≤ today ≤ its last day, by the date on the device), then the app opens the day view of today in that trip (`/trips/{tripId}/days/{dayId}`). The day view's back link leads to the trip overview as usual (it is unchanged).

2. **No jump with two or none.** Given two or more trips run today, or none, then the app shows the trips list, as today.

3. **Only at start.** Given I go to the trips list myself (link, logo, back button or swipe, sign-in), or the page is loaded again by 17.3's automatic switch, *Aktuelle Daten laden*, *Erneut versuchen* or a reload, then I stay on the trips list.

4. **Browser tab.** Given TravelPlan in a browser tab (Safari, Mac, not from the home screen), then nothing changes **[default]**.

5. **Offline.** Given no connection and the running trip saved offline, then the offline copy opens on today's day the same way (in the shell, without the router). If the running trip is not saved (or its copy is unreadable), the offline trips list is shown. Offline, "my trips list" is the saved trips, so the rule is counted over them.

6. **Roles.** Owner, contributor and viewer: the jump works the same for all three.

7. **Fallback.** Given the running trip has no day with today's date, or reading the trip fails, then the list is shown, as today. Nothing is shown as an error.

8. **Tests.** The suite covers: one running trip; two; none; a trip starting today; a trip ending today; a date just after midnight on the device; app start versus going to the list later (client navigation, `history.length > 1`, navigation type `reload` and `back_forward`, `?auto=1`/`?live=1`/`?offline=1`); browser tab versus home-screen app; online versus offline with the trip saved and not saved; viewer and contributor; the fallback of AC 7; that the list is not shown before the decision on an app start.

9. **On the iPhone (Tommy, manual, after deploy).** With the existing home-screen icon, closing the app fully and opening it during a running trip lands on today's day, online and in airplane mode. Going back to the list afterwards stays on the list.

**Out of scope:** a setting to switch the jump off **[default]**; choosing between several running trips; scrolling to the current activity within the day; changing `start_url`; jumping after sign-in (see Questions).

## Tasks / Subtasks

- [x] **Task 1: recognise the app start** (AC 1, 3, 4)
  - [x] `src/lib/offline/platform.ts`: export `isHomeScreenApp` (today module-private; `isIosBrowserTab` keeps using it).
  - [x] New `src/lib/browser/appStart.ts` (no React): `isAppStart(): boolean` is true only when **all** hold: `typeof window !== "undefined"`; not yet handled in this document (module flag); `isHomeScreenApp()`; the navigation entry (`performance.getEntriesByType("navigation")[0]`) has `type === "navigate"` (missing entry → false); `window.history.length === 1`; `location.pathname` is `/trips` or `/` (an icon added with `/`: live, the proxy redirects a signed-in `/` to `/trips` on the server, which keeps history at 1; offline, the shell shows the list at `/`); and the query has none of `offline`, `live`, `auto` (use the constants from `src/lib/offline/config.ts`; `offline` is a literal there today, reuse what `OfflineShell` uses).
  - [x] `markAppStartHandled(): void` sets the module flag. The check itself is **pure** (no flag set inside), so a `useState` initializer that React calls twice in StrictMode gets the same answer.
  - [x] Doc comment: Story 17.4, why not `start_url` (iOS keeps the old one), why `history.length` (17.3's switches and *Load current data* are full loads that add history), why navigation type (reload, back/forward).
- [x] **Task 2: decide and jump** (AC 1, 2, 5, 6, 7)
  - [x] New hook `src/components/features/trips/useStartOnToday.ts`, used by `TripsDashboard`: `useStartOnToday(trips, loading, todayUtc): { deciding: boolean }`.
    - [x] `useState(() => isAppStart())` → `pending`. If not pending, return `{ deciding: false }` and do nothing else.
    - [x] Once `loading` is false: running = `trips.filter(t => start ≤ todayUtc ≤ end)` with `new Date(t.startDate).getTime()` / `endDate` against `todayUtc.getTime()` (the same comparison basis as `deriveTripStatus`; write a small `isRunningOn(trip, todayUtc)` in `tripStatus.ts` and unit-test it there). Exactly one → read `/api/trips/{id}` through `useTripReader()` (`credentials: "include"`, `cache: "no-store"`, as the day view does), find the day with `new Date(day.date).getTime() === todayUtc.getTime()`, then navigate. Anything else (zero, two, no matching day, not ok, `error` in the envelope, a throw) → stay.
    - [x] Navigate: live `router.push(href)` (`useRouter` from `next/navigation`); offline (`useOfflineState().offline`) `window.history.pushState(null, "", href)` + `window.scrollTo(0, 0)`, as `handleLinkClick` in `OfflineShell.tsx` does. Push, not replace: a back swipe then returns to the list, where AC 3 keeps it.
    - [x] Call `markAppStartHandled()` once the decision is made (jump or not), so later mounts in the same document never jump. Guard against setting state after unmount (an `active` flag in the effect cleanup).
    - [x] `deciding` is true while pending and not yet decided; it stays true after a successful jump until the dashboard unmounts (no list flash before the route changes).
  - [x] `TripsDashboard.tsx`: call the hook with the sorted `trips`, `loading` and `todayUtc`; while `deciding`, render the same skeleton as `loading`. Nothing else in the dashboard changes. The dashboard already reads through `readTrips` and works in the shell; no change to `OfflineShell.tsx` should be needed.
- [x] **Task 3: tests** (AC 8)
  - [x] `test/appStart.test.ts`: each condition of Task 1 alone turns it off; `/` and `/trips` both count; the flag after `markAppStartHandled`; the check is pure (two calls, same answer). Mock `window.matchMedia`, `navigator.standalone`, `performance.getEntriesByType`, `history.length` (jsdom starts at 1; `history.pushState` raises it). Reset the module flag between tests (`vi.resetModules()` + dynamic import, or a test-only reset export; pick one and keep it out of production paths).
  - [x] `test/startOnToday.test.tsx` (style of `tripsDashboard.test.tsx`: `renderWithProviders`, `fetch` mock, fake "today" with `vi.setSystemTime`): one running trip → `router.push` to today's day (mock `next/navigation`'s `useRouter`); two → list; none → list; starting today; ending today; local time 00:30 the day after (device date, not UTC); viewer and contributor rows; detail read fails / no day for today → list; list not rendered while deciding; a second mount of the dashboard in the same document does not jump; browser tab → no detail read at all.
  - [x] Offline, in `test/offlineShell.test.tsx` style (`open(address)`, copies in the store): home-screen app start at `/trips` with the running trip saved → the shell shows `TripDayView` for today and `location.pathname` is the day; running trip not saved → list; **no `fetch`** other than the probe (the existing `afterEach` rule stays).
  - [x] `test/tripStatus.test.ts`: `isRunningOn` boundaries.
  - [x] All other suites green **without edits**, above all `tripsDashboard.test.tsx` (it renders as a browser tab, so the hook is inert there; if jsdom's `matchMedia` is missing, `isHomeScreenApp` must not throw: it already checks `typeof window.matchMedia === "function"`).
- [x] **Task 4: docs**
  - [x] `EXPERIENCE.md` row "Starting during a trip" already describes this (2026-12-19). Change it only if behaviour differs. No new strings.

### Review Findings

- [x] [Review][Patch] No deadline on the trip detail read: on a slow connection the start shows skeletons until the read settles; give up after `OFFLINE_TIMEOUT_MS` and stay on the list [travelplan/src/components/features/trips/StartOnToday.tsx:47]
- [x] [Review][Patch] Add trip / Restore backup stay clickable while the jump is decided; a jump then throws away the open dialog; disable them while `deciding` [travelplan/src/components/features/trips/TripsDashboard.tsx:486]
- [x] [Review][Patch] The start is never marked handled if the list unmounts mid-decision (only `history.length` then keeps a later mount from jumping); mark it in the effect cleanup too [travelplan/src/components/features/trips/StartOnToday.tsx:66]
- [x] [Review][Patch] The "just after midnight" test cannot fail under `TZ=UTC`; pin a time zone east of UTC for that file [travelplan/test/startOnToday.test.tsx]
- [x] [Review][Patch] Offline tests missing: running trip whose copy is unreadable beside a readable one → list; list not shown before the decision offline; StrictMode pushes the day once [travelplan/test/offlineStartOnToday.test.tsx]
- [x] [Review][Defer] When every saved copy is unreadable the shell shows the "copy unreadable" message instead of an (empty) offline list [travelplan/src/components/features/offline/OfflineShell.tsx:132] — deferred, pre-existing

## Dev Notes

### How it fits together today

- **Manifest** (`src/app/manifest.ts`): `id` and `start_url` `/trips`, `display: "standalone"`. Not changed.
- **`/`** (`src/app/page.tsx`) is the landing page; `src/proxy.ts` redirects a signed-in `/` to `/trips` with a server redirect, so the document's URL is `/trips` and `history.length` stays 1.
- **Sign-in** (`src/app/(auth)/auth/login/page.tsx`) ends with `router.push("/")`: a client navigation, so `history.length > 1` → no jump after sign-in (AC 3, and Question 1).
- **Trips list**: `src/app/(routes)/trips/page.tsx` → `TripsDashboard` (client). It fetches `/api/trips` through `useTripReader()`, holds `todayUtc` = `startOfTodayUtc(new Date())` (local calendar day as a UTC instant; refreshed on `visibilitychange`/`focus`), sorts with `deriveTripStatus`. Each `TripSummary` has `id`, `accessRole`, `startDate`, `endDate` (UTC midnight, date-only). The list is capped (`TRIPS_LIST_LIMIT`), keeping the **latest-starting** trips (`tripRepo.test.ts`), so a running trip is in it unless the account has more future trips than the cap; accepted.
- **Trip detail**: `GET /api/trips/{id}` returns `trip` and `days[]` with `id`, `date` (UTC midnight), `dayIndex` (see the `TripDay` type in `TripDayView.tsx`, ~line 331, and its read at ~line 1061). Offline the copy reader (`src/lib/offline/copyReader.ts`) answers `/api/trips` with the saved summaries and `/api/trips/{id}` with `bundle.trip`, so the same code works in the shell.
- **Offline shell** (`OfflineShell.tsx`): served by the worker under the requested address after the 5 s limit; renders `TripsDashboard` for `/`, `/trips`, `/offline` (`parseOfflineRoute`), `TripDayView` for `/trips/{id}/days/{dayId}`. It moves on with `history.pushState`; `usePathname()` follows (Next syncs `pushState`). Copies with `state !== "ok"` are not in `copies`, so they are not in the offline list → AC 5 "unreadable" falls out.
- **Home-screen detection** exists: `isHomeScreenApp()` in `src/lib/offline/platform.ts` (`navigator.standalone === true` or `matchMedia("(display-mode: standalone)")`).
- **17.3** (`useAutomaticLiveSwitch`, `liveAddress.ts`): `assignLocation(livePath() + "?…&auto=1")`; `livePath()` maps `/offline` and `/` to `/trips`. Those loads have `history.length > 1`.

### Decisions made here

- **D1. App start = fresh document, home-screen app, navigation type `navigate`, `history.length === 1`, path `/trips` or `/`, no service parameter.** Each signal rules out one false case: `reload` (pull to refresh, browser reload), `back_forward`, the full loads of 17.3/17.1 buttons (history > 1), a typed address in a tab (not standalone), a link to the list (client navigation, no new document). On iOS a backgrounded app that is resumed does not load anything, so it stays where it was; that is intended ("only at start"). If iOS restarts an evicted app from its icon, it loads the `start_url` fresh: that counts as a start, which is what Tommy wants.
- **D2. Once per document, by a module flag set after the decision.** Not `sessionStorage`: whether iOS clears it when a home-screen app is closed is not verified, and a stale flag would silently disable the feature. The document-level signals already make a second jump impossible across full loads.
- **D3. The decision lives in the dashboard**, which already has the list in both live and shell, the reader seam and `todayUtc`. One extra read (`/api/trips/{id}`) only on an app start with exactly one running trip. No new API route, no server change.
- **D4. Push, not replace.** Back from the day returns to the list (AC 3 keeps it there). The day view's own back link goes to the overview, unchanged.
- **D5. Offline counts saved trips only.** The offline list is the saved trips; a running trip that is not saved cannot be opened there anyway (AC 5).
- **D6. Desktop installed app.** Chrome/Edge "installed" apps also report `display-mode: standalone`, so they jump too. Accepted: it is an app start of the installed app.

### Files

| File | Change |
|---|---|
| `src/lib/offline/platform.ts` | export `isHomeScreenApp` |
| `src/lib/browser/appStart.ts` | **new**: `isAppStart`, `markAppStartHandled` |
| `src/lib/trips/tripStatus.ts` | **new export** `isRunningOn(trip, todayUtc)` |
| `src/components/features/trips/useStartOnToday.ts` | **new** hook |
| `src/components/features/trips/TripsDashboard.tsx` | uses the hook; skeleton while deciding |
| `test/appStart.test.ts`, `test/startOnToday.test.tsx` | **new** |
| `test/offlineShell.test.tsx`, `test/tripStatus.test.ts` | new cases |

No worker change, no manifest change, no API change, no schema change, no new dependency, no new strings.

### What must be preserved

- `TripsDashboard`: sorting, counts, create/import dialogs, the empty state, the cap line, offline hiding of writes. In a browser tab and on every non-start mount the hook must be inert (no extra read, no skeleton).
- The shell's rule: no `fetch` except the probe, no router, no `import()`.
- 17.3's automatic switch and buttons: unchanged; their loads are not starts.

### Testing

Vitest in `travelplan/test/`, jsdom per file (`// @vitest-environment jsdom`). `tripsDashboard.test.tsx` pins "today" and builds `TripSummary` fixtures with `trip({...})`; reuse that shape. `offlineShell.test.tsx` has `open(address)` and the copy store setup; its `afterEach` forbids any `fetch` but the probe, which is the guarantee that the offline jump reads only the copy. For "just after midnight", set the system time with a **local** constructor (`new Date(2026, 7, 2, 0, 30)`) so the test holds in any `TZ`. Gates: full suite, `tsc --noEmit`, eslint on touched files.

### From the reviews of 17.1–17.3

They found states nobody cleared, races between an async action and navigation, and missing tests for the "not" cases. Here: the decision must survive unmount (no setState after unmount), must happen once, and every "no jump" path of AC 3 needs its own test; mutate each condition of `isAppStart` and see a test fail.

### Project Structure Notes

Browser-only helpers without React go to `src/lib/browser/` (`assignLocation.ts`, `reloadPage.ts` live there). Trip-list hooks sit next to `TripsDashboard` in `src/components/features/trips/`. Date logic belongs in `src/lib/trips/tripStatus.ts`.

### References

- `_bmad-output/planning-artifacts/epics.md` → Epic 17 → Story 17.4
- `_bmad-output/planning-artifacts/prd.md` → FR63
- `_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-19-offline-follow-ups.md`
- `_bmad-output/planning-artifacts/architecture.md` → Frontend Architecture → "Offline copy" → *Follow-ups (2026-12-19)* (2)
- `_bmad-output/planning-artifacts/ux-designs/ux-TravelPlan-2026-07-27/EXPERIENCE.md` → "Starting during a trip"
- `_bmad-output/implementation-artifacts/17-3-back-to-live-data-by-itself.md` (addresses and switches)

## Questions for Tommy

None blocks the start; the default applies unless you say otherwise.

1. **After signing in, no jump.** When the 7-day session has run out, opening the app leads to the sign-in page; after signing in you land on the trips list, not on today. Making that jump too is possible but adds a marker through the sign-in. Default: no jump.
2. **An installed desktop app** (Chrome "Install") counts as a home-screen app and jumps too. Default: yes.

## Dev Agent Record

### Agent Model Used

Claude Opus 5.5 (claude-opus-5-5), via bmad-dev-story.
### Debug Log References

- `useRouter()` from `next/navigation` throws ("invariant expected app router to be mounted") outside the app router, which broke all 52 cases of `tripsDashboard.test.tsx` (they render the dashboard without a router mock). Fix: the router is used only in a small jump component that the dashboard mounts once there is a jump to make, so the list itself never needs one.
- The test suite runs in the machine's time zone (here Pacific/Auckland, UTC+13), so the "00:30 the day after" case does tell the device date from the UTC date. In a UTC environment (CI) it still passes but cannot tell them apart.
### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- **Start detection** (`src/lib/browser/appStart.ts`): `isAppStart()` is true only for the home-screen app (`isHomeScreenApp`, now exported from `platform.ts`), navigation type `navigate`, `history.length === 1`, path `/trips` or `/`, and none of `offline`/`live`/`auto` in the query. Pure; `markAppStartHandled()` sets the once-per-document flag. Wrapped in `try`, never throws.
- **Decision and jump** (`src/components/features/trips/StartOnToday.tsx`): `useStartOnToday(trips, fetching, todayUtc)` decides once the list is loaded: exactly one trip with `isRunningOn` (new in `tripStatus.ts`) → reads `/api/trips/{id}` through the trip reader (the copy, offline) → the day whose date equals `todayUtc`. Every failure leaves the user on the list. The flag is set when the decision is made, jump or not. `StartOnTodayJump` performs it: `router.push` live, `history.pushState` + `scrollTo(0, 0)` in the shell; each only once, also under StrictMode.
- **Deviation from Task 2's file name:** the story named `useStartOnToday.ts`; it became `StartOnToday.tsx` (the hook plus the jump component), because the router has to be in a component that mounts only for a jump (see Debug Log). Same behaviour.
- **Dashboard**: the fetch flag is now `fetching`; `loading = fetching || deciding`, so on a start the list keeps its skeleton until the decision, and after a decision to jump until it unmounts. In a browser tab and on every later visit the hook is inert: no read, no skeleton.
- **Offline tests in their own file** (`test/offlineStartOnToday.test.tsx`) rather than in `offlineShell.test.tsx`, because they mock `appStart`; the shell suite stays unedited. Same harness (memory caches, the `pushState`-aware `next/navigation` mock), and the same rule: no request but the probe.
- **Tests**: `appStart.test.ts` (21), `startOnToday.test.tsx` (18), `offlineStartOnToday.test.tsx` (7), `tripStatus.test.ts` (+4 for `isRunningOn`). `tripsDashboard.test.tsx` and all other suites unchanged and green.
- **Mutation checks**: removing each condition of `isAppStart` (history length, navigation type, flag, copy parameters, home-screen app), `running.length !== 1` → `< 1`, the `markAppStartHandled` call, the `body.error` guard, the once-guard of the live jump, and the offline branch (router instead of `pushState`): each fails at least one test.
- **Gates**: 289 files / 5001 tests green, `tsc --noEmit` clean, eslint clean on the new files; the two warnings left in `TripsDashboard.tsx` are on the existing `loadTrips` code, unchanged.
- **Task 4**: EXPERIENCE.md "Starting during a trip" already describes this; not changed. No new strings.
- **AC 9** (iPhone, after deploy) is Tommy's manual check and is open. That check is also the only test of how iOS reports a launch (`navigator.standalone`, navigation type, `history.length`).

### File List

- `travelplan/src/lib/browser/appStart.ts` (new)
- `travelplan/src/components/features/trips/StartOnToday.tsx` (new)
- `travelplan/src/components/features/trips/TripsDashboard.tsx` (modified)
- `travelplan/src/lib/offline/platform.ts` (modified)
- `travelplan/src/lib/trips/tripStatus.ts` (modified)
- `travelplan/test/appStart.test.ts` (new)
- `travelplan/test/startOnToday.test.tsx` (new)
- `travelplan/test/offlineStartOnToday.test.tsx` (new)
- `travelplan/test/tripStatus.test.ts` (modified)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified)

## Change Log

- 2026-12-19: Story created via `bmad-create-story` (ready-for-dev).
- 2026-12-19: Implemented via `bmad-dev-story`: app start recognised in the page, one running trip opens today's day live (router) and offline (`pushState`), list hidden while deciding; 5001 tests green (review).
- 2026-12-19: Code review (`bmad-code-review`): 5 patches applied — 5 s limit on the trip read, Add trip/Import disabled while deciding, start spent when the list leaves mid-decision, midnight test pinned to Pacific/Auckland, offline tests for an unreadable copy, no list flash and StrictMode; 1 deferred (DW-464).
