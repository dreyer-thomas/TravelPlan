---
stepsCompleted: [step-01-init, step-02-discovery, step-03-success, step-04-journeys, step-05-domain, step-06-innovation, step-07-project-type, step-08-scoping, step-09-functional, step-10-nonfunctional, step-11-polish, step-e-01-discovery, step-e-02-review, step-e-03-edit]
inputDocuments:
  - /Users/tommy/Development/TravelPlan/_bmad-output/planning-artifacts/product-brief-TravelPlan-2026-02-11.md
  - /Users/tommy/Development/TravelPlan/_bmad-output/brainstorming/brainstorming-session-2026-02-11.md
  - /Users/tommy/Development/TravelPlan/docs/api-contracts-root.md
  - /Users/tommy/Development/TravelPlan/docs/architecture-patterns.md
  - /Users/tommy/Development/TravelPlan/docs/architecture.md
  - /Users/tommy/Development/TravelPlan/docs/component-inventory.md
  - /Users/tommy/Development/TravelPlan/docs/comprehensive-analysis-root.md
  - /Users/tommy/Development/TravelPlan/docs/contribution-guidelines.md
  - /Users/tommy/Development/TravelPlan/docs/critical-folders-summary.md
  - /Users/tommy/Development/TravelPlan/docs/data-models-root.md
  - /Users/tommy/Development/TravelPlan/docs/deployment-configuration.md
  - /Users/tommy/Development/TravelPlan/docs/deployment-guide.md
  - /Users/tommy/Development/TravelPlan/docs/development-guide.md
  - /Users/tommy/Development/TravelPlan/docs/development-instructions.md
  - /Users/tommy/Development/TravelPlan/docs/existing-documentation-inventory.md
  - /Users/tommy/Development/TravelPlan/docs/index.md
  - /Users/tommy/Development/TravelPlan/docs/project-overview.md
  - /Users/tommy/Development/TravelPlan/docs/project-parts-metadata.md
  - /Users/tommy/Development/TravelPlan/docs/project-structure.md
  - /Users/tommy/Development/TravelPlan/docs/source-tree-analysis.md
  - /Users/tommy/Development/TravelPlan/docs/state-management-patterns-root.md
  - /Users/tommy/Development/TravelPlan/docs/technology-stack.md
  - /Users/tommy/Development/TravelPlan/docs/ui-component-inventory-root.md
  - /Users/tommy/Development/TravelPlan/docs/user-provided-context.md
documentCounts:
  briefCount: 1
  researchCount: 0
  brainstormingCount: 1
  projectDocsCount: 22
workflowType: 'prd'
workflow: 'edit'
classification:
  projectType: web_app
  domain: travel_planning_private
  complexity: high
  projectContext: greenfield
lastEdited: '2026-12-17'
editHistory:
  - date: '2026-02-12'
    changes: 'Aligned PRD to BMAD structure, resolved performance target conflict, added transport/maps MVP scope, added restore/import, contributor role, and password reset, clarified GDPR and accessibility requirements.'
  - date: '2026-02-12'
    changes: 'Removed WCAG AA target; clarified no formal accessibility standard required.'
  - date: '2026-07-30'
    changes: 'Removed FR31 (comments/suggestions) — comments and voting feature discontinued per product decision.'
  - date: '2026-08-05'
    changes: 'Added FR38-FR40 (travel documents on stays and activities, plus an offline document packet); annotated NFR2 to state that uploaded media files are in scope. See Sprint Change Proposal 2026-08-05.'
  - date: '2026-09-20'
    changes: 'Added FR41 (foreign-currency cost entry converted to EUR at the ECB daily reference rate). EUR remains the single stored currency and the basis of every total, budget figure and export. See Sprint Change Proposal 2026-09-20.'
  - date: '2026-10-16'
    changes: 'Added FR44-FR45 (AI suggestions for a day, applied as ordered activities with travel legs) and a domain note on data sent to the AI provider. See Sprint Change Proposal 2026-10-16.'
  - date: '2026-10-17'
    changes: 'Rewrote FR42-FR43 and added FR46-FR47 (activities planned by duration as flexible or fixed; plan collision warnings; check-in no longer a warning). Amended FR45. See Sprint Change Proposal 2026-10-17.'
  - date: '2026-10-17'
    changes: 'Amended FR35-FR36 (bucket list entries are activities without a day). Added FR48 (park an activity) and FR49 (park AI suggestions). See Sprint Change Proposal 2026-10-17, Bucket List as a Parking Lot.'
  - date: '2026-10-19'
    changes: 'Added FR50 (planned distance on the trip overview: total kilometres and a per-mode breakdown of the travel legs). Story 7.14.'
  - date: '2026-10-21'
    changes: 'Added FR51 (send a day''s plan and document packet to the signed-in user''s own email address). Amended the Integration Requirements line on email. See Sprint Change Proposal 2026-10-21 (Day by Email).'
  - date: '2026-10-29'
    changes: 'Added FR52-FR57 (connect an AI assistant through an MCP connector with OAuth sign-in; it reads and writes the trips the user may plan; changes are marked KI/AI and can be undone in the app) and NFR5 (connector tokens). Added an Integration Requirements line and a GDPR note. See Sprint Change Proposal 2026-10-29 (MCP Connector).'
  - date: '2026-10-31'
    changes: 'Amended FR53, FR54, FR56 (day note and day picture through the connector). Stories 15.9, 15.10. See Sprint Change Proposal 2026-10-31 (Connector: Day and Route).'
  - date: '2026-11-08'
    changes: 'Added FR58-FR60 (one shared packing list per trip with free categories; take-along items per day, information only; copy from another trip). Amended FR51 (take-along items in the day email), FR53 and FR54 (packing list through the connector). See Sprint Change Proposal 2026-11-08 (Packing List).'
  - date: '2026-11-08'
    changes: 'Amended FR58 (category filter, Story 16.6; free tags and a not-needed state, Stories 16.7 and 16.8) and FR60 (copies carry tags and arrive as needed). Reverses the morning ruling "no tags" at Tommy''s request.'
  - date: '2026-12-02'
    changes: 'Added FR61 (download all documents of a trip as one ZIP, one folder per day plus one for the bucket list, original files). See Sprint Change Proposal 2026-12-02 (Trip Documents ZIP).'
  - date: '2026-12-17'
    changes: 'Added FR62 (save a trip on the device and read it in the app without a connection, including documents and photos). Amended NFR2 (an offline copy is readable on the device without a session). See Sprint Change Proposal 2026-12-17 (The Trip Without a Signal).'
  - date: '2026-12-19'
    changes: 'Added FR63 (the home-screen app opens on today''s day of the one running trip). Amended FR62 (switches back to live data by itself) and FR38 (documents open inside the app on phone and tablet). See Sprint Change Proposal 2026-12-19 (Offline Follow-ups).'
---

# Product Requirements Document - TravelPlan

**Author:** Tommy
**Date:** 2026-02-12

## Executive Summary

TravelPlan is a free, private, day-by-day travel planning web app that makes gaps visible and keeps the full trip in one place. It targets solo planners who want a single source of truth, plus light collaborators who need read access with optional contributions. The differentiator is a structured timeline with idea capture and budget runway visibility that highlights missing accommodations, incomplete day plans, and transport links, enabling fast, confident planning without spreadsheets.

## Success Criteria

### User Success

- **Aha moment:** The user immediately sees what needs to be done next (for example, which days still lack a hotel or transport).
- **Trip “done” state:** All transports are clear, daily accommodations are defined, and every day has a plan.

### Business Success

- **No business goals yet:** Personal tool for private travel planning; no business goals yet.

### Technical Success

- **Performance:** Trip load time is 15 seconds or less for the 95th percentile under normal use.
- **Editing:** Updating plans is straightforward and low-friction.
- **Data reliability:** Trip data is safely stored in durable storage with backup and restore available.

### Measurable Outcomes

- 100% accommodation coverage across trip days
- 100% day-plan presence (even if intentionally empty)
- 95th percentile trip load time <= 15 seconds

## Product Scope

### MVP (Phase 1)

- Secure private accounts with password reset.
- Trip creation with name and date range.
- Day-by-day timeline with gaps clearly visible.
- Accommodation entries per day (status, cost, link).
- Day plans per day (rich text + links).
- Transport segments between days (mode, origin, destination, date/time).
- Map-based trip overview with route visualization.
- Seed a trip by entering start and destination using Google search.
- Budget total and budget runway (planned vs target).
- Idea capture inbox with later placement into day plans.
- Past trips can be viewed as a read-only logbook for reference.
- Share trips with viewer and contributor roles.
- Export and restore/import trip data.

### Phase 2 (Post-MVP)

- Place-capture and later mapping into day plans.
- Route optimization.
- Enhanced map-based day planning and clustering.

### Phase 3 (Expansion)

- Collaboration with shared editing at scale (multiple concurrent contributors).

## User Journeys

### Tom — Primary Success Path (Planner)

**Opening Scene:** Tom wants to plan a New Zealand trip from 14.12 to 23.01. He’s used to paper and spreadsheets, which makes it hard to keep everything consistent.
**Rising Action:** He creates the trip, enters the date range, adds flights and transport segments, and confirms accommodations. Then he fills each day with locations and plans, building the route step-by-step with a map overview.
**Climax:** He sees the entire trip structured day-by-day, with accommodations, transport, and plans aligned, and feels confident it’s under control.
**Resolution:** Tom keeps adding details over time, signs out securely when done, and later uses past trips as a reference logbook.

### Tom — Edge Case (Gaps & Recovery)

**Opening Scene:** Tom notices several days have no accommodations and some days are still empty.
**Rising Action:** He checks Booking.com/Airbnb, finds options, and adds them as links with costs. For empty days, he watches videos or reads articles to collect ideas and fills day plans with notes and links. Transport gaps are visible and filled with route segments.
**Climax:** The gaps disappear and TravelPlan shows a complete, coherent plan. When he forgets his password, he uses the reset flow to regain access.
**Resolution:** Tom regains confidence that nothing critical is missing and continues refining the plan.

### Konni — Viewer + Light Contributor

**Opening Scene:** Konni is traveling with Tom and wants to see the plan clearly without managing all details.
**Rising Action:** She opens the trip, reviews accommodation, transport, and day plans, and checks what’s still open.
**Climax:** [OPEN — comments/suggestions removed 2026-07-30; Konni's engagement moment needs rework once a replacement (or none) is decided.]
**Resolution:** Konni feels included and informed without needing to manage the whole plan.

### Journey Requirements Summary

- Trip creation with date range and basic structure
- Day-by-day planning view with gaps clearly visible
- Accommodation entries per day (with links + cost fields)
- Transport segments between days
- Day plans that allow notes and links
- Map overview of the trip route
- Idea capture inbox and later placement into day plans
- Budget runway visibility based on planned costs
- Viewer and contributor access (view-only vs. full-edit contributor role)

## Domain Requirements

### Compliance & Regulatory (GDPR)

- Users must be able to export their data.
- Users must be able to delete their data.
- Consent must be collected for storing personal data.
- Data retention policy must be defined and documented.
- Users see every assistant connected to their account and can revoke it at any time; revoking stops all further access immediately. **(Added 2026-10-29)**

### Technical Constraints

- Secure access via username/password.
- Data backup/restore capability to recover if the server changes or fails.

### Integration Requirements

- Map integration for overall trip visualization and day-plan mapping.
- Ability to start a trip plan using Google search (start + destination).
- Calendar/email integrations are explicitly not required at this stage. The app sends transactional mail of its own through the operator's SMTP account (password reset, FR4; a day sent to oneself, FR51); it does not connect to the user's mailbox or calendar. **(Amended 2026-10-21)**
- AI provider (Anthropic Claude, with its web search tool) for day suggestions, operator-paid via a server-side key. Requests contain place names and coordinates, the user's free-text wish and existing activity titles — no account or member data. **(Added 2026-10-16)**
- MCP connector (Model Context Protocol, remote, OAuth 2.1) through which a user connects an AI assistant of their choice (for example Claude) to their own account. The assistant reads and writes the trips the user may plan, under that user's rights. Trip content goes to the provider the user authorised, under the user's own account there; the operator holds no provider key for this and pays nothing. **(Added 2026-10-29)**

### Risk Mitigations

- Risk: Data loss or server migration -> mitigate with backup/restore.
- Risk: Privacy exposure -> mitigate with secure access and GDPR-aligned data handling.

## Innovation Analysis

- No competitive differentiation target yet.
- Differentiators: free access, minimal complexity, idea capture flow, budget runway visibility, and gap-focused planning.

## Project-Type Requirements

### Project-Type Overview

TravelPlan is a web SPA targeting Chrome/Safari on desktop and mobile/tablet.

### Technical Architecture Considerations

- SPA architecture
- Cross-device responsive UI (desktop + mobile/tablet)
- No SEO requirements
- Near-real-time awareness of changes by others; refresh is acceptable

### Browser Matrix

- Chrome (desktop + mobile)
- Safari (desktop + iOS)

### Responsive Design

- Full support for desktop and mobile/tablet layouts

### Performance Targets

- Fast page loads (consistent with 15-second trip load target)

### SEO Strategy

- Not required

### Accessibility Level

- No formal accessibility standard required at this stage; follow basic best practices (contrast, focus states, keyboard access).

## Functional Requirements

### User Access & Accounts

- FR1: Users can create a private account to access their trips.
- FR2: Users can sign in to view and manage their trips.
- FR3: Users can sign out to protect their data.
- FR4: Users can reset their password via email.

### Trip Management

- FR5: Users can create a trip with name and date range.
- FR6: Users can view a list of trips.
- FR7: Users can open a trip to see its full timeline.
- FR8: Users can edit trip name and date range.
- FR9: Users can delete a trip.

### Day-by-Day Planning

- FR10: Users can view the trip as a day-by-day list.
- FR11: Users can see which days are missing accommodations.
- FR12: Users can see which days have empty or placeholder plans.

### Accommodation Planning

- FR13: Users can add an accommodation entry for a specific day.
- FR14: Users can mark an accommodation as booked or planned.
- FR15: Users can add a cost for an accommodation entry.
- FR16: Users can add a link to the accommodation (for example, Booking or Airbnb).
- FR17: Users can edit or remove an accommodation entry.

### Day Plans (Rich Text + Links)

- FR18: Users can create a day plan for each day.
- FR19: Users can add rich text notes to a day plan.
- FR20: Users can add links to a day plan.
- FR21: Users can edit or clear a day plan.
- FR42: Whenever an activity, a travel leg or the previous night's check-out changes, the app recomputes the day: flexible activities start directly after the previous activity ends plus the travel time between them, starting from the previous night's check-out (10:00 if none is set; 09:00 on a day without a stay the night before), and move earlier as well as later; fixed activities never move. Travel legs whose two endpoints are no longer consecutive are removed, and the whole change, including every moved activity and removed leg, can be undone. **(Added 2026-10-10 — see Sprint Change Proposal 2026-10-10; widened 2026-10-11; rewritten 2026-10-17 for flexible and fixed activities — see Sprint Change Proposal 2026-10-17)**
- FR43: Users can move an activity one place earlier or later within its day, including past a fixed activity, and the day is recomputed under FR42. A fixed activity's place follows from its time. **(Added 2026-10-10; amended 2026-10-17)**
- FR46: Users plan an activity either as flexible, by giving only how long it takes, or as fixed, by giving a booked start together with an end or a duration. An activity without a duration takes 15 minutes. **(Added 2026-10-17 — see Sprint Change Proposal 2026-10-17)**
- FR47: Users are warned, on the day and in the trip overview, when a day's plan cannot work: an activity cannot be reached by its fixed start, two fixed activities overlap, or the day runs past midnight. The plan is saved anyway. Arriving at the night's stay after its check-in time is not a warning. **(Added 2026-10-17)**

### Budget Awareness (MVP-light)

- FR22: Users can see a total of planned costs entered so far.
- FR23: Users can set a total trip budget.
- FR24: Users can see remaining budget (budget runway) based on planned costs.
- FR41: Users can enter a cost in a foreign currency and have the app convert it to EUR using a published daily exchange rate. EUR remains the stored value and the basis of every total, budget figure and export; the entered amount, its currency and the rate used are kept alongside it so the converted figure can be explained and corrected.

### Transport & Routing

- FR25: Users can add transport segments between days with mode, origin, destination, and time.
- FR26: Users can view a map-based overview of the trip route, including a full-size trip map that can be opened from the overview and inspected via clickable place markers.
- FR27: Users can see travel time and distance for transport segments.
- FR50: Users can see on the trip overview the planned distance of the whole trip, as the sum of the known kilometres of its travel legs, and a breakdown per mode of transport with kilometres, number of legs and travel time. Only legs the day shows are counted. **(Added 2026-10-19 — Story 7.14)**

### Trip Seeding

- FR28: Users can start a trip plan by entering start and destination using Google search.

### Sharing & Collaboration

- FR29: Users can share a trip with a viewer.
- FR30: Viewers can see the trip plan but cannot edit core details.
- ~~FR31: Viewers can add comments or suggestions to days or items.~~ **(Removed 2026-07-30 — comments/voting feature discontinued, see Sprint Change Proposal 2026-07-30)**
- FR32: Owners can grant a contributor role with full edit permissions.

### Data Safety

- FR33: Users can export trip data for backup. **(2026-08-02: the export is a v2 ZIP archive — a `trip.json` manifest plus the uploaded photo files themselves, including travel segments and bucket list items, per Story 2.31. 2026-08-01: capability retained and functional; UI entry point removed from the trip overview by Story 7.8. No user-facing entry point exists until one is decided.)**
- FR34: Users can restore/import trip data from a backup. **(2026-08-01: capability retained and functional; UI entry point removed from the trip overview by Story 7.8. No user-facing entry point exists until one is decided.)**

### Idea Capture & Logbook

- FR35: Users can capture ideas or places in a trip-level bucket list for later placement. A bucket-list entry is an activity without a day: it carries everything an activity carries (title, description, link, pictures, documents, costs, duration, place), and its costs do not count in any total while it has no day. **(Amended 2026-10-17 — see Sprint Change Proposal 2026-10-17, Bucket List as a Parking Lot)**
- FR36: Users can schedule a bucket-list entry onto a specific day; it becomes an activity of that day with all its data and is placed under FR42. **(Amended 2026-10-17)**
- FR48: Users who can plan a trip can park an activity of a day in the bucket list. It leaves the day with all its data, becomes flexible with its duration, the day is recomputed under FR42, and the parking can be undone in one step. **(Added 2026-10-17 — see Sprint Change Proposal 2026-10-17, Bucket List as a Parking Lot)**
- FR37: Users can view past trips as a read-only logbook.

### Travel Documents

- FR38: Users can attach documents (PDF or image files) to an accommodation entry and to a day plan item. On phone and tablet, a document opens inside the app, with all its pages and a way back to the same place. **(Amended 2026-12-19, Story 17.5)**
- FR39: Users can see attached documents on the entry in the day timeline, open them, and delete them from the entry's dialog.
- FR40: Users can produce an offline document packet as a single PDF containing a day's attached documents.
- FR51: Users can send a day's plan, including the day's take-along packing items, with a link to the day and the day's document packet attached, to the email address of their own account, so the day is available offline in their mail app. **(Added 2026-10-21; amended 2026-11-08 — take-along items, Story 16.3)**
- FR61: Users who can open a trip can download all of its attached documents as one ZIP file of the original files, with one folder per day (documents of that day's stay and activities, in timeline order) and one folder for documents on bucket-list entries, as an offline backup of the trip. **(Added 2026-12-02)**

### Offline Reading

- FR62: Users who can open a trip can save it on their device and then read it in the app without a connection: trip overview, days, stays, activities, travel legs, notes, costs, packing list and, for those who can plan the trip, the bucket list, and, if chosen, its documents and photos. The copy refreshes itself when the app is opened with a connection, shows how old it is, cannot be edited, and is deleted on sign-out. When the connection returns while the copy is shown, the app switches back to live data by itself **(amended 2026-12-19, Story 17.3)**. Map backgrounds, AI suggestions and route calculation need a connection. **(Added 2026-12-17)**
- FR63: When TravelPlan is opened as a home-screen app while exactly one of the user's trips is running, it opens on today's day of that trip, online and, for a saved trip, offline. "Today" is the date on the device. **(Added 2026-12-19, Story 17.4)**

### AI Day Suggestions

- FR44: Users who can plan a trip can ask an AI for activity suggestions for a day, describing in free text what they want to do and choosing car, walking or cycling. Each suggestion shows a title, a description, up to three images, a location and a typical visit duration. The day's start and end places are used as context. The feature is available only when the operator has configured an AI provider key. **(Added 2026-10-16 — see Sprint Change Proposal 2026-10-16)**
- FR45: Users can select any number of suggestions and apply them in one step. The selected suggestions become activities in visiting order along the day's route, as flexible activities with the suggested duration, appended after the day's last activity and placed under FR42, and travel legs between them in the chosen mode. The whole application can be undone in one step. **(Added 2026-10-16; amended 2026-10-17)**
- FR49: When applying suggestions, users choose for each selected suggestion whether to schedule it on the day or park it in the bucket list. Parked suggestions keep their title, description, place, pictures and duration. **(Added 2026-10-17)**

### Packing List

- FR58: Users can keep one shared packing list per trip. Each item has a name and an optional free category; items are grouped by category. Users who can plan the trip can add, rename, recategorize, tick off as packed and delete items; deleting an item linked to days asks for confirmation and removes it from those days. Viewers see the list read-only. Items can carry any number of free tags for what still needs doing before packing (such as to buy, to repair, to charge, to declare at customs). An item can be marked as not needed on this trip: it stays on the list, counts neither as open nor as packed and cannot be linked to days, so one list can be carried from trip to trip. Everyone viewing the list can narrow it to one or more categories and tags, so travellers who split the packing by area see only their own part and one tap shows what is still to buy; the choice is remembered per viewer in the browser. **(Added 2026-11-08 — see Sprint Change Proposal 2026-11-08, Packing List; category filter added 2026-11-08, Story 16.6; not needed and tags added 2026-11-08, Stories 16.7 and 16.8)**
- FR59: Users who can plan a trip can link packing items to a day, or create a new item from a day (it is added to the trip's list, unpacked). The day view shows its linked items as information only, without a checkbox; removing an item from a day only unlinks it. **(Added 2026-11-08)**
- FR60: Users who can plan a trip can copy packing items from any other trip they can see. Copied items arrive unpacked and needed, without day links but with their tags, and names already on the list are skipped. **(Added 2026-11-08; amended 2026-11-08, Stories 16.7 and 16.8)**

### Planning with an AI Assistant (Connector)

- FR52: Users can connect an AI assistant to their account by adding TravelPlan as a connector in the assistant, signing in to TravelPlan and confirming the connection. Users can see their connected assistants and revoke each one. **(Added 2026-10-29 — see Sprint Change Proposal 2026-10-29, MCP Connector)**
- FR53: A connected assistant can read every trip on which the user may plan (owner or contributor): its days (with each day's note and picture), activities with times, durations and places, stays, travel legs, the bucket list, the packing list, costs, links, documents and images. Trips the user may only view are not visible to it. **(Added 2026-10-29; amended 2026-10-31 — day note and picture, Story 15.9; amended 2026-11-08 — packing list, Story 16.4)**
- FR54: A connected assistant can create, change, delete, reorder, park and schedule activities, create, change and delete stays, travel legs, costs and links, change each day's note, and add, change, tick off, delete and link to days the items of the packing list, on those trips, under the same rules as the app (FR42, FR43, FR46-FR48, FR41). It cannot create, rename, re-date or delete a trip, change its budget, or manage its members. **(Added 2026-10-29; amended 2026-10-31 — day note and picture, Story 15.9; amended 2026-11-08 — packing list, Story 16.4)**
- FR55: A connected assistant can apply a whole day plan in one step, either appending to the day or replacing its activities, with travel legs between them; the day is recomputed under FR42. **(Added 2026-10-29)**
- FR56: A connected assistant can download a trip's documents and images, attach documents and images to activities and stays, and set or remove a day's picture, under the same file types and limits as the app. **(Added 2026-10-29; amended 2026-10-31 — day note and picture, Story 15.9)**
- FR57: Every entry created or changed through a connector shows a marker ("KI" in German, "AI" in English) until a person changes it in the app. Each change made through a connector can be undone from the app, and by the assistant, in one step, unless something it touched has changed since. **(Added 2026-10-29)**

## Non-Functional Requirements

### Performance

- NFR1: The system shall load a trip in 15 seconds or less for the 95th percentile under normal conditions as measured by client-side performance timing.

### Security

- NFR2: The system shall require authenticated access to all trip data. **(2026-08-05: this explicitly includes uploaded media files — hero images, day images, accommodation and activity photos, and documents. Until Story 8.3 these were served as static files from `public/`, i.e. to anyone holding the URL. Story 8.3 closes that gap; the requirement itself is unchanged.)** **(2026-12-17: the server requirement is unchanged. A copy a signed-in user saved on their own device under FR62 can be read on that device without a session, until they sign out or delete it, another account signs in there, or the device learns online that access to the trip has ended.)**
- NFR3: Encryption at rest is not required at this stage.
- NFR5: Connector access shall use short-lived, audience-bound access tokens with rotating refresh tokens, stored only as hashes; tokens shall be revoked on revocation by the user, on password change and on account deletion, and shall never grant more than the user's own rights on a trip. **(Added 2026-10-29)**

### Reliability

- NFR4: Backup files must be durable and recoverable; restore operations must complete successfully in under 2 minutes for trips up to 90 days with up to 500 items (plans, stays, links, transports).
