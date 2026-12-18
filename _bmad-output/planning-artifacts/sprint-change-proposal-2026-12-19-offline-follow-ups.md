# Sprint Change Proposal — 2026-12-19 (Offline Follow-ups)

**Project:** TravelPlan
**Raised by:** Tommy
**Facilitated by:** John (PM) via `bmad-agent-pm`
**Status:** Content approved by Tommy 2026-12-19 in the conversation ("ja, los"). Edits 4.1–4.5 applied. Points marked **[default]** are John's proposals that Tommy has not ruled on individually.
**Scope classification:** Minor to moderate. Three new stories in the open Epic 17. One new FR (FR63), two amended FRs (FR38, FR62). One amended acceptance criterion of the finished Story 17.1. Story 17.5 may need a new dependency, which Winston has to approve.

---

## 1. Issue Summary

Tommy has used the offline mode (Stories 17.1, 17.2) on his iPhone, in the home-screen app. It works well. Three things get in the way. Category: *feedback from use*.

1. **Getting back to live data takes too long.** The app notices quickly that it is offline. Once the connection is back, it takes a lot of tries before the live version is shown.
   - The offline pages check the server only every 60 s (`OFFLINE_PROBE_INTERVAL_MS`), plus on returning to the foreground and on the browser's `online` event, which iOS often does not send.
   - Even when the check succeeds, the app only shows "Die Verbindung ist wieder da." and a button. Story 17.1 ruled that it never reloads by itself. Tommy says the message is easy to miss.
2. **Documents cannot be viewed in the app.** On iPhone and iPad, a PDF opens offline in the share sheet, and one has to save it to Files and open it there (Story 17.2, AC 6). Online it is worse: the chip is an `<a target="_blank">`, and in the home-screen app a new tab has **no way back**. Tommy then closes the app, opens it again from the home screen, and has to tap his way from the trips list to the day again.
3. **Opening the app during a trip should go straight to today.** This came up from point 2. While travelling, the day one needs is almost always today's.

**Agreed with Tommy (2026-12-19):**

- Switching back to live data happens **automatically**. The app checks every **15 seconds**. If it turns out to flip back and forth too much, the timings are adjusted after a test on the iPhone.
- Documents open **inside the app**, with a way back, online and offline.
- When the home-screen app is opened during a trip, it starts on **today's day** of that trip. Only at app start. If several trips run today, it stays on the trips list. "Today" is the date on the device.
- Order: **17.3 → 17.4 → 17.5.**

**Device:** Tommy's iPhone, home-screen app. Tablet and plain Safari not tried yet.

---

## 2. Impact Analysis

### Epic impact

| Epic | Impact |
|---|---|
| **Epic 17: The Trip Without a Signal** | Three new stories (17.3, 17.4, 17.5). The epic stays in progress. 17.4 and 17.5 apply online too; they belong here because they come from using the trip on the phone while travelling. |
| Epic 9: Travel Documents | 17.5 changes how documents open on iPhone and iPad (FR38). Upload, email, packet and ZIP do not change. |
| Others | None. |

### Story impact

- **17.1 (done):** the AC "when the connection returns while I am reading offline, the app offers to switch to live data and does not reload by itself" is replaced by 17.3. The button stays.
- **17.2 (done):** the AC "the PDF or image opens, in the way that worked in the iPhone test (new tab or share sheet)" is replaced by 17.5 for iPhone and iPad. The share sheet stays available as a button in the viewer.

### Artifact impact

| Artifact | Change |
|---|---|
| `prd.md` | FR62 amended (switches back by itself), FR38 amended (opens in the app on phone and tablet), FR63 added (start on today's day), changelog entry. |
| `epics.md` | Stories 17.3, 17.4, 17.5 added to Epic 17; note on the replaced ACs of 17.1 and 17.2. FR63 added to the FR list and coverage map. |
| `architecture.md` | *Offline copy*: probe every 15 s, automatic switch with two checks and a pause after a failed switch; the share-sheet sentence marked as replaced by 17.5; open point for Winston: the PDF viewer. Start on today noted. |
| UX `EXPERIENCE.md` | "Reading offline" row updated; rows for the document viewer and for the start on today added. |
| `sprint-status.yaml` | 17-3, 17-4, 17-5 as backlog. |

### Technical impact

- **17.3:** client code in the offline shell (`useConnectionReturned`, `OfflineNotice`) and the constant in `lib/offline/config.ts`. The worker does not change: the switch is the existing "Load current data" navigation (`?live=1`).
- **17.4:** a start rule in the client, for the live trips list and the offline shell. iOS keeps the `start_url` the icon was added with, so the existing home-screen icon must work **without being added again**. That rules out relying on a new `start_url` alone.
- **17.5:** a full-screen viewer component for PDFs. Safari on iOS shows only the first page of a PDF in an `<iframe>` or `<embed>`, so a renderer such as pdf.js is probably needed. That would be the first new dependency of Epic 17 (the architecture note says "no new dependency"), and its files must be part of the offline shell. **Winston decides** before the story is created. Like 17.1, the story starts with an iPhone test.
- No schema change, no new environment variable, no new API route.

---

## 3. Recommended Approach

**Direct adjustment:** three stories in the open epic. No rollback, no change to the MVP.

| Story | Effort | Risk |
|---|---|---|
| 17.3 Back to live data by itself | small | Flipping back and forth on a weak connection. Mitigated by two checks in a row and a pause after a failed switch; tested on the iPhone. |
| 17.4 Start on today's day | small | Detecting "app start" reliably on iOS without a new icon. |
| 17.5 Documents in the app | medium | PDF display on iOS; a new dependency; large files (up to 10 MB) on the phone. iPhone test first. |

**Why this order:** 17.3 and 17.4 are small and help at once. 17.4 already softens the document problem, because after restarting the app one is back on today's day. 17.5 is the largest and waits for Winston and the iPhone test.

---

## 4. Detailed Change Proposals

### 4.1 PRD

**FR62**, last sentence before "Map backgrounds":

OLD:
> The copy refreshes itself when the app is opened with a connection, shows how old it is, cannot be edited, and is deleted on sign-out.

NEW:
> The copy refreshes itself when the app is opened with a connection, shows how old it is, cannot be edited, and is deleted on sign-out. When the connection returns while the copy is shown, the app switches back to live data by itself. **(Amended 2026-12-19, Story 17.3)**

**FR38:**

OLD:
> - FR38: Users can attach documents (PDF or image files) to an accommodation entry and to a day plan item.

NEW:
> - FR38: Users can attach documents (PDF or image files) to an accommodation entry and to a day plan item. On phone and tablet, a document opens inside the app, with all its pages and a way back to the same place. **(Amended 2026-12-19, Story 17.5)**

**FR63 (new)**, after FR62:

> - FR63: When TravelPlan is opened as a home-screen app while exactly one of the user's trips is running, it opens on today's day of that trip, online and, for a saved trip, offline. "Today" is the date on the device. **(Added 2026-12-19, Story 17.4)**

**Changelog:** a 2026-12-19 entry naming FR63 and the amendments to FR38 and FR62.

### 4.2 Epics

**Story 17.3: Back to Live Data by Itself**

As a traveller whose signal has come back,
I want the app to show the live trip again without me doing anything,
So that I do not keep reading an old copy because I missed the notice.

**FRs covered:** FR62 (switching back)

**Depends on:** 17.1. **Origin:** Tommy with John (PM), 2026-12-19. See `sprint-change-proposal-2026-12-19-offline-follow-ups.md`.

**Context:** The offline shell checks the server every 60 s through `useConnectionReturned` (an answer counts only with the build header), and also on `visibilitychange` and `online`. When the check succeeds, `OfflineNotice` shows "Die Verbindung ist wieder da." and *Aktuelle Daten laden*, which navigates with `?live=1`. Tommy, on the iPhone home-screen app: "it takes a lot of tries before the online version is used again."

**Acceptance Criteria:**

**Given** I am reading the offline copy and the page is visible
**Then** the app checks every **15 seconds** whether the server answers, and at once when the app comes back to the foreground or the browser reports `online`
**And** it does not check while the page is hidden

**Given** the server answered **two checks in a row** **[default]**
**Then** the app opens the live version of the **same page** (same trip, same day, cost overview or packing list), as *Aktuelle Daten laden* does today, without a tap

**Given** a dialog or a full-screen view (photo, document) is open, or the confirmation to delete the offline data
**Then** the app waits, and switches when it is closed

**Given** an automatic switch that ends back in the copy (the live page did not load within the 5 s limit)
**Then** the app does not try again by itself for **2 minutes** **[default]**, so it does not jump back and forth on a weak connection
**And** the notice says that the connection is back and offers *Aktuelle Daten laden* in the meantime, as today

**Given** the button *Erneut versuchen* / *Aktuelle Daten laden*
**Then** it stays and works as before

**Given** the test suite
**Then** it covers the 15 s interval, no checks while hidden, the switch after two good checks and not after one, a failed check in between resetting the count, waiting while a dialog or viewer is open, the 2-minute pause after a failed switch, and that the switch keeps the page

**Given** the production server
**When** the story is deployed (Tommy, manual)
**Then** on the iPhone home-screen app, after switching airplane mode off, the live trip appears by itself within about 30 seconds, on the same day
**And** on a weak connection it does not flip back and forth in a way that disturbs reading; if it does, the timings are adjusted

**Out of scope:** keeping the scroll position across the switch **[default]**; changing how the app notices that it is offline.

---

**Story 17.4: Start on Today's Day**

As a traveller opening TravelPlan during a trip,
I want to land on today's day of that trip,
So that I do not have to tap through the trips list and the overview first.

**FRs covered:** FR63

**Depends on:** 17.1 for the offline part. **Origin:** Tommy with John (PM), 2026-12-19.

**Context:** The manifest's `start_url` is `/trips`. The trips list already knows which trips are running (`deriveTripStatus`). iOS keeps the `start_url` the icon was added with, so the existing icon on Tommy's iPhone must work without being added again.

**Acceptance Criteria:**

**Given** I open TravelPlan from the home screen (the app was closed, or opened again from its icon)
**And** exactly one trip I can open runs today (its first day ≤ today ≤ its last day, by the date on the device)
**Then** the app opens the day view of today in that trip
**And** the back link of the day view leads to the trip overview as usual

**Given** two or more trips run today, or none
**Then** the app shows the trips list, as today

**Given** I go to the trips list myself, by link, back button or address
**Then** I stay on the trips list; the jump happens only at app start

**Given** TravelPlan in a browser tab (Safari, Mac, not from the home screen)
**Then** nothing changes **[default]**

**Given** no connection and the running trip saved offline
**Then** the offline copy opens on today's day the same way
**And** if the running trip is not saved, the offline trips list is shown

**Given** owner, contributor and viewer
**Then** the jump works the same for all three roles

**Given** the test suite
**Then** it covers one running trip, two, none, a trip starting or ending today, a date just after midnight on the device, starting the app versus going to the list later, browser tab versus home-screen app, and online versus offline with the trip saved and not saved

**Given** the production server
**When** the story is deployed (Tommy, manual)
**Then** on the iPhone, with the existing home-screen icon, opening the app during a running trip lands on today's day, online and in airplane mode

**Out of scope:** a setting to switch the jump off **[default]**; choosing between several running trips; scrolling to the current activity within the day.

---

**Story 17.5: Documents Open in the App**

As a traveller on my phone,
I want a ticket or booking to open inside TravelPlan, with a way back,
So that I do not have to save it to Files, or close and reopen the app to get back.

**FRs covered:** FR38 (amended), FR62 (documents)

**Depends on:** 17.2; Winston's decision on how PDFs are shown (see Context). **Origin:** Tommy with John (PM), 2026-12-19.

**Context:** Online, `DocChip` is an `<a target="_blank">`; in the iPhone home-screen app the new tab has no way back. Offline on iPhone and iPad, a PDF goes to the share sheet, and an image document opens full screen (`FullscreenPhotoViewer`). Safari on iOS shows only the first page of a PDF in an `<iframe>` or `<embed>`, so a renderer is probably needed. That would be the first new dependency of Epic 17, and its files must be part of the offline shell. Documents can be up to 10 MB.

**Task 0, before anything else: the iPhone test.** The chosen way of showing a PDF, on a throwaway page in the home-screen app of a real iPhone, online and in airplane mode: (a) a PDF of about 5–10 MB with several pages shows all pages and can be zoomed, (b) closing returns to the same place, (c) the share button still opens the share sheet. Answers go into the story file. If (a) fails, stop and go back to Tommy.

**Acceptance Criteria:**

**Given** a PDF document on a stay, an activity or a bucket-list entry, on iPhone or iPad (home-screen app and Safari) **[default: these devices only]**
**When** I tap it, online or offline
**Then** it opens full screen inside the app, with its name, all pages scrollable, and pinch to zoom
**And** *Schließen* / *Close* brings me back to the same place, with the same scroll position
**And** a button *Teilen* / *Share* opens the share sheet, so I can still save it to Files or send it

**Given** an image document on iPhone or iPad
**Then** it opens full screen inside the app online too, as it already does offline

**Given** a document that cannot be shown (damaged file, too large for the device)
**Then** a message says so and offers the share sheet, as today

**Given** a document that is not stored offline, without a connection
**Then** it still shows its name and *Nicht offline gespeichert* / *Not saved offline*

**Given** other devices (Mac, Windows, Android)
**Then** documents open in a new tab as today **[default]**

**Given** the offline copy
**Then** everything the viewer needs is stored with the offline shell, so it works in airplane mode after the app was fully closed

**Given** the test suite
**Then** it covers opening online and offline, a PDF with several pages, an image, closing back to the same place, the share button, a file that cannot be shown, a file not stored, and that other devices keep the new tab

**Given** the production server
**When** the story is deployed (Tommy, manual)
**Then** on the iPhone home-screen app a multi-page ticket opens from its activity, online and in airplane mode, and *Schließen* returns to the same day
**And** the same is checked once on the tablet

**Out of scope:** annotating or filling in PDFs; opening the day packet or the ZIP in the viewer; the viewer on desktop.

---

**Note added under Stories 17.1 and 17.2:**
- 17.1: *"The AC 'offers to switch to live data and does not reload by itself' is replaced by Story 17.3 (2026-12-19)."*
- 17.2: *"On iPhone and iPad, the way a document opens is replaced by Story 17.5 (2026-12-19)."*

### 4.3 Architecture (`architecture.md`, *Offline copy*)

Added as a new sub-point after *Files (Story 17.2)*:

> - *Follow-ups (2026-12-19, Stories 17.3–17.5).* (1) The offline shell checks the server every 15 s while visible (still only an answer with the build header counts) and switches by itself to the live page under the same address with `?live=1` once two checks in a row succeeded; not while a dialog or viewer is open, and after a switch that ended back in the shell, not again by itself for 2 minutes. The worker does not change. (2) At start of the home-screen app, one running trip leads to its day of today, live and in the shell. iOS keeps the `start_url` the icon was added with, so the start is recognised in the app and does not depend on a new `start_url`. (3) On iPhone and iPad documents open in a full-screen viewer in the app, online and offline; this replaces the share sheet as the first way (it stays a button in the viewer). **Open for Winston:** how PDFs are shown (Safari on iOS shows only the first page in an `<iframe>`), and whether a renderer is accepted as the first new dependency of the offline copy; its files are stored with the shell.

### 4.4 UX (`EXPERIENCE.md`)

"Reading offline" row:

OLD:
> … On iPhone and iPad a PDF opens in the share sheet and an image document full screen, elsewhere in a new tab. … When the connection returns, the notice offers to switch to live data.

NEW:
> … On iPhone and iPad a document opens in the app's full-screen viewer (Story 17.5; until then a PDF opens in the share sheet), elsewhere in a new tab. … When the connection returns, the app switches back to live data by itself once the server answered twice in a row, not while a dialog or viewer is open (Story 17.3); the notice offers it until then.

Two new rows:

> | Opening a document on phone or tablet | Day Detail, Trip Overview, bucket list, online and offline (FR38, Story 17.5) | Full screen inside the app: name at the top, *Schließen* and *Teilen*; all pages scroll, pinch to zoom. Closing returns to the same place. A file that cannot be shown says so and offers *Teilen*. |
> | Starting during a trip | Home-screen app start (FR63, Story 17.4) | With exactly one trip running today, the app opens on today's day of that trip, online and, if saved, offline. Otherwise the trips list. Only at start; going to the list later stays on the list. |

### 4.5 Sprint status

```yaml
  17-3-back-to-live-data-by-itself: backlog
  17-4-start-on-todays-day: backlog
  17-5-documents-open-in-the-app: backlog
```

---

## 5. Implementation Handoff

**Scope:** minor to moderate. Backlog addition within an open epic.

| Who | What |
|---|---|
| **Winston (Architect)** | Before 17.5 is created: decide how PDFs are shown on iOS and whether a renderer may be added; update the open point in *Offline copy*. 17.3 and 17.4 do not need him. |
| **Developer (`bmad-create-story`, `bmad-dev-story`)** | 17.3 first, then 17.4, then 17.5 starting with its iPhone test. |
| **Tommy** | Test each story on the iPhone home-screen app after its deploy; say whether the timings of 17.3 feel right. |

**Success criteria:**

- After the connection returns, the live trip appears by itself within about 30 seconds, without flipping back and forth.
- Opening the app during a trip lands on today's day.
- A multi-page ticket opens inside the app on the iPhone, online and offline, and *Schließen* returns to the same place.
