---
baseline_commit: e358a5af1ec16a8d39ce5b86b38c0def3df0c931
---

# Story 17.2: Tickets and Photos Offline Too

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a traveller at a check-in desk without a signal,
I want the trip's documents, and photos if I choose, on my device as part of the offline trip,
so that I can open the ticket from the activity it belongs to.

*FRs covered: FR62 (documents and photos). Depends on 17.1 (done, but **not committed yet**, see "Before you start"). Source: `epics.md` → Epic 17 / Story 17.2; `architecture.md` → Frontend Architecture → "Offline copy" (binding, Winston 2026-12-17). Tommy's rulings: read only; documents ticked and photos not ticked by default; every role with read access; sign-out deletes everything.*

## Before you start

The code of 17.1 is in the working tree of `epic-17-offline-planning`, uncommitted (last commit `b7cc95b`). Ask Tommy to have it committed first. Otherwise the diffs of both stories are mixed and the code review cannot tell them apart.

## Read this first

Each of these points breaks the feature if missed:

1. **On the iPhone, a ticket must not open in a new tab.** Tested on iPhone 16 Pro, iOS 27.3: in the home-screen app a stored PDF opens in a new tab, but with **no way back** to the app. The share sheet works, and one gets back.
2. **`navigator.share()` needs a fresh tap.** WebKit can refuse it with `NotAllowedError` when asynchronous work runs between the tap and the call ([197779](https://bugs.webkit.org/show_bug.cgi?id=197779), [225559](https://bugs.webkit.org/show_bug.cgi?id=225559)). Start reading the file on `pointerdown`, and keep it ready for a second tap. See "Opening a document".
3. **A download can bring deleted data back.** A file that arrives after sign-out must not be stored. Check and write under the same lock as in 17.1, for every single file.
4. **A refresh can undo the user's choice.** `writeRefreshedCopy` replaces the whole entry. It must take the choice from the entry it finds **inside the lock**, not from before its request.
5. **Hero and day images change under the same address** (`hero.<ext>` is replaced in place). "The address is already stored" does not mean "up to date". Every file needs a version.
6. **The server announces no file size.** Next 16.4.6 removes `Content-Length` (DW-458). All sizes and the progress total come from the list in the bundle.
7. **`/uploads` answers carry `Vary: Cookie`.** Build the stored response yourself with only the headers you need, and look it up by path with `ignoreVary`.
8. **The photo viewer is not mounted offline today.** It sits inside the `{offline ? null : (…)}` block of `TripDayView.tsx` (from line 5129).
9. **`useTripCopies` ignores changes it does not know.** Its `signature()` compares only date and language. A changed choice or a paused download would not show.

## Acceptance Criteria

1. **Choosing.** *Offline verfügbar machen* / *Make available offline* opens a dialog.
   - It says that the plan is always included, and offers *Dokumente* / *Documents* (ticked) and *Fotos* / *Photos* (not ticked) **[default]**, each with the number of files and the total size. An option without files is disabled and says so.
   - In a browser tab on iPhone or iPad, the home-screen hint from 17.1 appears in this dialog, and the confirm button reads *Trotzdem hier speichern* / *Save here anyway*.
   - For a saved trip, the same dialog opens through *Dokumente und Fotos ändern* / *Change documents and photos* with the current choice. Files no longer chosen are removed from the device.

2. **The file list** is part of `GET /api/trips/[id]/offline`, with address, kind, size and version of each file.
   - It contains files of this trip only, and only files the offline pages of this user can show. A viewer gets no bucket-list files.
   - A file that is missing on the server is not in the list. It does not make the request fail.

3. **The download.**
   - The plan is saved first and is usable offline at once, also while files are missing or if their download fails.
   - The trip actions show the progress in files and size, and offer to cancel.
   - Documents are downloaded before photos.
   - An interrupted download (connection lost, app closed, session expired) continues with the missing files the next time the app is open with a connection. Files already stored are not downloaded again.
   - After **cancelling**, nothing continues by itself. The trip shows how many files are missing and offers *Fehlende Dateien laden* / *Download missing files*.

4. **Not enough space.** A message says so. The plan and the files already stored stay. The dialog can be opened to save without photos or without documents. The download is not repeated by itself.

5. **Complete or not.** A saved trip shows how many chosen files are missing. It counts as complete only when all chosen files are stored in their current version.

6. **Documents offline.** Tapping a stored document on a stay or an activity opens it, and I get back to the same place in the app:
   - on iPhone and iPad a PDF opens through the share sheet;
   - elsewhere it opens in a new tab.

7. **Photos offline.** Stored photos appear as they do online: trip picture in the list and on the overview, day pictures, photos of stays and activities including the full-screen view, and the small pictures of the bucket list.

8. **Files that are not there.** A file that was not saved, or that the browser has removed, shows its name and *Nicht offline gespeichert* / *Not saved offline*. Never a broken image or a dead link. Decorative pictures stay a plain area, as in 17.1.

9. **Refresh.** After each refresh only new and changed files are downloaded, and files deleted from the trip are removed. A changed file keeps its old version until the new one is stored completely. The choice survives every refresh.

10. **Deletion.** Sign-out, change of account, removed access (404 `not_found`), removing the copy, deleting the offline data, and the emergency switch delete all files together with the copy. A download still running stores nothing afterwards.

11. **Online nothing changes.** Live pages load files from the server. Only if that fails, or takes longer than 5 seconds for a stored file, the worker answers with the stored one. 401, 403 and 404 are passed through. Copies saved with 17.1 stay readable, and count as saved without documents and photos.

12. **Tests** cover: the file list for all three roles and for non-members; sizes and versions; the choice and changing it; cancelling and continuing; lack of space; refresh with a new, a changed and a deleted file; a missing file; every way of deletion in AC 10, also during a download; opening documents on an iPhone and elsewhere.

13. **Production check (Tommy, manual, after the deploy).** A multi-page ticket opens in airplane mode from its activity on the iPhone, and once on the tablet. The same once for a ticket that is an image.

**Out of scope:** choosing single days or files; smaller versions of photos; the day packet and the ZIP from within the offline copy; pictures embedded in an activity's text (they come from other websites); documents of bucket-list entries (D2).

## Tasks / Subtasks

- [x] **Task 1: the file list on the server** (AC 2)
  - [x] Move `weakEtagFor` from `src/app/uploads/[...path]/route.ts` to a shared server module, so the list's version and the route's `ETag` cannot drift. The route's behaviour stays the same.
  - [x] New server module `src/lib/trips/offlineFiles.ts`: collects the files from the finished parts of the bundle and reads their sizes. Rules in the Dev Notes.
  - [x] Add `files` to the bundle. `OFFLINE_FORMAT_VERSION` stays 1.

- [x] **Task 2: the file store** (AC 5, 8, 9, 10)
  - [x] `src/lib/offline/fileStore.ts`: one cache per trip; list, read, write, delete.
  - [x] Extend `copyStore.ts`: choice and pause in the stored copy; the choice survives a refresh; every deletion also deletes the files, under the same lock.
  - [x] Extend `signature()` in `useTripCopies.ts`.

- [x] **Task 3: the download** (AC 3, 4, 5, 9, 10)
  - [x] `src/lib/offline/fileSync.ts`: compare, remove, download, progress, cancel. Rules in the Dev Notes.
  - [x] Start it after a save, after a change of the choice, from `OfflineCopyKeeper` after its refresh, and from "Download missing files".

- [x] **Task 4: the worker** (AC 7, 11)
  - [x] `/uploads/trips/<id>/…` as in "The worker". Pass the cache prefix through `SETTINGS` in `src/app/sw.js/route.ts`.

- [x] **Task 5: the dialog and the trip actions** (AC 1, 3, 4, 5)
  - [x] `OfflineSaveDialog` on `DialogShell`, mounted in `TripTimeline` next to the other dialogs, with its open state there. Not inside `OfflineTripAction`: that one is remounted when an iPad is turned (`md`), and the dialog would close.
  - [x] `OfflineTripAction`: the states in the Dev Notes. The button with `buttonRef` must exist in every state, so the focus survives (DW-107, and the defect found in the review of 17.1).

- [x] **Task 6: files on the offline pages** (AC 6, 7, 8)
  - [x] Extend the context in `TripReadProvider` with `fileSrc(url)`, and go through the table "Component changes".
  - [x] Move `ensureExtension` from `tripDocumentsArchive.ts` (server only, imports `node:fs`) to `documentUploads.ts`. Re-export it from the old place, so its test stays unchanged.
  - [x] Opening documents as in the Dev Notes.

- [x] **Task 7: strings** in `en.ts` and `de.ts`, see the table. Real umlauts.

- [x] **Task 8: documentation**
  - [x] `architecture.md`, "Offline copy": the addition D1.
  - [x] `EXPERIENCE.md`, rows "Reading offline" and "Trip saved offline": the dialog, the progress, missing files.
  - [x] `docs/deployment-guide.md`, "Offline reading and the service worker": saved files are part of the copy, and the emergency switch deletes them too.

- [x] **Task 9: tests and checks** (AC 12), see "Testing". Full suite, typecheck, lint (0 errors), build.
  - [x] Browser check against a **production build** in Chromium, with the server up, down and slow: save with both options, cancel, continue after a reload, change the choice, open a PDF and an image, photos on list, overview and day, full-screen view, sign out during a download.

### Review Findings

bmad-code-review, 2026-12-17 (Blind Hunter, Edge Case Hunter, Acceptance Auditor; baseline `e358a5a`, uncommitted tree).

- [x] [Review][Decision] A second tab does not say that the download runs in the other one (low, AC 3) — It shows "N files are still missing" and *Download missing files*; pressing it finds the run lock taken and ends without a message. If the first tab's run then stops early (connection, cancel), a change left to it waits for the next visit. The story prescribes `ifAvailable`, but not what the second tab shows. Options: (a) a short message "already downloading in another tab"; (b) share progress and cancel across tabs; (c) leave it. **Tommy, 2026-12-17: (a).** Applied: "The download is already running in another tab.", new string `offline.downloadingElsewhere`; it goes away when the other tab's download ends.

- [x] [Review][Patch] A server fault deletes the saved tickets: every read error (disk error, media volume not mounted, folder moved away during a trip import) only shortens `files`, the next refresh stores the short list, the run deletes the files, and the trip counts as complete. The same if `files` is missing after a rollback to 17.1. Report files that the plan names but the server cannot read separately, keep their stored versions, and delete nothing without a list (high, AC 5, 9) [travelplan/src/lib/trips/offlineFiles.ts:30]
- [x] [Review][Patch] On a full device, leaving out photos can fail: the whole plan entry is rewritten before any file is deleted, and the pause in memory is already lifted. On lack of space, delete the files no longer chosen under the same lock, then write again (medium, AC 4) [travelplan/src/lib/offline/copySync.ts:245]
- [x] [Review][Patch] "Download missing files" or a changed choice can be lost without a message when it joins a run that has already read the pause, or one that is ending (medium, AC 3) [travelplan/src/lib/offline/fileSync.ts:294]
- [x] [Review][Patch] "Saving failed" stays on the screen next to "Saved offline" after a later automatic run has completed the files; the guard of 17.1 is gone (medium, AC 5) [travelplan/src/components/features/offline/OfflineTripAction.tsx:175]
- [x] [Review][Patch] Photos that are not stored show only their name; "Not saved offline" is there only for screen readers. Show it in the full-screen view, and next to the strip if none is stored; 56 px is too small for it (medium, AC 8) [travelplan/src/components/features/offline/OfflineMediaPlaceholder.tsx:43]
- [x] [Review][Patch] Every error of the share sheet except `AbortError` becomes "Tap again to open", so a permanent one never opens the ticket. Only for `NotAllowedError`; otherwise fall back to the link (medium, AC 6) [travelplan/src/components/features/offline/useShareDocument.ts:61]
- [x] [Review][Patch] If the server refuses a file (404, 500, wrong size or version), "Download missing files" ends without saying why, however often it is tapped (low, AC 3) [travelplan/src/lib/offline/fileSync.ts:235]
- [x] [Review][Patch] A pause kept only in memory survives when another tab removes the copy, and then blocks the download of a new save (low, AC 3) [travelplan/src/lib/offline/copySync.ts:173]
- [x] [Review][Patch] "Not saved offline" stays on a chip or picture after its file has been downloaded again, until the page is opened anew (low, AC 8) [travelplan/src/components/features/offline/TripPicture.tsx:20]
- [x] [Review][Patch] The refresh after a language change does not compare the files: new ones are missing and deleted ones stay until the next visit (low, AC 9) [travelplan/src/components/HeaderMenu.tsx:208]
- [x] [Review][Patch] If access was removed and "Download missing files" finds out, the copy goes but the worker stays until the next visit, because the step counts as a running save (low, AC 10) [travelplan/src/lib/offline/copySync.ts:79]
- [x] [Review][Patch] With several saved trips, signing out ends the first download and can thereby start the next trip's; nothing is stored, but the request goes out (low, AC 10) [travelplan/src/lib/offline/fileSync.ts:363]
- [x] [Review][Patch] A download that ends after the user clicked on an empty part of the page takes the focus and scrolls back to the button (low) [travelplan/src/components/features/offline/OfflineTripAction.tsx:82]
- [x] [Review][Patch] A document whose stored file the browser has removed since opens the browser's error page in the new tab; answer with the offline page instead (low, AC 8) [travelplan/src/lib/offline/worker/offlineWorker.js:225]
- [x] [Review][Patch] Missing tests: emergency switch with stored files; a deletion that overlaps the writing of a file, with locks; the hand-over between tabs; changing the choice when every write fails (low, AC 12) [travelplan/test/offlineFiles.test.ts]

- [x] [Review][Defer] One file that always breaks off stops every run at the same place, so the files after it never arrive [travelplan/src/lib/offline/fileSync.ts:240] — deferred, follows the story's outcome table and needs a file the server can list but not read (DW-460)
- [x] [Review][Defer] On live pages the worker's 5 s limit covers only the headers, not a body that stalls [travelplan/src/lib/offline/worker/offlineWorker.js:159] — deferred, needs a decision between streaming and buffering (DW-461)

All 15 patches applied 2026-12-17, each with a test that fails without it. Added beyond the Dev Notes: `filesUnavailable` in the bundle (files the plan names but the server cannot read; a stored one stays). Changed behaviour: "Download missing files" says so if the server does not deliver a file; the share sheet falls back to the link after an error that another tap cannot fix.

## Dev Notes

### How it fits together

```
bundle.files (address, kind, size, version)
      │
fileSync ── GET /uploads/… one by one ──► fileStore (one cache per trip)
                                             │            │
                  worker: /uploads/…?offline=1            page: read, then share sheet (iPhone, iPad)
                  <img>, CSS pictures, new tab
```

### The file list

```ts
type OfflineFile = {
  path: string;      // "/uploads/trips/<tripId>/…", without query
  kind: "document" | "photo";
  bytes: number;
  version: string;   // the same string as the ETag of /uploads
};
// TripOfflineBundle:  files?: OfflineFile[]   // missing in copies saved with 17.1
```

- **Sources:** trip picture, day pictures, photos and documents of stays and activities (`media`), and `firstImageUrl` of the bucket list. The bucket list is already `null` for a viewer. Build the list from these finished parts, not with new queries.
- **Only own files:** use `resolveContainedTripMediaPath(tripId, url)` from `uploadPaths.ts`, then `fs.stat`. Skip external addresses (`isExternalMediaUrl`) first. Skip files that are gone, and paths outside the trip; log the latter as the day packet does, without trip contents.
- The stored address must equal its own normalised path and start with `/uploads/trips/<tripId>/`. Skip others: the browser would ask for a different address than the one stored.
- Each path once. If one is both document and photo, it is a document.
- Keep the type optional and do not raise the format version: additive fields do not raise it, and raising it would make all existing copies unreadable.

### Choice and store

```ts
type StoredCopy = {
  bundle: TripOfflineBundle;
  language: Language;
  choice?: { documents: boolean; photos: boolean };  // missing = neither (17.1)
  paused?: "cancelled" | "storage";                  // no automatic download
};
```

- One cache per trip: `travelplan-offline-files-<tripId>`. The emergency worker already deletes everything that starts with `travelplan-offline-`. Key: the path without query.
- Stored response: the bytes, `Content-Type`, `Content-Disposition: inline`, `X-Content-Type-Options: nosniff`, and the version in a header of its own. No `Vary`.
- **Deletions:** `deleteCopy`, `deleteForeignCopies` and `deleteAllCopies` delete the file caches in the same lock. `deleteAllCopies` deletes **all** caches with this prefix, also if the trips cache is missing or cannot be read. `reconcileWorker` also deletes file caches that have no copy.
- As with the trips: look with `caches.has` first, because `caches.open` creates a cache.
- Files need their own change event. If every stored file fired the event of the copies, every screen would read all copies again each time.

### The download (`fileSync`)

1. One run per trip and page. Across tabs, a separate Web Lock per trip with `ifAvailable`. **Never hold the 17.1 lock during a request**, or signing out would wait for a download.
2. Wanted = files of the chosen kinds. Remove stored files that are not wanted. Missing = not stored, or stored in another version.
3. Download one after the other, documents first: `fetch(path, { credentials: "include", cache: "no-store", signal })`. Read the body in pieces, for the progress in bytes. Give up after 30 s **without new data**, not after a total time: 10 MB can take minutes on a weak connection.
4. Accept a file only with status 200, not redirected, and exactly the size from the list. If an `ETag` is present, it must equal the version. A hotel login page also answers 200.
5. Write under the 17.1 lock, only if the copy still exists, belongs to the same account, and its **current** list and choice still contain this file in this version.
6. Outcomes:

| Result | Reaction |
|---|---|
| 404, 500, wrong size or version | skip the file and go on, so one bad file does not block the rest. It counts as missing. Do not ask for it again before the list has been refreshed |
| no connection, 30 s without data, 502, 503, 504, any other status | stop; continue automatically next time |
| 401 | stop; continue after the next sign-in |
| `QuotaExceededError` | stop, `paused: "storage"`, message |
| cancelled | stop, `paused: "cancelled"` |

7. If a refresh replaced the copy during a run, compare once more at the end.
8. `paused` is cleared by "Download missing files" and by confirming the dialog. An automatic run does nothing while it is set.
9. Publish the progress at most four times a second, from a store outside the components, like `saveStates` in `copySync.ts`.

**Start from the keeper:** `OfflineCopyKeeper` has a `running` flag. Do not wait for the download inside it, or no refresh would run for minutes. Start file runs only for the signed-in account, after `claimCopiesForAccount`. `removeAllCopies` and `removeTripCopy` cancel running downloads first.

**Order when saving:** exactly as in 17.1 (`runSave`), then the download. The save is successful once the plan is stored.

**Changing the choice:** write it under the lock, then start a run. If the copy has no `files` (saved with 17.1), refresh it first.

### The worker

An addition to the fetch table of 17.1. Everything not listed stays unhandled:

| Request | Rule |
|---|---|
| `GET /uploads/trips/<id>/…?offline=1` | the stored file at once, without network; if it is not stored, the network |
| the same without `offline=1`, only for `request.destination === "image"` or `mode === "navigate"`, without a `Range` header | network first. The stored file on a rejected fetch, on 502, 503, 504, or after 5 s, the limit only if the file is stored |

- **The app's own downloads must not reach the worker's fallback**, or an old stored file would come back as the "new" one. They have an empty `destination` and are therefore not handled. A test pins this.
- Look the file up in the cache of the trip named in the path: `match(url.pathname, { ignoreVary: true })`. Broken storage counts as "not there".
- Hand the network's answer back unchanged, including 401 and 404.
- `hasCopyFor`, `lastDataFailure` and the shell are not involved. A failed picture says nothing about the next page.

### The trip actions and the dialog

| State | Text | Buttons (first one has `buttonRef`) |
|---|---|---|
| not saved | – | Make available offline |
| plan is being saved | Saving for offline use … | the same, pending |
| files are downloading | date; "{done} of {total} files, {doneSize} of {totalSize}" with `LinearProgress` | Cancel download |
| complete | date | Change documents and photos · Remove offline copy |
| files missing | date; "{count} files are still missing"; for `storage` also the message | Download missing files · Change … · Remove … |

- The progress is not a live region: a screen reader would read every step. Give the bar a name and values; announce only beginning, end and errors (`role="status"`).
- **Numbers in the dialog:** for a saved trip from its copy. Otherwise from one `GET …/offline` when the dialog opens, with a placeholder while loading. Saving then makes its own request as before: `beginFirstSave` must come before the request, and merely looking must leave nothing on the device.
- If that request fails, the dialog shows the known messages (`offline.saveErrorNetwork`, `errors.*`) and *Try again*.
- Format sizes with `Intl.NumberFormat` in the app's language, in MB with one decimal, at least 0.1 MB. There is no such helper yet.

### Opening a document

In `DocChip`, offline, if the file is stored:

- **iPhone and iPad** (`isIosDevice()` from `platform.ts`, to be exported), **PDF:** a `<button>` with the same look and name as the link. On `pointerdown` start reading the file from the cache; on `click` build a `File` and call `navigator.share({ files: [file] })`.
  - File name: `ensureExtension(fileName, documentUrl)`, type from the extension in the address. Without an extension, iOS does not recognise the file.
  - `AbortError`: the user closed the sheet. Show nothing.
  - `NotAllowedError`: keep the file and show *Zum Öffnen noch einmal tippen* / *Tap again to open*. The next tap shares at once, without waiting for anything.
  - Ignore a second tap while the sheet is open, with a ref instead of state.
  - `canShare({ files })` is false or missing: use the link below.
  - The file is gone from the cache: show *Not saved offline*.
- **iPhone and iPad, image [default, D3]:** open it in `FullscreenPhotoViewer` with this single picture. A QR code must be visible at once, and the share sheet was tested only with a PDF.
- **Everywhere else:** `<a target="_blank" rel="noreferrer noopener" href="<path>?offline=1">`. The worker answers it. The shell's click handler already leaves links with `target` alone.

Online the chip must stay an `<a>`: `overlaidContentSx` lets only `a` and `button` through the card's edit overlay. Offline there is no such overlay.

### Component changes

`fileSrc(url: string | null | undefined): string | null` from the context. Online it returns the address unchanged. Offline it returns the address with `offline=1` added (keeping `?v=`, so a replaced picture is not taken from memory), or `null` if the file is not stored. `OfflineShell` loads the stored paths together with the copies before it renders, and again on the files' change event.

Rule for every place: **offline and `null` → exactly what 17.1 shows; otherwise the same `<img>` as online.**

| File | Change |
|---|---|
| `TripsDashboard.tsx:734` | trip picture in the row |
| `TripTimeline.tsx:695`, `:1132` | trip picture (CSS), day rows. Leave out `world-map-placeholder.svg` offline; it is not on the device |
| `TripDayView.tsx:3719` | day picture (CSS) |
| `TripDayView.tsx:5381` | mount `FullscreenPhotoViewer` offline too, outside the block that hides everything else |
| `TripDayPlanItemContent.tsx`, `MiniImageStrip` | if at least one photo of the entry is stored: as online, with a placeholder inside the button for each missing one. If none is stored: as today |
| `FullscreenPhotoViewer.tsx` | resolve each address with `fileSrc`, show the placeholder for a missing one. Do **not** filter the list: the strip hands over an index into the whole list |
| `BucketItemThumbnail.tsx` | small picture |
| `DocChip.tsx` | see above. Not stored: name plus **visible** text "Not saved offline" (in 17.1 only for screen readers) |
| `OfflineMediaPlaceholder.tsx` | new wording; update the comment |

An `<img>` offline also gets an `onError` that switches to the placeholder, because the browser may have removed the file since. `resolveDayImageSrc` and `withImageCacheBuster` stay; `fileSrc` is applied to their result and compares only the path.

Do not change what anyone sees online, apart from the dialog and the trip actions. `TripDayView.tsx` has about 5,500 lines; do not restructure it. Line numbers are those of the current working tree.

### Strings

| Key | de | en |
|---|---|---|
| `offline.dialogTitle` | Offline verfügbar machen | Make available offline |
| `offline.dialogPlan` | Der Reiseplan wird immer gespeichert. Dazu kannst du wählen: | The trip plan is always saved. You can add: |
| `offline.documents` / `offline.photos` | Dokumente / Fotos | Documents / Photos |
| `offline.fileCountOne` | 1 Datei, {size} | 1 file, {size} |
| `offline.fileCount` | {count} Dateien, {size} | {count} files, {size} |
| `offline.noFiles` | Keine Dateien vorhanden | No files |
| `offline.dialogSave` | Speichern | Save |
| `offline.change` | Dokumente und Fotos ändern | Change documents and photos |
| `offline.progress` | {done} von {total} Dateien, {doneSize} von {totalSize} | {done} of {total} files, {doneSize} of {totalSize} |
| `offline.cancelDownload` | Download abbrechen | Cancel download |
| `offline.missingOne` / `offline.missing` | 1 Datei fehlt noch. / {count} Dateien fehlen noch. | 1 file is still missing. / {count} files are still missing. |
| `offline.loadMissing` | Fehlende Dateien laden | Download missing files |
| `offline.filesStorageFull` | Auf diesem Gerät ist nicht genug Platz für alle Dateien. Der Reiseplan ist gespeichert. Du kannst Fotos oder Dokumente abwählen. | There is not enough space on this device for all files. The trip plan is saved. You can leave out photos or documents. |
| `offline.filesComplete` | Alle gewählten Dateien sind gespeichert. | All chosen files are saved. |
| `offline.tapAgain` | Zum Öffnen noch einmal tippen | Tap again to open |
| `offline.fileUnavailable` (changed) | Nicht offline gespeichert | Not saved offline |

Use the existing keys for closing a dialog and for *Try again* (`offline.retry`).

### Security checklist

- The list comes only from parts the role already receives. A test also checks the raw JSON of a viewer for bucket-list paths.
- Sizes are read only inside the trip's own folder, also through symlinks.
- Files are downloaded through `/uploads` with the session. No new way to read a file, no signed addresses.
- No file name, path or trip name is logged, neither in the app nor in the worker.
- The share sheet opens only after the user's tap, and only for that one file.

### Testing

Vitest in `travelplan/test/`, with `memoryCaches.ts` and `offlineFixtures.ts` from 17.1. Extend the fixture with `files`; its trip picture, day picture, `Ticket` and `Voucher` are already there, but the documents' addresses (`/uploads/trips/t/…`) are not inside the fixture's trip and must be corrected. `MemoryCacheStorage.quotaExceeded` fails **every** write; the space test needs a switch that lets the plan through and fails at a later file.

- **Route:** all roles and non-members; sizes and versions equal those of `/uploads` for the same file; a missing file, an external address, a path in another trip, a symlink out of the trip.
- **Download:** every row of the outcome table; order; progress; a run that continues does not fetch stored files; a changed version keeps the old file until the new one is stored; a truncated file is not stored.
- **Races:** sign-out, removal, change of account and change of the choice while a file is on its way, with nothing left behind each time; a refresh during a change keeps the new choice; a second tab.
- **Worker:** run the served source as in `offlineWorker.test.ts`: both rows of the table, the app's download not handled, `Range` not handled, 401 and 404 passed through, no limit for a file that is not stored.
- **Shell:** stored, partly stored and not stored files on every page; the viewer opens the right photo with a missing one before it; `onError`; a 17.1 copy without `files`. Global `fetch` stays a spy: no call except the probe.
- **Documents:** iPhone user agent with PDF and image; `AbortError`, `NotAllowedError` then second tap, no `canShare`, double tap; another device gets the link.
- **Existing tests that change on purpose:** `offlineOnlineSide.test.tsx` (the button opens the dialog; the iPhone hint moved), `offlineShell.test.tsx` (wording "Not available offline"). All other suites stay green **without edits**, above all `uploadsServeRoute`, `tripDocumentsArchiveNames`, `offlineCopyStore`, `tripDayView*` and `tripTimeline*`.

For a local production build see 17.1, "Running a production build locally".

### Decisions made here

- **D1, addition to the architecture.** Winston's text says "`/uploads/*` of saved trips (network first)". With network first alone, every picture in the offline copy would wait up to 5 s on a half-dead connection. `?offline=1` already means "without asking the network" for pages in 17.1; here it gets the same meaning for files. Live pages stay network first, as written.
- **D2.** Documents on bucket-list entries are not downloaded. Online they open only from the entry's dialog, which does not exist offline, so they would use space and be unreachable.
- **D3.** Image documents on iPhone and iPad open full screen in the app instead of in the share sheet. Story 9.1 keeps documents out of the photo viewer so they do not mix with the trip's photos; a single picture does not mix.
- **D4.** Cancelling stays in force until the user continues. Otherwise the download would start again the next time the app is opened, perhaps on mobile data.

### External facts

- Home-screen apps have the same storage limits as Safari. If the limit is reached, Cache Storage rejects with `QuotaExceededError` ([WebKit storage policy](https://webkit.org/?p=14403)). Do not predict free space; react to the error.
- `share()` uses up the tap, `canShare()` does not need one ([User Activation API](https://webkit.org/blog/13862/the-user-activation-api/), [Web Share](https://www.w3.org/TR/web-share/)).

### From the review of 17.1

It found mostly races between tabs and running saves, states that nobody cleared, focus lost when the layout changes, and missing tests. The same places are at risk here: cancel, pause, a second tab, turning an iPad.

### Project Structure Notes

- New: `src/lib/trips/offlineFiles.ts`, `src/lib/offline/fileStore.ts`, `src/lib/offline/fileSync.ts`, `src/components/features/offline/OfflineSaveDialog.tsx`.
- No migration, no new dependency, no new environment variable, no change to `proxy.ts` or nginx.
- Nothing rendered in the shell may use `next/dynamic` or `import()` (17.1, `offlineGuards.test.ts`).

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story 17.2: Tickets and Photos Offline Too]
- [Source: _bmad-output/planning-artifacts/architecture.md#Frontend Architecture, "Offline copy"]
- [Source: _bmad-output/implementation-artifacts/17-1-read-the-trip-offline.md, "iPhone test results", "Copy store", "The worker"]
- [Source: _bmad-output/implementation-artifacts/deferred-work.md, DW-458]
- [Source: travelplan/src/app/uploads/[...path]/route.ts; travelplan/src/lib/trips/uploadPaths.ts]
- [Source: travelplan/src/lib/offline/copyStore.ts, copySync.ts, worker/offlineWorker.js]
- [Source: travelplan/src/components/ui/DocChip.tsx, FullscreenPhotoViewer.tsx, DialogShell.tsx]

## Questions for Tommy

None of these blocks the start. The default applies unless you say otherwise.

1. **Tickets that are images** (D3): full screen in the app on iPhone and iPad. Fine?
2. **Documents on bucket-list entries** (D2): not saved offline. Fine?
3. **The tablet:** iPad or Android? An iPad behaves like the iPhone. On Android the ticket opens in a new tab, which has not been tested anywhere yet.

## Dev Agent Record

### Agent Model Used

Claude Opus 5.5 (claude-opus-5-5)

### Debug Log References

- Full suite: 284 files, 4893 tests passed (before the story: 281 files, 4787 tests). Typecheck clean, lint 0 errors (80 warnings), production build passes.
- Key guards checked by removing them once: the "still wanted" and the account check before a file is written, the second comparison after a run, the choice surviving a refresh. Each removal makes a test fail.
- Browser check: production build in Chromium (1280 px, and 393 px with an iPhone user agent and a simulated share sheet), separate test database and media folder, with a proxy that makes the server slow or takes it down.
  - Passed: save with both options; cancel (nothing continues after a reload); interrupted download continues after a reload; change the choice both ways; with the server down the pictures on list, overview, day and bucket list, the full-screen view, a PDF and an image in a new tab; a removed file shows "Not saved offline", without broken pictures, and is downloaded again once online; stored pictures on a live page after 5.2 s with slow `/uploads`; sign-out during a download leaves no copy and no file.
  - iPhone branch: hint and "Save here anyway" in the dialog, share sheet called with name and type, "Tap again to open" after a refusal, image ticket full screen.

### Completion Notes List

- All tasks done. AC 13 (iPhone and tablet after the deploy) is Tommy's manual check and still open.
- **Defaults used** for the three questions: image tickets open full screen on iPhone and iPad (D3); documents of bucket-list entries are not saved (D2); the type of the tablet is still unknown.
- **Found in the browser check and fixed:** when a stored picture was shown after the 5 s limit, the worker left the slow request running. A few such pictures held the browser's connections to the server, and the next page appeared from the offline copy although the server was fast again. The worker now ends the request (`offlineWorker.js`, `answerLiveFile`), with a test.
- Files the server refuses (404, 500, wrong size or version) are remembered only in the open page. After a reload they are asked for once more.
- A failed connection is shown as an error only for a download the user started. Lack of space is always shown.
- Beyond the modules named in the story: `mediaVersion.ts` (shared ETag), `formatFileSize.ts`, and the small helpers `TripPicture`, `useShareDocument`, `useStoredFiles`, `failureKeys`.
- No new dependency, migration or environment variable.

### File List

**New**

- `travelplan/src/components/features/offline/OfflineSaveDialog.tsx`
- `travelplan/src/components/features/offline/TripPicture.tsx`
- `travelplan/src/components/features/offline/failureKeys.ts`
- `travelplan/src/components/features/offline/useShareDocument.ts`
- `travelplan/src/components/features/offline/useStoredFiles.ts`
- `travelplan/src/lib/offline/fileStore.ts`
- `travelplan/src/lib/offline/fileSync.ts`
- `travelplan/src/lib/offline/formatFileSize.ts`
- `travelplan/src/lib/trips/mediaVersion.ts`
- `travelplan/src/lib/trips/offlineFiles.ts`
- `travelplan/test/offlineFiles.test.ts`
- `travelplan/test/offlineShellFiles.test.tsx`
- `travelplan/test/tripOfflineFiles.test.ts`

**Modified**

- `_bmad-output/implementation-artifacts/17-2-tickets-and-photos-offline-too.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/deferred-work.md`
- `_bmad-output/planning-artifacts/architecture.md`
- `_bmad-output/planning-artifacts/ux-designs/ux-TravelPlan-2026-07-27/EXPERIENCE.md`
- `docs/deployment-guide.md`
- `travelplan/src/app/api/trips/[id]/offline/route.ts`
- `travelplan/src/app/sw.js/route.ts`
- `travelplan/src/app/uploads/[...path]/route.ts`
- `travelplan/src/components/features/offline/OfflineCopyKeeper.tsx`
- `travelplan/src/components/features/offline/OfflineMediaPlaceholder.tsx`
- `travelplan/src/components/features/offline/OfflineShell.tsx`
- `travelplan/src/components/features/offline/OfflineTripAction.tsx`
- `travelplan/src/components/features/offline/TripReadProvider.tsx`
- `travelplan/src/components/features/offline/useTripCopies.ts`
- `travelplan/src/components/features/trips/BucketItemThumbnail.tsx`
- `travelplan/src/components/features/trips/TripDayPlanItemContent.tsx`
- `travelplan/src/components/features/trips/TripDayView.tsx`
- `travelplan/src/components/features/trips/TripTimeline.tsx`
- `travelplan/src/components/features/trips/TripsDashboard.tsx`
- `travelplan/src/components/HeaderMenu.tsx`
- `travelplan/src/components/ui/DocChip.tsx`
- `travelplan/src/components/ui/FullscreenPhotoViewer.tsx`
- `travelplan/src/i18n/de.ts`
- `travelplan/src/i18n/en.ts`
- `travelplan/src/lib/offline/config.ts`
- `travelplan/src/lib/offline/copyStore.ts`
- `travelplan/src/lib/offline/copySync.ts`
- `travelplan/src/lib/offline/platform.ts`
- `travelplan/src/lib/offline/tripBundle.ts`
- `travelplan/src/lib/offline/worker/offlineWorker.js`
- `travelplan/src/lib/trips/documentUploads.ts`
- `travelplan/src/lib/trips/tripDocumentsArchive.ts`
- `travelplan/test/helpers/memoryCaches.ts`
- `travelplan/test/helpers/offlineFixtures.ts`
- `travelplan/test/offlineMounting.test.tsx`
- `travelplan/test/offlineOnlineSide.test.tsx`
- `travelplan/test/offlineShell.test.tsx`
- `travelplan/test/offlineWorker.test.ts`

## Change Log

| Date | Change |
|---|---|
| 2026-12-17 | Story 17.2 implemented: documents and photos of a saved trip on the device, with choice, progress, cancel and continue. Status: review. AC 13 follows the deploy |
| 2026-12-17 | Code review: 1 decision, 15 patches applied, 2 deferred (DW-460, DW-461), 9 dismissed. 284 files / 4916 tests green, typecheck and lint without errors, production build. Not repeated after the patches: the browser check. Status: done; AC 13 (Tommy's devices) follows the deploy |
