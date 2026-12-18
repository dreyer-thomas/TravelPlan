---
baseline_commit: 0c82d7a69398b755f26d0a0d7c8d23680d070bc9
---

# Story 17.3: Back to Live Data by Itself

Status: ready-for-dev

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a traveller whose signal has come back,
I want the app to show the live trip again without me doing anything,
so that I do not keep reading an old copy because I missed the notice.

*FRs covered: FR62 (amended 2026-12-19: switches back by itself). Depends on 17.1 (done). Source: `epics.md` → Epic 17 / Story 17.3; `sprint-change-proposal-2026-12-19-offline-follow-ups.md`; `architecture.md` → "Offline copy" → *Follow-ups (2026-12-19)* (1). Replaces the 17.1 AC "offers to switch to live data and does not reload by itself".*

*Tommy, 2026-12-19, on the iPhone home-screen app: the app notices quickly that it is offline, but "it takes a lot of tries before the online version is used again". The notice "Die Verbindung ist wieder da." is easy to miss. He wants the switch automatic, checks every 15 s, and accepts tuning the timings if it flips back and forth.*

## Read this first

Each of these points breaks the feature if missed:

1. **Two checks close together are not "two in a row".** The `online` event, `visibilitychange` and the interval can fire within a second of each other. Two successes one second apart prove nothing about a stable connection. The second success must come **at least 10 s after the first** (see D2).
2. **The failed switch comes back as a new page.** After a switch that fails, the worker answers the navigation with the offline shell, which is a **fresh page load**. Component state is gone. The pause must be carried by the address (`?auto=1`, see D1), not by React state.
3. **The automatic switch must keep the 5 s limit.** `?live=1` tells the worker to wait for the network **without** a limit (17.1 review decision). On a weak connection an automatic `?live=1` navigation could hang for minutes. The automatic switch is a normal navigation, which the worker limits to 5 s for pages the copy holds.
4. **Never navigate under an open dialog, viewer, menu or share sheet.** The share sheet (`navigator.share`) is a system sheet; the DOM does not show it. It needs its own hold (see D3).
5. **`/offline` is not a live address.** `livePath()` in `OfflineShell.tsx` already maps it to `/trips`. Use it.

## Acceptance Criteria

1. **Checking.** Given I am reading the offline copy and the page is visible, then the app checks every **15 seconds** whether the server answers (an answer counts only with status 200 and the build header, as today), and at once when the app comes back to the foreground or the browser reports `online`. It does not check while the page is hidden.

2. **Switching.** Given the server answered **two checks in a row**, the second at least 10 s after the first **[default]**, then the app opens the live version of the **same page** (same trip, same day, cost overview or packing list; `/offline` → `/trips`) without a tap. A failed or silent check in between starts the count again; so does the page being hidden.

3. **Waiting.** Given a dialog, menu or full-screen view (photo, document), the confirmation to delete the offline data, or the share sheet is open, then the app does not switch, and switches once it is closed (within about a second, without a further server check, as long as the last check was good).

4. **No back and forth.** Given an automatic switch that ends back in the copy (the live page did not load within the worker's 5 s limit, or failed), then the app does not switch by itself again for **2 minutes** **[default]**. It keeps checking, and the notice says that the connection is back and offers *Aktuelle Daten laden* / *Load current data* in the meantime, as today.

5. **The buttons stay.** *Erneut versuchen* / *Try again* and *Aktuelle Daten laden* / *Load current data* stay and work exactly as before (`Try again`: reload with the 5 s limit; `Load current data`: `?live=1`, no limit).

6. **Clean addresses.** The marker of the automatic switch never stays in the address: the shell removes it after reading it, and the live page removes it as it does with `?live=1`. A reload afterwards behaves normally.

7. **Tests.** The suite covers: the 15 s interval; no checks while hidden; the switch after two good checks and not after one; two good checks less than 10 s apart count as one; a failed check in between resetting the count; hidden in between resetting the count; waiting while a dialog, the photo viewer or the share sheet is open, and switching after it closes; the 2-minute pause after a failed switch (address with the marker) and the switch after it; the target address for overview, day, costs, packing list, the trips list and `/offline`, with existing query parameters kept; the live page removing the marker; both buttons unchanged.

8. **On the iPhone (Tommy, manual, after deploy).** In the home-screen app, after switching airplane mode off, the live trip appears by itself within about 30 seconds, on the same day. On a weak connection it does not flip back and forth in a way that disturbs reading; if it does, the timings are adjusted.

**Out of scope:** keeping the scroll position across the switch **[default]**; changing how the app notices that it is offline; the worker (it does not change).

## Tasks / Subtasks

- [ ] **Task 1: settings** (AC 1, 2, 4)
  - [ ] `src/lib/offline/config.ts`: `OFFLINE_PROBE_INTERVAL_MS` → `15 * 1000`. Add `OFFLINE_SWITCH_MIN_GAP_MS = 10 * 1000`, `OFFLINE_SWITCH_PAUSE_MS = 2 * 60 * 1000`, `OFFLINE_AUTO_PARAMETER = "auto"`, each with a one-line comment in the file's style.
- [ ] **Task 2: count good checks** (AC 1, 2)
  - [ ] `useConnectionReturned.ts`: keep the probe as it is. Also track the time of the first good check of the current run; reset it on a failed check and when the page becomes hidden. Return `{ returned, confirmed }`: `returned` as today (last check good), `confirmed` once a good check comes ≥ `OFFLINE_SWITCH_MIN_GAP_MS` after the first good one of the run. Keep the `running` guard (no overlapping checks).
  - [ ] Update its doc comment: Story 17.3, why two checks, why the gap.
- [ ] **Task 3: the hold** (AC 3)
  - [ ] New `src/lib/offline/switchHold.ts`: a module-level counter with `holdAutomaticSwitch(): () => void` (returns its release, idempotent) and `isAutomaticSwitchHeld(): boolean`, which is true while the counter is above zero **or** an open MUI modal is in the DOM: `document.querySelector(".MuiModal-root:not(.MuiModal-hidden)")`. That one selector covers `Dialog` (the delete confirmation, `FullscreenPhotoViewer`), `Menu` and `Popover`. Check this against MUI's class names in the installed version before relying on it, and pin it with a test that opens a real `Dialog`.
  - [ ] `useShareDocument.ts`: in `share()`, take the hold right before `navigator.share(...)` and release it in the `finally`. Nothing else changes there.
- [ ] **Task 4: switch** (AC 2, 3, 4, 6)
  - [ ] New hook `src/components/features/offline/useAutomaticLiveSwitch.ts`, used by `OfflineShell`: given `confirmed`, and not paused, and the page visible: if held, check `isAutomaticSwitchHeld()` again every 1 s (a timer, no server request) and switch once free; if not held, switch.
  - [ ] Switch = `assignLocation(livePath() + query)` where the query is the current one plus `auto=1`, **without** `live=1` (point 3 above). Switch only once per page (a ref), since `assignLocation` does not unload in tests and may take a moment in the browser.
  - [ ] Pause: on mount, if the address has `auto=1`, this page is the result of a failed switch → paused until mount + `OFFLINE_SWITCH_PAUSE_MS`. Then remove the parameter (Task 5). During the pause the notice and the button work as today.
  - [ ] Move `livePath`/the query building so that `loadLiveData` and the automatic switch share it; `loadLiveData` stays `?live=1` and stays exactly as it behaves today.
- [ ] **Task 5: addresses** (AC 6)
  - [ ] `OfflineShell.tsx`: in the effect that removes `offline` and `live`, read `auto` first (for the pause), then remove it too.
  - [ ] `OfflineCopyKeeper.tsx`: remove `OFFLINE_AUTO_PARAMETER` next to `OFFLINE_LIVE_PARAMETER`.
- [ ] **Task 6: tests** (AC 7)
  - [ ] `test/offlineShell.test.tsx`: the test "looks every minute, …" changes on purpose (15 s). Add the cases of AC 7 with fake timers, in the style of the existing "returning connection" tests (`probeAnswer`, `assignLocation` mocked).
  - [ ] A unit test for `switchHold.ts` (counter, idempotent release, real MUI `Dialog` open/closed).
  - [ ] Extend the `useShareDocument` tests: the hold is taken during `navigator.share` and released after success, `AbortError`, `NotAllowedError` and other errors.
  - [ ] Live side (`offlineOnlineSide.test.tsx` or the keeper's tests): `?auto=1` is removed.
  - [ ] All other suites stay green **without edits**, above all `offlineWorker.test.ts`.
- [ ] **Task 7: docs**
  - [ ] Update the EXPERIENCE.md row "Reading offline" only if wording differs from what was written on 2026-12-19 (it already describes this behaviour). No new strings are needed.

## Dev Notes

### How it fits together today

- **The shell** (`src/components/features/offline/OfflineShell.tsx`) is what the worker serves when a trip page cannot be loaded. Being in it *is* the offline state. It renders `OfflineNotice` with `onRetry={tryAgain}` and `onLoadLive={loadLiveData}`.
- **`OfflineNotice.tsx`** calls `useConnectionReturned()` and shows "Die Verbindung ist wieder da." plus *Aktuelle Daten laden* when the last check was good; otherwise *Erneut versuchen*. Its doc comment says "it never reloads by itself": update that to point at 17.3.
- **`useConnectionReturned.ts`** fetches `OFFLINE_WORKER_URL` (`/sw.js`) with `cache: "no-store"` and a 5 s abort; a good answer is 200 **with** `X-TravelPlan-Build` (a hotel's sign-in page also answers 200). It checks on `online`, on `visibilitychange` and every `OFFLINE_PROBE_INTERVAL_MS` (60 s today), only while visible, never overlapping. Note: `/sw.js` is not intercepted by the worker itself (it is not a trip page), so the check really asks the network.
- **`loadLiveData`** navigates to the same address with `?live=1`; the worker then waits for the network without the 5 s limit; on failure it serves the shell, which removes the parameter.
- **The worker** (`src/lib/offline/worker/offlineWorker.js`, `answerNavigation`): a navigation to a page the copy holds, without `live=1`, gets 5 s; then, or on a network error or 502/503/504, the shell under the requested address. **It does not change in this story.** Unknown parameters such as `auto` are passed through to the server, which ignores them.

### Decisions made here

- **D1. `?auto=1` marks the automatic switch.** It is the only state that survives the failed switch (point 2 of "Read this first"), it needs no storage, and it matches how `?live=1` and `?offline=1` already work. Alternative considered: `sessionStorage` with a timestamp. Rejected: stale entries, and the meaning "this shell came from a failed switch" would have to be guessed from time.
- **D2. "Two in a row" means ≥ 10 s apart.** With the 15 s interval the switch normally comes 15 s after the connection returns (first check on `online`/foreground, second by the interval), at most about 30 s, as AC 8 expects.
- **D3. The hold.** The DOM check covers every MUI modal without touching each component. The share sheet is invisible to the DOM, hence the explicit hold in `useShareDocument`. Story 17.5 will add a document viewer; if it is a MUI `Dialog`, it is covered automatically.
- **D4. No scroll position.** The live page starts at the top. Kept out of scope with Tommy's defaults.
- **D5. Automatic switch without `live=1`.** If the live page needs more than 5 s steadily (slow server), the automatic switch fails and pauses, every 2 minutes; the notice keeps offering *Aktuelle Daten laden*, which waits without a limit. Accepted: a stuck automatic navigation is worse.
- **D6. Pages of unsaved trips.** The shell also shows "trip not saved" under a trip address. For those the worker has no limit (`hasSomethingToShow` is false). The two good checks make a hang unlikely; no special case.

### Files

| File | Change |
|---|---|
| `src/lib/offline/config.ts` | interval 15 s; gap, pause, `auto` parameter |
| `src/components/features/offline/useConnectionReturned.ts` | returns `{ returned, confirmed }` |
| `src/components/features/offline/OfflineNotice.tsx` | uses `returned` from the new return value; doc comment |
| `src/components/features/offline/OfflineShell.tsx` | uses `useAutomaticLiveSwitch`; reads and removes `auto`; shared address building |
| `src/components/features/offline/useAutomaticLiveSwitch.ts` | **new** |
| `src/lib/offline/switchHold.ts` | **new** |
| `src/components/features/offline/useShareDocument.ts` | hold around `navigator.share` |
| `src/components/features/offline/OfflineCopyKeeper.tsx` | removes `auto` on live pages |

`OfflineNotice` and `OfflineShell` both need the probe's result. Call `useConnectionReturned()` **once** (in `OfflineShell`) and pass `returned` to `OfflineNotice` as a prop, so two components do not run two probe loops.

### Testing

Vitest in `travelplan/test/`. `offlineShell.test.tsx` already has the pattern: `open(address)`, `fetchMock` answering the probe via `probeAnswer({ "X-TravelPlan-Build": "b2" })`, `assignLocation` mocked, fake timers for the interval, and `visibilityState` spied. Global `fetch` stays a spy: **no call other than the probe** is allowed in the shell.

Fake timers and the 10 s gap: advance time with `vi.advanceTimersByTimeAsync`; an `online` event at t=0 and the interval at t=15 s give a switch at 15 s; `online` at 0 and `visibilitychange` at 2 s must not switch.

### Project Structure Notes

Offline client code lives in `src/components/features/offline/` (hooks and components) and `src/lib/offline/` (no React). `switchHold.ts` has no React and belongs in `src/lib/offline/`. Strings: none new.

### From the reviews of 17.1 and 17.2

They found mostly states nobody cleared, races between a running action and navigation, and missing tests. Here: the hold must be released on every path out of `share()`; the switch must fire only once; the pause must not survive a normal reload.

### References

- `_bmad-output/planning-artifacts/epics.md` → Epic 17 → Story 17.3
- `_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-19-offline-follow-ups.md`
- `_bmad-output/planning-artifacts/architecture.md` → Frontend Architecture → "Offline copy" → *Follow-ups (2026-12-19)*
- `_bmad-output/implementation-artifacts/17-1-read-the-trip-offline.md` → Review Findings ("Load current data" waits without the limit)
- `ux-designs/ux-TravelPlan-2026-07-27/EXPERIENCE.md` → "Reading offline"

## Questions for Tommy

None of these blocks the start. The default applies unless you say otherwise.

1. **Pause after a failed switch: 2 minutes.** Shorter means it gets back sooner, longer means less jumping on a weak connection.
2. **No scroll position:** after the switch the page starts at the top.

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List

## Change Log

- 2026-12-19: Story created via `bmad-create-story` (ready-for-dev).
