# Sprint Change Proposal — 2026-12-17 (The Trip Without a Signal)

**Project:** TravelPlan
**Raised by:** Tommy
**Facilitated by:** John (PM) via `bmad-agent-pm`
**Status:** Approved by Tommy 2026-12-17, including all points marked **[default]**. Edits 4.1–4.6 applied. **Architecture review by Winston 2026-12-17, accepted by Tommy:** 4.3 and 4.4 below show the reviewed text.
**Scope classification:** Moderate. One new epic (17) with two stories. One new FR (FR62), one amended NFR (NFR2). No schema migration and no new environment variable expected.

Points marked **[default]** are John's proposals that Tommy has not ruled on individually.

---

## 1. Issue Summary

**Read the trip in the app without a connection.** The plan can only be opened online. While travelling, that is exactly when a signal is often missing. Tommy wants to open the app offline and read the plan. He does not need to change anything offline. Documents should be included if possible; the pages alone would already help. Category: *new requirement*.

What exists today, and why it is not enough:

- **Day email (FR51), day packet (FR40), documents ZIP (FR61):** copies outside the app, made by hand, out of date after the next change. The ZIP has no plan in it, and the email covers one day at a time.
- **The app itself:** every page is rendered by the server and loads its data with `cache: "no-store"`. There is no service worker and no web app manifest, so without a connection nothing opens.

The UX specification says "No offline requirement" (`ux-design-specification.md`, *Platform Strategy*). This proposal reverses that for reading.

**Agreed with Tommy (2026-12-17):**

1. **Read only.** Nothing can be changed offline.
2. **Saved on purpose, per trip,** with a button *Offline verfügbar machen*. After that, the copy refreshes by itself when the app is opened online.
3. **Everyone with read access** may save a trip offline (owner, contributor, viewer).
4. **Signing out deletes** the offline data on that device.
5. **Two stories:** first the trip without documents, then documents and photos.
6. **Not offline:** map backgrounds, editing, AI suggestions, route calculation.

**Devices:** Tommy's iPhone (the main case) and Mac, and his wife's tablet (iPad or Android, still open; it only affects testing).

**Evidence / starting point:**

- `GET /api/trips/[id]` already returns the whole trip: all days with stays, activities and travel legs. `TripTimeline`, `TripDayView` and `TripCostOverview` all read it. Only the packing list and the bucket list have their own read routes.
- The trip and day pages are thin shells around client components, so the components plus saved data are enough to show them. *(Review: the day view also reads the pictures and documents of its stays and activities, up to six further requests; see the bundle read in 4.4.)*
- `accessRole` already controls every editing control. A viewer's screen is close to what the offline screen needs.
- The session lasts 7 days (`src/lib/auth/session.ts`) and does not renew itself. On a longer trip it **will** expire, so the offline copy must not depend on it.
- Files under `/uploads` are sent with `must-revalidate` and checked against the session on each request, so the normal browser cache does not make them available offline.
- The only app icon is `favicon.ico`. A home-screen app needs proper icons.

---

## 2. Impact Analysis

### Epic impact

| Epic | Impact |
|---|---|
| **Epic 17: The Trip Without a Signal** | New, with Stories 17.1 and 17.2. A separate epic because it covers the whole plan, not only documents. |
| Epic 9: Travel Documents | None. Email, packet and ZIP stay as they are. |
| Others | None. Later stories that add a page or a read route to the trip must decide whether it belongs in the offline copy. |

The parked idea of a nightly day-plan email addresses the same need. It stays parked, and can probably be dropped once Epic 17 has proved itself on a trip.

### Artifact impact

| Artifact | Change |
|---|---|
| PRD | Add FR62 in a new section *Offline Reading*; amend NFR2; changelog entry (4.1). |
| `epics.md` | FR62 in the inventory and coverage map; Epic 17 with two stories (4.2, 4.3). |
| Architecture | New note on the service worker and the offline copy (4.4). |
| UX | Reverse "No offline requirement"; add offline states to `EXPERIENCE.md` (4.5). |
| `sprint-status.yaml` | Epic 17 and two stories (4.6). |
| Deployment docs | The service worker file must not be cached by nginx or the browser; how to switch the worker off in an emergency. Written in Story 17.1. |

### Technical impact

- **New building block:** a service worker and a web app manifest. The worker sits between the app and the server, so a mistake in it can break the app even when online. Hence the strict limits in 17.1: it exists only on devices with a saved trip, only acts on `GET`, and only steps in when the server cannot be reached.
- **Deployments:** each build has new script file names. A saved page must keep working after a deploy, so the offline shell and its scripts are stored per build as a whole, separately from the trips' data.
- **Privacy:** a copy can be read on the device without signing in. This is intended (the session may have expired), but it loosens NFR2. The protection is the device lock, deletion on sign-out, and deletion when access has been removed and the device is online again.
- **iPhone:** Safari may delete website data after 7 days of use without a visit to the site. A home-screen app is not treated that way, so it is the recommended route. The home-screen app may also not share its storage or sign-in with Safari, so the trip should be saved **inside** the home-screen app.
- **Maps:** the usage policy of OpenStreetMap's tile servers does not allow bulk downloading for offline use. Offline, the map area shows a short message instead.
- **Connector (Epic 15):** not affected.

---

## 3. Recommended Approach

**Direct adjustment:** one new epic on top of the existing pages and read routes. Nothing is rolled back.

**Alternative considered:** downloading the trip as one HTML file. This is simpler, but it is another copy outside the app that goes out of date, needs a second version of every screen, and is awkward to open on an iPhone. Rejected.

- **Effort:** 17.1 high (worker, copy, refresh, offline state on five screens), 17.2 medium.
- **Risk:** medium. The main risks are iPhone behaviour and the worker affecting normal online use. The first is tested at the very start, the second is limited by the rules in 17.1.
- **Order:** 17.1, then 17.2. Nothing else open blocks them.
- **Decision point:** the iPhone test at the start of 17.1. If a PDF cannot be opened offline in the home-screen app, 17.1 goes ahead unchanged, and Tommy and John decide on 17.2 again. The ZIP (FR61) remains the way to take documents along.

---

## 4. Detailed Change Proposals

### 4.1 PRD

**Changelog (frontmatter), append, and set `lastEdited: '2026-12-17'`:**

```
  - date: '2026-12-17'
    changes: 'Added FR62 (save a trip on the device and read it in the app without a connection, including documents and photos). Amended NFR2 (an offline copy is readable on the device without a session). See Sprint Change Proposal 2026-12-17 (The Trip Without a Signal).'
```

**New section after *Travel Documents*:**

```
### Offline Reading

- FR62: Users who can open a trip can save it on their device and then read it in the app without a connection: trip overview, days, stays, activities, travel legs, notes, costs, packing list and, for those who can plan the trip, the bucket list, and, if chosen, its documents and photos. The copy refreshes itself when the app is opened with a connection, shows how old it is, cannot be edited, and is deleted on sign-out. Map backgrounds, AI suggestions and route calculation need a connection. **(Added 2026-12-17)**
```

**NFR2, append to the annotation:**

OLD: `- NFR2: The system shall require authenticated access to all trip data. **(2026-08-05: …)**`
NEW: the same text, plus `**(2026-12-17: the server requirement is unchanged. A copy a signed-in user saved on their own device under FR62 can be read on that device without a session, until they sign out or delete it, another account signs in there, or the device learns online that access to the trip has ended.)**`

### 4.2 `epics.md`: requirements inventory, coverage map, epic list

After `FR61:` in *Functional Requirements*:
```
FR62: Users who can open a trip can save it on their device and read it in the app without a connection (plan, costs, packing list, bucket list for planners; documents and photos if chosen); the copy refreshes itself online, shows its age, is read-only and is deleted on sign-out.
```
In the coverage map after `FR61: …`:
```
FR62: Epic 17 - The Trip Without a Signal (Stories 17.1, 17.2, added 2026-12-17)
```
In the epic list after Epic 16:
```
### Epic 17: The Trip Without a Signal
Travellers save a trip on their phone or tablet once, and from then on open TravelPlan as usual and read the plan, and the tickets if they want them, even with no connection.
**FRs covered:** FR62
```

### 4.3 `epics.md`: new Epic 17 (after Story 16.8)

```
## Epic 17: The Trip Without a Signal

Travellers save a trip on their phone or tablet once, and from then on open TravelPlan as usual and read the plan, and the tickets if they want them, even with no connection.

### Story 17.1: Read the Trip Offline

As a traveller without a signal,
I want to open TravelPlan on my phone and read the trip I saved before,
So that I know where to be, when, and where we sleep, wherever I am.

**FRs covered:** FR62 (without documents and photos)

**Depends on:** nothing open. **Origin:** Tommy with John (PM), 2026-12-17. See `sprint-change-proposal-2026-12-17-offline-trip.md`.

**Context:** The app has no service worker and no manifest today. `GET /api/trips/[id]` already returns the whole trip, and the trip pages are thin shells around client components. The main device is an iPhone, with TravelPlan as a home-screen app; a tablet and a Mac should work too. The session lasts 7 days and does not renew itself, so it can expire during a trip. The day view does not live on the trip read alone: it also reads the pictures and documents of its stays and activities, up to six further requests per day.

**Architecture (binding, Winston 2026-12-17):** see *Offline copy* in `architecture.md`: one offline shell for all trip pages, one read seam, one bundle read, a worker that exists only on devices with a saved trip.

**Task 0, before anything else: the iPhone test.** A throwaway page with a minimal service worker, served over HTTPS and added to the home screen of a real iPhone, built on the offline-shell pattern from the architecture note, answers in airplane mode: (a) does the app start after being fully closed, (b) does moving between pages work, including one never visited, (c) does a saved PDF of about 5 MB with several pages open, and can one get back to the app: first as a link in a new tab, and if that fails through the share sheet (`navigator.share` with the file), (d) does the home-screen app share saved data and the sign-in with Safari? The answers go into the story file. If (a) or (b) fails, stop and go back to Tommy. If only (c) fails, in both ways, continue with this story; 17.2 is then decided again.

**Acceptance Criteria:**

**Given** the trip overview, online, for owner, contributor and viewer
**Then** the trip actions offer *Offline verfügbar machen* / *Make available offline*
**And** while saving, the action shows a pending state and cannot be triggered twice
**And** once saved, it shows *Offline gespeichert, Stand: <date, time>* / *Saved offline, as of …*, with the option to remove the copy from this device
**And** if saving fails (connection lost, storage full), a message says so, and no half-saved copy is offered as complete

**Given** saving or refreshing a trip
**Then** its data comes from one request, `GET /api/trips/[id]/offline`, guarded like the trip read (session, read access, otherwise 404), which returns the trip, its packing list, the bucket list (owner and contributor only) and the picture and document lists of all its days, plus the account id
**And** a test proves that each part equals what the app's existing read routes return for the same user

**Given** Safari on an iPhone or iPad, not opened from the home screen
**When** I choose to save a trip
**Then** a short hint explains how to add TravelPlan to the home screen and to save the trip there; I can still save it in Safari **[default]**

**Given** a web app manifest with name, icons and start page `/trips`
**Then** TravelPlan can be added to the home screen on iPhone, iPad and Android and opens without browser bars **[default]**

**Given** a saved trip and no connection
**When** I open TravelPlan
**Then** the trips list shows the saved trips only, and says that other trips need a connection
**And** I can open the trip overview, **every** day, the cost overview and the packing list, including days I never opened before, by tapping, by reload, and by direct address
**And** for owners and contributors the bucket list is shown; a viewer does not see it, as online
**And** this works after the session has expired and after a newer version of the app has been deployed

**Given** I am reading the offline copy
**Then** a notice on every page says *Offline – Stand: <date, time>* / *Offline – as of …*
**And** nothing that changes data, or that needs the server, is offered: no edit, add, delete, move, park, tick off, share, undo, AI suggestions, email, PDF or ZIP download, language change or sign-out
**And** one action remains: *Offline-Daten von diesem Gerät löschen* / *Delete offline data from this device*, which asks for confirmation and removes all copies; it is the way to delete them when the session has expired and there is no sign-out
**And** the map areas show *Karte nur mit Internetverbindung* / *Map needs a connection*; places, addresses and the distances and travel times of the legs stay readable
**And** documents and photos show a neutral placeholder with their name, not a broken image (until 17.2)
**And** a page that is not part of the copy says that it needs a connection

**Given** a saved trip and a connection that is there but does not respond
**Then** after 5 seconds **[default]** the copy is shown with the same notice, and a retry is offered; moving on within the copy does not wait for the network again
**And** the answers 502, 503 and 504 (the server is down or being deployed) count as no connection
**And** if a live page has opened but its trip data fails or takes longer than that, the page offers to open the offline copy

**Given** a working connection
**Then** the app always shows live data from the server, never the copy
**And** when the app is opened or comes back to the foreground, copies older than 15 minutes **[default]** are refreshed in the background
**And** a refresh replaces the copy only when it is complete; if it breaks off, the previous copy stays usable with its old date
**And** when the connection returns while I am reading offline, the app offers to switch to live data and does not reload by itself

**Given** a refresh that gets an answer from the server
**Then** "not signed in" (401) keeps the copy, and it is refreshed after the next sign-in
**And** the app's own "trip not found" (404 with the error code `not_found`: trip deleted or access removed) deletes the copy from the device; any other 404 does not
**And** a server error keeps the copy

**Given** I sign out
**Then** all offline copies on this device are deleted
**And** if a different account signs in on this device, copies of the previous account are deleted before anything is shown

**Given** the service worker
**Then** it is registered only when the first trip is saved, and removed together with the last copy, so a device without a saved trip never runs it
**And** it handles `GET` requests of this origin only, and never touches writes, uploads, `/api/auth/*`, `/api/mcp`, `/oauth/*` or `/api/admin/*`
**And** it stores personal data only for trips the user chose to save
**And** its file is served so that browsers always check for a new version, and contains the build id, so every deploy brings a new one; a new offline shell is used only once all its files are stored, until then the old one stays complete
**And** `experimental.useOffline` stays off, with a test or a comment in `next.config.ts` that says why
**And** the deployment guide describes how to switch it off for all devices with one deploy, and this has been tried once

**Given** the strings
**Then** all of them are in `en.ts` and `de.ts`, and the copy appears in the language it was saved in; a language change made online refreshes the copies

**Given** the test suite
**Then** it covers saving, a failed save, refreshing, the interrupted refresh, 401 / both kinds of 404 / server error, sign-out, deleting from the offline view, change of account, the timeout, the rule that writes are never intercepted, registration and removal of the worker, and the offline screens without editing controls for all three roles

**Given** the production server
**When** the story is deployed (Tommy, manual)
**Then** a real trip saved in the home-screen app on the iPhone opens in airplane mode, after the app was fully closed, with all days readable
**And** the same is checked once on the tablet and once on the Mac

**Out of scope:** editing offline or syncing changes later; documents and photos (17.2); map backgrounds; saving all trips automatically; push notifications; a native app.

### Story 17.2: Tickets and Photos Offline Too

As a traveller at a check-in desk without a signal,
I want the trip's documents, and photos if I choose, on my device as part of the offline trip,
So that I can open the ticket from the activity it belongs to.

**FRs covered:** FR62 (documents and photos)

**Depends on:** Story 17.1, including a positive answer to (c) of its iPhone test, by either way of opening a PDF.

**Context:** Files under `/uploads` are checked against the session on each request and cannot be read offline today. A document may have up to 10 MB, with up to 10 per entry, so the total has to be visible before it is downloaded.

**Acceptance Criteria:**

**Given** I choose *Offline verfügbar machen*
**Then** a dialog offers *Dokumente* (ticked) and *Fotos* (not ticked) **[default]**, each with the number of files and the total size, and always includes the plan itself
**And** for a trip that is already saved, I can change the choice later; files no longer chosen are removed from the device

**Given** the list of files and sizes
**Then** it is part of `GET /api/trips/[id]/offline` (17.1), for this trip only, and contains only files the user can see in the app, so a viewer gets no bucket-list files

**Given** the download is running
**Then** I see the progress in files and size and can cancel
**And** the plan is usable offline as soon as it is saved, even if files are still missing
**And** an interrupted download continues with the missing files next time instead of starting over

**Given** not enough space on the device
**Then** a message says so, the plan stays saved, and I can save without photos or without documents

**Given** a saved trip without a connection
**When** I tap a document on a stay or an activity
**Then** the PDF or image opens, in the way that worked in the iPhone test (new tab or share sheet), and I can get back to the same place in the app
**And** saved photos (trip, day, stay, activity) appear as they do online
**And** a file that was not saved or is missing shows its name and *Nicht offline gespeichert* / *Not saved offline*

**Given** a refresh (17.1)
**Then** only new and changed files are downloaded, and files deleted from the trip are removed from the device
**And** the trip counts as complete only when all chosen files are there; until then it shows how many are missing

**Given** sign-out, change of account, removed access, or removing the copy
**Then** all files are deleted together with the copy

**Given** the test suite
**Then** it covers the file list for all three roles and for non-members, sizes, the choice and changing it, cancelling and continuing, lack of space, refresh with a new, a changed and a deleted file, a missing file, and deletion

**Given** the production server
**When** the story is deployed (Tommy, manual)
**Then** a multi-page ticket opens in airplane mode from its activity on the iPhone, and once on the tablet

**Out of scope:** choosing single days or files; smaller versions of photos; opening or printing the day packet and ZIP from within the offline copy.
```

### 4.4 Architecture

Under *Frontend Architecture*, add:

```
- **Offline copy (added 2026-12-17, Epic 17; reviewed by Winston 2026-12-17).** A service worker plus web app manifest let a user read trips they explicitly saved. The server stays the only source of truth. No write queue, no sync, no new dependency.
  - *One offline shell, not saved pages.* A single client-only route (`/offline`, outside the `(routes)` group, so without `AppHeader`; not behind the proxy's session gate; contains no personal data) renders the existing trip components by `usePathname()`. The worker answers a failed navigation to a trip page with the shell, under the requested address. Being in the shell *is* the offline state: editing is off there by construction, and a live page never shows copied data. The shell handles its own links (`history.pushState`), so moving on does not wait for the network. Checked 2026-12-17 in a prototype on Next 16.4.6 with the server stopped (Chromium, WebKit on macOS): direct address, reload, links, back. iOS is checked by Story 17.1's Task 0.
  - *One read seam.* Trip components read through one shared reader: live it is `fetch`, in the shell it reads the copy. New `GET`s in trip components go through it and must state whether they are part of the copy; a read that is not answers with an "offline unavailable" error, never with a crash.
  - *One bundle read.* `GET /api/trips/{id}/offline` returns everything the copy needs, built from the repository functions behind the existing routes, under the same guards and role rules, so a refresh is one request and one consistent state. The copy carries a format version, raised only for a breaking change; the shell answers an unreadable copy with "open once online".
  - *The worker* is registered when the first trip is saved and unregistered with the last copy. It handles `GET` navigations to `/` and `/trips*` (network first; the shell on a network error, after 5 s, or on 502/503/504), the shell's own hashed static files (cache first), and from Story 17.2 `/uploads/*` of saved trips (network first). It never touches writes, `/api/*`, `/oauth/*` or `/admin/*`. Its file is served `no-cache` and contains the build id, because a byte-identical worker is never updated. The shell is stored per build as a whole, separately from the trips' data, so a deploy cannot mix builds. Emergency switch: deploy a worker that deletes its stores and unregisters itself.
  - *Ownership.* Copies belong to the account that saved them. They are deleted on sign-out, from the offline view (the only way once the session has expired), when another account signs in, and when the API answers 404 with `not_found` for the trip. A 401, a 5xx or a foreign 404 (nginx) keeps them.
  - *`experimental.useOffline` stays off.* With it, Next keeps a failed navigation pending until the connection returns instead of falling back to a browser navigation, and the worker would never be asked for the shell.
```

### 4.5 UX

**`ux-design-specification.md`, *Platform Strategy*:**
OLD: `No offline requirement.`
NEW: `Saved trips can be read offline, without editing (FR62, added 2026-12-17).`

**`EXPERIENCE.md`, *State Patterns*, new rows:**

```
| Reading offline | Trips List, Trip Overview, Day Detail, cost overview, packing list, when a saved trip is opened without a connection (FR62) | A calm, persistent notice at the top: "Offline – Stand: <date, time>". Not a warning colour: this is a normal state. Editing controls are absent, not disabled, as for a viewer. Maps and unsaved files are replaced by a short text. The one action is "Offline-Daten von diesem Gerät löschen", with confirmation. When the connection returns, the notice offers to switch to live data. |
| Trip saved offline | Trip Overview, trip actions | The action changes from "Offline verfügbar machen" to the saved state with its date, and offers removal. Saving shows progress; a failure says what is missing. |
```

### 4.6 `sprint-status.yaml`

After `epic-16-retrospective`:
```
  epic-17: backlog
  17-1-read-the-trip-offline: backlog
  17-2-tickets-and-photos-offline-too: backlog
  epic-17-retrospective: optional
```
Header: `last_updated: 2026-12-17 (correct-course 'The Trip Without a Signal' approved by Tommy: Epic 17 with 17-1 and 17-2 added as backlog; FR62 added, NFR2 amended)`.

---

## 5. Implementation Handoff

- **Scope:** Moderate. John applies the edits in section 4 after approval. The architecture note (4.4) was reviewed by Winston on 2026-12-17; his changes are included.
- **Next steps:** `bmad-create-story` for 17.1, `bmad-dev-story` (starting with the iPhone test), `bmad-code-review`; then the same for 17.2.
- **Tommy's part:** the iPhone test together with the developer agent, and the production checks on iPhone, tablet and Mac.
- **Success criteria:** in airplane mode, Tommy opens TravelPlan from the home screen, finds tomorrow's plan, and after 17.2 opens the ticket that belongs to it.

---

## Appendix: Checklist Result

| Section | Result |
|---|---|
| 1 Trigger and context | Done. New requirement; no triggering story. |
| 2 Epic impact | Done. New Epic 17; no existing epic changes or becomes obsolete. |
| 3 Artifacts | Done. PRD, epics, architecture, UX, deployment guide. No conflict with the MVP; one statement reversed ("No offline requirement"). |
| 4 Path forward | Done. Direct adjustment. Rollback and MVP review do not apply. |
| 5 Proposal | Done. |
| 6 Final review | Done. Approved by Tommy 2026-12-17; `sprint-status.yaml` updated. |
