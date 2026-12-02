---
baseline_commit: a493384
---

# Story 9.4: Every Document of the Trip in One ZIP

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a traveller who wants a backup of the whole trip,
I want to download every document attached to the trip as one ZIP, with a folder per day,
so that I have all tickets and confirmations offline as original files, even without the app or a signal.

*FRs covered: FR61 (added 2026-12-02). Depends on 9.1 (documents), 9.2 (containment, timeline order), 14.1 (parked activities have no day): all done. Source: `epics.md` → Epic 9 / Story 9.4; `sprint-change-proposal-2026-12-02-trip-documents-zip.md` (approved by Tommy 2026-12-02, all **[default]** points included). Tommy's rulings: documents only (no photos, no day plan); a separate bucket-list folder; every role with read access may download; Story 9.4, not a new epic.*

## Read this first: four places where the story differs from the proposal

These come from reading the code, not the epic. Each one would have shipped wrong if the epic text were followed literally.

1. **No new dependency.** The proposal names `archiver` as the default ZIP writer. The repo already has one: `src/lib/trips/zipArchive.ts` (`createZipStream`). It is STORE-only, sets the UTF-8 name flag (bit 11) on every entry, holds one member in memory at a time, and refuses bad names. That is exactly what AC2 asks for. The trip export already streams through it. The proposal allowed "an equivalent", and this one needs no `npm audit` and was written for this reason (see its docblock). **Use `createZipStream`. Do not add `archiver`, `yazl` or anything else.** Record the reason in the Completion Notes.
2. **"No size limit" has a hard ceiling in the format.** `createZipStream` writes classic ZIP with no ZIP64: at most 65,535 entries and every offset below 4 GiB. If either is exceeded it **throws in the middle of the stream**, after the 200 headers are sent, and the user gets a broken file. So the route adds up the file sizes in a pre-pass (Task 3) and refuses up front with `413 archive_too_large` when the archive could not be written. That is a format limit, not a policy limit. At 10 MB per document it needs over 400 maximum-size documents, so Tommy will not reach it. But it has to fail cleanly, not in the middle of the download.
3. **Viewers cannot see the trip controls card today.** `tripControlsCard` in `TripTimeline.tsx` (~line 618) renders only for `canEditPlanning` (owner + contributor). `tripTimelineRoles.test.tsx:692` pins "renders no trip-controls card at all for a viewer". AC1 requires the ZIP action for viewers. So the card must render for every role that has the trip open. For a viewer it shows only the ZIP button. That test has to be **rewritten, not deleted**: the empty-card guard it protects still holds, because the viewer's card is no longer empty.
4. **A missing file must be found before the stream starts.** `createZipStream` reads a `{ kind: "file" }` source with a bare `fs.readFile` inside `pull()`. A missing file at that point throws mid-stream, so the archive is truncated. AC6 wants a MISSING text in its place instead. Entry names must also be final and unique before the stream starts, because `createZipStream` checks duplicates up front. So the route **resolves, checks containment for, and `stat`s every document before the first byte** (Task 3). Only files that passed that check become `file` entries. The rest become `buffer` entries with the MISSING text.

## Acceptance Criteria

1. **The action, for every role.** The trip overview offers *Alle Dokumente (ZIP)* / *All documents (ZIP)* in the trip controls card next to the existing trip actions, for owner, contributor **and viewer**. While the download is in progress the button shows a spinner, is `disabled` and `aria-busy`, keeps its accessible name, and cannot be triggered twice. For a viewer the card holds only this button. It is never empty.

2. **The route.** `GET /api/trips/[id]/documents/archive` guards with `requireSession` → route params → `hasTripReadAccess` (404 `not_found` for anyone else). `proxy.ts` keeps its session gate in front. On success it answers `200`. The headers are `Content-Type: application/zip`, `Cache-Control: no-store`, and `Content-Disposition: attachment; filename="<ascii>"; filename*=UTF-8''<percent-encoded>` (RFC 5987/6266). The UTF-8 name is `<Trip name> – Dokumente.zip` / `<Trip name> – Documents.zip`. The ASCII fallback is `<toSafeSlug(trip name)>-dokumente.zip` / `-documents.zip`. There is no `Content-Length`. The body is **streamed** through `createZipStream`: one document in memory at a time, files stored (no compression), every entry name flagged UTF-8. There is no policy limit on the number of documents or the total size. See AC8 for the format limit.

3. **Layout.** Every entry sits under one top-level folder named after the trip (cleaned per AC5). Inside it:
   - one folder per day **that has at least one document**, named `<NN> – <YYYY-MM-DD> <weekday>`, e.g. `03 – 2026-12-05 Sa` / `03 – 2026-12-05 Sat`. NN is `dayIndex`, zero-padded to `max(2, digits of the trip's highest dayIndex)`, so the folders sort in trip order. The weekday is the short weekday in the UI language, computed in **UTC**, **with no trailing dot**. Note that `de-DE` `Intl` short weekdays come out as `Sa.`.
   - one folder `Bucket-Liste` / `Bucket list` for documents on parked activities (`DayPlanItem.tripDayId = null`), **only if** there are any.
   - no folder for a day without documents, and no empty directory entries. Folders exist only as path prefixes of file entries.
   - Entry order inside the archive: day folders by `dayIndex`, then the bucket-list folder.

4. **Content and naming of a day folder.**
   - It holds the documents of that day's activities, then the documents of **that day's own stay** (`TripDay.accommodation`, the night of that day). The previous night's stay is **not** repeated. This differs from the day packet, whose timeline starts with `previousStay`. Activities come in the day's order (`compareDayPlanItemsByOrder`). Each entry's documents come by `sortOrder`, then `createdAt`. This is the packet's order with `previousStay` removed.
   - Each file is named `<NN> <HH-MM> <Entry> – <file name>`, where:
     - NN is the 1-based position of the file in the folder, two digits (or more if a folder holds ≥ 100 files).
     - `HH-MM` is the activity's `fromTime`, or the stay's `checkInTime`, with `:` replaced by `-`. Both are `"HH:MM"` strings. If there is none, the part is left out together with its space.
     - `<Entry>` is the activity title, with the packet's fallback chain: title → truncated body text → `trips.dayPrint.planItemFallback` with `{position}`. Here `{position}` is the 1-based position of the activity among **that day's activities** (see Dev Notes for why this differs from the packet's number). For the stay, `<Entry>` is `stay.name`.
     - `<file name>` is the stored `fileName`. If it does not already end with the extension of the stored file (taken from `documentUrl` with `documentUrlExtension`, case-insensitive), that extension is appended.
   - Bucket-list files are named `<Entry> – <file name>`. Entries are sorted by label (`Intl.Collator(language, { sensitivity: "base", numeric: true })`), then `createdAt`, then `id`. Documents within an entry are sorted by `sortOrder`.

5. **Clean names.** For every folder and file name segment:
   - `/ \ : * ? " < > |` and control characters (U+0000–U+001F, U+007F) are replaced by `_`.
   - leading and trailing dots and spaces are removed.
   - the result is NFC-normalised. Umlauts are **kept**: `München` stays `München`.
   - the segment is cut to 120 characters (code points, not UTF-16 units, so no lone surrogate is left) and **keeps its extension**.
   - Windows reserved base names (`CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9`, case-insensitive, with or without extension) get `_` appended to the base name.
   - a segment that is empty after cleaning becomes `_`.
   - no entry name contains a `..` segment, starts with `/`, or contains a drive letter (`C:` is impossible once `:` is replaced).
   - two names in the same folder that are equal **case-insensitively and after NFC** (macOS and Windows file systems are case-insensitive) get ` (2)`, ` (3)`, … before the extension. Collisions are resolved *after* cutting, and the suffix still fits within 120.

6. **A document that cannot be included.** If a document's file is missing, unreadable or not a regular file, or its path leaves the trip's upload root (the containment described below), the ZIP is still delivered. In its place there is a UTF-8 text file `<same name> – FEHLT.txt` / `<same name> – MISSING.txt`. `<same name>` is the cleaned name from AC4 including its original extension, and is cut so that the suffix survives. Its text says, in the UI language, which document (entry and file name) could not be included and that the original is still in the app. The server logs it once per document, like the packet does (`tripId`, `documentUrl`, reason), and **never logs the file content**. The containment is the one used by the packet: lexical check against `getTripUploadDir(tripId)` with a trailing separator, then `realpath` against the realpath'd root. It is **extracted from `buildDayPacket` into one shared helper that both use**. `dayPacket.ts` keeps no copy.

7. **No documents.** If the trip has no documents at all (days and bucket list), the route answers `404` with error code `no_documents`. It does not stream an empty ZIP. The client shows *Diese Reise hat noch keine Dokumente.* / *This trip has no documents yet.* next to the button. A trip whose every document is missing still has documents: it gets a ZIP of MISSING texts, not a 404.

8. **Format limit.** If the archive would need ZIP64 (more than 65,535 entries, or file sizes from the pre-pass plus headers and central directory reaching 4 GiB), the route answers `413 archive_too_large` **before** streaming. The client shows a sentence in both languages saying the trip has too many documents for one ZIP. Any error that still happens mid-stream (a file deleted or grown between pre-pass and read) is logged by the route. The client's `blob()` rejects and it shows the generic error.

9. **Language.** Folder names, the ZIP name, the bucket-list folder name, the activity fallback, the weekday and the MISSING texts follow the `lang` cookie through **one** `getRequestI18n(request)` call. Every new string is in both `en.ts` and `de.ts`. Error codes and `apiError` messages stay English.

10. **Tests.** Route tests cover the following, and unpack the ZIP with `test/helpers/zipReader` to check entry names **and bytes**, with no network:
    - 401
    - non-member 404
    - viewer and contributor allowed
    - `no_documents` 404
    - the folder layout across several days, including a day without documents (no folder) and the bucket list
    - order and numbering within a day
    - the stay on its own day only
    - name cleaning: umlauts kept, `/`, `..`, `CON`, a 300-character name, case-only duplicates
    - a missing file becoming a MISSING text
    - a path outside the trip root (sibling trip, `..` in `documentUrl`, symlink out) refused and turned into a MISSING text
    - German names from the cookie
    - `413` when the pre-pass exceeds the limit (inject a low limit, see Task 3)

    `tripDayDocumentPacketRoute.test.ts` and the day-email tests pass **unmodified**, which proves the containment extraction changed nothing. `tripTimelineRoles.test.tsx` covers the button for all three roles and the pending state.

11. **Production (Tommy, manual).** A real trip's ZIP downloads from `https://plan.dreyer-travels.de` and opens on the Mac (Finder) and on the iPhone (Files app). Umlauts are correct and every document opens offline in airplane mode.

**Out of scope:** photos and day pictures; the day plan as a file; compression; a policy size limit; a ZIP per day; download through the connector (Epic 15); automatic or scheduled backups; restoring documents from the ZIP (FR34 stays JSON only); ZIP64.

## Tasks / Subtasks

- [x] **Task 1: Extract the shared containment helper** (AC: 6, 10)
  - [x] Add `resolveContainedTripMediaPath(tripId, storedUrl)` to `src/lib/trips/uploadPaths.ts`, next to `resolveStoredMediaPath` and `isSafeMediaSegment`. Move the body of `readDocument`'s containment from `dayPacket.ts:87-115` **unchanged in behaviour**:
    - `tripRoot = path.resolve(getTripUploadDir(tripId))`
    - `tripRootReal = realpath(tripRoot).catch(() => tripRoot)`
    - lexical `startsWith(tripRoot + sep)`
    - `fs.realpath(requested)` (throws `ENOENT` for a missing file)
    - realpath `startsWith(tripRootReal + sep)`

    Return the real path. Throw an `Error` (message as today) on escape. Let the caller decide about logging: pass an `onEscape` callback, or a typed error class such as `MediaContainmentError`, so the packet still logs exactly its two lines (`document path escaped…` / `symlink target escaped…`) with `logPrefix`.
  - [x] The helper may realpath the root once per call. The archive route calls it once per document, which is cheap. If you would rather hoist the root, return a resolver from a `createTripMediaResolver(tripId)` factory. Either shape works, as long as there is **one** implementation.
  - [x] Rewire `buildDayPacket`'s `readDocument` to `fs.readFile(await resolveContainedTripMediaPath(...))`. Update the docblock: the containment now lives in `uploadPaths.ts` and is shared with the trip documents archive.
  - [x] Add direct unit tests for the helper in `test/uploadPaths.test.ts` (or the closest existing file): the happy path, a sibling `<id>-evil` directory, `..` in the URL, a symlink pointing outside, a missing file (`ENOENT`), and the root itself being a symlink (the macOS `/private` case).

- [x] **Task 2: Repository read** (AC: 3, 4, 7)
  - [x] In `src/lib/repositories/tripRepo.ts`, add `getTripDocumentsArchiveSource(tripId)`. Access is checked by the route, as `getTripExportForUser` does, so this function does no access check. Use one or two Prisma queries, never one per day:
    - the `trip` (`id`, `name`, `updatedAt`)
    - its `days` (`id`, `date`, `dayIndex`, ordered by `dayIndex`) with `accommodation { id, name, checkInTime, documents { documentUrl, fileName, sortOrder, createdAt } }` and `dayPlanItems { id, title, fromTime, contentJson, sortOrder, createdAt, documents {…} }`
    - and separately `dayPlanItem.findMany({ where: { tripId, tripDayId: null } })` with documents for the bucket list.

    Order documents by `[sortOrder, createdAt]` in the query. Filter to rows that have documents in TypeScript, or with a `documents: { some: {} }` where clause. Do not pull `images`, segments, payments or the map: they are not needed.
  - [x] Note: `grep` without `-a` returns **nothing** on `tripRepo.ts` (`file` detects it as data/"Java source"). Use `grep -a` or the Read tool.

- [x] **Task 3: Archive builder `src/lib/trips/tripDocumentsArchive.ts`** (AC: 3–9)
  - [x] Pure naming module, testable without disk: `cleanArchiveSegment(raw, { maxLength = 120 })`, `dedupeInFolder(names)`, `dayFolderName(day, totalDigits, language)`, `ensureExtension(fileName, documentUrl)`, `missingName(name, t)`. Export these for `test/tripDocumentsArchiveNames.test.ts`.
  - [x] `planTripDocumentsArchive({ source, language, t })` → `{ rootFolder, items: Array<{ folder, name, documentUrl, entryLabel, fileName }> }` in archive order. It decides order, labels and final, deduplicated names. Use `getPrintEntryLabel` from `printDocuments.ts` for the activity label, passing a synthetic `{ kind: "planItem", item }` / `{ kind: "currentStay", stay }` entry and `index = activityPosition - 1`, so the wording and the body-text truncation come from the one existing rule. **Do not write a second label function.**
  - [x] `prepareTripDocumentsArchive(...)`, the pre-pass, async. For each item:
    - `real = await resolveContainedTripMediaPath(tripId, documentUrl)`
    - `stat = await fs.stat(real)`, requiring `stat.isFile()`
    - `await fs.access(real, fs.constants.R_OK)`.

    On any failure, log `{ tripId, documentUrl, reason }` with prefix `documents archive GET` and replace the item with a buffer entry `<name> – FEHLT.txt` / `– MISSING.txt` carrying the localised text. Dedupe **after** substituting MISSING names, because a MISSING name can collide too. Sum `stat.size` plus per-entry overhead (30 + name bytes for the local header, 46 + name bytes in the central directory, 22 for the end record). If the sum is `>= 0xFFFFFFFF` or the entry count is `> 0xFFFF`, return `{ kind: "tooLarge" }`. Let tests inject the byte ceiling (an optional `limits` parameter defaulting to the format constants). Export those constants from `zipArchive.ts` rather than retyping them.
  - [x] Process documents sequentially, or with a small bounded concurrency. Do not fire hundreds of `realpath`/`stat` calls at once with `Promise.all`.
  - [x] Return `{ kind: "empty" } | { kind: "tooLarge" } | { kind: "ready"; entries: ZipEntry[]; downloadName: string; asciiName: string }`. `entries` are `{ kind: "file", path: real }` for good documents and `{ kind: "buffer" }` for MISSING texts. Every name is `${rootFolder}/${folder}/${name}`.

- [x] **Task 4: Route `src/app/api/trips/[id]/documents/archive/route.ts`** (AC: 2, 6–9)
  - [x] `export const runtime = "nodejs"`. Guard chain: `requireSession` → `const { id: tripId } = await context.params; if (!tripId) → 404` → `hasTripReadAccess(userId, tripId)` → 404 `not_found` "Trip not found". Trip-level routes take the id this way, with no Zod schema; see `packing-items/copy/route.ts:22-35`. **Not** `refuseUnlessTripWriter`: that is the gate of the export and copy routes, and it would refuse the viewer with a 403. The read check and the 404 come from the packet route.
  - [x] Call `getRequestI18n(request)` **once** to get `language` and `t`.
  - [x] `empty` → `fail(apiError("no_documents", "This trip has no documents"), 404)`. `tooLarge` → `fail(apiError("archive_too_large", …), 413)`. `ready` → `new Response(createZipStream(entries, new Date(trip.updatedAt)), { status: 200, headers })`. Use `trip.updatedAt` and not `new Date()`, to keep the convention in `zipArchive.ts`'s docblock.
  - [x] Build `Content-Disposition` with a small helper, e.g. `contentDispositionAttachment(utf8Name, asciiFallback)` in `src/lib/http/`. Percent-encode with `encodeURIComponent` and additionally escape `'()*` (RFC 5987 `attr-char`). The en dash `–` is only in `filename*`. The ASCII `filename` is the slug.
  - [x] Wrap everything up to the `Response` in `try/catch` → log + 500 `server_error`, as the packet route does. To log a stream that fails after the headers are sent, wrap the `ReadableStream`: pipe through a `TransformStream`, or wrap `pull` and catch to `console.error` and rethrow. Otherwise a mid-stream failure is silent on the server.

- [x] **Task 5: Client: button in `TripTimeline.tsx`** (AC: 1, 7, 8)
  - [x] Render `tripControlsCard` when `canTripAccessRoleRead(detail?.trip.accessRole)` is true (`src/lib/auth/tripAccessRole.ts:31`): owner, contributor, viewer. **Do not** render it for "detail is loaded": DW-243 requires an absent or unknown `accessRole` to grant nothing. The roleless case at `tripTimelineRoles.test.tsx:~405-432` ("no empty card left holding none of them", `controlsCards()` length 0) must stay green **unchanged**, and the ZIP button must be absent there too. Gate the ZIP button itself on the same predicate. Keep Edit/Delete/Export behind their existing gates. Add the new button **after** Export. Update the comments above the card. The "empty-card guard" reasoning now reads: the card is never empty, because every role gets the ZIP button.
  - [x] Own state: `isDownloadingDocuments` and `documentsArchiveErrorKey`. Do not reuse the export's state: an export error must not show up as a ZIP error, or the other way round. Show the error `Alert` under the row, as the export does. You can share the slot if only one error shows at a time, but clear both when either action starts.
  - [x] Handler: copy `handleExport`'s shape:
    - `fetch(`/api/trips/${tripId}/documents/archive`, { credentials: "include", cache: "no-store" })`
    - on `!ok`, map `unauthorized` → `errors.unauthorized`, `not_found` → `trips.detail.notFoundBody`, `no_documents` → `trips.documentsArchive.empty`, `archive_too_large` → `trips.documentsArchive.tooLarge`, `server_error` → `errors.server`, anything else → `trips.documentsArchive.error`
    - on success, `triggerBlobDownload(await response.blob(), extractAttachmentFilename(...) ?? fallback)`.

    Guard re-entry with an early `if (isDownloadingDocuments) return;` as well as `disabled`.
  - [x] DW-107 focus restore: add `"documents"` to `lastFocusedControlRef`'s union and a `documentsArchiveButtonRef` to `refByControl`.
  - [x] Button: `variant="outlined"`, the same `aria-label` / `aria-busy` / spinner / `minWidth` pattern as Export (pick a `minWidth` that fits the longer German label without reflow, ~190). No `color`, `size` or `startIcon` (Epic 7 treatment from `theme.ts`).
  - [x] `src/lib/browser/blobDownload.ts`: the `filename*` branch is now live. Update its comment ("neither route can currently emit it") so it no longer says the branch never runs. Add a unit test that decodes `filename*=UTF-8''M%C3%BCnchen%20%E2%80%93%20Dokumente.zip` to `München – Dokumente.zip`.

- [x] **Task 6: i18n** (AC: 1, 3, 6–9)
  - [x] Flat keys in `src/i18n/en.ts` **and** `src/i18n/de.ts`. Suggested:
    - `trips.documentsArchive.open` (*All documents (ZIP)* / *Alle Dokumente (ZIP)*)
    - `trips.documentsArchive.empty` (*This trip has no documents yet.* / *Diese Reise hat noch keine Dokumente.*)
    - `trips.documentsArchive.tooLarge`
    - `trips.documentsArchive.error`
    - `trips.documentsArchive.fileSuffix` (*Documents* / *Dokumente*)
    - `trips.documentsArchive.bucketFolder` (*Bucket list* / *Bucket-Liste*)
    - `trips.documentsArchive.missingSuffix` (*MISSING* / *FEHLT*)
    - `trips.documentsArchive.missingBody`, with `{entry}` and `{fileName}`, e.g. *"{fileName}" ({entry}) could not be included in this archive. The original is still attached in TravelPlan.*

    Use `formatMessage` for interpolation. The weekday comes from `Intl.DateTimeFormat(language === "de" ? "de-DE" : "en-US", { weekday: "short", timeZone: "UTC" })`, with a trailing `.` stripped.

- [x] **Task 7: Tests** (AC: 10)
  - [x] `test/tripDocumentsArchiveRoute.test.ts`: follow `tripExportRoute.test.ts` and `tripDayDocumentPacketRoute.test.ts` for setup (`createSessionJwt`, `routeContext`, `writeUploadFile`, `pdfBytes`, `readZipEntryMap`). Seed real `trip_members` rows for viewer/contributor. Set the `lang=de` cookie on the `NextRequest` for the German case. For the symlink case, create the link inside the trip's directory pointing into a sibling trip's file.
  - [x] `test/tripDocumentsArchiveNames.test.ts`: the pure naming rules (AC5 table, weekday dot, padding at 9/10/100 days, extension appending, collisions after cutting, MISSING name length).
  - [x] `test/tripTimelineRoles.test.tsx`: rewrite `:692` to say a viewer gets a card that contains **only** *All documents (ZIP)*. Add cases for owner and contributor showing the button. Add a pending case: the button is disabled and `aria-busy` while the fetch is pending, and a second click issues no second fetch. Add the `no_documents` → sentence case. Find **every** viewer case that asserts `controlsCards()` has length 0, desktop and phone width (Story 6.14 split them), and update each one. The **roleless** case (DW-243, ~`:405-432`) stays unchanged: still no card. Add an assertion there that the ZIP button is absent.
  - [x] Gates: `npm test` green, `npm run typecheck` (no new src errors), `npm run lint` at baseline, `npm run audit:check` unchanged (no new dependency), `npm run build` ok.

- [x] **Task 8: Docs and ledger**
  - [x] `architecture.md`: the 4.4 note is already applied. Correct it to say the writer is the in-house `createZipStream`, not a new dependency.
  - [x] Log any deferred follow-ups as DW entries in `deferred-work.md` (e.g. the browser holding the whole blob, see Dev Notes).

### Review Findings

- [x] [Review][Patch] Bucket-list fallback number counts only parked activities with documents. Tommy's ruling (2026-12-02): same rule as days. Load all parked activities and number untitled ones by creation order among all of them [travelplan/src/lib/repositories/tripRepo.ts, travelplan/src/lib/trips/tripDocumentsArchive.ts:341-353]
- [x] [Review][Patch] A `MEDIA_STORAGE_ROOT` config error is swallowed per document: `getMediaRoot()` throws inside `checkReadableFile`, the pre-pass catches it, and the route answers 200 with a ZIP of MISSING texts — the route comment promises a 500. Call `getMediaRoot()` once before the loop [travelplan/src/lib/trips/tripDocumentsArchive.ts:447]
- [x] [Review][Patch] A lone UTF-16 surrogate in the trip name makes `encodeURIComponent` throw `URIError` → every ZIP request for that trip answers 500. Make the name well-formed first [travelplan/src/lib/http/contentDisposition.ts:12]
- [x] [Review][Patch] Reserved Windows name `_` is inserted after the cut, so a 120-code-point segment starting `con.` becomes 121 [travelplan/src/lib/trips/tripDocumentsArchive.ts:96-100]
- [x] [Review][Patch] Size pre-pass re-derives `createZipStream`'s layout by hand with no test tying them together; add a test that the estimate equals the streamed archive's byte length [travelplan/src/lib/trips/tripDocumentsArchive.ts:496-506]
- [x] [Review][Patch] `ZIP_FORMAT_LIMITS` is an exported mutable object the route test mutates; Task 3 asked for the `limits` parameter. Freeze it and lower the limit in the test via the parameter (e.g. `vi.mock` wrapping `prepareTripDocumentsArchive`) [travelplan/src/lib/trips/tripDocumentsArchive.ts:386]
- [x] [Review][Patch] Re-entry guard reads `isDownloadingDocuments` from the render closure and no test reaches it (the test only clicks the already-disabled button); use a ref so a second call in the same render is also refused, and test it [travelplan/src/components/features/trips/TripTimeline.tsx]
- [x] [Review][Patch] `toSafeSlug.ts` docblock still says no route sends `filename*=UTF-8''…`; this route does [travelplan/src/lib/trips/toSafeSlug.ts:9-12]
- [x] [Review][Patch] `getTripDocumentsArchiveSource` docblock says a day's activities pull "only id, title, times and order", but `contentJson` is selected too (needed for the body-text label) [travelplan/src/lib/repositories/tripRepo.ts]
- [x] [Review][Patch] AC10 "the stay on its own day only" is proven only indirectly; add a case where two consecutive days each have a stay with a document and assert day 2's folder holds only day 2's stay [travelplan/test/tripDocumentsArchiveRoute.test.ts]
- [x] [Review][Defer] Joined entry path can exceed Windows MAX_PATH (root 120 + day + file 120 + extraction folder) [travelplan/src/lib/trips/tripDocumentsArchive.ts:490] — deferred, AC5 caps segments only (DW-456)
- [x] [Review][Defer] Exactly 65,535 entries passes both the pre-pass and `createZipStream`, but 0xFFFF in the end record is the ZIP64 sentinel for some readers [travelplan/src/lib/trips/zipArchive.ts:175] — deferred, pre-existing writer boundary (DW-457)

## Dev Notes

### What exists and what to reuse

| Need | Use | Where |
|---|---|---|
| Streaming STORE ZIP, UTF-8 names | `createZipStream`, `ZipEntry` | `src/lib/trips/zipArchive.ts` |
| Read the ZIP back in tests | `readZipArchive`, `readZipEntryMap`, `readZipEntryNames` | `test/helpers/zipReader.ts` |
| Per-trip containment | extract from `buildDayPacket` | `src/lib/trips/dayPacket.ts:83-115` |
| Stored URL → disk path | `resolveStoredMediaPath`, `getTripUploadDir` | `src/lib/trips/uploadPaths.ts` |
| Entry label (title → body → fallback) | `getPrintEntryLabel` | `src/lib/trips/printDocuments.ts` |
| Day order of activities | `compareDayPlanItemsByOrder` | `src/lib/trips/dayPlanItemOrder.ts:100` |
| Extension from URL | `documentUrlExtension` | `src/lib/trips/documentUploads.ts:57` |
| Language + `t` from cookie | `getRequestI18n` | `src/i18n/request.ts` |
| Guard chain, error shape, logging | packet route | `src/app/api/trips/[id]/days/[dayId]/documents/packet/route.ts` |
| Blob download + filename header | `triggerBlobDownload`, `extractAttachmentFilename` | `src/lib/browser/blobDownload.ts` |
| Trip action button pattern | `handleExport` + Export button | `TripTimeline.tsx:531-584`, `:667-690` |
| ASCII slug | `toSafeSlug` | `src/lib/trips/toSafeSlug.ts` |

### Current state of the files this story changes

- **`dayPacket.ts`**: `buildDayPacket` collects documents via `collectTimelineDocuments` and checks the 60-document cap. It defines `readDocument` with the 2-layer containment and builds the PDF with per-document degradation (`onDegraded` logs). **Change:** only the containment moves out. Logs, messages, the cap and order stay byte-identical. The proof is that `tripDayDocumentPacketRoute.test.ts`, `documentPacketPdf.test.ts` and the day-email tests pass unmodified.
- **`TripTimeline.tsx`**: the trip controls card (Edit / Delete / Export) renders only for `canEditPlanning`. It mounts in one of two tree positions (`isTwoColumnLayout`, DW-107 focus restore). Export uses fetch + blob, its own error slot holding a **key** (resolved at render so a language switch re-renders it), and a spinner with `aria-label`. **Change:** the card renders for viewers too, and gains one button. **Preserve:** viewers still get no Edit/Delete/Export, DW-107 focus restore, the single card instance (never two copies), and the error-key-not-sentence pattern.
- **`blobDownload.ts`**: only the comment changes, plus a test. The parsing already prefers `filename*`.
- **`uploadPaths.ts`**: gains the helper. Do not touch `isSafeMediaSegment` or the media route's layers. The media route `src/app/uploads/[...path]/route.ts` contains against the uploads root, not a trip root, and keeps its own code.

### Decisions this story makes (and why)

- **Stay on its own day only.** Ruling from the proposal (John's default, approved). The day packet repeats yesterday's stay because the sheet is about *the day*. The archive is a backup: every file exactly once.
- **Activity fallback number.** The packet's `{position}` is the *timeline* index (it counts `previousStay` and travel legs), so on day 3 an untitled activity may be "Activity 3" in the packet and "Activity 2" here. The archive has no legs and no previous stay, so it uses the activity's position among the day's activities. The wording key is the same. The number is the one that makes sense inside the folder. If Tommy wants the packet's number exactly, the alternative is to call `getTripDayPrintPayloadForUser` per day (4 queries per day). That was rejected for cost.
- **Folder = `TripDay.dayIndex`, not a recount.** Day numbers match the day view's "Day N".
- **Pre-pass `stat` + `access`, then stream.** This catches missing, unreadable and escaped files before any byte is sent, so names are final and the ZIP64 check is possible. The remaining race (a file removed between pre-pass and read) errors the stream. That is logged, the client shows the generic error, and a retry works. This is accepted rather than adding a fallback source kind to `createZipStream`.
- **Client holds the ZIP as a blob.** The trade-off is the same as Export's (see the comment at `TripTimeline.tsx:515-527`, which itself names "hundreds of megabytes" as the ceiling to revisit). A typical trip's documents are tens of MB. A plain `<a href download>` would stream to disk but cannot show `no_documents` and would save a JSON envelope as a file. So it is fetch + blob, as the AC's pending state implies. Record a DW entry if the production check (AC11) on the iPhone shows strain.
- **No `X-Accel-Buffering` header.** Nginx's default buffering spools to a temp file and does not break the download. The production check (AC11) is the test. Revisit only if it fails.

### Security checklist

- Read access only (`hasTripReadAccess`). 404 for non-members, never 403.
- Containment per **trip**, not per uploads root: a hand-corrupted `documentUrl` pointing at another trip's file must not be served.
- Entry names are built only from cleaned user strings (trip name, titles, file names), **never** from stored paths. `createZipStream`'s `assertUsableName` is a second net, not the first.
- No CSRF on this GET (house rule: CSRF only in mutating handlers).
- `Cache-Control: no-store`: tickets carry names and booking codes.
- Log URLs and reasons, never file contents.

### Testing standards

Vitest. Route tests call the exported `GET` directly with a `NextRequest`. The media root is the suite's temp dir, which on macOS is under a `/private` symlink: that is why the root is realpath'd. Pin layouts with `setViewportWidth` in timeline tests (Story 6.14). Prior suites run ~260 files. Use the full `npm test` before handing over.

### Previous story intelligence (Epic 9 and recent work)

- 9.2: the `not_found` code is mapped by the client to "trip not found", hence a dedicated `no_documents`. `DAY_MENU_ITEM_SX` is not relevant here (no menu). Name every degraded document in the logs.
- 9.3 / DW-230: one `getRequestI18n` call per request. Language-dependent artefacts must be testable via the cookie on `NextRequest`.
- DW-414: awaited builds can hit the proxy timeout. Streaming avoids that, because bytes flow from the first file.
- 8.3: media lives under `MEDIA_STORAGE_ROOT` (`var/` by default). `getMediaRoot()` throws in production if it is unset, and that lands in the route's 500 catch, which logs.
- Recent commits (16-x) follow the pattern: route + repo + i18n in both dictionaries + route test + component test, then a review that logs DW entries.

### Project Structure Notes

- New: `src/app/api/trips/[id]/documents/archive/route.ts`, `src/lib/trips/tripDocumentsArchive.ts`, an optional `src/lib/http/contentDisposition.ts`, `test/tripDocumentsArchiveRoute.test.ts`, `test/tripDocumentsArchiveNames.test.ts`.
- Changed: `src/lib/trips/uploadPaths.ts`, `src/lib/trips/dayPacket.ts`, `src/lib/trips/zipArchive.ts` (export the limit constants only), `src/lib/repositories/tripRepo.ts`, `src/components/features/trips/TripTimeline.tsx`, `src/lib/browser/blobDownload.ts` (comment), `src/i18n/en.ts`, `src/i18n/de.ts`, `test/tripTimelineRoles.test.tsx`, `_bmad-output/planning-artifacts/architecture.md` (the dependency sentence).
- No migration, no env var, no dependency.

### References

- [Source: _bmad-output/planning-artifacts/sprint-change-proposal-2026-12-02-trip-documents-zip.md]
- [Source: _bmad-output/planning-artifacts/epics.md#Story 9.4]
- [Source: _bmad-output/planning-artifacts/prd.md#FR61]
- [Source: _bmad-output/planning-artifacts/architecture.md#API & Communication Patterns (Trip documents ZIP)]
- [Source: travelplan/src/lib/trips/zipArchive.ts]
- [Source: travelplan/src/lib/trips/dayPacket.ts]
- [Source: travelplan/src/app/api/trips/[id]/export/route.ts]
- [Source: travelplan/src/components/features/trips/TripTimeline.tsx]

## Dev Agent Record

### Agent Model Used

Claude Opus 5.5 (claude-opus-5-5)

### Debug Log References

- `npm test`: 273 files, 4534 tests, all green.
- `npm run typecheck`: 0 errors.
- `npx eslint` on every changed file: 0 errors; one warning, pre-existing (`TripTimeline.tsx` `loadTrip()` in an effect, `react-hooks/set-state-in-effect`).
- `npm run audit:check`: exits 1 on the `zod` advisory GHSA-mrhx-c7xc-m3w5, identically on the baseline (stashed tree). No dependency was added or changed.
- `npm run build`: exit 0. Next.js's own version-advisory check stops every other build run with `SecurityFatalError` and lets the next one continue; the baseline behaves the same. Turbopack reports 13 "dynamic filesystem access" warnings against the baseline's 11: the two new ones are the `fs.realpath` calls in `resolveContainedTripMediaPath`, the same class `uploadPaths.ts` and `tripRepo.ts` already carry (they were in `dayPacket.ts` before, which is not traced the same way).

### Completion Notes List

- **No new dependency.** The ZIP is written by the in-house `createZipStream` (STORE, UTF-8 name flag, one member in memory at a time), which already backs the trip export. `archiver` would have added a standing `npm audit` obligation for something the repo already does. Only its limit constants were exported (`MAX_UINT32`, `MAX_ENTRY_COUNT`, header sizes).
- **Containment extracted, behaviour unchanged.** `resolveContainedTripMediaPath(tripId, storedUrl)` in `uploadPaths.ts` (lexical against the trip root + separator, then realpath against the realpath'd root) throws a `MediaContainmentError` with `layer: "lexical" | "symlink"`; `buildDayPacket` catches it only to log its two original lines with `logPrefix`, then rethrows. `dayPacket.ts` keeps no copy. `tripDayDocumentPacketRoute`, `documentPacketPdf` and the day-email suites pass unmodified. Six direct unit tests, including a symlinked media root.
- **Repository** `getTripDocumentsArchiveSource(tripId)`: two parallel queries (trip + days with stay and activities and their documents; parked activities with documents). One deliberate choice within the task's latitude: a day's activities are loaded **all**, not only those with documents (filtered in TypeScript), so an untitled activity's fallback number is its position among the day's activities, as AC4 says, and not its position among activities that happen to have documents.
- **Builder** `src/lib/trips/tripDocumentsArchive.ts`: pure naming rules, a pure plan (reuses `getPrintEntryLabel` with synthetic print entries; no second label function), and the async pre-pass (contain → `stat` isFile → `access R_OK`, sequential), which logs `{ tripId, documentUrl, reason }` and substitutes a localised MISSING text, dedupes again per folder, sums local header + data + central header + end record, and refuses with `tooLarge` past the format limits. Documents within an entry are also sorted in the plan, not only in the query.
- **Route** `GET /api/trips/[id]/documents/archive`: `requireSession` → params → `hasTripReadAccess` (404), one `getRequestI18n`, `no_documents` 404, `archive_too_large` 413, `application/zip`, `no-store`, RFC 5987/6266 `Content-Disposition` via the new `src/lib/http/contentDisposition.ts`, no `Content-Length`, timestamps from `trip.updatedAt`. The stream is wrapped so a mid-stream failure is logged (`documents archive GET: the archive failed while streaming`).
- **AC8 test seam.** A setter exported from the route file would fail `next build` (non-route export), so the suite lowers the exported, call-time-read `ZIP_FORMAT_LIMITS` object for one case and restores it.
- **Client.** The trip controls card now renders for `canTripAccessRoleRead` (owner, contributor, viewer); the roleless case (DW-243) still gets no card and no ZIP button. The ZIP button sits after Export, with its own pending flag and error key (both error keys cleared when either action starts), `aria-label`, `aria-busy`, spinner, `minWidth: 190`, an early-return re-entry guard and DW-107 focus restore (`"documents"`). `blobDownload.ts`'s comment now says the `filename*` branch is live; new `test/blobDownload.test.ts` decodes `München – Dokumente.zip` and round-trips the server header.
- **Tests added:** `tripDocumentsArchiveRoute.test.ts` (14 cases: 401, outsider 404, viewer and contributor, `no_documents`, layout across 3 days with an empty day and the bucket list incl. bytes/STORE/UTF-8 flag/headers, German cookie, name cleaning, reserved trip folder, missing file, sibling/`..`/symlink escapes, mid-stream failure log, 413 by bytes and by count), `tripDocumentsArchiveNames.test.ts` (23 cases), 6 helper cases in `uploadPaths.test.ts`, 3 in `blobDownload.test.ts`. `tripTimelineRoles.test.tsx`: the two viewer "no card" cases (desktop `:692`, phone) rewritten to "a card with only the ZIP button"; ZIP assertions added to the owner, contributor, viewer and roleless cases; new pending/no-second-request, `filename*` save, and `no_documents` / `archive_too_large` sentence cases.
- **Docs:** `architecture.md` 4.4 note now names `createZipStream` and the up-front 413. DW-454 (blob held in browser memory) and DW-455 (file removed between pre-pass and read) logged in `deferred-work.md`.
- **AC11 is Tommy's manual production check** (Finder and iPhone Files app, umlauts, airplane mode); not done here.

### File List

- `travelplan/src/app/api/trips/[id]/documents/archive/route.ts` (new)
- `travelplan/src/lib/trips/tripDocumentsArchive.ts` (new)
- `travelplan/src/lib/http/contentDisposition.ts` (new)
- `travelplan/src/lib/trips/uploadPaths.ts`
- `travelplan/src/lib/trips/dayPacket.ts`
- `travelplan/src/lib/trips/zipArchive.ts`
- `travelplan/src/lib/repositories/tripRepo.ts`
- `travelplan/src/components/features/trips/TripTimeline.tsx`
- `travelplan/src/lib/browser/blobDownload.ts`
- `travelplan/src/i18n/en.ts`
- `travelplan/src/i18n/de.ts`
- `travelplan/test/tripDocumentsArchiveRoute.test.ts` (new)
- `travelplan/test/tripDocumentsArchiveNames.test.ts` (new)
- `travelplan/test/blobDownload.test.ts` (new)
- `travelplan/test/uploadPaths.test.ts`
- `travelplan/test/tripTimelineRoles.test.tsx`
- `_bmad-output/planning-artifacts/architecture.md`
- `_bmad-output/implementation-artifacts/deferred-work.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

### Change Log

- 2026-12-02: Story 9.4 implemented. Trip documents ZIP route, builder and client button for every role; per-trip containment extracted from `buildDayPacket` into `uploadPaths.ts`; tests, architecture note and DW-454/455 added. Status → review.
- 2026-12-02: Code review (bmad-code-review): 10 patches applied (bucket-list numbering among all parked activities per Tommy's ruling; `getMediaRoot()` before the pre-pass so a config error is a 500; lone-surrogate-safe `filename*`; reserved name stays within 120; `estimateZipArchiveSize` pinned against `createZipStream`; frozen `ZIP_FORMAT_LIMITS` with the 413 test using `limits`; ref re-entry guard with its own test; two docblocks corrected; stay-on-own-day test). DW-456/457 deferred. 273 files / 4542 tests green, 0 type errors. Status → done.
