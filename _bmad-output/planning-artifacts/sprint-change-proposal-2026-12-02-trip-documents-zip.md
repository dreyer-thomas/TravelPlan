# Sprint Change Proposal — 2026-12-02 (All Trip Documents as a ZIP)

**Project:** TravelPlan
**Raised by:** Tommy
**Facilitated by:** John (PM) via `bmad-agent-pm`
**Status:** Approved by Tommy 2026-12-02, including all points marked **[default]**. Edits 4.1–4.5 applied.
**Scope classification:** Minor. One new story (9.4). One new FR (FR61). No schema migration, no new environment variable. **One new dependency** (a streaming ZIP writer).

---

## 1. Issue Summary

**Download all documents of a trip as one ZIP.** Tommy wants a backup of every document attached to a trip, so he always has it offline. The ZIP holds one folder per day, and each folder holds the original files attached to that day's entries. Category: *new requirement*.

What exists today, and why it is not enough:

- **Day packet (FR40, Story 9.2):** one PDF per day. Documents are converted (images become pages), it is capped at 60 documents and 500 pages, and it is fetched day by day. It is not an original-file backup of the whole trip.
- **Day email (FR51, Story 9.3):** one day at a time, capped at 20 MB, and it drops the attachment when it is too big.
- **Trip export (FR34, `GET /api/trips/[id]/export`):** JSON data only, no files.

9.3's *Out of scope* explicitly listed "a ZIP of original files". This story adds it at trip level.

**Rulings by Tommy (2026-12-02):**

1. **Documents only.** No photos and no day plan in the ZIP.
2. **Bucket list gets its own folder.** Documents on parked activities (no day) go into a separate folder, so nothing that is attached somewhere is missing.
3. **Everyone with read access** may download it (owner, contributor, viewer), like the day packet.
4. **Story 9.4 in Epic 9**, not a new epic.

**Evidence / starting point:**

- `AccommodationDocument` (per night: `Accommodation.tripDayId` is unique) and `DayPlanItemDocument` (`DayPlanItem.tripDayId` is nullable: `null` = parked in the bucket list). Both have `documentUrl`, `fileName`, `sortOrder`.
- Files are stored under `uploads/trips/<tripId>/days/<dayId>/…/documents/` and `uploads/trips/<tripId>/parked/day-plan-items/<itemId>/documents/` (architecture, line 151).
- `buildDayPacket` (`src/lib/trips/dayPacket.ts`) contains the per-trip path containment (lexical check plus `realpath` check against the trip's upload root). The ZIP must use the same rule. **Extract it into one shared helper** instead of copying it.
- The trip overview (`TripTimeline.tsx`) already has trip actions: Edit, Share, Delete, Export.
- No ZIP library is in `package.json` yet. `pdf-lib` is the only file-format dependency.

---

## 2. Impact Analysis

### Epic impact

| Epic | Impact |
|---|---|
| Epic 9: Travel Documents | Gets Story 9.4. The epic goal is extended by "or as a ZIP of the original files". Stays `in-progress`. |
| Others | None. |

### Artifact impact

| Artifact | Change |
|---|---|
| PRD | Add FR61 under *Travel Documents*; add a changelog entry (4.1). |
| `epics.md` | FR61 in the inventory and coverage map; update the Epic 9 summary and header; add Story 9.4 (4.2, 4.3). |
| Architecture | One note: the trip documents ZIP is streamed, and the containment helper is shared by the packet and the ZIP (4.4). |
| UX | Trip overview: one new action, *Alle Dokumente (ZIP)* / *All documents (ZIP)*, next to Export, visible for all roles. No new screen. |
| `sprint-status.yaml` | One new entry (4.5). |
| Deployment docs | None. |

### Technical impact

- **Size:** a document is at most 10 MB and an entry holds at most 10, but nothing limits the number of entries. A trip can easily reach several hundred MB. So the ZIP is **streamed** (one file in memory at a time), with **no total limit** **[default]**. Files are **stored, not compressed** **[default]**: PDFs and JPEGs hardly get smaller, and storing saves CPU on the server.
- **Proxy timeout:** a streamed response sends bytes from the first file on, so the reverse proxy's idle timeout does not hit as it can with an awaited build (compare DW-414).
- **New dependency:** a maintained streaming ZIP writer with UTF-8 file names (`archiver` **[default]**; the dev may choose an equivalent such as `yazl` if it fits better, and must give the reason in the story).
- **Security:** same guard chain as the packet route (`requireSession` → params → `hasTripReadAccess`, 404 for others) and the same per-trip containment. File names inside the ZIP are cleaned, so no entry can contain `..`, absolute paths or path separators (zip-slip on the user's machine).
- **Connector (Epic 15):** not affected. Out of scope.

---

## 3. Recommended Approach

**Direct adjustment.** One additive story on existing building blocks: the document models from 9.1, containment and timeline order from 9.2, the language cookie from DW-230, and the trip-action row in the trip overview.

- **Effort:** medium (repo query across the trip, ZIP stream route, extracting the shared containment helper, file-name rules in two languages, UI action, tests).
- **Risk:** low. The main risks are file names (umlauts, forbidden characters, duplicates), which tests and a real check on macOS, Windows and iPhone (Files app) cover.
- **Order:** independent of other open work. It can come next.

---

## 4. Detailed Change Proposals

### 4.1 PRD

**Changelog (frontmatter), append:**

```
  - date: '2026-12-02'
    changes: 'Added FR61 (download all documents of a trip as one ZIP, one folder per day plus one for the bucket list, original files). See Sprint Change Proposal 2026-12-02 (Trip Documents ZIP).'
```

**Section *Travel Documents*, after FR51:**

```
- FR61: Users who can open a trip can download all of its attached documents as one ZIP file of the original files, with one folder per day (documents of that day's stay and activities, in timeline order) and one folder for documents on bucket-list entries, as an offline backup of the trip. **(Added 2026-12-02)**
```

### 4.2 `epics.md`: requirements inventory, coverage map, Epic 9 header

After the `FR60:` line in *Functional Requirements*:
```
FR61: Users who can open a trip can download all its documents as one ZIP of original files: one folder per day (stay and activities in timeline order) plus one folder for the bucket list.
```
After `FR60: Epic 16 …` in the coverage map:
```
FR61: Epic 9 - Travel Documents (Story 9.4, added 2026-12-02)
```
Epic 9 in the epic list (line ~200) and the Epic 9 section intro:
`… and take them offline as one PDF.` → `… and take them offline as one PDF per day or as a ZIP of all the trip's original files.`
`**FRs covered:** FR38, FR39, FR40, FR51` → `**FRs covered:** FR38, FR39, FR40, FR51, FR61`

### 4.3 `epics.md`: new Story 9.4 (after Story 9.3)

```
### Story 9.4: Every Document of the Trip in One ZIP

As a traveller who wants a backup of the whole trip,
I want to download every document attached to the trip as one ZIP, with a folder per day,
So that I have all tickets and confirmations offline as original files, even without the app or a signal.

**FRs covered:** FR61

**Depends on:** Story 9.1 (documents), Story 9.2 (containment, timeline order), Story 14.1 (parked activities have no day). **Origin:** Tommy with John (PM), 2026-12-02. See `sprint-change-proposal-2026-12-02-trip-documents-zip.md`.

**Context:** The day packet converts and merges one day into a PDF and has limits; the day email drops large packets. This is the other approach: no conversion, no limit, the whole trip, the files exactly as they were uploaded. Documents only: photos and the day plan are not included (Tommy, 2026-12-02).

**Acceptance Criteria:**

**Given** the trip overview, for owner, contributor and viewer
**Then** it offers *Alle Dokumente (ZIP)* / *All documents (ZIP)* next to the existing trip actions
**And** while the download is being prepared the action shows a pending state and cannot be triggered twice

**Given** I choose it
**When** `GET /api/trips/[id]/documents/archive` runs
**Then** it guards with `requireSession`, route params, and `hasTripReadAccess` (others get 404, the repo's convention), and the proxy session gate stays in front
**And** it answers `200` with `Content-Type: application/zip`, `Cache-Control: no-store`, and `Content-Disposition: attachment` with an ASCII `filename` and a UTF-8 `filename*` (RFC 5987): `<Trip name> – Dokumente.zip` / `<Trip name> – Documents.zip`
**And** the body is **streamed**: at most one document is held in memory at a time, and there is no limit on the number of documents or the total size
**And** files are stored without compression, and every entry name is flagged UTF-8

**Given** the trip has documents
**Then** the ZIP has one top-level folder named after the trip, and inside it:
**And** one folder per day **that has at least one document**, named `<NN> – <date> <weekday>`, e.g. `03 – 2026-12-05 Sa` / `03 – 2026-12-05 Sat` (NN = day number, two digits or more, so the folders sort in trip order; weekday in the UI language)
**And** one folder `Bucket-Liste` / `Bucket list` for documents on parked activities, **only if** there are any
**And** days without documents get no folder

**Given** a day folder
**Then** it contains the documents of that day's activities and of **that day's** stay (the night of that day; the stay's documents are not repeated in the next day's folder), in the same order as the day packet (timeline order, then `sortOrder`)
**And** each file is named `<NN> <HH-MM> <Entry> – <file name>`: NN = position in the day folder (two digits), the start time if the entry has one (left out otherwise), the entry's title (the same fallback as the packet for an untitled activity; for the stay, its name), then the stored `fileName` with its extension
**And** bucket-list files are named `<Entry> – <file name>`, sorted by entry, then `sortOrder`

**Given** any folder or file name
**Then** characters forbidden on Windows, macOS or iOS (`/ \ : * ? " < > |` and control characters) are replaced by `_`, leading and trailing dots and spaces are removed, names are cut to 120 characters keeping the extension, and Windows reserved names (`CON`, `NUL`, …) get a suffix
**And** no entry name contains `..`, starts with `/`, or contains a drive letter (no zip-slip)
**And** two equal names in the same folder get ` (2)`, ` (3)`, … before the extension

**Given** a document whose file is missing, unreadable, or whose path leaves the trip's upload root (the same containment as the packet, extracted from `buildDayPacket` into **one shared helper** that both use)
**Then** the ZIP is still delivered: in its place there is a text file `<same name> – FEHLT.txt` / `… – MISSING.txt` that says in the UI language which document could not be included
**And** the server logs it like the packet does (trip, document URL, reason), never the file content

**Given** the trip has no documents at all
**Then** no empty ZIP is downloaded: the app shows *Diese Reise hat noch keine Dokumente.* / *This trip has no documents yet.* (route: 404 with the error code `no_documents`)

**Given** the language
**Then** folder names, the ZIP name, and the MISSING texts follow the `lang` cookie (`getRequestI18n`, as the packet route does), with every string in `en.ts` and `de.ts`

**Given** the test suite
**Then** route tests cover 401, non-member 404, viewer allowed, no-documents 404, the folder layout across several days including an empty day and the bucket list, timeline order and numbering, the stay on its own day only, name cleaning (umlauts kept; `/`, `..`, `CON`, duplicates), a missing file becoming a MISSING text, a path outside the trip root refused, and German names from the cookie
**And** they unpack the ZIP and check entry names and bytes, with no network

**Given** the production server
**When** the story is deployed (Tommy, manual)
**Then** a real trip's ZIP downloads from `https://plan.dreyer-travels.de` and opens on the Mac (Finder) and on the iPhone (Files app), with umlauts correct and every document opening offline

**Out of scope:** photos and day pictures; the day plan as a file; compression; a size limit; a ZIP per day; download through the connector (Epic 15); automatic or scheduled backups; restoring documents from the ZIP (FR34 stays JSON data only).
```

### 4.4 Architecture

Under *API & Communication Patterns*, add:

```
- **Trip documents ZIP (added 2026-12-02, Story 9.4).** `GET /api/trips/{id}/documents/archive` streams a ZIP (stored, UTF-8 names) built from the trip's `AccommodationDocument` and `DayPlanItemDocument` rows, one file in memory at a time, with no total limit. Per-trip path containment (lexical + `realpath` against `getTripUploadDir(tripId)`) lives in one helper shared with `buildDayPacket`; neither caller keeps its own copy. ZIP entry names are built only from cleaned names, never from stored paths.
```

### 4.5 `sprint-status.yaml`

Under `epic-9`, after `9-3-the-day-in-my-inbox: done`:
```
  9-4-every-document-of-the-trip-in-one-zip: backlog
```
`epic-9` stays `in-progress`. Header: `last_updated: 2026-12-02 (correct-course 'Trip Documents ZIP' approved by Tommy: 9-4 added as backlog; FR61 added)`.

---

## 5. Implementation Handoff

- **Scope:** Minor → development team directly.
- **Next steps:** `bmad-create-story` for 9.4, then `bmad-dev-story`, then `bmad-code-review`. Tommy does the production check (last AC).
- **Success criteria:** Tommy has a ZIP of a real trip on his phone and opens a ticket from it in airplane mode.
