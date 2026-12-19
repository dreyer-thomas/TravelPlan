---
baseline_commit: 26a2b7d
---

# Story 17.5: Documents Open in the App

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a traveller on my phone,
I want a ticket or booking to open inside TravelPlan, with a way back,
so that I do not have to save it to Files, or close and reopen the app to get back.

*FRs covered: FR38 (amended 2026-12-19), FR62 (documents). Depends on 17.2 (done) and on Winston's decision on how PDFs are shown, made 2026-12-19. Sources: `epics.md` → Epic 17 / Story 17.5; `sprint-change-proposal-2026-12-19-offline-follow-ups.md`; `architecture.md` → "Offline copy" → *Follow-ups (2026-12-19)* (3) and **_PDF viewer (Story 17.5)_**, which is binding; `EXPERIENCE.md` row "Opening a document on phone or tablet".*

*Tommy, 2026-12-19: online, a document opens in a new tab, and the home-screen app has no way back from it. He closes the app, reopens it and taps back to the day. Offline, a PDF goes to the share sheet and has to be saved to Files first.*

## Read this first

**Start with Task 0, the iPhone test, and stop for Tommy's answers.** Build nothing else until (a), (b) and (c) are answered "yes".

Each of these points breaks the feature if missed:

1. **The offline shell must not load anything lazily.** The service worker stores only the scripts named in `/offline`'s HTML. `test/offlineGuards.test.ts` fails if anything reachable from `OfflineShell.tsx` uses `next/dynamic` or `import()`, apart from the two map panels. So the shell imports the viewer **statically**, and live pages load it with `next/dynamic`. That is why a provider sits between `DocChip` and the viewer (D2). `DocChip` must never import the viewer or pdf.js itself, or every live trip page grows by about 1.5 MB.
2. **No `workerSrc`, no separate pdf.js worker file.** Import pdf.js's worker module into the page, so pdf.js runs its in-page ("fake") worker (D3). A `workerSrc` URL, or `new URL(…, import.meta.url)`, produces a file that is not named in the shell's HTML, so offline it would be missing. Check against the pinned version that the in-page worker is really used: no `Worker` is constructed and no request for a worker file appears in the network log.
3. **Pass bytes, never a URL, to `getDocument`.** pdf.js asks for byte ranges, and the service worker does not answer `Range` requests from the stored copy (`offlineWorker.js`, `/uploads` rule). Fetch the whole file once and pass `data`. The same bytes feed *Teilen* (D5).
4. **`useShareDocument` reads only the stored copy** (`readStoredFile`). Online, nothing is stored, so its `prepare()` gives "gone". The viewer's *Teilen* shares the bytes the viewer already holds. Do not route the online case through `useShareDocument`.
5. **iOS kills a page that draws too much canvas.** Draw pages lazily, release canvases far from the screen, and cap each canvas at about 16 million device pixels, also while zoomed (architecture rule 5). A 10 MB scanned ticket at 3× device pixel ratio is the case to try.
6. **Only iPhone and iPad change.** `isIosDevice()` decides. On every other device the chip stays the `<a target="_blank">` it is today, online and offline. Those tests must stay green without being edited.

## Acceptance Criteria

1. **PDF on iPhone and iPad.** Given a PDF document on a stay, an activity or a bucket-list entry, on iPhone or iPad (home-screen app and Safari), when I tap it, online or offline, then it opens full screen inside the app. The viewer shows the document's name, all pages one below the other to scroll through, and pinch to zoom.
2. **The way back.** *Schließen* / *Close* (and Escape) closes the viewer and I am at the same place, with the same scroll position. Nothing is reloaded and no navigation happens.
3. **Share.** A *Teilen* / *Share* button in the viewer opens the share sheet with the file (name with its extension, the right type), so I can still save it to Files or send it. If the browser has no share sheet for files, the button is not shown.
4. **Image documents.** An image document on iPhone or iPad opens full screen inside the app **online too**, in `FullscreenPhotoViewer`, as it already does offline.
5. **Cannot be shown.** A document that cannot be shown (damaged file, unreadable PDF, too large for the device) shows a message in the viewer saying so, and offers *Teilen* when the bytes were loaded. If loading failed online, the message offers *Erneut versuchen* / *Try again*.
6. **Not stored.** A document that is not stored offline still shows its name and *Nicht offline gespeichert* / *Not saved offline* when there is no connection, as today, and does not open.
7. **Other devices.** On Mac, Windows and Android, documents open in a new tab as today, online and offline.
8. **Offline after a full close.** Everything the viewer needs is stored with the offline shell, so a PDF opens in airplane mode after the home-screen app was fully closed. No new rule in the service worker is needed for this (D3).
9. **The automatic switch.** While the viewer is open, Story 17.3's automatic switch to live data waits. The viewer is an MUI `Dialog`, which `isAutomaticSwitchHeld` already finds. The share sheet opened from the viewer holds the switch too.
10. **Test suite.** The tests cover opening online and offline, a PDF with several pages, an image online, closing back to the same place (no navigation, focus back on the chip), the share button, a file that cannot be shown (failed load, failed parse), a file not stored, other devices keeping the new tab, the live bundle not importing the viewer statically, and the shell importing it statically.
11. **On the devices (Tommy, after the deploy).** On the iPhone home-screen app, a multi-page ticket opens from its activity, online and in airplane mode, and *Schließen* returns to the same day. The same is checked once on the iPad.

**Out of scope:** annotating or filling in PDFs, text selection, search, links inside the PDF; opening the day packet or the ZIP in the viewer; the viewer on desktop or Android; documents of bucket-list entries offline (they are not part of the copy, see 17.2).

## Tasks / Subtasks

- [x] **Task 0: the iPhone test. HALT until Tommy has answered.** (AC 1–3, 8)
  - [x] Put a throwaway page in the scratchpad, outside the app and outside git, as in 17.1's Task 0: a folder `pdf-test/` with `index.html`, `sw.js`, `manifest.webmanifest`, an icon, the built files of the pinned `pdfjs-dist` (the `build/pdf.min.mjs` and `build/pdf.worker.min.mjs` it ships), and two PDFs: about 8–10 MB with several pages (a scan), and a small multi-page ticket. No Next, no build step.
  - [x] The page imports both pdf.js modules as ES modules (the worker module first, so `globalThis.pdfjsWorker` is set), fetches a PDF as bytes and draws it in a full-screen overlay with the rules of D4: lazy pages, cap per canvas, CSS pinch then redraw. *Schließen* removes the overlay, and *Teilen* calls `navigator.share({ files: [file] })`. The page underneath is long and scrolled, so "same place" can be seen. The worker stores all files on install and answers from storage.
  - [x] Show on the page the time from the tap to the first drawn page, and the time the page takes to start with and without the pdf.js modules loaded (for architecture rule 2).
  - [x] Give Tommy the folder and the steps. He hosts it as before (from his Mac over HTTPS on the home network, or on his server behind an nginx `location ^~ /pdf-test/`). **Do not upload it to an outside service.** He adds it to the home screen, opens both PDFs online, fully closes the app, switches on airplane mode, and opens them again.
  - [x] Enter the answers in "iPhone test results" below: (a) every page shows and zooms with the large PDF, and how long the first page took; (b) closing returns to the same place; (c) *Teilen* opens the share sheet; (d) both work in airplane mode after a full close; (e) start time with and without pdf.js.
  - [x] **(a), (b) or (d) fails, or the first page takes more than about 3 s → stop and go back to Tommy and Winston** (fallback: a real worker file that the shell stores, which changes the service worker). If (c) fails, continue, then *Teilen* falls back to the existing `useShareDocument` path offline and is hidden online.
  - [x] Ask Tommy to remove the folder (and the nginx block) afterwards.

- [x] **Task 1: the dependency** (architecture rules 1, 6)
  - [x] `npm install --save-exact pdfjs-dist@<current 6.x>` in `travelplan/` (6.5.438 on 2026-12-19). Use the modern build. Write the version and the build choice into the Completion Notes.
  - [x] `npm run audit:check` stays green. `@napi-rs/canvas` arrives as an optional dependency: leave it, and import nothing from it.
  - [x] `next build` passes, including the prerender of `/offline`. If importing pdf.js on the server breaks it, add a Turbopack `resolveAlias` with a `browser` condition and a server stub in `next.config.ts`, with a comment saying why.

- [x] **Task 2: the renderer seam** (AC 1, 5; D3, D4)
  - [x] `src/lib/pdf/pdfDocument.ts`: the **only** module that imports `pdfjs-dist`. It imports the worker module once, so `globalThis.pdfjsWorker` is set, and calls `getDocument({ data, disableRange: true, disableStream: true, disableAutoFetch: true, isEvalSupported: false })`. It returns a small own type: `{ pageCount, pageSize(n) at scale 1, render(n, canvas, scale), destroy() }`. Map pdf.js errors to one `PdfUnreadableError`.
  - [x] `src/lib/pdf/canvasBudget.ts`: a pure function, `(cssWidth, cssHeight, devicePixelRatio, zoom) → { pixelWidth, pixelHeight }`, capped at 16,777,216 pixels per canvas with the aspect ratio kept. Unit-tested.

- [x] **Task 3: the viewer** (AC 1–3, 5, 9; D4, D5)
  - [x] `src/components/ui/DocumentViewer.tsx`: an MUI `Dialog fullScreen` in the same visual family as `FullscreenPhotoViewer`. It has a top bar with the name (`documentDisplayName`), *Teilen* and *Schließen* (44px targets, the `CloseXIcon` there, focus ring). Below is a vertical scroll area with one box per page, sized from `pageSize` before anything is drawn, so the scrollbar is right from the start.
  - [x] Loading: `fetch(src)` (the chip's `fileSrc(documentUrl)`, so offline it carries `?offline=1`) → `arrayBuffer` → `File` named `ensureExtension(fileName, documentUrl)` with `uploadContentType(documentUrl)` → `pdfDocument`. While loading, show a spinner and the name. Abort the fetch and `destroy()` the document on close and on unmount. A late result after close must change nothing.
  - [x] Drawing: an `IntersectionObserver` with a margin of about one screen. Draw a page as it comes near, and release a page's canvas when it is more than about three screens away (`width = height = 0`). Use `canvasBudget`.
  - [x] Zoom: pinch on the scroll area (two touch pointers), applied as a CSS `transform: scale()` while pinching, kept between 1× and 4×. When the pinch ends, redraw the visible pages at the new scale within the budget. One finger scrolls natively. Double-tap zoom is not needed.
  - [x] Errors: a failed fetch shows "Das Dokument konnte nicht geladen werden." with *Erneut versuchen*. A `PdfUnreadableError`, or a failed render, shows "Dieses Dokument kann hier nicht angezeigt werden." with *Teilen* (if the bytes are there). Add new i18n keys in `de.ts` and `en.ts` (`documents.viewer.*`), with the wording in D6.
  - [x] *Teilen*: `navigator.share({ files: [file] })` on the click, with the `File` already in memory (no `await` before it, see `useShareDocument`). Hide the button when `canSharePdf()` is false. Treat `AbortError` as closed. On `NotAllowedError`, show `offline.tapAgain`. Hold the automatic switch around the call with `holdAutomaticSwitch()`, as `useShareDocument` does.
  - [x] Closing returns focus to the chip (MUI does this when the chip is the element that had focus).

- [x] **Task 4: provider and chip** (AC 1, 4, 6, 7, 8; D2)
  - [x] `src/components/features/documents/DocumentViewerProvider.tsx`: a context `{ openPdf(document) } | null` and a component that renders the viewer for the open document. It takes the viewer component as a prop, so it imports neither the viewer nor pdf.js itself.
  - [x] Live: a client wrapper in `(routes)/layout.tsx` passes `dynamic(() => import("@/components/ui/DocumentViewer"), { ssr: false })`. Shell: `OfflineShell.tsx` wraps its content in the provider with the statically imported `DocumentViewer`.
  - [x] `DocChip`, on iPhone and iPad (`isIosDevice()`), **online and offline**, whenever `href !== null` and a provider is present:
    - PDF → a `button` that calls `openPdf({ src: href, documentUrl, fileName })`. This replaces 17.2's share-sheet branch as the first way. Remove `prepare`/`share` from the chip once the viewer has them, and keep `useShareDocument` only if Task 0 (c) needs it.
    - Image → a `button` that opens `FullscreenPhotoViewer` (today's offline branch, now online too).
    - No provider (a surface outside both trees) → the link, as today.
  - [x] Everything else stays: the `href === null` text with `offline.fileUnavailable`, the link on other devices, the 44px rules, the accessible name, the AI badge.
  - [x] Check that `DocumentUploadField`'s chips inside the stay and activity dialogs open the viewer on top of the dialog, and that closing it leaves the dialog open.

- [x] **Task 5: tests** (AC 10)
  - [x] `test/docChip.test.tsx`: extend it. On iOS (mock `isIosDevice`) a PDF chip online and offline is a button that calls `openPdf` with the right `src` (offline with `offline=1`). An image chip online opens `FullscreenPhotoViewer`. Not stored → text, no button. Non-iOS → the link unchanged, online and offline. No provider → the link.
  - [x] `test/documentViewer.test.tsx` (jsdom), with `src/lib/pdf/pdfDocument` mocked (jsdom has no canvas): a 3-page document renders 3 page boxes and draws the ones the (stubbed) observer reports. Close calls `onClose`, aborts the fetch and destroys the document, and a result that arrives after close is ignored. Failed fetch → message and *Erneut versuchen*, which fetches again. Unreadable → message and *Teilen*. *Teilen* calls `navigator.share` with a `File` of the right name and type. `AbortError` stays silent, `NotAllowedError` shows "tap again". No share sheet → no button. While open, `isAutomaticSwitchHeld()` is true.
  - [x] `test/canvasBudget.test.ts`: under the cap unchanged; over it scaled down with the ratio kept; zoom 4× at DPR 3 still within the cap.
  - [x] `test/offlineGuards.test.ts`: the list of lazy modules reachable from `OfflineShell.tsx` stays exactly the two map panels, and add a check that `DocumentViewer.tsx` **is** reachable from it. Add a guard that `pdfjs-dist` is imported only by `src/lib/pdf/pdfDocument.ts`, and that `DocChip.tsx` does not reach that module through static imports.
  - [x] Offline shell: in `offlineShell.test.tsx`, a day with a stored PDF on iOS opens the viewer, and its fetch goes to `…?offline=1` (that file's `afterEach` allows no other fetch; extend its allowance for this one address only).
  - [x] Gates: full suite, `tsc --noEmit`, eslint on touched files, `next build`. Then, as in 17.1, compare the `/_next/static/` URLs in the built `/offline` HTML with the shell's client chunks, and confirm that the pdf.js code is among them.

- [x] **Task 6: documents** (AC 11)
  - [x] `architecture.md` *PDF viewer*: record the pinned version, the build, and Task 0's figures. Mark 17.2's share-sheet sentence as replaced (it already points here).
  - [x] Update the comment blocks of `DocChip.tsx` and `useShareDocument.ts` (online it is no longer always a link; on iOS the viewer comes first).
  - [x] Hand AC 11 to Tommy as the check after the deploy.

### Review Findings

- [x] [Review][Decision] Modern or legacy pdf.js build — The shell now imports pdf.js statically. On an iOS version older than the tested 27.3, the modern build may lack runtime features (`Map.prototype.getOrInsertComputed`, `Uint8Array.prototype.toHex`, `Math.sumPrecise`): every PDF then shows "cannot be shown", where before the link or the share sheet worked. If that Safari cannot even parse the chunk, the whole offline shell fails to load. The `legacy/` build costs about 120 KB more (1.87 MB instead of 1.75 MB). Architecture rule 6 says modern first, and switch only if the iPad fails. **Tommy, 2026-12-19: legacy build.**
- [x] [Review][Patch] Switch to pdf.js's `legacy/` build (main and worker module), and update the guards and `architecture.md` rule 6 [travelplan/src/lib/pdf/pdfDocument.ts:3]
- [x] [Review][Patch] A failed or slow load of the lazily loaded viewer crashes the live app (no error boundary in `src/app`; React.lazy keeps the rejection, so every later tap crashes again), and gives no feedback while loading [travelplan/src/components/features/documents/LiveDocumentViewerProvider.tsx:11]
- [x] [Review][Patch] A file evicted from the device (offline) opens the viewer with a *Try again* that can never succeed; 17.2's "Not saved offline" fallback (AC 6) is lost; tell the file list to re-read and say "not saved offline" instead [travelplan/src/components/ui/DocumentViewer.tsx:312]
- [x] [Review][Patch] On a live page whose connection dropped, a PDF of a saved trip cannot be opened: the viewer's `fetch` has no destination, so the worker does not fall back to the stored file; fall back to `readStoredFile` on failure or after `OFFLINE_TIMEOUT_MS` [travelplan/src/components/ui/DocumentViewer.tsx:300]
- [x] [Review][Patch] Pages are not redrawn when the width changes (rotation, Split View); they stay stretched and blurry until the next pinch [travelplan/src/components/ui/DocumentViewer.tsx:98]
- [x] [Review][Patch] One page that fails to draw replaces the whole document with "cannot be shown"; and canvases drawn at an earlier zoom stay within the 300% margin, so total canvas memory grows when zoomed [travelplan/src/components/ui/DocumentViewer.tsx:110]
- [x] [Review][Patch] *Teilen* has no guard against a second tap (the old hook's busy guard is gone), and a `failed` outcome shows nothing [travelplan/src/components/ui/DocumentViewer.tsx:344]
- [x] [Review][Patch] "Tap again to open" is the wrong text after a refused *Teilen*; use a viewer key ("Zum Teilen noch einmal tippen") [travelplan/src/components/ui/DocumentViewer.tsx:381]
- [x] [Review][Patch] The viewer stays open when the address changes (browser back in a Safari tab); close it on a pathname change [travelplan/src/components/features/documents/DocumentViewerProvider.tsx:31]
- [x] [Review][Patch] Closing while the document is still being opened lets pdf.js finish reading all pages; destroy the loading task on abort, and read the pages in parallel [travelplan/src/lib/pdf/pdfDocument.ts:45]
- [x] [Review][Patch] A redundant copy of the bytes for the `File` (`bytes.slice()`; `File` copies anyway) [travelplan/src/components/ui/DocumentViewer.tsx:306]
- [x] [Review][Patch] The zoom anchor drifts on long documents because the page gaps and padding do not scale with the zoom [travelplan/src/components/ui/DocumentViewer.tsx:239]
- [x] [Review][Patch] Very tall, narrow pages can exceed the maximum canvas side even under the area cap; also cap each side [travelplan/src/lib/pdf/canvasBudget.ts:15]
- [x] [Review][Patch] The guard "pdf.js in one module" misses single quotes, `import()` and `require` [travelplan/test/offlineGuards.test.ts:160]
- [x] [Review][Patch] `architecture.md` *PDF viewer* rule 4 still describes the replaced behaviour (one message with *Teilen*, `useShareDocument`) [_bmad-output/planning-artifacts/architecture.md:202]

The decision and all 15 patches were applied on 2026-12-19, and 4 findings were dismissed: no text layer or links (out of scope), a tap before hydration (negligible), text instead of an ✕ for *Schließen* (the UX row asks for the word), and the memory point merged into the page-failure patch. What changed:
- pdf.js now uses its `legacy/` build.
- The live loader is a plain `import()` with its own frame, a "could not be loaded" message and *Erneut versuchen*, instead of `next/dynamic`. The frame lives in `DocumentViewerFrame.tsx`, without pdf.js.
- Offline, a file that is gone from the device shows "no longer saved offline" and calls `notifyFilesChanged`, so the chip says "Not saved offline" again (AC 6 restored).
- Live, the viewer falls back to the stored file after a network error or after `OFFLINE_TIMEOUT_MS`.
- Pages are redrawn at a new width or zoom.
- A page that fails shows its own message, and the others stay. Out of sight, a canvas drawn at another size is released.
- *Teilen* has a busy guard and messages for "tap again" and "failed".
- The viewer closes when the address changes.
- When the viewer closes, pdf.js stops via the abort signal, and pages are read in parallel. There is one copy of the bytes less.
- Gaps and padding scale with the zoom, and each canvas side is capped at 16,384 px.
- The guards match every kind of import and check the legacy paths and the `import()` loader.
- `architecture.md` rules 2, 4, 6 and 7 are updated.

Checked: 291 files / 5047 tests green, `tsc` and eslint clean, `next build` passes. The legacy chunk is 1.77 MB, named in the `/offline` HTML and listed only by the `/offline` client manifest. The build's 13 warnings all come from existing server files.

## Dev Notes

### How it fits together today

- `DocChip` (`src/components/ui/DocChip.tsx`) is rendered by `TripDayView.tsx` (stay, activity and bucket cards) and `DocumentUploadField.tsx` (dialogs). Online it is always an `<a target="_blank">`. Offline, `useOfflineState()` gives `{ offline, fileSrc }`. `fileSrc` returns `null` for a file that is not stored, and otherwise the address with `offline=1`. On iOS, offline, a PDF is a button that runs `useShareDocument` (`prepare` on pointer down, `share` on click), and an image is a button that opens `FullscreenPhotoViewer` with one image.
- The worker answers `/uploads/*` of saved trips network first (live pages) or, with `?offline=1`, from storage without asking the network. It skips `Range` requests.
- Story 17.3: `isAutomaticSwitchHeld()` finds any open `.MuiModal-root`. Anything that is not in the DOM takes `holdAutomaticSwitch()`.
- The root `layout.tsx` wraps both `/offline` and `(routes)`. `(routes)/layout.tsx` wraps only the live pages, so the live provider goes there and the shell's goes into `OfflineShell`.

### Decisions made here

- **D1 iPhone and iPad only, online and offline.** `isIosDevice()` (iPadOS counted). Safari tab and home-screen app alike. Desktop and Android keep the tab.
- **D2 Provider, two loaders.** The chip asks the context and knows nothing about pdf.js. Live: `next/dynamic` on first use. Shell: static import (architecture rule 2). No provider → link, so a surface outside both trees cannot break.
- **D3 In-page worker.** As architecture rule 3. No new rule in `offlineWorker.js`, so AC 8 follows from rule 1 of the shell.
- **D4 Drawing.** Canvas per page, lazy, released when far away, 16 MP cap, CSS pinch then redraw (architecture rule 5). No text layer.
- **D5 Share from the viewer's bytes.** One fetch serves both display and share, online and offline.
- **D6 Wording [default].** de: "Das Dokument konnte nicht geladen werden." / "Dieses Dokument kann hier nicht angezeigt werden." / *Erneut versuchen* / *Teilen* / *Schließen*. en: "The document could not be loaded." / "This document cannot be shown here." / *Try again* / *Share* / *Close*. Reuse existing keys where they already exist (`offline.tapAgain`; look for an existing close/share label before adding one).

### Files

| File | Change |
|---|---|
| `travelplan/package.json`, `package-lock.json` | `pdfjs-dist` pinned exactly |
| `src/lib/pdf/pdfDocument.ts` | NEW: the only pdf.js import |
| `src/lib/pdf/canvasBudget.ts` | NEW: pure size cap |
| `src/components/ui/DocumentViewer.tsx` | NEW: full-screen viewer |
| `src/components/features/documents/DocumentViewerProvider.tsx` | NEW: context and host |
| `src/app/(routes)/layout.tsx` | UPDATE: live provider with `next/dynamic` |
| `src/components/features/offline/OfflineShell.tsx` | UPDATE: shell provider, static import |
| `src/components/ui/DocChip.tsx` | UPDATE: iOS buttons online and offline |
| `src/components/features/offline/useShareDocument.ts` | UPDATE or reduce (see Task 4) |
| `src/i18n/de.ts`, `en.ts` | UPDATE: `documents.viewer.*` |
| `next.config.ts` | only if Task 1 needs the alias |
| tests listed in Task 5 | NEW / UPDATE |

### What must be preserved

- `DocChip` on non-iOS devices: the link, `rel="noreferrer noopener"`, the accessible name "{name}, {index} of {total}", the 44px floor, the stretched-overlay opt-in (`& a, & button`), the AI badge. The chip stays a single interactive element: no nested buttons.
- Offline: the not-stored text, `fileSrc` with `offline=1`, no fetch in the shell but the probe and the file the user opened.
- 17.3's switch, holds and buttons; 17.4's start. The shell's rules: no router, no `import()`.
- `FullscreenPhotoViewer` unchanged; only its callers change.
- The server's PDF code (`pdf-lib`: packet, print, email) is not touched.

### Testing

Vitest in `travelplan/test/`, jsdom per file (`// @vitest-environment jsdom`). jsdom has neither canvas nor `IntersectionObserver`: mock `@/lib/pdf/pdfDocument` and stub the observer. pdf.js itself is never run in the suite, so Task 0 and AC 11 are its real test. `offlineShell.test.tsx` has `open(address)` and the copy store setup. `docChip.test.tsx` already mocks the platform and the offline state, so extend its pattern.

### From the reviews of 17.1–17.4

They kept finding async results that arrived after the user moved on, states nobody cleared, and missing tests for the "not" cases. Here that means: fetch and parse results after close; a second tap while loading; the `File` kept after close (drop it); each "stays a link" path with its own test. Mutate each condition of the chip's branch and check that a test fails.

### Project Structure Notes

Shared chrome goes in `src/components/ui/` (`FullscreenPhotoViewer`, `DialogShell`, `DocChip`), so the viewer goes there too. Browser-only logic without React goes in `src/lib/…`, so `src/lib/pdf/` is new. The provider goes in a new `src/components/features/documents/`, because it is neither offline-only nor trip-specific.

### Latest tech notes

- `pdfjs-dist` 6.5.438 (latest on 2026-12-19). Node engines `>=22.13 || >=24` matter only for the build, and production runs Node 24 (Story 8.1). Optional dependency `@napi-rs/canvas` (server-side rendering, not used here).
- The in-page worker: when `globalThis.pdfjsWorker.WorkerMessageHandler` exists, `PDFWorker` sets up the fake worker instead of a `Worker`. The worker module sets it when imported. Verify this against the pinned source, not from memory.
- `isEvalSupported: false` closes the font-compilation path behind CVE-2024-4367 (fixed since 4.2.67, but kept off as defence in depth). Shared trips let viewers open documents written by others.
- iOS Safari limits canvas memory per page, and a page that exceeds it is killed or draws blank. Hence the cap and the releasing.

### References

- `_bmad-output/planning-artifacts/architecture.md` → Frontend Architecture → "Offline copy" → *Files (Story 17.2)*, *Follow-ups (2026-12-19)* (3), *PDF viewer (Story 17.5)*
- `_bmad-output/planning-artifacts/epics.md` → Epic 17 → Story 17.5; `prd.md` → FR38, FR62
- `_bmad-output/planning-artifacts/ux-designs/ux-TravelPlan-2026-07-27/EXPERIENCE.md` → "Opening a document on phone or tablet", "Reading offline"
- `_bmad-output/implementation-artifacts/17-1-read-the-trip-offline.md` (Task 0 setup, the shell's script rule), `17-2-tickets-and-photos-offline-too.md` (DocChip offline, share sheet), `17-3-back-to-live-data-by-itself.md` (switch hold)

## Questions for Tommy

None blocks the start. The default applies unless you say otherwise.

1. **In a Safari tab on iPhone and iPad, too.** The viewer is used there as well (the epic's default), although a Safari tab has a back button. Default: yes, one behaviour on the device.
2. **iPad only checked after the deploy.** Task 0 runs on the iPhone. If the iPad's iOS turns out too old for the modern build, the story switches to the `legacy/` build in a follow-up. Default: accept.

## iPhone test results

*Tommy's test (Task 0), 2026-12-19: iPhone 16 Pro, iOS 27.3, home-screen app. Hosted by Claude on this Mac over HTTPS (own test CA, address `MacBook-Air-von-Thomas.local:8443`), at Tommy's request instead of on his server.*

| Question | Answer |
|---|---|
| (a) Large PDF: all pages, zoom, time to first page | **Yes** ("geht alles"); the time was not reported as a number, and nothing felt slow |
| (b) Closing returns to the same place | **Yes** |
| (c) *Teilen* opens the share sheet | **Yes** |
| (d) Both PDFs in airplane mode after a full close | **Yes** |
| (e) Page start with / without pdf.js | not measured (optional; Tommy noticed no difference) |

## Dev Agent Record

### Agent Model Used

Claude Opus 5.5 (claude-opus-5-5), via bmad-dev-story.

### Debug Log References

- 2026-12-19, Task 0: test page built in the session scratchpad (outside git), folder `pdf-test/`: `index.html`, `app.js`, `sw.js`, `manifest.webmanifest`, two icons, `pdf.min.mjs` and `pdf.worker.min.mjs` from `pdfjs-dist` 6.5.438 (modern build), `scan.pdf` (8 pages of 300 dpi JPEG scans, 9.4 MB) and `ticket.pdf` (3 text pages, non-embedded Helvetica, 6 pt lines for zooming). Checked in Playwright's WebKit on macOS (390x844, DPR 3): scan 8 pages, first page after about 0.5 s; ticket first page after 33 ms; closing keeps the page's scroll position; with the server gone, the scan opens from storage; no request for a separate worker file. Pinch, the share sheet, a full app close and the iPhone's speed can only be tested on the device.
- 2026-12-19, Task 0 on the iPhone: Tommy found hosting it himself too complicated, so Claude served it from this Mac (openssl test CA, Node HTTPS server). The first try failed offline because the Mac changed networks overnight, so the icon pointed to an address that no longer existed. With the `.local` name, everything passed: Tommy answered "geht alles". The gate for Task 1 onwards is open. Server stopped afterwards; the profile can stay on the iPhone (expires after 30 days).
- Findings from the pinned source that change the story's Task 2 (to be applied there, not decisions of their own): (1) `isEvalSupported` no longer exists in 6.x (pdf.js no longer compiles fonts with `eval`), so the option is dropped. (2) A document is ended with the **loading task's** `destroy()`. `PDFDocumentProxy.destroy` is gone, and the test page failed on it at first. (3) The in-page worker is confirmed: `PDFWorker` uses `globalThis.pdfjsWorker.WorkerMessageHandler` when the worker module was imported. (4) Without `wasmUrl`, `standardFontDataUrl` and `cMapUrl`, pdf.js fetches nothing extra. JPEG 2000 images and ICC colour need its wasm files, non-embedded standard fonts fall back to the device's fonts, and CJK text needs the CMaps. None of these is stored offline. Default: leave them out (tickets and scans use JPEG and embedded or standard fonts). A document that needs them shows the "cannot be shown" message, or draws with substitute fonts. To be noted in `architecture.md` in Task 6.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- **Implemented 2026-12-19.** On iPhone and iPad (`isIosDevice()`, iPadOS counted), online and offline, a PDF chip is a button that opens `DocumentViewer` through `useDocumentViewer()`. The viewer is a full-screen MUI `Dialog` with the name, *Teilen* and *Schließen*/*Close*, all pages below one another, and pinch zoom (1×–4×, CSS scale while pinching, then redrawn). Image documents open in `FullscreenPhotoViewer` online too. Other devices keep the link. A file not on the device keeps "Not saved offline".
- **Loading:** live pages get the viewer through `next/dynamic` (`LiveDocumentViewerProvider` in `(routes)/layout.tsx`). The offline shell imports it statically. Checked on the production build: pdf.js and its worker are one 1.7 MB client chunk, the `/offline` HTML names it, and only the `/offline` client manifest lists it. The service worker is unchanged.
- **The viewer** fetches the file once (the chip's `fileSrc`, so `?offline=1` in the shell), opens it from bytes, draws pages as they come near the screen (one screen ahead), releases canvases about three screens away, and caps each canvas at 16,777,216 device pixels (`canvasBudget`). A failed load shows "could not be loaded" with *Try again*. A damaged PDF or a failed drawing shows "cannot be shown here", with *Teilen* when the bytes are there. A fetch or parse that finishes after close is aborted or ended.
- **Deviations from the story text, all small:**
  1. `isEvalSupported` is not set, because it no longer exists in pdf.js 6. A document is ended through the loading task's `destroy()`. Both are recorded in `architecture.md`.
  2. Task 0 (c) was "yes", so `useShareDocument` is **removed**. Its share-sheet call and the switch hold live on in `src/lib/browser/shareFile.ts` (`canSharePdf`, `shareFile`), and `offlineSwitchHold.test.tsx` tests that helper. The chip's old "tap again" text moved into the viewer.
  3. The shell test of the viewer went into `offlineShellFiles.test.tsx`, which already has the stored-file setup, instead of `offlineShell.test.tsx`. Its no-fetch rule now allows exactly `/uploads/trips/trip-1/…?offline=1`, answered by a stand-in for the worker.
  4. An image document needs no provider (it uses `FullscreenPhotoViewer`, imported by the chip as before). Only PDFs fall back to the link without one.
  5. The chip decides "iOS" with `useSyncExternalStore` (`false` on the server), because it now changes online, and online it is rendered on the server.
  6. `audit:check` failed on a new advisory against `semver` 7.8.5 (GHSA-rfgr-cjwv-66j6), which `sharp` and `better-sqlite3` already brought in, so `main` would fail the gate too. `npm update semver` moved the lockfile to 7.8.6 and 6.3.2 (patch versions only). The gate is green.
- **Tests:** `documentViewer.test.tsx` (18 tests: pages and drawing, size cap, one fetch, loading, switch hold, Close and Escape, aborted fetch, a document that finishes opening late, ended on close, load failure with retry for 404 and network, damaged file with Share, failed and cancelled drawing, Share with name, type and size, AbortError, NotAllowedError, no share sheet, opened from inside an edit dialog with focus back on the chip). `docChip.test.tsx` (+5: iPhone and iPad button with the live address, a Mac without touch stays the link, no provider stays the link, image online). `offlineShellFiles.test.tsx` (the iPhone block rewritten: opens from the device, closes to the same place with focus, shares, removed file, no share sheet). `offlineGuards.test.ts` (+5: the viewer and pdf.js in the shell's scripts, not in the live layout's, never through the chip, pdf.js imported in one module, no worker file). `canvasBudget.test.ts` (4). Breaking two pieces of the viewer on purpose (no destroy after a late open, no size cap) made the matching tests fail.
- **Gates:** 291 files / 5033 tests green, `tsc --noEmit` clean, eslint clean on every touched file, `next build` passes, `npm run audit:check` green. One full run had a single failure in `offlineShell.test.tsx` ("language … is the copy's"). It passed alone, three times as a file, and in the next two full runs, so it was a timing flake under load that this story does not touch.
- **AC 11** (multi-page ticket on Tommy's iPhone, online and in airplane mode, *Schließen* back to the same day; once on the iPad) follows the deploy.

### File List

- `travelplan/package.json`, `travelplan/package-lock.json` (pdfjs-dist 6.5.438 pinned; semver patch versions)
- `travelplan/src/lib/pdf/pdfDocument.ts` (new)
- `travelplan/src/lib/pdf/canvasBudget.ts` (new)
- `travelplan/src/lib/browser/shareFile.ts` (new)
- `travelplan/src/types/pdfjs-worker.d.ts` (new)
- `travelplan/src/components/ui/DocumentViewer.tsx` (new)
- `travelplan/src/components/ui/DocumentViewerFrame.tsx` (new, code review)
- `travelplan/src/components/features/documents/DocumentViewerProvider.tsx` (new)
- `travelplan/src/components/features/documents/LiveDocumentViewerProvider.tsx` (new)
- `travelplan/src/components/ui/DocChip.tsx`
- `travelplan/src/components/features/offline/OfflineShell.tsx`
- `travelplan/src/components/features/offline/useShareDocument.ts` (deleted)
- `travelplan/src/app/(routes)/layout.tsx`
- `travelplan/src/i18n/de.ts`, `travelplan/src/i18n/en.ts`
- `travelplan/test/documentViewer.test.tsx` (new)
- `travelplan/test/canvasBudget.test.ts` (new)
- `travelplan/test/helpers/documentViewer.tsx` (new)
- `travelplan/test/docChip.test.tsx`
- `travelplan/test/offlineShellFiles.test.tsx`
- `travelplan/test/offlineSwitchHold.test.tsx`
- `travelplan/test/offlineGuards.test.ts`
- `_bmad-output/planning-artifacts/architecture.md` (*PDF viewer* decision and as-built facts; 17.2's share-sheet sentence marked replaced)
- `_bmad-output/implementation-artifacts/17-5-documents-open-in-the-app.md`, `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Change Log

- 2026-12-19: Story created (bmad-create-story) after Winston's PDF viewer decision in `architecture.md`.
- 2026-12-19: Task 0 passed on Tommy's iPhone (hosted from this Mac). Tasks 1–6 implemented: pdf.js viewer on iPhone and iPad, online and offline; share-sheet hook replaced; 5033 tests green; status review. AC 11 follows the deploy.
- 2026-12-19: Code review (bmad-code-review): Tommy chose the legacy pdf.js build; 15 patches applied, 4 dismissed; 5047 tests green; status done. AC 11 (iPhone and iPad check) follows the deploy.
