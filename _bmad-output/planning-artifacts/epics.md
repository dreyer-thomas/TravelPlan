---
stepsCompleted: [step-01-validate-prerequisites, step-02-design-epics, step-03-create-stories, step-04-final-validation]
inputDocuments:
  - /Users/tommy/Development/TravelPlan/_bmad-output/planning-artifacts/prd.md
  - /Users/tommy/Development/TravelPlan/_bmad-output/planning-artifacts/architecture.md
  - /Users/tommy/Development/TravelPlan/_bmad-output/planning-artifacts/ux-design-specification.md
---

# TravelPlan - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for TravelPlan, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: Users can create a private account to access their trips.
FR2: Users can sign in to view and manage their trips.
FR3: Users can sign out to protect their data.
FR4: Users can create a trip with name and date range.
FR5: Users can view a list of trips.
FR6: Users can open a trip to see its full timeline.
FR7: Users can edit trip name and date range.
FR8: Users can delete a trip.
FR9: Users can view the trip as a day-by-day list.
FR10: Users can see which days are missing accommodations.
FR11: Users can see which days have empty or placeholder plans.
FR12: Users can add an accommodation entry for a specific day.
FR13: Users can mark an accommodation as booked or planned.
FR14: Users can add a cost for an accommodation entry.
FR15: Users can add a link to the accommodation (e.g., Booking/Airbnb).
FR16: Users can edit or remove an accommodation entry.
FR17: Users can create a day plan for each day.
FR18: Users can add rich text notes to a day plan.
FR19: Users can add links to a day plan.
FR20: Users can edit or clear a day plan.
FR21: Users can see a total of planned costs entered so far.
FR22: Users can share a trip with a viewer.
FR23: Viewers can see the trip plan but cannot edit core details.
~~FR24: Viewers can add comments/suggestions to days or items.~~ **(Removed 2026-07-30 — comments/voting feature discontinued, see Sprint Change Proposal 2026-07-30)**
FR25: Users can export or back up trip data for recovery. **(2026-08-01: capability retained; UI entry point removed from the trip overview by Story 7.8 — reachable via API only until a new entry point is decided)**
FR34: Users can restore/import trip data from a backup. **(2026-08-01: capability retained; UI entry point removed from the trip overview by Story 7.8 — reachable via API only until a new entry point is decided)**
FR26: Maps integration for overall trip visualization and day-plan mapping.
FR27: Ability to start a trip plan using Google (start + destination).
FR28: Owners can grant a contributor role with full edit permissions.
FR29: Users can reset their password via email.
FR30: Users can add, view, edit, and delete trip-level bucket list entries. An entry is an activity without a day and carries everything an activity carries. (Amended 2026-10-17)
FR31: Users can schedule a bucket list entry onto a day; it moves there with all its data. (Amended 2026-10-17)
FR35: Trip owners can view a list of all registered users in the system, to help decide who to invite as a collaborator and avoid duplicate-account confusion.
FR38: Users can attach documents (PDF or image files) to an accommodation entry and to a day plan item. On phone and tablet, a document opens inside the app, with all its pages and a way back (amended 2026-12-19, Story 17.5).
FR39: Users can see attached documents on the entry in the day timeline, open them, and delete them from the entry's dialog.
FR40: Users can produce an offline document packet as a single PDF containing a day's attached documents.
FR41: Users can enter a cost in a foreign currency and have the app convert it to EUR using a published daily exchange rate. EUR remains the stored value and the basis of every total, budget figure and export; the entered amount, its currency and the rate used are kept alongside it so the converted figure can be explained and corrected.
FR42: Whenever an activity, a travel leg or the previous night's check-out changes, the app recomputes the day: flexible activities start directly after the previous activity ends plus the travel time between them, starting from the previous night's check-out (10:00 if none is set; 09:00 on a day without a stay the night before), and move earlier as well as later; fixed activities never move. Travel legs whose two endpoints are no longer consecutive are removed, and the whole change, including every moved activity and removed leg, can be undone.
FR43: Users can move an activity one place earlier or later within its day, including past a fixed activity, and the day is recomputed under FR42. A fixed activity's place follows from its time.
FR46: Users plan an activity either as flexible, by giving only how long it takes, or as fixed, by giving a booked start together with an end or a duration. An activity without a duration takes 15 minutes.
FR47: Users are warned, on the day and in the trip overview, when a day's plan cannot work: an activity cannot be reached by its fixed start, two fixed activities overlap, or the day runs past midnight. The plan is saved anyway. Arriving at the night's stay after its check-in time is not a warning.
FR48: Users who can plan a trip can park an activity of a day in the bucket list, keeping all its data; the day is recomputed and the parking can be undone.
FR49: When applying AI suggestions, users choose for each selected suggestion whether to schedule it or park it in the bucket list.
FR50: Users can see on the trip overview the planned distance of the whole trip (sum of known kilometres) and a per-mode breakdown with kilometres, number of legs and travel time; only legs the day shows are counted.
FR51: Users can send a day's plan, including its take-along packing items, with a link to the day and the day's document packet attached, to their own account's email address for offline use.
FR52: Users can connect an AI assistant to their account through a connector (sign-in and consent) and see and revoke connected assistants.
FR53: A connected assistant can read every trip the user may plan (owner/contributor): days, activities, stays, legs, bucket list, packing list, costs, links, documents, images. View-only trips are invisible to it.
FR54: A connected assistant can create, change, delete, reorder, park and schedule activities, and manage stays, legs, costs, links and the packing list, under the app's rules; it cannot create, rename, re-date or delete trips, change budgets, or manage members.
FR55: A connected assistant can apply a whole day plan in one step (append or replace), with travel legs; the day is recomputed.
FR56: A connected assistant can download documents and images and attach new ones to activities and stays, under the app's types and limits.
FR57: Entries created or changed through a connector show a KI/AI marker until a person changes them; each connector change can be undone in one step from the app or by the assistant, unless something it touched changed since.
FR58: Users can keep one shared packing list per trip, with items carrying a name, an optional free category and any number of free tags; planners add, rename, recategorize, tag, tick off, mark as not needed this time and delete items (deleting an item linked to days asks first); not-needed items stay on the list but count neither as open nor as packed and cannot be linked to days; everyone can narrow the list by category and tag; viewers read only.
FR59: Planners can link packing items to a day or create one from a day (it joins the trip list, unpacked); the day shows them as information only, and removing one from a day only unlinks it.
FR60: Planners can copy packing items from any other trip they can see; copies arrive unpacked, needed, without day links but with their tags, and existing names are skipped.
FR61: Users who can open a trip can download all its documents as one ZIP of original files: one folder per day (stay and activities in timeline order) plus one folder for the bucket list.
FR62: Users who can open a trip can save it on their device and read it in the app without a connection (plan, costs, packing list, bucket list for planners; documents and photos if chosen); the copy refreshes itself online, shows its age, is read-only and is deleted on sign-out; when the connection returns, the app switches back to live data by itself (amended 2026-12-19, Story 17.3).
FR63: When TravelPlan is opened as a home-screen app while exactly one of the user's trips is running, it opens on today's day of that trip, online and, for a saved trip, offline (added 2026-12-19, Story 17.4).

### NonFunctional Requirements

NFR1: GDPR compliance is required (user data handling, privacy, consent).
NFR2: Secure access via username/password.
NFR3: Data backup/restore capability to recover if server changes or fails.
NFR4: SPA architecture.
NFR5: Cross-device responsive UI (desktop + mobile/tablet).
NFR6: Browser support for Chrome (desktop + mobile) and Safari (desktop + iOS).
NFR7: No SEO requirements.
NFR8: Near-real-time awareness of changes by others; refresh is acceptable.
NFR9: No formal accessibility standard required at this stage.
NFR10: Trip loads within ~15 seconds under normal use.
NFR12: Encryption is not required at this stage.
NFR13: External links must be supported in day plans and accommodations.
NFR14: Connector tokens are short-lived, audience-bound, rotating, stored hashed, revoked on user revocation, password change and account deletion, and never exceed the user's rights on a trip.

### Additional Requirements

- Starter template: Next.js default starter (`create-next-app`) with TypeScript and App Router; initialization should be the first implementation story.
- Database: SQLite with Prisma Migrate (Prisma CLI 7.3.0, `@prisma/client` 7.3.0, SQLite 3.51.1).
- Auth: JWT in HTTP-only cookies (SameSite=Lax, Secure in prod) with bcrypt 6.0.0; role-based access (owner/viewer).
- Security: CSRF protection enabled for state-changing requests; basic rate limiting on auth endpoints.
- API: REST with Zod validation (4.1.11); error envelope `{ error: { code, message, details } }` and success `{ data, error }`.
- Frontend: Redux Toolkit 2.11.2 for state; React Hook Form 7.71.1; TipTap 3 for rich text.
- Infrastructure: Debian 13 (trixie), Nginx for TLS, Node.js LTS v24, systemd process management; basic logging only.
- Maps library guidance: Leaflet 1.9.4 preferred over 2.0.0-alpha.
- Naming/format rules: DB snake_case; API JSON camelCase; dates ISO 8601 UTC.
- UX system: Material UI as baseline component system; custom components for trip overview, navigation rail, day plan timeline, accommodation table, gap badges, route map, budget summary, suggestion/voting widget.
- UX layout: overview-first, navigation rail on desktop and compact tab bar on mobile; persistent overview summary across modes.
- Responsive: breakpoints for mobile/tablet/desktop, desktop-first with responsive stacking; mobile optimized for quick reference and light edits.
- Accessibility: no formal standard; still keep strong contrast, visible focus, full keyboard navigation, touch targets >= 44x44px, map views paired with text summaries.

### FR Coverage Map

FR1: Epic 1 - Secure Access & Personal Workspace
FR2: Epic 1 - Secure Access & Personal Workspace
FR3: Epic 1 - Secure Access & Personal Workspace
FR4: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR5: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR6: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR7: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR8: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR9: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR10: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR11: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR12: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR13: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR14: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR15: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR16: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR17: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR18: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR19: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR20: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR21: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR22: Epic 5 - Sharing & Light Contribution
FR23: Epic 5 - Sharing & Light Contribution
~~FR24: Epic 5 - Sharing & Light Contribution~~ (Removed 2026-07-30 — comments/voting discontinued)
FR25: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR34: Epic 2 - Core Trip Planning (Days, Stays, Plans, Budget, Export)
FR26: Epic 3 - Route & Map-Based Planning
FR27: Epic 3 - Route & Map-Based Planning
FR28: Epic 5 - Sharing & Light Contribution
FR29: Epic 1 - Secure Access & Personal Workspace
FR30: Epic 4 - Trip Bucket List (Idea Capture); Epic 14 - The Bucket List as a Parking Lot (amended 2026-10-17)
FR31: Epic 4; Epic 14 (amended 2026-10-17)
FR35: Epic 5 - Sharing & Light Contribution
FR38: Epic 9 - Travel Documents
FR39: Epic 9 - Travel Documents
FR40: Epic 9 - Travel Documents
FR41: Epic 10 - Costs in Another Currency
FR42: Epic 11 - Day Plans That Recalculate Themselves; Epic 13 - Days Planned by Duration (rewritten 2026-10-17)
FR43: Epic 11; Epic 13 (amended 2026-10-17)
FR44: Epic 12 - AI Suggestions for the Day
FR45: Epic 12 - AI Suggestions for the Day; Epic 13 (amended 2026-10-17)
FR46: Epic 13 - Days Planned by Duration
FR47: Epic 13 - Days Planned by Duration
FR48: Epic 14 - The Bucket List as a Parking Lot
FR49: Epic 14 - The Bucket List as a Parking Lot
FR50: Epic 7 - Visual Redesign — Light Cockpit System (Story 7.14, added 2026-10-19)
FR51: Epic 9 - Travel Documents (Story 9.3, added 2026-10-21; + Story 16.3)
FR52: Epic 15 - Plan with Claude (Stories 15.1, 15.3, added 2026-10-29)
FR53: Epic 15 (Story 15.2; + Story 16.4)
FR54: Epic 15 (Stories 15.4, 15.6; + Story 16.4)
FR55: Epic 15 (Story 15.5)
FR56: Epic 15 (Story 15.7)
FR57: Epic 15 (Story 15.4; applied by 15.5-15.7; + Story 16.4)
FR58: Epic 16 - The Packing List (Story 16.1, added 2026-11-08; + Stories 16.6, 16.7, 16.8)
FR59: Epic 16 (Story 16.2)
FR60: Epic 16 (Story 16.5; amended by 16.7, 16.8)
FR61: Epic 9 - Travel Documents (Story 9.4, added 2026-12-02)
FR62: Epic 17 - The Trip Without a Signal (Stories 17.1, 17.2, added 2026-12-17; 17.3, 17.5 amended 2026-12-19)
FR63: Epic 17 - The Trip Without a Signal (Story 17.4, added 2026-12-19)

## Epic List

### Epic 1: Secure Access & Personal Workspace
Users can create accounts and safely access their private trips.
**FRs covered:** FR1, FR2, FR3, FR29

### Epic 2: Core Trip Planning (Days, Stays, Plans, Budget, Export)
Users can create trips, manage day-by-day planning, accommodations, day plans, and see planned costs; export data for safety.
**FRs covered:** FR4, FR5, FR6, FR7, FR8, FR9, FR10, FR11, FR12, FR13, FR14, FR15, FR16, FR17, FR18, FR19, FR20, FR21, FR25, FR34

### Epic 3: Route & Map-Based Planning
Users can visualize trips and days on maps and seed a trip from Google start + destination.
**FRs covered:** FR26, FR27

### Epic 4: Trip Bucket List (Idea Capture)
Users can collect unplanned places at the trip level and add them to day plans later.
**FRs covered:** FR30, FR31

### Epic 5: Sharing & Light Contribution
Users can share trips with viewers who can comment/suggest without changing core details.
**FRs covered:** FR22, FR23, FR28, FR35

### Epic 6: Usability Refinements
Users can iterate on focused UX improvements that simplify planning screens without changing the core product model.
**FRs covered:** FR6, FR9, FR23

### Epic 7: Visual Redesign — Light Cockpit System
Users experience the approved `DESIGN.md`/`EXPERIENCE.md` visual system across every screen instead of the current inconsistent styling — no new capability, existing screens re-skinned to the new tokens/components.
**FRs covered:** FR6, FR9, FR22 (no new FRs — implements an already-approved design spine, not new product capability); FR50 (Story 7.14, added 2026-10-19 — the one exception: new content on the redesigned trip overview, placed here because every overview card was built in this epic)

### Epic 8: Maintenance & Infrastructure
The maintainer can keep the runtime, toolchain, and accumulated technical debt current without threading infrastructure work through feature or redesign epics.
**FRs covered:** None (infrastructure and maintenance; no new product capability)

### Epic 9: Travel Documents
Users can keep tickets and booking confirmations as the original files on the stay or activity they belong to, see and open them from the day timeline, and take them offline as one PDF per day or as a ZIP of all the trip's original files.
**FRs covered:** FR38, FR39, FR40, FR51, FR61

### Epic 10: Costs in Another Currency
Users can type a price in the currency it was quoted in and have the app convert it to EUR, keeping what was entered and the rate that was applied so the stored figure stays explainable.
**FRs covered:** FR41

### Epic 11: Day Plans That Recalculate Themselves
Users can change one time on a day — an activity, a travel leg or the morning's check-out — and have the rest of the day follow — later activities pushed back as far as needed, travel legs that no longer fit removed, the order changed only when they ask — and take the whole change back in one step.
**FRs covered:** FR42, FR43

### Epic 12: AI Suggestions for the Day
Users who plan a trip can describe what they want from a day, get AI suggestions for stops between the morning's stay and the evening's, pick the ones they like, and have them placed on the day in visiting order with times and travel legs — undoable in one step.
**FRs covered:** FR44, FR45

### Epic 13: Days Planned by Duration
Users say how long they want to spend somewhere and the app works out when; only bookings keep a fixed time, and the app says plainly when the day no longer adds up.
**FRs covered:** FR42 (rewritten), FR43 (amended), FR45 (amended), FR46, FR47

### Epic 14: The Bucket List as a Parking Lot
Users park what does not fit into a day, an activity or an AI suggestion, in the bucket list with everything it carries, and schedule it onto another day later without retyping anything.
**FRs covered:** FR30 (amended), FR31 (amended), FR48, FR49

### Epic 15: Plan with Claude — the TravelPlan Connector
Users who plan a trip connect their AI assistant to TravelPlan once, sign in, and from then on the assistant reads the trip and writes the planned days straight into it, every change marked KI/AI and undoable, instead of being copied over by hand.
**FRs covered:** FR52, FR53, FR54, FR55, FR56, FR57

### Epic 16: The Packing List
The travellers keep one shared packing list on the trip, tick it off while packing, tag what still needs doing, set aside what this trip doesn't need, narrow it to their own categories or tags, and see on each day what to take along; the connected assistant works on the same list.
**FRs covered:** FR58, FR59, FR60 (+ FR51, FR53, FR54, FR57 amendments)

### Epic 17: The Trip Without a Signal
Travellers save a trip on their phone or tablet once, and from then on open TravelPlan as usual and read the plan, and the tickets if they want them, even with no connection.
**FRs covered:** FR62, FR63 (+ FR38 amendment)

## Epic 1: Secure Access & Personal Workspace

Users can create accounts and safely access their private trips.

### Story 1.1: Initialize Project From Starter Template

As a developer,
I want to initialize the project from the approved Next.js starter template,
So that the codebase is ready for feature implementation.

**FRs covered:** Additional requirement (starter template initialization)

**Acceptance Criteria:**

**Given** I am starting implementation
**When** I initialize the project using `create-next-app` with the agreed settings
**Then** a new project is created and runs locally
**And** the repository contains the default Next.js structure

### Story 1.2: Register With Email and Password

As a new user,
I want to create an account with email and password,
So that I can access my private trips.

**FRs covered:** FR1

**Acceptance Criteria:**

**Given** I am logged out
**When** I submit a valid email and password
**Then** my account is created and I am signed in with a session cookie
**And** I see a success state

**Given** I submit an invalid email format
**When** I attempt to register
**Then** I see a validation error and my account is not created

**Given** I submit a weak or empty password
**When** I attempt to register
**Then** I see a validation error and my account is not created

**Given** the email is already registered
**When** I attempt to register
**Then** I see an error indicating the account exists

### Story 1.3: Sign In With Email and Password

As a returning user,
I want to sign in with my email and password,
So that I can access my trips.

**FRs covered:** FR2

**Acceptance Criteria:**

**Given** I am logged out
**When** I submit valid credentials
**Then** I am signed in with a session cookie
**And** I can access authenticated pages

**Given** I submit invalid credentials
**When** I attempt to sign in
**Then** I see an error and remain logged out

### Story 1.4: Sign Out From Current Device

As a signed-in user,
I want to sign out from my current device,
So that my session is no longer active.

**FRs covered:** FR3

**Acceptance Criteria:**

**Given** I am signed in
**When** I sign out
**Then** my current session cookie is cleared
**And** I am redirected to the signed-out state

**Given** I am signed out
**When** I attempt to access authenticated pages
**Then** I am blocked and prompted to sign in

### Story 1.5: Reset Password by Email

As a user who forgot my password,
I want to reset my password via email,
So that I can regain access.

**FRs covered:** FR29

**Acceptance Criteria:**

**Given** I am logged out
**When** I request a password reset with my email
**Then** I receive a reset link or code

**Given** I have a valid reset link or code
**When** I set a new password
**Then** I can sign in with the new password

**Given** I use an invalid or expired reset link or code
**When** I attempt to reset my password
**Then** I see an error and the password is not changed

## Epic 2: Core Trip Planning (Days, Stays, Plans, Budget, Export)

Users can create trips, manage day-by-day planning, accommodations, day plans, and see planned costs; export data for safety.

### Story 2.1: Create Trip With Date Range and Auto-Generated Days

As a trip planner,
I want to create a trip with a name and date range,
So that my trip is set up with a full set of days to plan.

**FRs covered:** FR4, FR9

**Acceptance Criteria:**

**Given** I am signed in
**When** I create a trip with a name, start date, and end date
**Then** the trip is created
**And** a day entry is auto-generated for every date in the range

**Given** I submit an invalid or empty name
**When** I attempt to create the trip
**Then** I see a validation error and the trip is not created

**Given** I submit an invalid date range
**When** I attempt to create the trip
**Then** I see a validation error and the trip is not created

### Story 2.2: View Trips List and Open Trip Timeline

As a trip planner,
I want to see my trips and open a trip,
So that I can access the full day-by-day timeline.

**FRs covered:** FR5, FR6, FR9

**Acceptance Criteria:**

**Given** I am signed in
**When** I open the trips list
**Then** I see all of my trips

**Given** I select a trip
**When** I open it
**Then** I see the day-by-day list for that trip

### Story 2.3: Edit or Delete Trip Details

As a trip planner,
I want to edit or delete a trip,
So that I can keep my plans accurate and clean.

**FRs covered:** FR7, FR8

**Acceptance Criteria:**

**Given** I am viewing a trip
**When** I update the trip name or date range
**Then** the trip is updated
**And** the day entries are adjusted to match the new date range

**Given** I delete a trip
**When** I confirm deletion
**Then** the trip and all its associated data are removed

### Story 2.4: See Planning Gaps in Day View

As a trip planner,
I want to see which days are missing accommodations or plans,
So that I can quickly fill the gaps.

**FRs covered:** FR10, FR11

**Acceptance Criteria:**

**Given** I am viewing a trip
**When** any day has no accommodation for its night
**Then** that day is flagged as missing accommodation

**Given** I am viewing a trip
**When** any day has no day plan items
**Then** that day is flagged as missing a plan

### Story 2.5: Add or Update Nightly Accommodation

As a trip planner,
I want to add or update one accommodation per night,
So that each night in the trip is covered.

**FRs covered:** FR12, FR16

**Acceptance Criteria:**

**Given** I am viewing a trip day
**When** I add an accommodation for that night
**Then** the accommodation is saved and linked to that night

**Given** an accommodation exists for the night
**When** I update it
**Then** the changes are saved

**Given** an accommodation exists for the night
**When** I remove it
**Then** the night is marked as missing accommodation

### Story 2.6: Track Accommodation Status, Cost, and Link

As a trip planner,
I want to mark an accommodation as planned or booked and capture cost and link,
So that I can track status and spending.

**FRs covered:** FR13, FR14, FR15

**Acceptance Criteria:**

**Given** I am editing a night's accommodation
**When** I set status to planned or booked
**Then** the status is saved and displayed

**Given** I enter a cost value
**When** I save the accommodation
**Then** the cost is stored and included in totals

**Given** I enter an external link
**When** I save the accommodation
**Then** the link is stored and accessible from the accommodation

### Story 2.7: Create and Edit Day Plan Items With Links

As a trip planner,
I want to add multiple day plan items with rich text and links,
So that I can capture notes and references for each day.

**FRs covered:** FR17, FR18, FR19, FR20

**Acceptance Criteria:**

**Given** I am viewing a trip day
**When** I add a day plan item with rich text
**Then** the item is saved for that day

**Given** I add a link to a day plan item
**When** I save the item
**Then** the link is stored and accessible

**Given** I edit or delete a day plan item
**When** I save changes
**Then** the updates are reflected in the day plan

### Story 2.8: Budget Totals by Trip and by Day

As a trip planner,
I want to see planned costs by day and in total,
So that I can track my budget as I plan.

**FRs covered:** FR21

**Acceptance Criteria:**

**Given** accommodations have costs
**When** I view a trip
**Then** I see the total planned cost

**Given** accommodations have costs for a specific day
**When** I view that day
**Then** I see the planned cost subtotal for that day

### Story 2.9: Export Trip Backup as JSON

As a trip planner,
I want to export my trip data as JSON,
So that I can back up or recover my plans.

**FRs covered:** FR25

**Acceptance Criteria:**

**Given** I am viewing a trip
**When** I export the trip
**Then** I receive a JSON file with all trip data

**Given** I am not signed in
**When** I attempt to export a trip
**Then** I am blocked from exporting

### Story 2.10: Restore/Import Trip Data from JSON

As a trip planner,
I want to restore or import my trip data from a JSON backup,
So that I can recover plans or migrate between environments.

**FRs covered:** FR34

**Acceptance Criteria:**

**Given** I am signed in
**When** I import a valid trip JSON backup
**Then** the trip and all associated data are restored
**And** I see a success state

**Given** the import file is invalid or incomplete
**When** I attempt to import
**Then** I see a validation error and no data is overwritten

**Given** a trip with the same name already exists
**When** I import a backup
**Then** I am prompted to confirm overwrite or create a new trip

### Story 2.12: Day View Detail Layout With Overview Toggle

As a trip planner,
I want a dedicated day view for detailed planning,
so that I can keep the overview compact while focusing on one day at a time.

**FRs covered:** FR9, FR21

**Acceptance Criteria:**

**Given** I am viewing the trip overview
**When** I select a day or choose the day view action
**Then** I see a day view for that specific date
**And** the overview remains the primary navigation surface

**Given** I am in day view
**When** I review the layout
**Then** a left-side timeline lists the day in chronological order (previous night accommodation, day activities, current night accommodation)
**And** a right-side panel shows day budget total with itemized entries

**Given** I am in the trip overview
**When** I look for per-day actions
**Then** I see only a day selection entry point (no per-day action buttons)

### Story 2.18: Rich Text Editor Formatting and Rendered Day Items

As a trip planner,
I want formatting options in the day-entry editor and formatted rendering in day item cards,
So that my daily plan entries are richer and easier to read.

**FRs covered:** FR18, FR19, FR20

**Acceptance Criteria:**

**Given** I open add/edit for a day plan item
**When** the editor is shown
**Then** I can access formatting controls including italic and image insertion

**Given** I apply formatting in the editor
**When** I save the day plan item
**Then** formatting is persisted without breaking existing day plan content

**Given** a day plan item contains formatted content
**When** it is rendered in day timeline cards
**Then** the card shows formatted output (for example italic text and embedded images), not plain-text-only extraction

**Given** older day plan items exist
**When** day cards render
**Then** legacy entries still display correctly with no regression

### Story 2.19: Day Plan Item Costs in Day and Trip Totals

As a trip planner,
I want each day plan item to have an optional cost,
So that day and trip totals reflect all planned spending.

**FRs covered:** FR21

**Acceptance Criteria:**

**Given** I add or edit a day plan item
**When** I enter a cost
**Then** the item saves with that cost

**Given** day plan items have costs
**When** I view day details
**Then** those costs are included in the day total and visible in day budget entries

**Given** a trip has day plan item costs across days
**When** I view the trip planned total
**Then** the total includes accommodation costs plus day plan item costs

**Given** a day plan item has no cost
**When** totals are calculated
**Then** the item contributes zero and no error is shown

### Story 2.20: Day Entry Title in Day View and Cost List

As a trip planner,
I want every day plan entry to have a title,
So that the entry is easier to scan in day view and cost bookings use a clear label.

**FRs covered:** FR21

**Acceptance Criteria:**

**Given** I create or edit a day plan item
**When** I save the item
**Then** a non-empty title is required

**Given** a day plan item has a title
**When** I open day view
**Then** the title is shown in bold in the day plan item card

**Given** a day plan item has a cost
**When** I open the day budget list
**Then** the cost entry label uses the day plan item title

**Given** I update an existing day plan item title
**When** I save and view the day budget list
**Then** the cost label reflects the updated title

**Given** there are existing day plan items without titles
**When** I open add/edit and save
**Then** validation requires a title before save

### Story 2.21: Day Plan Item From/To Time and Card Tag

As a trip planner,
I want every day plan item to include a from time and a to time,
So that I can understand the planned time window for each activity.

**FRs covered:** FR21

**Acceptance Criteria:**

**Given** I create or edit a day plan item
**When** I save without a from time or to time
**Then** save is blocked with validation errors

**Given** I create or edit a day plan item
**When** I save with both times and to is after from
**Then** the time range is stored with the day plan item

**Given** I create or edit a day plan item
**When** to is equal to or earlier than from
**Then** save is blocked with a validation error

**Given** a day plan item has from and to times
**When** I view the day entry card
**Then** the time range is shown as a tag in the format HH:mm - HH:mm

**Given** there are existing day plan items without times
**When** I open day view
**Then** existing items still render without regression

### Story 2.22: Accommodation Check-in and Check-out Times

As a trip planner,
I want to set check-in and check-out times for accommodations in day view,
So that I can model when I am at the hotel around the day plan.

**FRs covered:** FR12, FR16

**Acceptance Criteria:**

**Given** I am viewing a trip day in day view
**When** I edit the previous-night accommodation entry
**Then** I can set a checkout time for that accommodation
**And** the time is saved with that accommodation

**Given** I am viewing a trip day in day view
**When** I edit the current-night accommodation entry
**Then** I can set a check-in time for that accommodation
**And** the time is saved with that accommodation

**Given** an accommodation is created without a time
**When** I view the accommodation time fields
**Then** checkout defaults to 10:00 for the previous-night accommodation
**And** check-in defaults to 16:00 for the current-night accommodation

**Given** check-in and check-out times are set for a day
**When** I view the day view timeline context
**Then** the time from midnight to checkout is considered hotel time for the previous night
**And** the time from check-in to midnight is considered hotel time for the current night

**Given** I edit accommodation times to any values
**When** I save
**Then** the system stores the times without enforcing ordering validation

### Story 2.23: Day View Travel Segments Between Items

As a trip planner,
I want to add travel segments between each pair of adjacent day items,
So that I can plan the time needed to move between locations.

**FRs covered:** FR25

**Acceptance Criteria:**

**Given** I am viewing a trip day in day view
**When** I look between adjacent timeline items (including previous-night accommodation, day items, and current-night accommodation)
**Then** I see a compact travel segment region between each pair

**Given** I open a travel segment between two adjacent items
**When** I save a transport type and duration
**Then** the travel segment is stored and shown in the day view

**Given** I choose transport type `car`
**When** I save the travel segment
**Then** I can enter a distance in kilometers and it is stored

**Given** I choose a transport type that is not `car`
**When** I save the travel segment
**Then** distance is not required

**Given** adjacent items have locations
**When** I open the travel segment
**Then** I can trigger a Google Maps directions link using those locations

### Story 2.31: Complete Trip Backup Export With Photos, Travel Segments, and Bucket List

As a trip planner,
I want to export a complete backup of my trip that includes travel segments, bucket list items, and the uploaded photos themselves,
So that I have a fully self-contained backup that does not depend on the original server's file storage.

**FRs covered:** FR25

**Acceptance Criteria:**

**Given** I export a trip
**When** the export is generated
**Then** it includes everything the current export includes (trip, days, accommodations, day plan items, payments) plus travel segments and bucket list items

**Given** an accommodation or day plan item has uploaded photos
**When** I export the trip
**Then** the photo files themselves are included in the exported package, not just a reference URL

**Given** an accommodation or day plan item has no photos
**When** I export the trip
**Then** the export succeeds without errors for that item

**Given** the export completes
**When** I download it
**Then** I receive a single file (e.g., an archive containing a JSON manifest plus photo files) that is portable to another system without depending on the original server's `/uploads` storage

**Given** I am not the trip owner
**When** I attempt to export the trip
**Then** I am blocked from exporting

### Story 2.32: Complete Trip Backup Import With Photos, Travel Segments, and Bucket List

As a trip planner,
I want to import a complete trip backup including travel segments, bucket list items, and photos,
So that I can fully restore a trip, including its media, on this or another system.

**FRs covered:** FR34

**Acceptance Criteria:**

**Given** I import a complete backup produced by the export in Story 2.31
**When** the import runs
**Then** the trip, days, accommodations, day plan items, payments, travel segments, and bucket list items are all restored
**And** the exported photo files are restored and linked to their accommodations/day plan items

**Given** I import a backup produced by the older export format (no photos, travel segments, or bucket list)
**When** the import runs
**Then** the previously-supported fields are restored as before
**And** the absence of the newer data does not cause an error

**Given** the backup file is invalid, incomplete, or references photo data that cannot be read
**When** I attempt to import
**Then** I see a validation error and no partial data is written

**Given** a trip with the same name already exists
**When** I import a complete backup
**Then** I am prompted to confirm overwrite or create a new trip, consistent with the existing import behavior

### Story 2.33: Restore the Export Entry Point on the Trip Overview

As a trip owner,
I want an export button back among the trip controls at the bottom of the trip overview,
So that I can download a backup without typing an API URL with an internal trip id.

**FRs covered:** FR25, FR34 (backup export — UI entry point only; no route, format or capability change)

**Context:** There is currently **no way to export from the UI at all.** Story 7.8 removed "Import JSON" and "Export JSON" from the trip-controls card, correctly: the export button was ungated, so a viewer or contributor who pressed it got a bare 404. Story 2.31 then rebuilt the export as a real ZIP archive, and its Dev Notes record "no UI entry point" as a deliberate deferral. Story 2.32 kept the *import* reachable — "Backup importieren" sits on the trips list (`TripsDashboard.tsx:329`) — so the two halves are now asymmetric: import has a button, export has a URL.

The only way to export today is `GET /api/trips/{id}/export` typed by hand, with an internal cuid in it. That is not a usable backup tool, and it leaves 2.31's work unreachable.

Import stays where it is. This story restores **only** the export control, and only where it belongs — beside "Reise bearbeiten" and "Reise löschen", the card those actions already share.

**Acceptance Criteria:**

**Given** the trip-controls card at the bottom of the trip overview, which Story 6.10 moves into the layout grid's left column
**When** an export control is added
**Then** it sits in that card alongside the existing edit and delete actions, using the same outlined button treatment, and adds no second card or toolbar
**And** it downloads the archive rather than navigating away from the trip

**Given** `GET /api/trips/{id}/export` gates on `hasTripOwnerAccess` and answers **404** — not 403 — to anyone else (`export/route.ts:43-44`), deliberately, so a stranger cannot learn that a trip exists
**When** the control renders
**Then** it renders **only** for a user who would pass that gate, so no one can reach a 404 by pressing a button the app showed them — the exact defect Story 7.8 removed the old button to fix
**And** a contributor sees no export control, because the server does not grant them one

**Given** `test/tripTimelineRoles.test.tsx` currently asserts the **absence** of both import and export controls for every role — an assertion Story 7.8 added on purpose
**When** export returns
**Then** that assertion is deliberately rewritten: export present for an owner, absent for a contributor and a viewer; import still absent for all three, since it stays on the trips list
**And** the change is called out in the story's record, so a reader does not mistake it for an accidental weakening of 7.8's guard

**Given** an export can take a moment for a photo-heavy trip and produces a file rather than a page
**When** the control is pressed
**Then** the user gets feedback that something is happening, and a failure surfaces a message rather than failing silently

**Given** every other trip-control behaviour — edit, delete, their confirmation dialogs, and the role gating around them
**When** the export control is added
**Then** none of it changes: this story adds one button and its gating, nothing else

### Story 2.34: Read the Import Archive From Disk

As the maintainer of TravelPlan,
I want the import to read a backup from disk instead of holding it in memory,
So that the size of a restorable backup is a policy decision rather than a function of how much RAM the server happens to have.

**FRs covered:** FR34 (backup restore) — the same capability, made to scale; no format, schema or UI change

**Context:** The import buffers the archive four times over. Next buffers the body for the proxy (`/api/trips/:path*` is in `proxy.ts`'s matcher), `request.formData()` materialises it again as a `File`, `readZipMembers(bytes)` (`importPackage.ts:89`) takes it as one `Buffer`, and each extracted member is copied out of that with `Buffer.from(raw)`. Peak resident memory runs roughly 3–4× the archive.

Measured on 2026-08-02: the production trips hold **113 MB** and **217 MB** of photos, and a STORE-only archive is essentially the sum of those bytes. At the original 100 MB ceiling neither was restorable. The ceiling was raised to 300 MB as a stopgap — with 2.9 GB available on a 3.8 GB box and no swap, a 217 MB import peaks around 700–870 MB, which fits but does not scale. At roughly 600 MB the peak would exceed the box no matter what the constant says.

**The export already does this correctly.** `createZipStream` (`zipArchive.ts:199-206`) is a `ReadableStream` whose `pull` reads one member at a time — its own comment reads *"One member resident at a time — read, hash, emit, release."* So the pattern exists in this codebase and is proven; only the reading half is missing it.

`zipReader.ts` is structurally close: its own docblock records that *"Every read is bounds-checked before it happens"*, so it already treats the archive as a random-access medium rather than a stream it must trust.

**Acceptance Criteria:**

**Given** the archive is currently resident as a `Buffer` for the whole import
**When** the import runs
**Then** the request body is written to a temporary file and the ZIP is read from that file, so peak memory is bounded by the largest single member rather than by the archive
**And** the temporary file is removed on every exit path, including a failed or rejected import

**Given** `readZipMembers` takes a `Buffer` today
**When** it reads from disk instead
**Then** its bounds checking is preserved exactly — every offset validated before the read, the same `ZipReadError` on a malformed archive, the same refusal of names that escape the archive root
**And** the existing zip-reader tests still pass, or are extended rather than replaced

**Given** Next buffers the body for the middleware before the handler sees it
**When** the archive is read from disk
**Then** that buffer is addressed too — either the route is taken out of the middleware matcher, or the body is streamed to disk without a second full copy. A disk-backed reader behind a memory-backed body buffer solves half the problem and is not enough

**Given** `MAX_IMPORT_PACKAGE_BYTES`, `proxyClientMaxBodySize` and nginx's `client_max_body_size` are currently set to a value chosen for memory rather than for policy
**When** the memory ceiling is gone
**Then** the comment in `importLimits.ts` explaining the 3–4× multiplier is corrected, and the limit's new rationale is stated — whatever value is chosen, it should be chosen for a reason other than "what fits in RAM"

**Given** the export path already streams
**When** this story lands
**Then** it is unchanged: `createZipStream` is the reference for how this should look, not a target for edits

**Given** a 217 MB backup and the production box
**When** the import is exercised end to end
**Then** it completes, the photos land under the new trip's own directory, and peak process memory stays well below what the archive would have cost — measured, not assumed

**Given** every existing import behaviour — v1 JSON backups, the createNew and overwrite strategies, the photo-missing warnings and the rollback on failure
**When** the reading mechanism changes
**Then** none of it changes: this story changes where the bytes live while they are read

### Story 2.35: The Import Accepts a Valid Backup

As someone who has just taken a backup,
I want it to restore,
So that the file I hold is a backup rather than a 229 MB reassurance.

**FRs covered:** FR31, FR32 (backup export/import)

**Given** a travel segment stored on day N that references day N-1's accommodation — the `previousStay` feature working as designed
**When** the archive is imported
**Then** it is accepted, because the importer's id map is trip-wide and already resolves it; only the guard in front rejects it today

**Given** a segment whose endpoint matches no record anywhere in the payload
**When** the archive is imported
**Then** that one segment is skipped and reported through the existing warnings channel, rather than the whole archive being refused

**Given** the production archive trip-neuseeland-2026-08-03.zip — 41 days, 151 files, 150 photos, currently refused with 36 validation errors
**When** this story lands
**Then** it imports cleanly, with a warning naming the 9 genuinely orphaned segments


## Epic 3: Route & Map-Based Planning

Users can visualize trips and days on maps and seed a trip from Google start + destination.

### Story 3.1: Trip Overview Map With All Places

As a trip planner,
I want to see all trip places on a single overview map,
So that I can visualize the full journey at a glance.

**FRs covered:** FR26

**Acceptance Criteria:**

**Given** a trip has accommodations and day plan items with locations
**When** I open the trip overview map
**Then** all places are shown as markers on the map

**Given** a place is missing location data
**When** the map renders
**Then** the place is excluded and flagged for missing location

### Story 3.2: Day Route Map With Ordered Stops

As a trip planner,
I want to see a day route that starts at the day start point and ends at the night accommodation,
So that I can visualize the full travel plan with stops in order.

**FRs covered:** FR26

**Acceptance Criteria:**

**Given** a day has a start location, intermediate places, and a night accommodation location
**When** I open the day route map
**Then** I see a single route with ordered stops and sub-destinations

**Given** a day has no intermediate places
**When** I open the day route map
**Then** I see a route from start to night accommodation only

**Given** routing is unavailable from the OSRM service
**When** I open the day route map
**Then** I see a clear error state and the map does not crash

### Story 3.3: Seed Trip From Start and Destination

As a trip planner,
I want to start a trip plan using a start and destination,
So that the trip overview can be initialized quickly.

**FRs covered:** FR27

**Acceptance Criteria:**

**Given** I am creating a trip
**When** I enter a start location and a destination
**Then** the trip is created with those locations attached

**Given** a location cannot be resolved
**When** I attempt to create the trip with start/destination
**Then** I see a validation error and can correct the input

### Story 3.4: Routing Service Setup and Fallback Strategy

As a developer,
I want a defined routing service configuration and fallback behavior,
So that route maps and travel-time calculations are reliable.

**FRs covered:** FR26

**Acceptance Criteria:**

**Given** routing is required for map views
**When** the routing service is configured (e.g., OSRM or alternative)
**Then** the app can request routes successfully

**Given** the routing service is unavailable
**When** a route is requested
**Then** a clear error state is shown and the UI does not crash

**Given** routing is not configured
**When** a user opens a map view
**Then** the UI shows a fallback state explaining routing is unavailable

### Story 3.5: Day View Map Panel With Ordered Pins

As a trip planner,
I want a day-view map that displays all places in chronological order,
so that I can understand the day route at a glance.

**FRs covered:** FR26

**Acceptance Criteria:**

**Given** a day has a previous-night accommodation, activities, and a current-night accommodation
**When** I open the day view map panel
**Then** I see pins for each place in chronological order
**And** the pins are connected in that order

**Given** a day is missing a location for any place
**When** the map renders
**Then** the missing place is excluded and flagged as missing location

### Story 3.6: Trip Overview Full-Size Map With Chronological Route

As a trip planner,
I want to open a full-size trip map from the trip overview,
so that I can inspect the full trip route in chronological order and review the linked stay or day item behind each place.

**FRs covered:** FR26

**Acceptance Criteria:**

**Given** I am viewing the trip overview map
**When** I activate the full-size map action
**Then** a full-size trip map opens for the current trip

**Given** the full-size trip map is open
**When** it renders
**Then** it shows all trip places with valid locations
**And** connects them in chronological order across the trip

**Given** I click or tap a place marker on the full-size trip map
**When** the marker popup opens
**Then** it shows the linked accommodation or day item for that place

**Given** a trip place is missing location data
**When** the full-size trip map renders
**Then** that place is excluded and the missing-location handling remains clear and non-blocking

**Given** the trip overview mini map and the full-size trip map represent the same trip
**When** I compare them
**Then** the full-size map uses interaction and visual patterns consistent with the day full-page map where applicable

## Epic 4: Trip Bucket List (Idea Capture)

Users can collect unplanned places at the trip level and add them to day plans later.

### Story 4.1: Manage Trip Bucket List Items

As a trip planner,
I want to add, view, and delete bucket list items at the trip level,
So that I can capture ideas without assigning them to a specific day yet.

**FRs covered:** FR30

**Acceptance Criteria:**

**Given** I am viewing a trip overview
**When** I open the bucket list view
**Then** I see existing bucket list items ordered alphabetically by title

**Given** I add a bucket list item with title, description, and position text
**When** I save the item
**Then** the item is added to the bucket list
**And** the app attempts to geocode the position text

> **Superseded 2026-10-17 by Story 14.1** (Sprint Change Proposal 2026-10-17, Bucket List as a Parking Lot). A bucket-list entry is an activity without a day, added and edited through the activity dialog.

**Given** the position text cannot be geocoded
**When** I save the item
**Then** the position text is retained
**And** the item is saved without lat/long

**Given** I delete a bucket list item
**When** I confirm deletion
**Then** the item is removed from the bucket list

### Story 4.2: Add Bucket List Item to Day Plan

As a trip planner,
I want to add a bucket list item to a specific day plan,
So that the idea becomes a scheduled day item and no longer stays in the bucket list.

**FRs covered:** FR31

**Acceptance Criteria:**

**Given** I am viewing a trip day
**When** I see the bucket list panel below the map
**Then** I can select an item and add it to the current day

**Given** I add a bucket list item to the day
**When** the day item is created
**Then** title, description, and position text carry over
**And** any lat/long stored with the bucket item is copied

> **Superseded 2026-10-17 by Story 14.1** (Sprint Change Proposal 2026-10-17, Bucket List as a Parking Lot). Scheduling moves the same activity onto the day; nothing is copied or deleted.

**Given** I add a bucket list item to the day
**When** the day item is created
**Then** the bucket list item is removed from the bucket list

> **Superseded 2026-10-17 by Story 14.1** (Sprint Change Proposal 2026-10-17, Bucket List as a Parking Lot). Scheduling moves the same activity onto the day; nothing is copied or deleted.

### Story 4.5: Payment Schedule for Costs

As a trip planner,
I want to split a cost into a downpayment and one or more planned payments with amounts and dates,
So that the total cost reflects how I pay over time.

**FRs covered:** FR14, FR21

**Acceptance Criteria:**

**Given** I am creating a cost for an accommodation or a day plan item
**When** I choose to pay all now
**Then** a single payment is recorded for the full amount with a date

**Given** I am creating a cost for an accommodation or a day plan item
**When** I choose to split into multiple payments
**Then** I can add two or more payments with an amount and a date for each

**Given** I have entered multiple payments
**When** the sum of payment amounts does not equal the total cost
**Then** I see a validation error and cannot save

**Given** I am editing an existing cost
**When** I add or adjust payments
**Then** the total of all payments must still equal the cost amount

### Story 4.6: Show Open Costs by Month

As a trip planner,
I want to switch the trip cost overview between the existing day list and a monthly payment list,
So that I can quickly see which open costs I need to pay in each month.

**FRs covered:** FR21

**Acceptance Criteria:**

**Given** I am on the trip cost overview page
**When** the page loads
**Then** I can switch between a `Days` view and a `Months` view
**And** the existing day-based behavior remains available unchanged

**Given** I switch to the `Months` view
**When** open scheduled payments exist
**Then** they are grouped by month using each payment due date
**And** months are ordered chronologically

**Given** I switch to the `Months` view
**When** open regular accommodation or day-plan-item costs exist without a split schedule
**Then** they also appear in the month list
**And** the entered date is used when it is known

**Given** a month contains multiple open cost items
**When** the month section is shown
**Then** I see each payment or cost entry with a clear label, date, and amount
**And** I see the total amount due for that month

**Given** an item is already represented by scheduled payments
**When** the `Months` view is rendered
**Then** the base cost is not shown a second time

**Given** there are no relevant open cost items
**When** I open the `Months` view
**Then** I see a clear empty state

**Given** I switch between `Days` and `Months`
**When** the view changes
**Then** no payment or cost data is modified
**And** trip planned totals remain unchanged

### Story 4.7: Comments in Dialog

> **REMOVED 2026-07-30** — comments/voting feature discontinued per product decision (see Sprint Change Proposal 2026-07-30). Story text retained below for historical record only.

As a trip participant,
I want comments and pro/con feedback shown as a compact summary that opens a dialog,
So that the main planning UI stays focused while discussion remains easy to access.

**FRs covered:** FR24 (UX refinement of the existing comments and votes feature)

**Acceptance Criteria:**

**Given** I open a day, accommodation, or day-plan-item card that supports feedback
**When** the UI renders
**Then** the full comments panel is no longer shown inline by default
**And** I instead see a compact comments trigger in the lower area of the card

**Given** a feedback summary is shown
**When** I look at the trigger
**Then** I see a comments symbol and a short label such as `no comments`, `1 comment`, or `5 comments`

**Given** a feedback summary is shown
**When** votes exist
**Then** I also see thumbs up and thumbs down indicators with their counts

**Given** I activate the comments trigger
**When** the dialog opens
**Then** I can read existing comments and use the current comments/votes interactions there

**Given** I add a comment or vote in the dialog
**When** the action succeeds
**Then** the dialog content and compact summary update to the latest saved values

**Given** I close the dialog
**When** I return to the trip screen
**Then** I remain in the same context without losing my place

## Epic 5: Sharing & Light Contribution

Users can share trips with viewers who can comment/suggest without changing core details.

### Story 5.1: Invite Viewer or Contributor by Email With Temp Password

As a trip owner,
I want to add a viewer or contributor by email with a temporary password,
So that I can grant access without sending email invitations yet.

**FRs covered:** FR22, FR28

**Acceptance Criteria:**

**Given** I am the trip owner
**When** I add a person with email and role (viewer or contributor) and set a temp password
**Then** the account is created and linked to the trip with the chosen role

**Given** the email is invalid or already in use
**When** I attempt to add the person
**Then** I see an error and the person is not added

### Story 5.2: Enforce First-Login Password Change

As a newly invited user,
I want to change my temporary password on first login,
So that my account is secure.

**FRs covered:** FR22

**Acceptance Criteria:**

**Given** I log in with a temporary password
**When** I access the app
**Then** I am required to set a new password before continuing

**Given** I set a new valid password
**When** I save it
**Then** I can proceed into the app

### Story 5.3: Viewer Read-Only Access

> **REVISED 2026-07-30** — split from the original "Viewer Access With Comments and Votes" story; the comments/votes half is discontinued per product decision (see Sprint Change Proposal 2026-07-30). This story now covers view-only access only.

As a viewer,
I want to view the trip without being able to edit it,
So that I can stay informed without risking changes to the plan.

**FRs covered:** FR23 (view access portion only)

**Acceptance Criteria:**

**Given** I have a viewer role
**When** I open a trip
**Then** I can see all trip details

**Given** I have a viewer role
**When** I attempt to edit trip data
**Then** I am blocked from editing

### Story 5.4: Contributor Full Edit Permissions

As a contributor,
I want to edit trip data like the owner,
So that I can help maintain the plan directly.

**FRs covered:** FR28

**Acceptance Criteria:**

**Given** I have a contributor role
**When** I edit trip details, accommodations, or day plans
**Then** my changes are saved and visible

### Story 5.5: Edit Own Comments

> **REMOVED 2026-07-30** — comments/voting feature discontinued per product decision (see Sprint Change Proposal 2026-07-30). Story text retained below for historical record only.

As a contributor or viewer,
I want to edit my own comments,
So that I can correct or refine my feedback.

**FRs covered:** FR24

**Acceptance Criteria:**

**Given** I created a comment
**When** I edit it
**Then** the updated comment is saved and visible

**Given** I try to edit someone else’s comment
**When** I attempt to save changes
**Then** I am blocked

### Story 5.6: Add Existing Contributor to Another Trip

As a trip owner,
I want to add an existing contributor account to another trip,
So that the same person can collaborate across multiple trips without duplicate-account errors.

**FRs covered:** FR22, FR28

**Acceptance Criteria:**

**Given** the entered email already belongs to an existing account that is not yet linked to the current trip
**When** I add that person as a contributor
**Then** the existing account is linked to the current trip with a new membership

**Given** the entered email already belongs to an existing account that is already linked to the current trip
**When** I attempt to add that person again
**Then** I see a trip-specific duplicate message and no duplicate membership is created

**Given** the entered email does not belong to an existing account
**When** I add that person through the current share flow
**Then** the existing temporary-password provisioning behavior still works

### Story 5.7: Limit Voting to Day Items

> **REMOVED 2026-07-30** — comments/voting feature discontinued per product decision (see Sprint Change Proposal 2026-07-30). Story text retained below for historical record only.

As a trip participant,
I want days and accommodations to stay commentable without voting,
So that lightweight discussion remains available while voting is reserved for concrete day-item suggestions.

**FRs covered:** FR24

**Acceptance Criteria:**

**Given** I view a day entry in the trip overview
**When** the feedback trigger is rendered
**Then** I still see comment access for that day
**And** I do not see vote counts or vote actions for the day itself

**Given** I open the day view for a specific day
**When** the day-level feedback trigger is rendered
**Then** I can still read and add comments for the day
**And** I do not see vote counts or vote actions for the day itself

**Given** I view an accommodation that supports feedback
**When** its feedback trigger is rendered
**Then** I can still read and add comments for that accommodation
**And** I do not see vote counts or vote actions for that accommodation

**Given** I view a day plan item that supports feedback
**When** its feedback trigger is rendered
**Then** the existing comments and voting behavior remains available

**Given** a client attempts to submit a vote for a day or accommodation target
**When** the request reaches the feedback API
**Then** the request is rejected as unsupported
**And** no vote state is created or changed for that target

### Story 5.8: View All Registered System Users

As a trip owner,
I want to see a list of all users registered in the system,
So that I can decide who to invite as a collaborator and avoid confusion about whether someone already has an account.

**FRs covered:** FR35

**Acceptance Criteria:**

**Given** I own at least one trip
**When** I open the registered users overview
**Then** I see a list of all user accounts registered in the system, identified by email

**Given** I am signed in but do not own any trip
**When** I attempt to access the registered users overview
**Then** I am blocked from viewing it

**Given** I am a viewer or contributor on one or more trips but not an owner of any trip
**When** I attempt to access the registered users overview
**Then** I am blocked from viewing it

**Given** the registered users overview is open
**When** I view the list
**Then** it is not scoped to a single trip, but reflects every account in the system

**Given** new users register after I first opened the overview
**When** I reload or reopen the overview
**Then** the list reflects the current set of registered accounts

### Story 5.9: Remove Comments & Voting Feature

As a developer,
I want to remove the comments/votes data model, API routes, and UI components,
So that the discontinued feature is fully removed rather than left dormant in the codebase.

**FRs covered:** N/A (removal of discontinued FR24, comments/suggestions)

**Acceptance Criteria:**

**Given** the comments/votes feature is discontinued
**When** the removal is implemented
**Then** the TripFeedbackTarget, TripFeedbackComment, and TripFeedbackVote Prisma models (or equivalently named feedback/comment/vote models — verify actual model names in travelplan/prisma/schema.prisma) are removed via a migration

**Given** the data model is removed
**When** the removal is implemented
**Then** all API routes serving comments/votes are removed

**Given** the data model and API are removed
**When** the removal is implemented
**Then** all UI components for comments/votes (comment dialogs, vote widgets, feedback trigger buttons/badges) are removed from every screen that previously showed them

**Given** the feature is fully removed
**When** the removal is implemented
**Then** now-orphaned i18n strings related to comments/votes are cleaned up from the translation files

### Story 5.10: User Administration for Admins

As the administrator of this installation,
I want one place to see every account, what each can reach, and to create, re-assign and remove accounts,
So that people who no longer travel with us stop having access.

**FRs covered:** FR35 (registered users), extending Story 5.8

**Given** the hamburger menu
**When** an admin opens it
**Then** it carries an entry to the user administration, and for nobody else — `UserRole` gains `ADMIN`, because every self-registration is an `OWNER` and that population cannot gate this

**Given** an account in the list
**When** the admin looks at it
**Then** they see the trips it owns and the trips it is a member of, with the membership role, and can change the role, attach, detach, and grant or revoke `ADMIN`

**Given** an account that owns trips
**When** the admin tries to delete it
**Then** the deletion is refused and the owning trips are named — `Trip.user` cascades, so an unguarded delete would take an entire travel history with it

**Given** a system with no accounts at all
**When** the first person registers
**Then** that account becomes `ADMIN`, in the same transaction as the insert; an existing installation is bootstrapped with `npm run admin:grant -- <email>`

### Story 5.11: The Administration Row, Rearranged

As the administrator of this installation,
I want each account's actions collected in one overflow menu and its shares shown as a table,
So that a row stops being a paragraph with five text buttons trailing it.

**FRs covered:** none new — Story 5.10's surface, relaid out

**Given** an account row carrying three text buttons (add to trip, grant/revoke admin, delete account)
**When** the row is laid out
**Then** the three sit in one vertical-dots overflow menu at the right of the line the address is on, and the menu is named per account — a list renders one trigger per row, and three controls called "Weitere Aktionen" cannot be told apart

**Given** the memberships, previously one "Freigegeben für X · Rolle" line each with two text buttons after it
**When** they are laid out
**Then** they are a table under a "Freigaben" heading with three columns — trip name, role as a select that changes it, and a trash button — and an account with no memberships says so instead of rendering an empty table

**Given** the shares table
**When** the admin wants to add one
**Then** a `+` button sits above its right edge; the same action stays in the overflow menu, because one belongs to the table and the other to the account

**Given** the role control is a select rather than a toggle
**When** the role already showing is picked again
**Then** nothing is sent — the endpoint is an upsert, so re-sending the current role would spend a write and a full list reload to arrive where it started

**Given** removing a share was a direct action, argued for on the grounds that it is reversible in two clicks
**When** it becomes a trash glyph in a table row beside three other trash glyphs
**Then** it is confirmed first, with the safe half naming what it preserves — the word that said what the click costs is gone, and "reversible" assumed the admin noticed

**Given** ownership and membership must never read as one thing (Story 5.10 AC3)
**When** the shares become a table
**Then** the owned trips stay outside it, under their own label — the table holds memberships and nothing else


### Story 5.12: Shared Trips on the Collaborator's Dashboard

As someone who has been invited to another person's trip,
I want that trip to appear in my trip list after I sign in,
So that I can reach it at all without being sent a link every time.

**FRs covered:** FR29, FR30, FR32

**Depends on:** nothing. Stories 5.1, 5.4 and 5.6 already create the memberships this story reads.

**Context:** This is a **live defect on production**, observed 2026-08-06: an invited collaborator signed in, saw an empty dashboard, and concluded the invitation had failed. It had not. `listTripsForUser` (`tripRepo.ts:652`) filters `where: { userId }` — owner only — while every other read in the codebase authorises with `OR: [{ userId }, { members: { some: { userId } } }]` (`getTripWithDaysForUser`, the accommodation, plan-item, travel-segment, cost and route repositories). The collaborator therefore has full read access to the trip and no way to reach it: the dashboard is the only surface offered after sign-in, and it is the one surface that ignores memberships. The trip opens correctly by direct URL.

The gap is not new. Story 7.4 recorded it while redesigning this list — *"a real product gap, it is not in this story's ACs […] note it for the backlog"* — and Story 7.5 declined it again as out of scope. Neither note reached `deferred-work.md` or the sprint plan, which is why it survived to be found by a real user.

Widening the `where` clause is the smaller half. `TripSummary` carries no `accessRole`, so a widened list would render a shared trip in a card identical to an owned one, offering actions the member may not perform — and a VIEWER must not be shown edit affordances. The payload has to say which trips are the user's own before the list can show both.

**Acceptance Criteria:**

**Given** an account holding a VIEWER or CONTRIBUTOR membership on somebody else's trip
**When** it signs in and opens the trip list
**Then** that trip appears in the list alongside any trips the account owns, reachable without a direct link

**Given** the trip list payload
**When** it is returned
**Then** each entry states whether the account owns the trip or holds a membership on it, and with which role — the list cannot present the two as the same thing

**Given** a shared trip on the list
**When** it is rendered
**Then** it is visibly distinguishable from an owned trip, and a VIEWER is offered no action their role forbids; deletion in particular is never offered on a trip the account does not own

**Given** an account with no trips of its own and no memberships
**When** it opens the trip list
**Then** the existing empty state is unchanged — the widened query must not turn "nothing to show" into an error

**Given** the widened query
**When** it runs
**Then** it returns each trip exactly once for an account that both owns and is a member of trips, and a route test proves an account sees no trip it neither owns nor holds a membership on

### Story 5.13: What a Contributor May Do, Made Consistent

As someone invited to help plan a trip,
I want to add photos, documents and ideas to the things I am already allowed to create and delete,
So that "contributor" means what it says instead of stopping at the parts that carry a file.

**FRs covered:** FR32

**Depends on:** nothing. Stories 5.1, 5.4 and 5.6 already create the memberships this story reads.

**Context:** Reported from production use on 2026-08-06: a contributor could not add photos to activities while the owner could. Nothing was broken — media writes have been owner-only since Story 2.16, which predates the contributor role entirely, and Story 9.1 copied the same gate onto the new document routes rather than diverging mid-dialog. The result is a split with no principle behind it: a contributor may rename the trip and delete an entire activity, but may not attach a picture to it, set a day image, or add a bucket-list idea.

Recorded as **DW-182** and confirmed as intentional-for-now on 2026-08-05, one day before real use overturned it. The rule this story applies is *content yes, the trip as a possession no*: the four media routes, the day image, the bucket list and the backup export move to owner-or-contributor; member management, trip deletion and the trip hero image stay with the owner; a viewer gains nothing.

Each widened route is guarded twice — the route's access helper **and** the repository's `trip: { userId }` scope. Opening only one produces a request that passes the gate and is then refused by the query, with the identical 404 as before, which is how a half-done version of this ships green.

**Acceptance Criteria:**

**Given** an account holding a CONTRIBUTOR membership
**When** it adds or removes a photo or a document on an activity or a stay
**Then** the write succeeds, on all four media routes, at both the route gate and the repository scope

**Given** the same account
**When** it sets a day image, adds a bucket-list idea, or exports a backup
**Then** each succeeds — the export because a contributor can already read every byte the archive contains

**Given** the same account
**When** it attempts to manage members, change the trip hero image, or delete the trip
**Then** each is refused, asserted as a negative, because these are the properties this change could plausibly break

**Given** an account holding a VIEWER membership
**When** it attempts any of the writes above
**Then** every one is refused, and everything it could read before it can still read

**Given** a request refused for the caller's role on a trip they already participate in
**When** the refusal is returned
**Then** it says so with `403 forbidden` rather than reporting the object as non-existent — a 404 to someone looking at the object on screen is what made this defect read as a broken app; refusals to non-participants keep answering 404


## Epic 6: Usability Refinements

Users can iterate on focused UX improvements that simplify planning screens without changing the core product model.

### Story 6.1: Remove Trip Overview Header Feedback

> **REMOVED/SUPERSEDED 2026-07-30** — the entire feedback system (not just the header instance this story addressed) is now discontinued per product decision (see Sprint Change Proposal 2026-07-30). Story text retained below for historical record only.

As a trip participant,
I want the trip overview header to focus on core trip context instead of comments or voting,
So that the overview feels cleaner and the least useful feedback surface is removed.

**FRs covered:** FR6, FR9, FR23, FR24

**Acceptance Criteria:**

**Given** I open a trip overview
**When** the trip header renders
**Then** I do not see a comments trigger, comment count, vote count, or vote action in the header area

**Given** trip-level feedback data exists for the trip
**When** the overview header renders after this change
**Then** the header still does not show feedback UI
**And** the story does not require deleting existing feedback rows as part of the change

**Given** I view day entries, accommodations, or day-plan items that still support feedback
**When** those surfaces render
**Then** their existing feedback behavior remains unchanged unless explicitly updated by a later story

**Given** the trip overview header shows core summary content such as title, date range, hero image, map, or sharing actions
**When** the feedback section is removed
**Then** the remaining layout stays usable on desktop and mobile without empty gaps or broken alignment

### Story 6.2: Feedback as Chat

> **REMOVED 2026-07-30** — comments/voting feature discontinued per product decision (see Sprint Change Proposal 2026-07-30). Story text retained below for historical record only.

As a trip participant,
I want comment dialogs to behave like a chat surface with comment deletion for my own messages,
So that conversation feels natural and I can fully manage feedback I authored.

**FRs covered:** FR23, FR24

**Acceptance Criteria:**

**Given** I open a comments dialog for a supported feedback target
**When** the dialog renders
**Then** the existing comments appear above the composer area
**And** the composer for a new comment is anchored at the bottom of the dialog

**Given** a target has multiple comments
**When** the comments are rendered in the dialog
**Then** they are shown in chronological order with the oldest at the top and the newest at the bottom
**And** the newest saved comment appears closest to the composer area

**Given** I add a new comment
**When** the save succeeds
**Then** the new comment appears at the bottom of the comment list without requiring a page refresh

**Given** I view the comments dialog on desktop or mobile
**When** the chat layout is shown
**Then** the dialog visually reads like a messaging surface with a distinct message history area and a bottom composer
**And** the layout remains usable and accessible on smaller screens

**Given** I authored a comment on a supported feedback target
**When** I view that comment in the dialog
**Then** I can discover a delete action for my own comment in addition to the existing edit action

**Given** I delete my own comment
**When** the delete succeeds
**Then** the comment is removed completely from the UI and persisted storage
**And** the updated comment count is reflected anywhere that feedback target is summarized

**Given** I did not author a comment
**When** I view that comment
**Then** I cannot delete it
**And** attempts to delete another participant's comment are rejected without mutating stored data

### Story 6.3: Optimize Comments

> **REMOVED 2026-07-30** — comments/voting feature discontinued per product decision (see Sprint Change Proposal 2026-07-30). Story text retained below for historical record only.

As a trip participant,
I want comment indicators and comment actions to use a more compact visual format,
So that day and trip planning surfaces stay easier to scan and each comment bubble uses less space.

**FRs covered:** FR23, FR24

**Acceptance Criteria:**

**Given** a comment indicator is rendered for a day item, a day overview surface, or a day in the trip overview
**When** the indicator shows the number of comments
**Then** it displays only the numeric count
**And** it does not append text such as `Kommentar`, `Kommentare`, `comment`, or `comments`

**Given** the compact comment indicator is rendered in any supported surface
**When** the count is `0`, `1`, or greater than `1`
**Then** the visible trigger still stays compact
**And** the accessible name continues to communicate the comment purpose and count

**Given** I view a comment that I authored inside the comments dialog
**When** the available comment actions are rendered
**Then** the edit action is shown as a pen icon instead of the text `Kommentar bearbeiten`
**And** the delete action is shown as a trash icon instead of the text `Kommentar löschen`

**Given** the edit and delete icons are shown for my own comment
**When** the comment bubble is rendered
**Then** both icons are placed to the right of the comment text content
**And** the message bubble uses less horizontal space than the current text-button layout

**Given** I do not own a comment
**When** I view that comment in the dialog
**Then** I do not see the edit or delete icons for that comment
**And** the existing ownership restrictions remain unchanged

**Given** I use the compact comment trigger or the icon-only comment actions on desktop or mobile
**When** I interact with them
**Then** the controls remain clearly clickable and keyboard accessible
**And** screen readers still receive meaningful labels for opening comments, editing, and deleting

### Story 6.4: Fix Day View Accommodation Cost Duplication

As a trip planner,
I want the day-view cost area to count an overnight stay only on the day that owns that stay,
So that the daily total is accurate and the same accommodation cost is not shown again on the following day as previous-night context.

**FRs covered:** FR10, FR22, FR24

**Acceptance Criteria:**

**Given** a day view shows a previous-night accommodation that was already counted on the prior day
**When** the day-view cost area renders for the current day
**Then** that previous-night accommodation cost is not included in the current day's cost list
**And** it is not included in the current day's displayed total

**Given** a day has a current-night accommodation with a saved cost
**When** the day-view cost area renders
**Then** that current-night accommodation cost is included in the current day's cost list and total

**Given** a day has day-plan items with costs
**When** the day-view cost area renders
**Then** those item costs continue to appear unchanged
**And** they continue to be included in the current day's displayed total

**Given** a previous-night accommodation is shown in day view for timeline or context purposes
**When** the day-view page renders
**Then** the accommodation card and hotel-time context remain visible
**And** only the duplicated cost attribution is removed from the current day's cost area

**Given** a day has no current-night accommodation cost and no day-plan item costs
**When** the day-view cost area renders
**Then** it continues to show the existing zero-cost or empty-cost behavior without errors

### Story 6.5: Auto-Fill Travel Segments From Google Maps

As a trip planner,
I want the travel-segment flow between adjacent timeline items to reuse Google Maps directions automatically when possible,
So that I do not need to manually copy duration and distance into the travel dialog for each route.

**FRs covered:** FR10, FR18, FR22

**Acceptance Criteria:**

**Given** two adjacent timeline items in day view both have usable locations
**When** I choose the Google Maps route action from the travel segment between them
**Then** the system uses the previous item as origin and the next item as destination
**And** the travel-segment dialog opens with the route result already filled in when automatic import is supported

**Given** an automatic route result is successfully retrieved for a car trip
**When** the dialog opens or refreshes from the Google Maps action
**Then** the duration field is prefilled from that result
**And** the distance field is prefilled from that result
**And** the Google Maps link for that exact route remains available in the dialog

**Given** the route cannot be imported automatically because required data is missing or the implementation path is not feasible
**When** I trigger the Google Maps route action
**Then** I still get the Google Maps directions button or link that existed previously
**And** I can continue the manual workflow of checking Google Maps and entering the values myself

**Given** one or both adjacent items do not have enough location data for directions
**When** I open the travel segment
**Then** the automatic Google Maps action is disabled or unavailable
**And** the dialog does not show incorrect prefilled travel values

**Given** I am editing an existing travel segment that already has saved values
**When** I trigger the Google Maps route action again
**Then** I can refresh the dialog values from the current adjacent locations without breaking the existing ability to manually edit and save the segment

**Given** I use the travel-segment dialog on desktop or mobile
**When** the Google Maps route action or fallback is shown
**Then** the controls remain understandable and usable in both languages and on both screen sizes

### Story 6.6: Match Day Item Photo UX to Accommodations

As a trip planner,
I want day item photo management to work like the accommodation photo flow,
So that adding and managing photos feels consistent and easier across the day view.

**FRs covered:** FR17, FR18

**Acceptance Criteria:**

**Given** I edit a day item that already supports image galleries
**When** I open its dialog
**Then** the photo section uses the same interaction pattern as the accommodation dialog for selecting and uploading files
**And** I do not have to use a more cumbersome or separate workflow than accommodations

**Given** I select multiple photos for a day item
**When** I upload them
**Then** the system accepts the same multi-file add behavior used for accommodations
**And** the uploaded images appear in the saved gallery for that day item

**Given** a day item already has uploaded photos
**When** the photo list is shown in the dialog
**Then** it uses the same compact thumbnail-and-action presentation as accommodations
**And** it remains easy to review and remove photos without extra text-heavy controls

**Given** I click a photo thumbnail for a day item
**When** I want to inspect it
**Then** the same enlarged preview behavior used by accommodations is available

**Given** day item photos already exist from earlier stories
**When** this UX refinement is implemented
**Then** existing image persistence, ordering, authorization, and day-view mini-strip rendering continue to work
**And** accommodation photo behavior remains unchanged

**Given** I use the day item photo flow on desktop or mobile
**When** I add or manage photos
**Then** the controls remain understandable and usable in both languages and on both screen sizes

### Story 6.7: Move or Swap Day Activities Between Dates

As a trip planner,
I want to move or swap all activities between two days without affecting accommodations,
So that I can quickly rework my itinerary when plans change or a special event changes which day should hold those activities.

**FRs covered:** FR10, FR18

**Acceptance Criteria:**

**Given** a source day contains activities and a different target day exists
**When** I choose the move action and confirm it
**Then** all activities from the source day are moved to the target day
**And** any activities previously on the target day are removed
**And** the source day no longer contains those moved activities

**Given** the source day or target day has an accommodation entry
**When** I move activities between the two days
**Then** accommodation remains attached to its original day
**And** no accommodation data is moved, deleted, or overwritten by the move

**Given** two different days exist
**When** I choose the swap action and confirm it
**Then** the full set of activities from day A is assigned to day B
**And** the full set of activities from day B is assigned to day A
**And** accommodation remains attached to its original day on both dates

**Given** one of the selected days has no activities
**When** I perform a swap with another day that has activities
**Then** the empty day receives the other day's activities
**And** the previously populated day becomes empty of activities
**And** accommodation on both days remains unchanged

**Given** I try to move or swap activities using the same day as both source and target
**When** I attempt to continue
**Then** the system blocks the action with a validation message

**Given** the target day already contains activities for a move action
**When** I start the move flow
**Then** I am warned that the target day's activities will be deleted
**And** I must confirm before the overwrite is applied

### Story 6.8: Export Day Itinerary PDF for Offline Use

As a trip planner,
I want to export one trip day as a compact PDF with the full day flow,
So that I can take the plan with me and use it without internet access.

**FRs covered:** FR10, FR18, FR33

**Acceptance Criteria:**

**Given** I open a trip day that I am allowed to view
**When** I choose the export or print action for that day
**Then** the system generates a print-friendly PDF flow for that specific day only
**And** the export is available to authorized trip participants without requiring edit permission

**Given** the exported day contains a previous-night accommodation, day activities, travel segments, and a current-night accommodation
**When** the PDF is rendered
**Then** it shows the day in chronological order starting from the day-start accommodation context
**And** it includes all activities in between
**And** it shows the travel information between timeline items
**And** it includes the end accommodation when present

**Given** day activities or accommodations have saved images
**When** the PDF is rendered
**Then** relevant images are shown as compact thumbnails
**And** items without images do not leave broken or oversized empty media blocks

**Given** the day has enough location data for the map view
**When** the PDF is rendered
**Then** it includes a map section for that day's ordered route or ordered pins
**And** the map content matches the same day sequence used in the timeline

**Given** routing or map rendering is unavailable
**When** the PDF is generated
**Then** the export still succeeds without crashing
**And** the PDF shows the textual itinerary details even if the map falls back to a placeholder or unavailable state

**Given** the day contains a large amount of text, many images, or many stops
**When** the PDF is laid out for print
**Then** it is optimized for A4 output
**And** it aims to fit on one page when practical and no more than two pages for normal usage
**And** long content is truncated or compacted in a readable way instead of overflowing unpredictably

**Given** I save the export as a PDF file
**When** I open that PDF later without internet access
**Then** the printed document remains usable offline
**And** it does not depend on live application data or map requests after the PDF has been created

**Given** I print the PDF in grayscale or on a standard office printer
**When** the output is produced
**Then** the itinerary remains readable

### Story 6.9: Day Detail Refinements From First Production Use

As a trip planner using the redesigned day view on a real trip,
I want an activity's cost read as a tag beside its time, the whole activity clickable to edit, and the header stripped of duplicated navigation and redundant labels,
So that the screen I use most is faster to scan and easier to operate, particularly on a phone.

**FRs covered:** FR12, FR17, FR21 (presentation and interaction only — no data model, endpoint or capability change)

**Context:** Story 7.3 redesigned Day Detail and Story 7.11 reconciled its tokens. Both are `done`. This story collects six changes Tommy identified after using the result on a real trip — the first feedback in Epic 7's history that comes from production use rather than from a mockup comparison. None of them is a defect in 7.3: each is a judgement that only became visible in use.

Two of the six carry a design decision that must be settled before implementation; both are marked below.

**Acceptance Criteria:**

**Given** an activity's cost currently renders as plain text in the card's trailing block beside the edit affordance (`TripDayView.tsx:2208-2212`, `tlCostSx`), where it reads as an afterthought rather than as an attribute of the activity
**When** the card is re-laid out
**Then** the cost renders top-right in the card head, right-aligned, on the same line as the time
**And** it uses the established `badge-pill` geometry the time pill already uses (`TripDayView.tsx:1126-1132` — 4px radius, tabular figures), so money and time read as one family of metadata
**And** it is **filled** with `tokens.accent` `#4B6358` — the same forest green `DESIGN.md` assigns to `coverage-bar.seg-stay` (`:122`) — carrying white text, so time and money are distinguishable at a glance rather than reading as two identical tags (decided by Tommy, 2026-08-01; white on `#4B6358` measures 6.51:1, comfortably clear of this system's 4.5:1 contrast target)
**And** `DESIGN.md`'s `badge-pill` section records this as a second, filled pill variant alongside the existing soft one (`tl-time-bg: {colors.accent-soft}`, `:139`), so the next screen that needs a filled tag reuses it instead of inventing one
**And** the filled pill is visually distinguishable from a primary button, which uses the same accent fill and white text (`theme.ts` `containedPrimary`) — the 4px radius and small type carry that distinction, and a reviewer should confirm it holds at a glance rather than only in the markup

**Given** the per-activity edit affordance is a bare `IconButton` carrying an inline pencil path (`TripDayView.tsx:2215-2225`) that users do not reliably recognise as editable
**When** the card's interaction is reworked
**Then** that `IconButton` is removed from the activity card entirely, along with the `data-testid="day-plan-item-actions"` wrapper that exists only to hold it
**And** the day-image edit action in the hero header (`:1764`) is **kept** — this criterion is scoped to the activity cards alone

**Given** the pencil was the only way into editing an activity and is now gone
**When** an activity card is clicked anywhere other than its interactive children
**Then** the edit dialog for that activity opens
**And** the photo strip keeps its own behaviour — clicking a thumbnail opens the fullscreen viewer and does **not** open the edit dialog
**And** the "open link" action keeps its own behaviour and does not open the edit dialog

**Given** removing the pencil removes the only visible signal that an activity is editable
**When** an editable card is hovered on a pointer device
**Then** it carries a pointer cursor, a low-contrast background shift and a border move to accent, authored from the existing tokens — `EXPERIENCE.md:95` assigns hover and focus visuals to implementation because no mockup specifies them, and `TripsDashboard.tsx:462-471` is the established precedent for a whole-row click target in this app
**And** a small edit glyph fades in at the card's top-right, so the card stays quiet until the pointer reaches it
**And** that glyph is decoration only — `aria-hidden`, never a `<button>` — because the click target is the whole card, and a nested control would restore both the redundant affordance and the extra tab stop this story set out to remove

**Given** hover does not exist on a touch device, and `TripsDashboard.tsx:462` already scopes this app's row hover to `@media (hover: hover)` — correct for a trip row, which is self-evidently tappable, but leaving an activity card with no editability signal at all on a phone
**When** the card renders under `@media (hover: none)`
**Then** the same edit glyph is permanently visible at low emphasis (`tokens.inkMuted` rather than accent), so touch users get a quiet standing hint where pointer users get a revealed one
**And** no custom cursor image is used to carry this signal on any device — browsers cap cursor bitmap sizes, render them poorly on HiDPI displays, and no other surface in this app does it

**Given** the card is now the click target
**When** it is reached by keyboard
**Then** it is focusable, activated by both Enter and Space, shows a visible focus state, and carries an accessible name that says which activity it edits

**Given** a viewer or contributor without planning rights
**When** an activity card renders for them
**Then** it gets no click-to-edit behaviour, no pointer cursor, no hover treatment and no edit glyph in either media mode, matching today's `canEditPlanning` gating — a non-editable card must not look actionable

**Given** the hero header is a `space-between` row (`TripDayView.tsx:1714-1723`) whose left slot holds a breadcrumb of trip name, a `/` separator and the day label (`:1738-1760`), and whose right slot holds two controls — the day-image edit action (owner-only) and a "back to trip" button to the same destination the breadcrumb already links (`:1787`)
**When** the header is simplified
**Then** the breadcrumb is removed entirely
**And** the two right-slot controls are split across the row: "back to trip" moves into the left slot the breadcrumb vacates, and the day-image edit action stays right
**And** the trip button is enlarged to a comfortable touch target on a phone — it is the primary way back out of this screen
**And** the day is still named on the screen — the day title below the hero carries it, so no information is lost
**And** a non-owner, for whom the edit action does not render, still sees the trip button on the left rather than having it snap across an empty row

**Given** the day coverage bar is preceded by the label `trips.dayView.coverageTitle` ("Tagesabdeckung" / "Day coverage")
**When** the bar renders
**Then** that label is gone, the bar reading as self-evident from its segments and legend
**And** the key is removed from both dictionaries, along with any assertion that pins it

**Given** the day cost card is titled `trips.dayView.costCardTitle` ("Kosten bisher · heute")
**When** the card renders
**Then** it reads "Kosten heute" / "Costs today" in both dictionaries — the "bisher · heute" construction was carried over from the trip-level card, where "bisher" distinguishes spend-to-date from a total, a distinction that has no meaning on a single day

**Given** every other behaviour of the day view — the timeline, coverage bar, travel segments, stays, bucket list, map panel, cost roll-up and print export
**When** these six changes land
**Then** all of it works exactly as before: this story changes presentation and one interaction, nothing else
**And** timing, travel, and section hierarchy are still understandable without relying only on color

### Story 6.10: Trip Overview Refinements From First Production Use

As a trip planner using the redesigned trip overview on a real trip,
I want the trip-controls block to line up with the day list above it,
So that the page ends on a clean edge instead of a block that runs wider than everything it sits under.

**FRs covered:** None (presentation only — no capability, data or gating change)

**Context:** The trip overview's layout grid is `1.7fr 1fr` (`TripTimeline.tsx:455-460`). The day list occupies the left column, which carries `p: "22px 28px 22px 0"` — so at a 1400px viewport the grid measures `725.328px / 426.656px` and a day row is about **697px** wide after that right padding. The trip-controls card (`:800-822`, `data-testid="trip-controls-card"`) renders *outside* the grid entirely and therefore spans the full **1152px** — roughly 455px wider than everything above it, and the last thing on the page.

This is the same structural situation the bucket list was in before Story 7.12: a block that belongs to the trip's content column but was rendered after the grid rather than inside it. Story 7.8 restyled this card onto the token card treatment and, like 7.12's predecessor, left its placement alone because placement was not in its scope.

**Acceptance Criteria:**

**Given** the trip-controls card renders after the layout grid closes (`TripTimeline.tsx:800`) and so spans the full container width
**When** it is relocated
**Then** it renders inside the grid's left column, below the day list, and its rendered width matches a day row's — achieved by inheriting the column's existing padding, not by adding a width, `maxWidth` or margin of its own
**And** the `canEditPlanning || isOwner` guard moves with it unchanged, so a viewer still sees no empty bordered card

**Given** the overview collapses to a single column below `md` (`TripTimeline.tsx:456`)
**When** the page renders at `xs`/`sm`
**Then** the controls card still spans the column as it does today — the alignment this story fixes exists only in the two-column layout

**Given** the card's existing treatment from Story 7.8 — `tokens.card`, `1px solid tokens.borderStrong`, 8px radius, 18px padding, and the outlined "Edit trip" / "Delete trip" buttons with no destructive red
**When** it moves
**Then** none of that changes: this story relocates a block and nothing else

**Given** the bucket-list card that Story 7.12 moved into the sidebar
**When** the controls card moves into the left column
**Then** the two do not collide — the left column ends with the controls card, the right column ends with the gap alert, and neither reintroduces a full-width block after the grid

### Story 6.11: Day Navigation as Hero Chevrons, Print Into the Header Menu

As a trip planner opening a day on my phone,
I want previous/next to be chevrons on the day photo and print to live in the header menu,
So that the day view stops spending a full toolbar row on three controls I rarely need.

**FRs covered:** FR9 (day navigation), FR33 (print/PDF) — placement only, no capability change

**Context:** `TripDayView.tsx:2045-2088` renders a flex row of three controls below the hero — "previous day", "next day" and "print", each an outlined or text `Button` at `size="small"`. Its own comment concedes the position was never designed: *"Undepicted by the mockup, which shows only the breadcrumb and back button — kept as its own slim toolbar rather than dropped."* On a phone that row is a full band of chrome above the content the user came for.

Two facts shape the work. The hero already has a treatment for controls sitting on photography — `ON_PHOTO_CHROME` (`TripIcons.tsx:215`), whose white focus ring Story 7.11 verified in a browser — so the chevrons have a pattern to follow rather than one to invent. And the header menu's items come from `getAuthMenuItems(authState)` (`HeaderMenu.tsx:58,209`), a **global** list driven only by auth state, while print needs `tripId` and `day.id`. Moving print there makes a global menu context-aware for the first time.

Note this story overlaps Story 6.9, which also restructures this header: 6.9 removes the breadcrumb and moves "back to trip" into the left slot, while this story puts chevrons into the hero. They must be sequenced, not run in parallel.

**Acceptance Criteria:**

**Given** previous/next render as labelled `Button`s in a toolbar row below the hero
**When** they are relocated
**Then** they render as chevron controls inside the hero photo, one at each side, vertically centred
**And** they use `ON_PHOTO_CHROME` so they stay legible over arbitrary user photography, with the white focus ring Story 7.11 established
**And** each keeps a ≥44×44px hit area and its existing accessible name (`trips.dayView.previousAria` / `nextAria`), so the control is still announced as "previous day" rather than as a bare glyph
**And** the toolbar row they leave behind is removed rather than left as an empty flex container

**Given** the first and last day of a trip, where today a disabled `Button` still occupies the row
**When** there is no previous or no next day
**Then** that chevron is **not rendered at all** — decided by Tommy on 2026-08-01: the controls sit inside the photo, so an absent one leaves no hole in the layout and needs no disabled treatment
**And** nothing focusable remains in its place, so keyboard order skips it rather than stopping on a dead control
**And** the two `trips.dayView.previousAction` / `nextAction` label strings become unused if no other surface renders them — check and remove them from both dictionaries if so, keeping the `*Aria` keys, which the chevrons still need

**Given** print is a `Button` in that same toolbar, linking to `/trips/{id}/days/{dayId}/print` in a new tab, and it is the day view's only print entry point
**When** it is relocated
**Then** it moves into a new overflow menu (`⋯`) in the day hero's header, beside the day-image edit action — decided by Tommy on 2026-08-01, in preference to making the global `HeaderMenu` context-aware
**And** `HeaderMenu.tsx` and `src/lib/navigation/authMenu.ts` are **not touched**: the overflow is the day page's own, built from the same `Menu` / `MenuItem` treatment so the two read as one idiom
**And** the overflow trigger carries an accessible name, a ≥44×44px hit area, and opens by keyboard

**Given** the day-image edit action beside it is owner-only (`TripDayView.tsx:1764`) while print is a read action available to every role that can open the day
**When** the overflow menu is placed in that same control group
**Then** it is rendered **without** the `isOwner` guard, so a viewer and a contributor keep their access to print
**And** the group renders correctly in all three cases: owner (edit + overflow), non-owner (overflow only), and — if a future role can neither edit nor print — nothing at all rather than an empty container

**Given** a print action that opens a new tab
**When** it is invoked from a menu rather than a button
**Then** it keeps `target="_blank"` with `rel="noopener noreferrer"`, and the menu closes on selection

**Given** the day view at a phone width
**When** the three controls have moved
**Then** the vertical space the toolbar occupied is gone, and the hero is followed directly by the day's content

**Given** every existing behaviour — the day timeline, coverage bar, stays, travel segments, bucket list, map panel, costs, and the print document itself
**When** these controls move
**Then** none of it changes: this story relocates three controls and nothing else

### Story 6.12: One Fullscreen Photo Viewer — Correct Coverage, Paging, Keyboard Access

As a trip planner looking at a photo I attached to an activity,
I want the fullscreen viewer to actually fill the screen and let me page through that item's other photos,
So that opening a photo shows me the photo instead of a black panel with a lighter rim around it, and I can see all of them without closing and reopening.

**FRs covered:** FR13, FR18 (photo galleries — viewer behaviour only; no upload, storage or data-model change)

**Context:** The viewer is inlined **four times** — `TripDayView.tsx:2786`, `TripAccommodationDialog.tsx:1111`, `TripDayPlanDialog.tsx:1290`, `TripDayMapFullPage.tsx:531` — and opened from **nine** call sites. Each copy is the same ~25 lines:

```jsx
<Dialog maxWidth={false} sx={{ "& .MuiDialog-paper": { backgroundColor: "transparent", boxShadow: "none", m: 0 } }}>
  <DialogContent sx={{ minWidth: "100vw", minHeight: "100vh", backgroundColor: "rgba(0,0,0,0.85)" }}>
```

Three defects follow from that shape. The dark fill sits on the `DialogContent`, so MUI still paints its own `rgba(0,0,0,0.5)` backdrop underneath — two differently dark surfaces stacked, and wherever the inner one fails to cover, the outer shows as a rim. `100vw` **includes the scrollbar width**, so on a pointer device the inner surface is wider than the viewport, which produces overflow and offset. And `onKeyDown={() => setFullscreenImage(null)}` closes on *any* key, Tab included.

Two ledger entries have been waiting for this story by name. **DW-30** records that `MiniImageStrip`'s thumbnails carry `onClick` and `cursor: pointer` but no `role`, `tabIndex` or key handler, so the viewer cannot be opened from a keyboard — and that the strip caps at three images with a "+N" indicator, leaving **the fourth photo and beyond unreachable by any input**. **DW-51** records the identical defect in `PhotoUploadField`, the shared primitive Story 7.7 introduced across three surfaces. Both name a photo-viewer story as their home.

Paging is what closes the second half of DW-30: with it, the overflow images become reachable.

**Acceptance Criteria:**

**Given** the viewer is inlined in four components with nine call sites
**When** it is consolidated
**Then** one shared viewer component owns the behaviour and all four inline copies are deleted
**And** the call sites hand it the image **collection and a starting index**, not a single URL — `MiniImageStrip` and `PhotoUploadField` already receive the whole array and discard it in an `onImageClick(imageUrl, alt)` callback, so this is a signature change, not new data plumbing

**Given** the dark fill is applied to `DialogContent` while MUI paints its own backdrop beneath it
**When** the viewer renders
**Then** exactly **one** darkened surface covers the screen, and no lighter rim or seam is visible at any viewport size
**And** `100vw` is not used for it, because it includes the scrollbar width and makes the surface wider than the visible area

**Given** an activity, accommodation or day with several photos
**When** the viewer is open on one of them
**Then** the user can page to the next and previous image within that collection, without closing the viewer
**And** paging wraps or stops consistently — whichever is chosen is applied the same way at both ends
**And** the current position is stated, so it is clear how many images there are and which one this is

**Given** `MiniImageStrip` shows at most three thumbnails plus a "+N" indicator, leaving later images unreachable (DW-30)
**When** the viewer supports paging
**Then** every image in the collection is reachable, including those the strip does not render
**And** the "+N" indicator opens the viewer rather than being inert caption text

**Given** thumbnails in `MiniImageStrip` and `PhotoUploadField` carry `onClick` and `cursor: pointer` but no `role`, `tabIndex` or key handler (DW-30, DW-51)
**When** they are made operable
**Then** each is reachable and activatable by keyboard with a visible focus state and an accessible name identifying which photo it opens
**And** both components are fixed, not one — `PhotoUploadField` serves the accommodation gallery, the day-plan gallery and the day-details preview, so fixing only `MiniImageStrip` leaves three surfaces behind

**Given** the viewer closes on `onKeyDown` for any key, Tab included
**When** the key handling is corrected
**Then** only `Escape` closes it, the arrow keys page, and focus is managed so it does not escape to the page behind while the viewer is open
**And** focus returns to the thumbnail that opened it when it closes

**Given** each image already has an alt string composed at the call sites
**When** the viewer displays an image
**Then** that alt travels with it and updates as the user pages, rather than being fixed at the one the viewer opened with

**Given** every other photo behaviour — upload, delete, the gallery grids, the strip's three-thumbnail layout, and the image routes
**When** the viewer is consolidated
**Then** none of it changes: this story owns the viewer and the thumbnails' input handling, nothing else

### Story 6.13: Accommodation Cards Editable Like Activities

As a trip planner editing a day,
I want the two accommodation cards to open their editor by clicking the card, exactly as activities now do,
So that the timeline has one interaction rule instead of three, and the stay I am looking at is the stay I edit.

**FRs covered:** FR14, FR15 (accommodation editing — interaction only; no data, gating or dialog change)

**Context:** Story 6.9 made activity cards open their editor on click and removed their per-card pencil. The two accommodation cards were not in its scope, so the day timeline now has three different rules:

- **Activity cards** — click the card. No visible button.
- **Previous-night card** (`TripDayView.tsx:2173-2185`) — a `Button variant="text"` with a pencil, *inside* the card. Since 6.9 it is the only card in the timeline still carrying one, which is why it now stands out.
- **Current-night card** (`:2439-2452`) — no card-level affordance at all. The only way in is a button in the toolbar above the timeline (`:2130-2143`, `setStayOpen`), so the card you are looking at and the control you press are in different places.

Everything this needs already exists and was verified in a browser by 6.9: `editableActivityCardSx` (hover, cursor, glyph), `overlaidContentSx` (`pointerEvents: none` on content, `auto` on `a, button`), `editLabelFor` (a capped accessible name), and the stretched `<button>` overlay itself. 6.9's own comment records why the overlay exists rather than `role="button"` on the card: ARIA gives `button` *Children Presentational: True*, which would collapse the card's title, notes and pills into a single announced label.

**Acceptance Criteria:**

**Given** the previous-night and current-night cards
**When** either is clicked anywhere other than an interactive child
**Then** it opens the same dialog its current control opens — `setPreviousStayOpen` and `setStayOpen` respectively — with no change to the dialogs themselves
**And** the mechanism is the stretched `<button>` overlay Story 6.9 built, not `role="button"` on the card, for the reason 6.9 recorded

**Given** the previous-night card carries an inline edit/add `Button` (`:2173-2185`)
**When** the card becomes the target
**Then** that button is removed, so no card in the timeline carries a visible edit control

**Given** the toolbar above the timeline carries a stay edit/add button (`:2130-2143`)
**When** the current-night card becomes the target
**Then** that button is removed as well
**And** the toolbar's other actions — move, swap, add plan item — are untouched

**Given** a day with no accommodation on record, where the cards render `trips.dayView.previousNightEmpty` / `currentNightEmpty` and today's buttons read "Unterkunft hinzufügen"
**When** such a card is clicked
**Then** it opens the same add dialog the removed button opened, so an empty card is the way to add a stay rather than a dead surface
**And** the accessible name says whether it adds or edits, since the card looks the same either way

**Given** the current-night card contains a "Vorherige Nacht kopieren" button when `canCopyPreviousStay` (`:2450`)
**When** the card is clicked on that button
**Then** the copy runs and the edit dialog does **not** open — `overlaidContentSx` already lifts `a` and `button` above the overlay, so this works by reusing the pattern rather than by special-casing

**Given** editability must be visible, as Story 6.9 established for activities
**When** an editable stay card is presented
**Then** it carries the same hover treatment and edit glyph on a pointer device, and the same permanently visible glyph under `@media (hover: none)`, so all three card kinds signal editability identically

**Given** a viewer or contributor without planning rights
**When** the stay cards render for them
**Then** they get no overlay, no cursor, no hover treatment and no glyph — matching both today's `canEditPlanning` gating and what 6.9 did for activities

**Given** the timeline, coverage bar, travel segments, stay dialogs, cost roll-up and the copy-previous-night action
**When** the two cards become clickable
**Then** none of it changes: this story moves an affordance, it does not change what any dialog does

### Story 6.14: Trip Controls Last on a Phone

As a trip planner on a phone,
I want "Reise bearbeiten" and "Reise löschen" at the very bottom of the trip overview,
So that two actions I almost never use stop sitting between the day list and the information I actually scrolled for.

**FRs covered:** None (ordering only — no capability, gating or styling change)

**Context:** Story 6.10 moved the trip-controls card into the layout grid's left column so its width would match the day rows'. That fixed the desktop alignment — measured: card and day rows both `left 124 → right 821.3` at 1400px, the ~455px overhang gone.

Below `md` the grid collapses to one column and DOM order becomes visual order, so the card came with it: Edit/Delete now render directly under the day list, **above** the cost summary, the route map, the bucket list and the gap alert. Before 6.10 they were the last thing on the page.

6.10's AC4 only constrained the card's *width* in the single-column layout, and its width is unchanged — so this is a follow-up, not a defect in that story. Its own operator action said as much. Tommy rejected the new order on 2026-08-02: these two controls are rarely used and should not precede four information cards on the surface where vertical space costs the most.

Note the shape of the problem: the card is nested inside the left column, and the sidebar cards inside the right one. A CSS `order` on the card alone cannot move it past its own column's sibling, so the fix is structural rather than a one-property change.

**Acceptance Criteria:**

**Given** the trip overview below the `md` breakpoint, where the layout is a single column
**When** the page renders
**Then** the trip-controls card is the **last** block on the page, after the cost summary, the route map, the bucket list and the gap alert
**And** its width still spans the column exactly as it does today, which is what Story 6.10's AC4 fixed

**Given** the two-column layout at `md` and above
**When** the page renders
**Then** nothing changes from what Story 6.10 delivered: the card sits in the left column below the day list, sharing the day rows' edges, with no width, `maxWidth` or margin of its own
**And** the left column still ends with the controls card and the right with the gap alert

**Given** the card is nested inside the left column, so a CSS `order` cannot lift it past that column's own boundary
**When** the reordering is implemented
**Then** the mechanism is chosen deliberately and recorded — whether the card becomes a direct grid child with a breakpoint-dependent `order`, or is rendered in a different position below `md` — and it does not reintroduce a full-width block after the grid, which Story 6.10 removed
**And** the card is not rendered twice with one copy hidden, since that would duplicate its buttons for assistive technology

**Given** the existing gating (`canEditPlanning || isOwner`) and Story 6.10's test asserting the card is a descendant of the left column
**When** the ordering changes
**Then** the gating is unchanged, and that test is updated deliberately rather than deleted — a viewer still sees no card at any width

**Given** every other block on the overview
**When** the card moves on small screens
**Then** their order, width and behaviour are unchanged: this story moves one card on one breakpoint

### Story 6.15: Move and Swap Into the Day Overflow Menu

As a trip planner on a phone,
I want "Aktivitäten verschieben" and "Aktivitäten tauschen" behind the `⋯` menu that already holds print,
So that the timeline header carries one primary action instead of a wrapping row of four.

**FRs covered:** FR16 (move/swap day activities — placement only; the dialogs and their behaviour are unchanged)

**Context:** The timeline section header (`TripDayView.tsx:2225-2253`) holds four `canEditPlanning`-gated buttons: move, swap, the accommodation edit/add, and "+ Aktivität". On a phone they wrap to two rows above the content.

Two stories already reduce this. **6.13** removes the accommodation button, since both stay cards become clickable. This story removes the other two, leaving "+ Aktivität" alone — the one action that genuinely belongs in a section header, because it creates what the section lists.

Story **6.11** built the destination: a page-local `⋯` overflow in the hero header (`:1930-1936`), holding print today. It is deliberately *not* the global `HeaderMenu` — that one is built from `getAuthMenuItems(authState)` and knows nothing about this trip or this day.

**Acceptance Criteria:**

**Given** move and swap render as outlined buttons in the timeline section header
**When** they are relocated
**Then** they appear as items in the existing `⋯` overflow menu, and the two buttons are gone from the header
**And** no second menu is introduced — this is the menu Story 6.11 created, extended

**Given** the day-image edit action sits beside the `⋯` as a second 44px control in the hero's right slot, `isOwner`-gated (`TripDayView.tsx:1963-1977`)
**When** it moves into the menu as well
**Then** the right slot holds the `⋯` alone, freeing roughly 52px in the header row — decided by Tommy on 2026-08-02, and worth most on a phone
**And** the comment above that slot explaining it is "rendered even when empty" is finally correct or gone: with only an unconditional trigger left, the workaround it describes has no remaining purpose

**Given** the menu now carries three different gating levels — day-image edit (`isOwner`), move and swap (`canEditPlanning`), print (every role that can open the day)
**When** it renders
**Then** each item appears only for a role the server would accept, so a viewer sees print alone, a contributor sees print with move and swap, and an owner sees all four
**And** the items are grouped so the two transfer actions stay adjacent and the read action does not sit between two write actions

**Given** print is a link that opens a new tab, while move and swap open dialogs
**When** the menu holds both kinds
**Then** each item behaves as its kind requires — print keeps `target="_blank"` and `rel="noopener noreferrer"`, move and swap open their existing dialogs — and the menu closes on any selection
**And** the dialogs themselves are unchanged: this story changes how they are reached, not what they do

**Given** the menu could end up holding nothing for a role that can neither print nor plan
**When** no item would render
**Then** the `⋯` trigger does not render either, rather than opening an empty menu

**Given** the timeline section header after this story and Story 6.13
**When** it renders for a planner
**Then** it carries the section label and "+ Aktivität" alone
**And** the header no longer wraps to a second row at 390px, which is the reason for the change

**Given** the day timeline, the transfer dialogs, the print document, the stay cards and every gating rule
**When** the two actions move
**Then** none of it changes: this story relocates two controls

### Story 6.16: Walking and Cycling as Travel Modes

As a trip planner,
I want to record a leg as walked or cycled,
So that the day's travel reflects how we actually get between places instead of forcing every leg into car, ship or flight.

**FRs covered:** FR23 (travel segments) — extends the mode set; no change to how segments are timed, drawn or rolled up

**Context:** `TravelTransportType` in `prisma/schema.prisma:36-40` is `CAR | SHIP | FLIGHT`. There is no walking and no cycling, so a leg on foot has to be recorded as one of the three or not at all — and the coverage bar, the day's travel total and the Gantt all read from it.

This is a **schema change**, not a UI addition: the enum is a Prisma enum backed by a database column, so it needs a migration. `TripIcons.tsx:334`'s `transportIconFor` is typed `"car" | "ship" | "flight"` and returns one of three glyphs; two more are needed.

One consequence worth deciding up front: `trips.travelSegment.googleMapsCarOnlyHelper` records that automatic route import works for car only. Walking and cycling would either gain Google Maps' own `walking`/`bicycling` modes, or stay manual like ship and flight.

**Acceptance Criteria:**

**Given** `TravelTransportType` offers only `CAR`, `SHIP` and `FLIGHT`
**When** the mode set is extended
**Then** walking and cycling are available wherever a transport type is chosen, and the migration adds them without touching existing rows
**And** every existing segment keeps its current type — this is additive only

**Given** `transportIconFor` is typed to three literals and returns three glyphs
**When** the new modes land
**Then** each has its own glyph in `TripIcons.tsx`, consistent with the existing stroke set, and the function's type widens rather than falling back to a default

**Given** the coverage bar, the Gantt segments, the day's travel total and the trip's cost roll-up all read the transport type
**When** a leg is walked or cycled
**Then** each surface treats it as travel exactly as it treats the other modes — no new segment kind, no new colour, no special case

**Given** automatic route import is car-only today, and its helper text says so
**When** a walking or cycling leg is edited
**Then** the import runs for those modes too, using Google's `walking` and `bicycling` travel modes — decided by Tommy on 2026-08-02
**And** ship and flight stay manual, since Google offers no equivalent, so the helper text is rewritten to name the modes that *do* import rather than saying "nur für Auto-Abschnitte"
**And** a mode Google cannot route for degrades to the existing manual path rather than erroring

**Given** the day coverage bar reads `kind: "accommodation" | "planItem" | "travel" | "gap"` (`TripDayGanttSegments.ts:4`) and never reads the transport type at all
**When** the new modes land
**Then** they continue to fall into the single `"travel"` kind under the legend's "Fahrt", and no per-mode distinction is introduced there — the bar is a coarse overview of the day and the manner of travel is deliberately not part of it

**Given** the distance field is required for car (`trips.travelSegment.distanceRequired`)
**When** a walking or cycling leg is saved
**Then** the rule is stated deliberately for the new modes rather than inherited by accident

**Given** the export and import formats carry the transport type
**When** a backup is written or read
**Then** the new values round-trip, and a v2 backup containing them imports cleanly — Story 2.31/2.32's format is bound to the enum

### Story 6.17: Travel Segment Dialog on a Phone

As a trip planner adding a leg on my phone,
I want short button labels and less explanatory prose,
So that the dialog fits the screen instead of wrapping its controls.

**FRs covered:** FR23 — presentation only; no field, validation or route change

**Context:** The travel-segment dialog carries the app's longest control labels and a paragraph of helper text. On a phone the buttons wrap and the prose pushes the fields below the fold. Tommy asked for four specific changes on 2026-08-02:

| Key | Today | Wanted |
|---|---|---|
| `trips.travelSegment.openLink` | "Open Maps" | "Maps" |
| `calculateGoogleMapsRoute` / `refreshGoogleMapsRoute` | "Plan with Maps" | "Plan" |
| `common.save` | "Speichern" | "OK" |
| `googleMapsFallbackHelper` | "Öffne die Route in Google Maps und übertrage Dauer und Entfernung anschließend manuell in dieses Formular." | removed |

Note that `common.save` has exactly one reader — this dialog (`TripDayTravelSegmentDialog.tsx`). Renaming its *value* therefore changes nothing else today, but the key's **name** claims to be shared. Leaving a key called `common.save` reading "OK" is a trap for the next dialog that reaches for it.

**Acceptance Criteria:**

**Given** the four strings above
**When** the dialog renders
**Then** each reads as Tommy specified, in **both** dictionaries — `i18nDictionaries.test.ts` enforces key parity
**And** the removed helper's key is deleted rather than left orphaned, and any assertion pinning it is updated

**Given** `common.save` is named as a shared key but has exactly one reader
**When** its value becomes "OK"
**Then** it is either renamed to something dialog-specific, or the change is recorded where the next reader will see it — a key called `common.save` that says "OK" will be reused by a dialog that meant "Speichern"

**Given** the remaining helper texts — `googleMapsUnavailableHelper`, `googleMapsCarOnlyHelper`, `googleMapsFallbackActive`, `googleMapsPrefillSuccess`
**When** the dialog renders on a phone
**Then** each is reviewed for the same problem, and any that is prose rather than instruction is shortened or dropped
**And** whichever are kept still say what the user needs at the moment they appear

**Given** the dialog at 390px
**When** it renders
**Then** its controls sit on one row where they fit, no label wraps mid-word, and no horizontal scrollbar appears

**Given** every field, validation rule, route call and save path
**When** the copy changes
**Then** none of it changes: this story edits strings and layout

### Story 6.18: One Way to Enter a Time

As a trip planner on a phone,
I want every time field to use the same control I can actually operate,
So that entering a check-in time stops being impossible.

**FRs covered:** FR15, FR21, FR23 (accommodation times, activity times, segment duration) — input mechanism only

**Context:** The app has three different time inputs, and one of them cannot be used on a phone at all:

| Where | Today | On a phone |
|---|---|---|
| `TripDayPlanDialog.tsx:1083,1094` | native `type="time"` | the OS wheel — works |
| `TripAccommodationDialog.tsx:900,908` | `FormField` + `inputMode: "numeric"` | **digits-only keypad, no colon — the value cannot be typed** |
| `TripDayTravelSegmentDialog.tsx:437` | free text, `placeholder="HH:mm"` | ordinary keyboard; it is a **duration**, not a clock time |

The middle row is a real defect: `inputMode="numeric"` asks the OS for a numeric keypad, which on iOS and Android has no `:`. A user cannot enter "16:00". Tommy hit this in production use.

The third is a different problem wearing the same mask. A duration is a span, so a native `type="time"` would model it wrongly — it would offer a clock, and "01:30" would mean half past one rather than ninety minutes.

**Acceptance Criteria:**

**Given** `TripAccommodationDialog`'s check-in and check-out fields ask for `HH:mm` behind a numeric keypad
**When** they are reworked
**Then** they use the same native `type="time"` control `TripDayPlanDialog` already uses, so a phone offers its own time picker
**And** the existing validation, defaults (`DEFAULT_CHECK_IN` / `DEFAULT_CHECK_OUT`) and "assumed time" behaviour are preserved

**Given** every time-of-day field in the app
**When** this story lands
**Then** they all use one control, and a grep for `inputMode: "numeric"` on a time field returns nothing
**And** any `HH:mm` hint that only existed to explain a free-text field is removed with it

**Given** the travel segment's duration is a span rather than a clock time
**When** it is reworked
**Then** it uses a control that models a duration — separate hours and minutes, or an explicit minutes field — and **not** `type="time"`, which would silently reinterpret "01:30" as a time of day
**And** whatever is chosen is operable on a phone without typing a colon, which is the whole point of this story

**Given** `type="time"` renders differently across browsers and its value is always `HH:mm` regardless of the display locale
**When** the fields are converted
**Then** the stored and validated format is unchanged, so no migration and no data rewrite is needed

**Given** the accommodation, plan-item and travel-segment dialogs
**When** the controls change
**Then** every existing validation message, required rule and default still applies: this story changes how a value is entered, not what is accepted

### Story 6.19: Three Surfaces on the Day Hero

As a trip planner on a phone,
I want the day hero to carry three controls in three corners instead of a row of buttons,
So that the photo reads as a photo and the controls stop competing with the title for the same band.

**FRs covered:** FR21, FR22 (day navigation, day actions) — placement only

**Given** the day hero
**When** it renders
**Then** it carries exactly three interactive controls: previous day (top-left), next day (top-right) and the `⋯` overflow (bottom-right)

**Given** the "← Zurück zur Reise" button
**When** this story lands
**Then** it is the first item of the `⋯` menu, and the header row is removed rather than left as an empty flex container

**Given** the `⋯` and the next-day chevron
**When** measured at any breakpoint
**Then** their right edges are identical — today the `⋯` inherits the hero's 16/32px padding while the chevron sits at `right: 8`, so they differ by 8px on a phone and 24px on a desktop

**Given** a day whose note runs to the full 280 characters
**When** the title block grows upward with no header row above it and the `⋯` below it
**Then** no title text renders under a control and no control is made un-tappable

**Given** the chevrons moving from the vertical centre to the top corners
**When** measured against `HERO_SCRIM`
**Then** they read no worse than today — the scrim behind them drops from ~0.35 to ~0.19 alpha, on controls DW-98 already measured at 2.41:1

**Given** every role
**When** the back action moves into the menu
**Then** each can still reach print and still get back to the trip — the trigger stays ungated

### Story 6.20: The Trips Link Moves Into the Header Menu

As a trip planner,
I want the way back to all my trips in the hamburger menu instead of as a breadcrumb above the page,
So that the trip overview starts with the trip rather than with a link away from it.

**FRs covered:** FR3 (trip navigation) — placement only

**Given** the trip detail page
**When** it renders
**Then** the `← Zurück zu Reisen` control is gone and the page's first block is the trip itself

**Given** an authenticated user on any page
**When** they open the header menu
**Then** it carries an entry leading to `/trips`; an anonymous visitor does not see it, because `/trips` is not reachable for them

**Given** the "trip not found" panels in `TripTimeline` and `TripCostOverview`
**When** this story lands
**Then** they keep their own button — a menu is not a recovery path from a page that failed to load

**Given** the removed markup is a `<Link>` wrapping a `<Button>`
**When** the menu entry is written
**Then** the invalid `<a>`-containing-`<button>` nesting is not reproduced

### Story 6.21: Shorter Labels on the Day Stat Strip

As a trip planner on a phone,
I want the four stat cells under the day photo to carry short labels,
So that one long hotel name stops making half the strip tall.

**FRs covered:** FR21 (day overview) — labels only

**Given** the stat strip
**When** it renders
**Then** the labels read "Fahrzeit", "Ausgaben" and "Check-in" — the accommodation name leaves the label entirely

**Given** a stay with a long name
**When** the day is opened at 390px
**Then** the strip does not react to it: the check-in cell shares its grid row with the spend cell, so a wrapping label made both cells tall

**Given** `trips.dayView.statCheckInGeneric` already holds exactly "Check-in"
**When** the label is collapsed
**Then** that key becomes the only label and `statCheckIn` is deleted from both dictionaries rather than left orphaned

**Given** the cell's two states
**When** the label stops varying
**Then** the value still distinguishes them: `noAccommodation` in the warning colour, or the check-in time or an em dash in ink


### Story 6.22: The Activity Dialog in Tabs

As a trip planner on a phone,
I want the activity dialog split into four tabs instead of one long scroll,
So that I can see what a section holds without scrolling through everything that comes before it.

**FRs covered:** FR15, FR21 (activity editing) — layout only

**Given** the activity dialog, which measures 1341px of content in a 556px window at 390x844 with 11 input fields
**When** it opens
**Then** it carries four tabs — Was (Titel, Beschreibung), Wann & Wo (Von, Bis, Ort), Kosten (Betrag, Zahlungsart, Zahlungszeilen), Medien & Links (Galerie, Link) — and none of them holds a single field

**Given** a validation error on a tab the user is not looking at
**When** they press save
**Then** the dialog switches to the first tab carrying an error and focuses that field; every tab with an error is marked, and saving never fails silently

**Given** the map from error key to tab
**When** a seventh error key is added later
**Then** the build fails rather than the marker silently going missing

**Given** typed-but-unsaved values, rich-text content, selected files and an in-flight upload
**When** the user switches tabs and comes back
**Then** none of it is lost

**Given** the description's own formatting toolbar sits directly below the tab bar
**When** both render at 390px
**Then** they are distinguishable at a glance rather than reading as one broken control


### Story 6.23: Move a Single Activity to Another Day

**Removed by Story 14.4 (2026-10-18):** *Parken* + "+" replace it.

As a trip planner,
I want to move one activity to a different day,
So that a plan that turned out to fit better elsewhere can be rearranged instead of retyped.

**FRs covered:** FR21, FR23 (day planning, activity management)

**Given** an existing activity
**When** its dialog is open
**Then** it offers "Auf anderen Tag verschieben" — absent while creating one, and absent for a viewer

**Given** a target day that already has activities
**When** one is moved onto it
**Then** they are untouched: this appends, unlike the day-level move which deletes the target day's activities

**Given** an activity with images, a cost with split payments, a link, a location and times
**When** it is moved
**Then** all of it arrives on the new day unchanged — not retyping is the whole point

**Given** travel segments referencing the moved activity
**When** it leaves the day
**Then** they are removed and the user is told, because a segment holds a duration, a distance and sometimes a link that someone typed

**Given** the activity's arrival on the target day
**When** it has no neighbours it is connected to
**Then** no travel segment is invented — transport mode and duration are the user's knowledge, not the app's

**Given** an activity being deleted rather than moved
**When** the same cleanup is needed
**Then** it happens there too: today the segments survive and `totalTravelMinutes` keeps counting them, measured at 5h 30m before and after deleting the activity the segment pointed at


### Story 6.24: A Calmer Activity Dialog

As a trip planner,
I want the activity dialog to hold still when I switch tabs and to carry fewer buttons,
So that the thing I just clicked stops moving away from my cursor.

**Given** the dialog measured at 1400px — 668px on Was, 501px on Wann & Wo, 572px on Kosten, 660px on Medien & Links
**When** tabs are switched
**Then** the frame does not move: MUI centres it, so a 167px swing lands as 84px on the top edge, which is where the tab bar is

**Given** the Kosten panel reaching 1634px at five split-payment rows (DW-149)
**When** the frame is stabilised
**Then** it is a minimum height and not a fixed one, so shorter panels pad with space and the long one still scrolls

**Given** a footer measuring 243px at 390px — 31% of the dialog, four buttons deep
**When** Abbrechen becomes a top-right close control, Löschen a trash glyph, Speichern "OK" and the move action "anderer Tag"
**Then** it fits on one row, and the trash glyph keeps the accessible name `trips.plan.deleteItemAria` that already exists

### Story 6.25: Close Is a Cross, and Keeping Is Named

As someone using this app,
I want every dialog to close the same way and every deletion to offer a clearly named way out,
So that a footer full of Abbrechen becomes one familiar close control.

**Given** eleven dialog files, six of which already use `DialogShell`
**When** the close control is added to the shell's title row
**Then** those six inherit it and the remaining five get a matching one — migrating them onto the shell is explicitly out of scope

**Given** ten form dialogs and two delete confirmations among the twelve `common.cancel` call sites
**When** the pattern is applied
**Then** the forms lose their Abbrechen button, while the confirmations keep two buttons and rename the safe one to "Reise behalten" / "Eintrag behalten" — a dialog asking whether to delete must not shrink the harmless answer to a corner glyph

**Given** all twelve readers are in this story's scope
**When** it lands
**Then** `common.cancel` has none left and is deleted from both dictionaries, the way `common.save` was in Story 6.17

**Given** `EXPERIENCE.md` requires a secondary cancel button beside every non-trivial primary action, and `DESIGN.md` defines the secondary variant as cancel/dismiss only
**When** this story reverses that
**Then** both documents are updated with it, rather than leaving the drift Story 7.11 exists to clean up

### Story 6.26: The Accommodation Dialog in Tabs

As a trip planner on a phone,
I want the accommodation dialog split into tabs the way the activity dialog already is,
So that the second-longest form on the day screen stops being one scroll through everything.

**FRs covered:** FR13, FR14 (accommodation editing) — layout only

**Given** the accommodation dialog, which holds nine form fields plus the payment schedule, the place lookup and the photo gallery in one 520px column
**When** it opens
**Then** it carries four tabs — Basisdaten (Name, Status, Check-in/Check-out), Zahlung (Kosten, Zahlungsart, Zahlungszeilen), Ort & Notizen (Ortssuche, Koordinaten, Notizen), Medien & Links (Link, Galerie) — and none of them holds a single field

**Given** the gallery is gated on a stay that has already been saved
**When** the dialog is opened to *add* one
**Then** the Medien & Links tab still holds the link and says why the upload zone is absent, rather than being an empty tab — the same reason Story 6.22 moved the activity dialog's link onto its media tab

**Given** a validation error on a tab the user is not looking at
**When** they press save
**Then** the dialog switches to the first tab carrying an error and focuses that field; every tab with an error is marked in colour, in a glyph and in the tab's accessible name, and saving never fails silently

**Given** react-hook-form skips the rules of a field whose panel is unmounted, while keeping its value
**When** save is pressed from any tab
**Then** the required name, the cost, the link and the rendered time field are judged anyway — before the split every field was always mounted, so this is a defect the tabs introduce rather than one they inherit

**Given** the map from form field to tab
**When** a tenth field is added later
**Then** the build fails rather than the marker silently going missing

**Given** typed-but-unsaved values, a resolved location and files staged for upload
**When** the user switches tabs and comes back
**Then** none of it is lost, and the dirty-form confirmation from Story 6.25 still asks exactly once

**Given** four panels of different heights and MUI centring the dialog
**When** tabs are switched
**Then** a minimum height holds the frame still, as Story 6.24 did for the activity dialog — a minimum and not a fixed height, because the payment rows and the photo strip are both unbounded

### Story 6.27: A Comma Is a Decimal Point

As someone planning a trip on a German phone,
I want to type 12,50 into a cost field and have it saved as 12,50,
So that a stay does not save with no cost at all while the box looked filled.

**FRs covered:** None (defect fix; silent data loss on four numeric inputs)

**Depends on:** nothing.

**Context:** Reported from a real German phone on 2026-08-05. Four numeric inputs are `type="number"` while also setting `inputMode="decimal"` — the second asks a German keyboard for a comma, the first rejects it. On `badInput` a browser reports `value === ""`, so the comma never reaches React, and the cost validation opens with "empty is legal, it means no cost". The stay therefore saves **with no cost at all**, silently, and no error is shown. That is data loss, not an input annoyance.

The fix already existed one field deep: the activity cost field was already `type="text"` + `inputMode="decimal"` with a comma-aware parser, and was never propagated. The app also already promises comma support in its own copy — `trips.plan.costHelper` reads "z. B. 10,00 oder 10.00" — and kept that promise at exactly one of five fields.

**Acceptance Criteria:**

**Given** a German keyboard and any of the five numeric fields — stay cost, stay payment amount, activity cost, activity payment amount, travel-segment distance
**When** a comma decimal is typed
**Then** it is accepted and saved as the value shown, including grouped forms such as `1.234,50` and `1,234.50`

**Given** the underlying cause is the input type and not the parser
**When** the fix is applied
**Then** `type="number"` is gone from all five: a parser cannot recover a comma the browser discarded before any code runs

**Given** a value that cannot be parsed at all
**When** it is submitted
**Then** it becomes a visible, blocking error rather than falling through to "empty means no cost" — the empty-versus-invalid distinction that only becomes expressible once the field is text

**Given** a distance in km, which is not money
**When** it is parsed
**Then** it is neither rounded to two decimals nor multiplied by 100, and one shared parser serves all of them with both local copies deleted

**Given** the German locale
**When** a cost field is empty
**Then** its placeholder and helper line are locale-correct — `0,00`, and the accepted forms named

### Story 6.28: Coordinates by Hand, and a Choice of Places

As a traveller planning an activity the geocoder cannot find,
I want to paste or type coordinates from Google Maps, and to pick from real search results when I do search,
So that a pin lands where I mean it instead of somewhere with a similar name.

**FRs covered:** FR26, FR28 (the way *into* the map data both describe)

**Depends on:** nothing hard. Prefer landing after Story 6.27, which establishes this codebase's decimal-comma rule.

**Context:** Reported from production use on 2026-08-06, as two complaints about one field. The place lookup asks Nominatim with `limit=1` and adopts `body[0]` unconditionally, so a search never presents alternatives — for an activity name rather than a street address it pins the best *name* match anywhere on earth, silently. And there is no coordinate input at all: `lat`/`lng` are only ever written from a geocoder response, so a typed pair is sent to Nominatim as a search string, does not resolve, and is reported as "no matching place".

The data model is not the obstacle. `locationInputSchema` already accepts and range-checks `{lat, lng, label}`, and the maps, print path and backup archive all carry arbitrary coordinates. The whole story is the way in — plus one genuine difficulty: on a German keyboard the decimal separator is a comma, which makes a comma-separated pair ambiguous. That is the same failure class Story 6.27 documents across five money fields, and the rule here must refuse ambiguity rather than guess at it.

**Acceptance Criteria:**

**Given** a coordinate pair typed or pasted into the place field
**When** the lookup is triggered
**Then** it is accepted and sets the location with no network request at all — a pin the geocoder was never consulted about

**Given** a Google Maps URL pasted into the place field
**When** the lookup is triggered
**Then** the pair is extracted from it, in both shapes real use produces; a URL carrying no pair is treated as an ordinary search term rather than as an error

**Given** a German keyboard, where `48,8584` is the natural spelling
**When** a pair is entered whose separators are genuinely ambiguous
**Then** it is refused with a message naming the accepted spelling — never resolved by guessing, which would reinstate the silently-wrong pin this story exists to remove

**Given** a pair that parses but lies outside ±90 or ±180
**When** it is entered
**Then** a visible error appears and no location is set

**Given** a place search that matches several candidates
**When** the results come back
**Then** they are offered as a choice and none is adopted until one is picked; a single candidate may be adopted directly and zero candidates keeps the existing message

**Given** the four surfaces that resolve a place — trip create (start and destination), activity dialog, accommodation dialog, bucket-list panel
**When** any of them is used
**Then** all behave identically, with the parsing living in exactly one module and no copy of it in a component


### Story 6.29: The Stay's Link on the Day Page

As a traveller looking at a single day,
I want the booking link of last night's and tonight's stay right there on the day page,
So that I can open a reservation without navigating back to the trip overview.

**FRs covered:** FR6

**Depends on:** nothing. The field is already loaded by the day view.

**Context:** A stay's booking link is reachable only from the trip overview, where the stay name in the day row is the anchor. The day detail page shows the same stay twice — last night's at the top, tonight's at the bottom — and offers the link on neither, so opening a booking means navigating back.

The data is already present: the day view's accommodation object carries `link`. This is a rendering story, with one finding attached. The link's validation is `z.string().url()`, which in Zod 4.4.3 validates URL *syntax* and not scheme — `javascript:alert(1)` and `data:text/html,…` are both accepted — and the trip overview places the stored value straight into `href` with no guard, while the day view's activity link one file over is guarded by `isSafeLink`. Adding two render sites without closing that would ship a third and fourth unguarded one, and Story 5.13 makes it matter more by letting contributors write to a trip they do not own.

**Acceptance Criteria:**

**Given** a day whose previous night or current night has a stay with a booking link
**When** the day page is opened
**Then** each stay card offers that link, and a stay without one shows nothing extra

**Given** a stay card, whose whole surface is the edit target since Story 6.13
**When** the link is clicked, by pointer or by keyboard
**Then** only the link opens — the edit dialog does not — and the link opens in a new tab with `rel="noreferrer noopener"`

**Given** a stored link whose scheme is neither `http:` nor `https:`
**When** any surface renders it
**Then** it is not rendered as a link anywhere, the trip overview row included, which is unguarded today

**Given** the stay edit form
**When** a link with an unsupported scheme is submitted
**Then** it is refused; rows stored before this change are left alone and are covered by the render guard instead

**Given** a viewer, who has no edit overlay on these cards
**When** they open either link
**Then** it works — the overlay escape hatch and the no-overlay case must both hold


### Story 6.30: One Decimal for a Distance, a Comma in the Box

As someone entering numbers in German,
I want a distance to refuse precision it cannot mean, and an amount to be shown the way I would write it,
So that the fields finish the job Story 6.27 started.

**FRs covered:** None (follow-up to a defect fix)

**Depends on:** Story 6.27, whose operator pass produced both items.

**Context:** Story 6.27's operator pass on a real German phone (2026-08-07) confirmed the fix against the database on all five fields. Two things it could not close came out of that pass.

The first was deferred by 6.27 for a human ruling and is now ruled: a **lone** three-digit group is read as a fraction in both spellings — `parseDecimal("1,000")` and `parseDecimal("1.000")` both return `1` — so "one thousand kilometres" silently becomes one kilometre however it is typed. Two separators are understood correctly, which keeps this narrow. Capping a distance at one decimal makes every ambiguous form refusable and turns a factor-of-1000 error into a visible question; 100 m resolution is beyond anything trip planning uses. This deliberately amends 6.27's intent contract, which currently requires `12,555` to parse as a distance.

The second nobody had noticed until a person used it: under German the cost field's placeholder renders `0,00` while the value beside it renders `120.50`. That is deliberate and documented — the edit value stays dot-decimal "because that is what an unedited round-trip must hand back" — but the reason is weaker after 6.27, which taught the parser to accept both. Nothing is at risk; it is a cosmetic inconsistency in the one story that exists because German number entry was broken.

**Acceptance Criteria:**

**Given** a distance field
**When** a value with more than one decimal is entered — `1,000`, `1.000`, `12,555`, `60,12345`
**Then** it is refused with a visible, blocking error that names the rule, while `60,5`, `1234,5` and `12000` are accepted

**Given** the shared decimal parser, whose documented contract is that whatever precision was typed survives
**When** the cap is applied
**Then** it is expressed as the distance field's rule and not hard-coded into the helper, so a future caller is not silently bound by it

**Given** a segment already storing more decimals than the new rule allows
**When** its dialog is opened and saved without touching the distance
**Then** it is unchanged — the cap governs input, not stored history

**Given** an account set to German
**When** an existing amount is loaded into a cost or payment field
**Then** it renders with a comma, agreeing with the placeholder and helper beside it; under English it renders with a period

**Given** any stored amount and either language
**When** it is formatted into the field and parsed back without an edit
**Then** the cent value is identical, and the dialog reports no unsaved changes


### Story 6.31: Train and Bus as Travel Modes

As a trip planner,
I want to record a leg as taken by train or by bus,
So that a rail or coach journey no longer has to be filed as car, ship or flight.

**FRs covered:** None new — extends the mode set of the existing travel segments, exactly as Story 6.16 did

**Depends on:** nothing. Story 6.16 built the single vocabulary this story widens.

**Context:** Tommy noticed on 2026-10-15 that there is no train. `TRANSPORT_TYPES` in `src/lib/trips/transportTypes.ts` is `car | ship | flight | walking | cycling`, and `TravelTransportType` in `prisma/schema.prisma` matches it. A rail leg today has to be recorded as one of those or not at all.

Story 6.16 made this cheap. `transport_type` is a plain `TEXT` column on SQLite with no CHECK constraint, so widening the Prisma enum emits **no DDL** and no migration. Every enum-to-string mapper is exhaustive with a `never` guard (`transportIconFor`, `TRANSPORT_LABEL_KEYS`, the repository mappers), so a missed mapper fails to compile. Not every list is typed that way, though. These are hand-written literal lists that the compiler will **not** flag:
- `DayChangeTransportType` in `dayChangeReceipt.ts`
- the import schema's `z.enum` in `tripImportSchemas.ts`
- the `<MenuItem>` list in `TripDayTravelSegmentDialog.tsx`

These lists are where a half-done version ships green.

Three rulings by Tommy on 2026-10-15:
1. Train and bus are **two separate modes**, not one "public transport" mode.
2. Distance is **allowed but optional** for both, the same rule as walking and cycling.
3. Neither mode gets **automatic route import**. Both stay manual, like ship and flight. A road router's answer for a bus is not the timetable's answer, and a transit lookup depends on departure times and changes. If it is wanted later, it is a story of its own.

**Acceptance Criteria:**

**Given** the mode set is `car`, `ship`, `flight`, `walking`, `cycling`
**When** it is extended
**Then** `train` and `bus` (`TRAIN` and `BUS` in the Prisma enum) are available wherever a transport type is chosen, labelled "Bahn" and "Bus" in German and "Train" and "Bus" in English
**And** every existing segment keeps its type, the change is additive only, and `check:migrations` stays clean with no new migration

**Given** `transportIconFor` returns one glyph per mode behind a `never` guard
**When** the new modes land
**Then** each has its own glyph in `TripIcons.tsx`, consistent with the existing stroke set, and neither falls back to the car glyph

**Given** the distance rule lives once in `transportTypes.ts`
**When** a train or bus leg is saved
**Then** a distance is accepted but not required, exactly as for walking and cycling, and the day view and the print document show it when present

**Given** automatic route import covers car, walking and cycling
**When** a train or bus leg is edited
**Then** no import is offered, and the leg is timed by hand like ship and flight
**And** the helper text that names the importable modes stays accurate in both languages, still naming car, walking and cycling, now with train and bus among the manual ones
**And** the route-lookup schema and the OSRM profile map are **not** widened

**Given** the coverage bar, the Gantt segments, the day's travel total and the day-plan push (Epic 11) all read travel segments
**When** a leg goes by train or bus
**Then** each surface treats it as travel exactly like the other modes: no new segment kind, no new colour, no special case

**Given** the export/import format and the day-change receipt carry the transport type
**When** a backup is written or read, or a day change that involves such a leg is undone
**Then** `train` and `bus` round-trip, and a backup containing them imports cleanly

**Given** the hand-written lists that the compiler does not check
**When** the change is reviewed
**Then** a test pins each of them to `TRANSPORT_TYPES` (or derives them from it), so a sixth and seventh mode cannot again be missed silently

## Epic 7: Visual Redesign — Light Cockpit System

Users experience the approved `DESIGN.md`/`EXPERIENCE.md` visual system across every screen instead of the current inconsistent styling. Source of truth: `_bmad-output/planning-artifacts/ux-designs/ux-TravelPlan-2026-07-27/DESIGN.md`, `EXPERIENCE.md`, and `mockups/*.html`. This epic re-skins existing, already-shipped screens — it does not add product capability, so no new FRs are introduced.

### Story 7.1: Design Token Foundation

As a developer,
I want the app's theme, global CSS, and shared primitives to use the approved design tokens,
So that every subsequent screen restyle draws from one consistent source instead of ad hoc values.

**FRs covered:** None (foundation for Epic 7; implements `DESIGN.md` tokens)

**Acceptance Criteria:**

**Given** `DESIGN.md`'s color, typography, spacing, radius, and elevation tokens
**When** `theme.ts` and `globals.css` are updated
**Then** the app's palette, font stack, spacing scale, and card/photo radius rules match `DESIGN.md` exactly, replacing the current orange/navy palette and stale `--forest-*`/`--terracotta-*` CSS variable names

**Given** `DESIGN.md`'s `button`/`input`/`select`/`tab`/`checkbox` component tokens (all `minHeight: 44px`)
**When** shared form primitives are updated
**Then** every interactive control meets the 44×44px touch-target floor, replacing the current sub-44px buttons/inputs

**Given** the old theme is replaced
**When** any screen not yet restyled by a later story in this epic renders
**Then** it does not visually break (falls back cleanly to the new base tokens, even if not yet pixel-matched to its specific mockup)

### Story 7.2: Trip Overview Redesign

As a trip planner,
I want the trip overview to match the approved design (photo hero, day-row list with per-day photo and mini coverage bar, simplified cost summary, gap alert),
So that the overview is visually consistent and the "what's set, what's open" signal is immediately visible.

**FRs covered:** FR6, FR9, FR22

**Acceptance Criteria:**

**Given** `mockups/trip-overview-day-detail.html` (Screen A) and `EXPERIENCE.md`'s Trip Overview component patterns
**When** the trip overview screen is rebuilt
**Then** it shows the photo-hero header (title/date over a scrim, no duplicated stats), day-row list with square center-cropped day photos and mini coverage bars, a simplified "Kosten bisher" summary, the trip map preview, and the gap-alert card

**Given** a day has no accommodation on record
**When** the day-row renders
**Then** it shows the warn-treatment gap badge and an enlarged gap segment in its mini coverage bar, per `EXPERIENCE.md`'s State Patterns

**Given** existing trip data (accommodations, day plans, costs)
**When** the redesigned overview renders
**Then** all existing functionality (open a day, edit trip, share trip, export/import) continues to work unchanged — this story is visual only

### Story 7.3: Day Detail Redesign

As a trip planner,
I want the day view to match the approved design (photo hero, full coverage bar, timeline with neutral activity markers and photo strips, day map, bucket list, simplified day cost),
So that a single day's plan is visually consistent with the rest of the app and clearly shows what's covered vs. open.

**FRs covered:** FR9, FR12, FR17, FR21

**Acceptance Criteria:**

**Given** `mockups/trip-overview-day-detail.html` (Screen B) and `EXPERIENCE.md`'s Day Detail component patterns
**When** the day view is rebuilt
**Then** it shows the day photo-hero, the full coverage bar (stay/activity/travel/gap segments in chronological order), the timeline (previous-night accommodation, activities, travel segments, current-night accommodation), the day map card, the bucket-list card, and the simplified "Kosten bisher · heute" cost card

**Given** a generic day-plan-item activity node
**When** the timeline renders
**Then** it shows the single neutral marker defined in `EXPERIENCE.md` — never a per-activity icon, since no activity-type field exists in the data model and none should be introduced to support this pattern

**Given** an accommodation or day-plan item has multiple uploaded photos
**When** its timeline card renders
**Then** the photos show as a uniform-size, left-aligned, square, center-cropped, sharp-cornered strip along the bottom of the card, per `DESIGN.md`'s photo-strip rule

**Given** existing day-view functionality (add/edit accommodation, add/edit day-plan item, travel segments, bucket-list add-to-day)
**When** the redesigned day view renders
**Then** all of it continues to work unchanged — this story is visual only

### Story 7.4: Trips List Redesign

As a trip planner,
I want the trips list to match the approved design (trip rows with photo, status pill, cost-so-far, a primary "Neue Reise" action),
So that my trips overview is consistent with the rest of the app and shows each trip's planning status at a glance.

**FRs covered:** FR5, FR6

**Acceptance Criteria:**

**Given** `mockups/trips-list-share-login.html` (Screen C) and `EXPERIENCE.md`'s Trips List component patterns
**When** the trips list screen is rebuilt
**Then** each trip renders as a `trip-row` with a square center-cropped trip photo, name, date range, a `trip-status` pill in one of its four states (gap/fully-planned/upcoming/past), and a cost-so-far figure

**Given** a trip has no accommodation gaps and is fully within its planned range
**When** its row renders
**Then** it shows the "Vollständig geplant" state, not the gap state

**Given** a past/completed trip
**When** its row renders
**Then** it renders at reduced opacity as a read-only archival row, per `DESIGN.md`'s `trip-row` spec

### Story 7.5: Share Dialog Redesign

As a trip owner,
I want the "Reise teilen" dialog to match the approved design system instead of default Material UI styling,
So that sharing feels like part of the same product as the rest of the redesigned app.

**FRs covered:** FR22, FR28

**Acceptance Criteria:**

**Given** `mockups/trips-list-share-login.html` (Screen D) and `EXPERIENCE.md`'s Share Dialog component patterns
**When** the share dialog is rebuilt
**Then** it uses the established card/border/input conventions, and each collaborator's role (Contributor/Viewer/Owner) renders as a badge using the token-defined role colors

**Given** I remove a collaborator
**When** I use the "Entfernen" action
**Then** it is sized to the 44×44px touch-target floor, not a bare unpadded text link

**Given** the existing share/invite/role-change functionality
**When** the dialog is redesigned
**Then** all of it continues to work unchanged — this story is visual only

### Story 7.6: Login, Register, and Password Reset Redesign

As a user,
I want the login, registration, and password-reset screens to match the approved design system,
So that the first impression of the app is consistent with the rest of the redesigned product.

**FRs covered:** FR1, FR2, FR29

**Acceptance Criteria:**

**Given** `mockups/trips-list-share-login.html` (Screen E) and `mockups/forms-authoring.html` (Screen H) and `EXPERIENCE.md`'s corresponding component patterns
**When** login, register, and password-reset screens are rebuilt
**Then** each uses the hero-photo side-panel treatment and the shared form-primitive tokens (44px inputs/buttons, default/focus/error states)

**Given** the existing auth functionality (login, register, request reset, set new password)
**When** these screens are redesigned
**Then** all of it continues to work unchanged — this story is visual only

### Story 7.7: Trip-Create and Add-Entry Dialog Redesign

As a trip planner,
I want the "Reise erstellen" and "Eintrag hinzufügen" dialogs to match the approved design system,
So that creating trips and adding accommodations/day-plan items feels consistent with the rest of the redesigned app.

**FRs covered:** FR4, FR12, FR17

**Acceptance Criteria:**

**Given** `mockups/forms-authoring.html` (Screens F, G) and `EXPERIENCE.md`'s corresponding component patterns
**When** the trip-create dialog and the add-accommodation/add-day-item dialog are rebuilt
**Then** each uses the shared form-primitive tokens, and the add-entry dialog's photo upload area follows the same square/sharp-cornered photo-strip pattern used elsewhere

**Given** the existing create-trip and add-entry functionality
**When** these dialogs are redesigned
**Then** all of it continues to work unchanged — this story is visual only

### Story 7.8: Trip Overview Lower Sections — Bucket List, Trip Controls, and Import/Export Removal

As a trip planner,
I want the bucket list and the trip controls at the bottom of the trip overview to match the approved design, and the JSON import/export buttons removed from that page,
So that the overview reads as one consistent surface end-to-end instead of trailing off into two pre-redesign cards and two developer-facing actions.

**FRs covered:** FR7, FR8, FR30, FR31 (import/export UI removal affects FR25 and FR34 — see note below)

**Context:** Story 7.2 redesigned the upper trip overview but left the two bottom blocks untouched — `TripBucketListPanel.tsx` and the inline trip-controls `Paper` at `TripTimeline.tsx:843-871`. These are the only two blocks in the page's render tree that never reference `theme.palette.tokens`; both still use `background: "#ffffff"` with `borderRadius: 3` (24px) against the 8px token card idiom used everywhere else. Story 7.2's AC3 asserted export/import "continues to work unchanged" — this story deliberately supersedes that clause for the UI layer only.

**Acceptance Criteria:**

**Given** the trip-overview bucket-list panel and the `bucket-list` / `bucket-item` / `bucket-add` patterns already implemented for Day Detail in Story 7.3 (`TripDayBucketListPanel.tsx`)
**When** `TripBucketListPanel.tsx` is restyled
**Then** it uses the same `card` shell, `card-label` title, `bucket-item` rows with `:last-child` divider suppression, and a 24px circular add affordance inside a ≥44×44px hit area — reusing the established pattern rather than introducing a second visual treatment for the same feature
**And** the non-palette surface color `#f7f9fc`, the raw `borderColor: "divider"`, and the `warning.main`-colored add button are all replaced with token values (`tokens.cardAlt`, `tokens.border`, `tokens.accent`) — warn is reserved exclusively for gap/open-item states per `DESIGN.md`
**And** its inline `SvgIcon` paths are replaced with the shared stroke icons from `TripIcons.tsx`

**Given** the trip-controls block at the bottom of the trip overview
**When** it is restyled
**Then** its container uses the token card treatment (`tokens.card`, `tokens.borderStrong`, 8px radius) instead of hardcoded `#ffffff` / `borderRadius: 3`
**And** "Reise löschen" uses the existing secondary button variant paired with its confirmation dialog, not MUI's default `color="error"` red (`#d32f2f`) — the palette defines no `error` entry, and `DESIGN.md` defines no destructive variant, so no new color is introduced by this story

**Given** the "Import JSON" and "Export JSON" buttons currently rendered in that same controls block
**When** the trip overview renders
**Then** neither button is present anywhere in the UI
**And** the underlying export/import API routes, dialogs, and logic remain intact and functional — this is a UI-entry-point removal, not a feature removal

**Given** a viewer or contributor opens a trip
**When** the redesigned controls block renders
**Then** the pre-existing defect where an ungated "Export JSON" button produced an owner-only 404 error is resolved by the button's removal
**And** `test/tripTimelineRoles.test.tsx` is updated to assert the absence of both import and export controls for every role, closing the gap where Export visibility was never asserted

**Given** existing bucket-list functionality (add, edit, delete, add-to-day-plan) and trip controls (edit, delete)
**When** the redesigned sections render
**Then** all of it continues to work unchanged, including owner/contributor/viewer gating — apart from the import/export removal, this story is visual only

### Story 7.9: Full-Page Map Screens Redesign — Day Route Map and Trip Route Map

As a trip planner,
I want the two full-page map screens — the day route map and the whole-trip route map — to match the approved design,
So that enlarging a map keeps me inside the same product instead of dropping me onto a dark, pre-redesign screen.

**FRs covered:** FR26 (the day-map screen traces to Story 3.5/2.28 and carries no dedicated FR of its own)

**Context:** These are the last two unredesigned screens in the app. Neither has a mockup — `DESIGN.md`'s source-mockup list covers Screens A–H only, and `EXPERIENCE.md`'s Information Architecture states the day map is "an embedded panel inside Day Detail's sidebar, **not** a separate surface or route", because both full-map routes (Stories 2.28 and 3.6) predate the design pass. This story therefore derives both screens from patterns already shipped — the `card` shell, the `label-caps` card-label, the token page shell, and the redesigned preview panels (`TripDayMapPanel.tsx`, `TripOverviewMapPanel.tsx`) that these screens are the enlargement of — and introduces no new visual language. The two screens are one story rather than two because they share `TripDayMapBackButton.tsx`, whose hardcoded light text (`#f3f6fb`) is readable only against the hardcoded dark page shell; restyling either screen alone leaves the other with invisible back-navigation.

**Acceptance Criteria:**

**Given** both map pages hardcode `backgroundColor: "#2f343d"` — a dark slate absent from the token palette, so enlarging a map inverts the app's entire value scheme mid-flow
**When** each page shell is restyled
**Then** both use the same token page shell as the screen they were opened from (`trips/[id]/page.tsx` and `trips/[id]/days/[dayId]/page.tsx`), and no hardcoded hex value remains in either page component

**Given** `TripDayMapBackButton.tsx` is shared by both pages and hardcodes `color: "#f3f6fb"` on a bare unpadded text `Button`
**When** it is restyled
**Then** it uses token colors and meets the 44×44px touch-target floor, and continues to preserve its existing `history.length` back-vs-push behavior
**And** the day-map page's label is corrected: it currently renders `trips.dayView.back` ("← Back to trip") while actually navigating to the day, not the trip — the copy must name where the button goes

**Given** each screen wraps its map in `Paper elevation={1} sx={{ p: 3, borderRadius: 3 }}`, a 24px-radius elevated surface against the 8px flat-bordered `card` idiom used everywhere else
**When** each is restyled
**Then** the container matches the `card` treatment (`tokens.card`, `tokens.borderStrong`, 8px radius, `card-padding`) using a `Box` rather than a `Paper`, per the `MuiPaper` border-override constraint established in Stories 7.3 and 7.8
**And** the map title moves from `Typography variant="h6"` to the `label-caps` card-label in `tokens.inkSoft` — each screen renders the same i18n string as the preview panel it enlarges (`trips.dayView.mapTitle`, `trips.overviewMap.title`), so the two must not render it in two different type styles

**Given** the missing-location list, the routing-unavailable notice, and the no-locations empty state on each screen
**When** they are restyled
**Then** each matches the treatment already shipped in its corresponding preview panel rather than introducing a second one, and the raw `borderColor: "divider"` in the empty state is replaced with `tokens.border`

**Given** the marker-detail dialog and the fullscreen photo viewer rendered by both screens
**When** the screens are redesigned
**Then** they are left to inherit Story 7.1's theme-level `MuiDialog` overrides and are **not** restyled here — dialog surfaces belong to Story 7.7, and the `MiniImageStrip` keyboard-access defect recorded in `deferred-work.md` stays deferred rather than being folded into a visual story

**Given** existing functionality on both screens (route polyline with Google-routing fallback, clickable place markers, missing-location reporting, accommodation and plan-item image loading)
**When** the screens are redesigned
**Then** all of it continues to work unchanged — this story is visual only

### Story 7.11: Design Token Reconciliation — Contrast, Focus, and Literal Cleanup

As a developer and as a keyboard or low-vision user,
I want the design tokens established in Story 7.1 to be the single source of truth for color, contrast, and focus across every screen,
So that retheming does not require editing component bodies, and so that the accessibility floor `EXPERIENCE.md` promises is actually met.

**FRs covered:** None (completes Story 7.1's token foundation; closes 7 deferred-work entries from Stories 7.2–7.6)

**Context:** Story 7.1 established the token foundation. Stories 7.2 through 7.6 each encountered a case whose correct fix lived in `theme.ts`, and each was scoped to exclude it — deliberately, to stop visual stories from becoming system-wide changes. Seven deferred-work entries resulted, each deferring to a "standing design-token reconciliation pass." This is that pass. It is the last story in Epic 7 because it needs every screen's literals visible before it can decide which are tokens; it therefore runs after 7.9.

Two of its criteria were design-system decisions rather than implementation choices. Both were settled by Tommy on 2026-08-01 and are written below as decided requirements: the gap background gains a second token rather than collapsing to one value, and the past-row archival treatment moves off the text. Note that this story's scope was measured against the code as of 2026-08-01, when several literals named in the original deferred-work entries had already been consolidated into `TripIcons.tsx` by Stories 7.4 and 7.6 — `DAY_ROW_GAP_BG` no longer exists, and `HERO_SCRIM` is now one shared export serving four components rather than a per-file literal.

**Acceptance Criteria:**

**Given** `DESIGN.md` contradicts itself on the gap-row background — `day-row.bg-gap` (`:104`) resolves to `{colors.warn-bg}` `#F6ECE0` while `trip-row.bg-gap` (`:152`) hardcodes `#FBF6EE`, and both mockups paint both rows `#FBF6EE` (`trip-overview-day-detail.html:322`, `trips-list-share-login.html:173`) while reserving `#F6ECE0` for pills, badges, error inputs and coverage segments
**When** the design system is corrected to match the mockups
**Then** `theme.ts` and `DESIGN.md` gain a distinct token for the whole-row gap fill (`#FBF6EE`), leaving `warn-bg` `#F6ECE0` to the small-element treatments it already serves, and both `day-row.bg-gap` and `trip-row.bg-gap` reference it
**And** `#F1ECE1` — used consistently across all three mockups for the `upcoming` and `past` status pills but absent from `DESIGN.md` entirely — gains a token of its own
**And** `ROW_GAP_BG` (`TripIcons.tsx:230`) and `NEUTRAL_PILL_BG` (`TripIcons.tsx:239`) are replaced by those token references, so that no background color is exported from an icon module
**And** the rendered result is pixel-identical to today — this criterion corrects the specification to describe the shipped design, it does not restyle anything

**Given** `tokens.inkMuted` is `#8A8677`, which measures 3.65:1 against `tokens.card` `#FFFFFF` and is rendered at 10px on the Day Detail coverage axis
**When** the token is corrected
**Then** it meets the 4.5:1 WCAG AA floor for normal text at every size it is used, and the change is applied at the token level rather than per screen

**Given** `DESIGN.md:153` prescribes `trip-row.opacity-past: 0.78` as the *entire* archival treatment, and both affected elements pass AA at full opacity but fail under that multiplier — the 12px `inkSoft` sub-line drops from 5.65:1 to roughly 3.5:1, and the 11.5px bold "Completed" pill on `#F1ECE1` from 4.79:1 to roughly 3.3:1
**When** the archival treatment is applied at `TripsDashboard.tsx:454`
**Then** the opacity is confined to the trip photo and the row border, and the row's text and status pill render at full opacity, so both clear the 4.5:1 floor without any color changing
**And** `DESIGN.md`'s `trip-row` entry records this split — opacity carries the archival signal through the 96px photo, which is the row's visual mass — so the treatment is defined once and no future surface re-derives it
**And** `tokens.inkSoft` is left unchanged: darkening it to survive a 0.78 multiplier would repaint every secondary-text surface in the app to fix an artifact on one row

**Given** `theme.ts` replaces the entire MUI `shadows` array with `"none"` except index 24, and MUI's contained-button focus indicator is `shadows[6]`
**When** the focus treatment is added
**Then** every `variant="contained"` button in the app shows a visible keyboard focus indicator via an explicit `MuiButton` `&.Mui-focusVisible` treatment, satisfying `EXPERIENCE.md`'s Accessibility Floor
**And** the auth-local workaround `src/components/features/auth/authSubmitSx.ts` (`AUTH_SUBMIT_SX`) is deleted rather than left as a second source of truth

**Given** `theme.ts` defines `primary`, `secondary` and `warning` but no `error` palette entry, so `<Alert severity="error">` renders MUI's default `#d32f2f` and `severity="success"` its default green — two colors absent from the token set
**When** the palette gains an `error` entry
**Then** it uses the existing `colors.errorBorder` `#C97A3E` already used for input error borders, and an `MuiAlert` treatment applies it, so alerts in every dialog draw from tokens
**And** no component-local `sx` override is introduced to achieve this

**Given** `TripIcons.tsx`'s `IconProps` (`:12`) types `sx` as bare `object`, so a style-key typo passes the compiler at every call site
**When** the type is tightened
**Then** it uses `SxProps<Theme>`, covering all 13 icons in the module rather than only the four the original finding named
**And** no glyph is moved: the extraction half of that finding — `HouseIcon`, `WarningTriangleIcon`, `ChevronRightIcon` and `ShareGlyphIcon` out of `TripTimeline.tsx` — was already completed incidentally by Stories 7.4 through 7.7, and all four now live in `TripIcons.tsx` with `TripTimeline` importing them

**Given** the seven deferred-work entries this story closes
**When** the story's spec is written
**Then** its frontmatter declares `closes_deferred:` with their DW ids, so the ledger is annotated at commit rather than left stale

**Note:** the `closes_deferred` declaration requires the deferred-work ledger to have been migrated to the canonical `DW-<n>` format first. If the migration has not run when this story is specced, the final criterion is dropped and the entries are closed by a later sweep instead.

### Story 7.12: Bucket List as a Trip Overview Sidebar Card

As a trip planner,
I want the trip-level bucket list to sit in the trip overview's sidebar alongside the cost and route cards,
So that my collected ideas read as one of the overview's reference panels instead of a full-width block trailing off the bottom of the page.

**FRs covered:** FR30, FR31 (placement only — no bucket-list capability changes)

**Context:** The trip overview's layout is `1.7fr 1fr` (`TripTimeline.tsx:459`), matching the mockup's `.layout`. The sidebar holds "Kosten bisher" and "Route"; the bucket list renders *outside* that grid at `:785`, spanning the full page width beneath it.

That placement is not a design decision — it is a gap. The bucket list appears in **no Screen A mockup at all**: `mockups/trip-overview-day-detail.html` gives Screen A exactly two `side-col` cards, and shows the bucket list only in Screen B's sidebar (`:1070`). `EXPERIENCE.md:39` records why the Day Detail cards exist at all — the bucket list and day map "correspond to real, already-existing product features … that were **simply missing from earlier mockups in this pass** and were added back as sidebar cards using existing card conventions." The identical reasoning was never applied to Screen A. Story 7.8 restyled the panel where it stood, exactly as its scope prescribed, and left placement untouched.

This story finishes that job. It also settles the open `[ASSUMPTION]` at `EXPERIENCE.md:81`, which proposed an empty-state treatment for the bucket-list card and asked for confirmation in a later review pass — Tommy confirmed it on 2026-08-01 with one added constraint: the empty card must stay compact.

**Acceptance Criteria:**

**Given** `TripBucketListPanel` renders outside the overview's layout grid at `TripTimeline.tsx:785`
**When** it is relocated
**Then** it renders inside the side column as the third card, below `TripOverviewMapPanel`, using the same `card` shell the other two sidebar cards use
**And** its owner-only gating is preserved exactly — a viewer and a contributor see no bucket-list card, as today

> **Superseded 2026-10-17 by Story 14.1** (Sprint Change Proposal 2026-10-17, Bucket List as a Parking Lot) for contributors: everyone who can plan sees the bucket-list card. Viewers still see none.

**Given** a trip-level bucket list can hold far more ideas than the four a Day Detail card shows
**When** the card is expanded
**Then** it grows with its content up to approximately 5–6 rows, after which it holds a fixed maximum height and scrolls internally — expressed as a `max-height` derived from the row metric, not a magic pixel value
**And** the scroll container is keyboard-reachable and does not trap focus

**Given** a trip with no bucket-list items
**When** the card renders
**Then** it stays compact — the existing `trips.bucketList.empty` line inside the card shell, with no minimum height, no filler, and no illustration
**And** `EXPERIENCE.md:81`'s `[ASSUMPTION]` marker is replaced by the confirmed treatment, including this compactness constraint

**Given** the overview collapses to a single column below `md` (`TripTimeline.tsx:459`)
**When** the page renders at `xs`/`sm`
**Then** the bucket list keeps a sensible stacked position relative to the cost and route cards, and the max-height rule does not produce a scroll region inside an already-scrolling page

**Given** the existing bucket-list functionality (collapse/expand, add, edit, delete, add-to-day-plan) and Story 4.4's collapsed-by-default behavior with its count line
**When** the card is relocated
**Then** all of it continues to work unchanged — this story moves and bounds a panel, it does not change what the panel does

**Given** `EXPERIENCE.md`'s Information Architecture lists Screen A's sidebar contents
**When** this story lands
**Then** it records the bucket list as Screen A's third sidebar card, so the next reader does not rediscover the gap

### Story 7.13: Cost Overview Redesign — Per-Day and Per-Month Lists

As a trip planner checking what a trip costs,
I want the cost overview to match the rest of the redesigned app,
So that opening it from the trip overview does not drop me onto a screen from before the redesign.

**FRs covered:** FR19, FR20, FR32 (cost roll-up and payment schedule — presentation only)

**Context:** `/trips/{id}/costs` is reached by clicking the trip's cost figure on the trip overview (`TripTimeline.tsx:420`). It renders `TripCostOverview.tsx` — 519 lines carrying **zero** `tokens.` references. Three `Paper elevation={1}` wrappers (loading `:323`, not-found `:336`, main `:355`) each hardcode `borderRadius: 3` (24px) and `background: "#ffffff"`; headings are `Typography variant="h6" fontWeight={600}`; the per-month groups are nested `Paper variant="outlined"` at `borderRadius: 2`.

Story 7.9's context claimed the two full-page map screens were *"the last two unredesigned screens in the app."* That was wrong — this one was missed by the whole pass, and Tommy found it in production use. Like the map screens, it appears in **no mockup**: `DESIGN.md`'s source list covers Screens A–H and none of them is a cost surface. So this story derives its treatment from patterns already shipped rather than inventing one, exactly as 7.9 did.

It also closes DW-27, whose own text names this file and assigns the fix to "the screen that owns the cost route".

**Acceptance Criteria:**

**Given** three `Paper elevation={1}` wrappers with `borderRadius: 3` and a hardcoded `#ffffff` fill
**When** each is restyled
**Then** all three use the token `card` treatment — `tokens.card`, `1px solid tokens.borderStrong`, 8px radius, `card-padding` — on a `Box` rather than a `Paper`, per the `MuiPaper` border-override constraint Stories 7.3, 7.8 and 7.9 each had to work around
**And** no hex literal remains anywhere in the component

**Given** the page shell around it
**When** the screen renders
**Then** it uses the same token page shell as the trip overview it was opened from, so the value scheme does not shift mid-flow

**Given** section titles render as `Typography variant="h6" fontWeight={600}`
**When** they are restyled
**Then** they use the `label-caps` card-label in `tokens.inkSoft`, matching every other card label in the app
**And** the document outline descends without skipping, following the rule 7.3's review set — card labels are the page title's level plus one

**Given** the per-day list with its `Tag` / `Kostenpositionen` / `Tagessumme` columns
**When** it is restyled
**Then** it adopts the row rhythm and `:last-child` divider suppression already shipped for day rows and cost lists, and its figures use tabular numerals as the trip overview's cost summary does

**Given** the per-month payment groups, each a nested `Paper variant="outlined"` at `borderRadius: 2`
**When** they are restyled
**Then** they read as a nested group inside the card rather than as a second card — no elevation, no competing radius — and the raw `borderColor: "divider"` is replaced with `tokens.border`

**Given** `TripCostOverview.tsx` is the third copy of `formatCost` and the only one still emitting a bare number wrapped in the `trips.stay.costSummary` "Cost: {value}" template, so the same amount reads "€160.00" on Day Detail and "Cost: 160.00" here (DW-27)
**When** the formatter is converged
**Then** this screen uses the currency-aware formatter the other two screens use, and `test/tripCostOverview.test.tsx:137`, which pins the old form, is updated
**And** the residual half of DW-27 — all three copies hardcoding EUR with no trip-level currency field — is recorded as its own ledger entry rather than silently carried, since a currency field is a data-model change this story does not make

**Given** the loading skeleton, the not-found branch, the error alert and the two empty states (`trips.costOverview.empty`, `emptyDay`, `emptyMonths`)
**When** the screen is restyled
**Then** each matches the treatment already shipped on the screens this one is reached from, rather than introducing a second one

**Given** every existing behaviour — the cost roll-up, the day grouping, the month grouping, the back link and the trip total
**When** the screen is redesigned
**Then** all of it works unchanged: this story is visual only

### Story 7.14: Planned Distance on the Trip Overview

As a trip planner looking at the whole trip,
I want to see how many kilometres I have planned, in total and per mode of transport,
So that I can judge the trip's travel load at a glance without adding up the legs day by day.

**FRs covered:** FR50

**Context:** Added 2026-10-19 on Tommy's request. Epic 7 re-skins existing screens and adds no capability; this story is the one exception, placed here because every card of the trip overview (`TripTimeline.tsx`) was built in this epic (7.2, 7.8, 7.12, 7.13). Everything it needs is already in the `GET /api/trips/{id}` payload — each day's `travelSegments` carry `transportType`, `durationMinutes` and `distanceKm` — so there is no API, schema or migration change.

Tommy's rulings (2026-10-19): (1) the card shows kilometres, number of legs and travel time per mode; (2) "planned" means every leg entered between the day's activities and stays — legs have no planned/done status and none is introduced; (3) only known kilometres are summed, with no hint about legs without a distance; (4) the header's fourth figure, "Offene Punkte", is replaced by the total kilometres. The *Meine Reisen* dashboard keeps its own "Offene Punkte" figure untouched.

**Trap:** dev.db holds orphaned legs (legs whose endpoints are no longer consecutive, see the parked orphan-cleanup proposal). Summing every stored leg would inflate the figure and contradict the day view. The count must use the same drawn-leg rule the overview's Gantt bars already use (`buildDrawnDaySegmentPairKeys` / `isDrawnDaySegment` over the day's endpoint order).

**Acceptance Criteria:**

**Given** a trip whose days have travel legs
**When** the trip overview renders
**Then** a "Strecken" card appears in the side column directly below the "Kosten bisher" card, in the same token card treatment
**And** it shows the total of all known kilometres as its headline figure
**And** below it one row per mode of transport that occurs in the trip, each with kilometres, number of legs and summed travel time

**Given** a mode whose legs never carry a distance (flight, ship) or whose legs carry none in this trip
**When** its row renders
**Then** it shows the number of legs and the travel time, and no kilometre figure (not "0 km")

**Given** legs with a distance and legs without one in the same mode
**When** the totals are computed
**Then** only the known kilometres are summed, the legs without a distance still count toward number of legs and travel time, and no hint about missing distances is shown

**Given** a day holding an orphaned leg that the day view does not draw
**When** the totals are computed
**Then** that leg is not counted — neither in kilometres, nor in number of legs, nor in travel time — using the same drawn-leg rule as the overview's Gantt bars

**Given** the header's fourth figure, today "Offene Punkte" (days without a stay)
**When** the overview renders
**Then** it shows the trip's total known kilometres instead, matching the card's headline figure
**And** the days-without-stay information remains available through the existing "Handlungsbedarf" alert

**Given** kilometre figures
**When** they render
**Then** they are rounded to at most one decimal and formatted in the user's locale (e.g. "1.234,5 km" in German), and travel times use the app's existing duration format

**Given** a trip without any travel legs
**When** the overview renders
**Then** the header shows "0 km" and the card shows an empty state instead of rows

**Given** a viewer, a contributor or the owner
**When** they open the trip overview
**Then** each of them sees the card and the header figure — they are read-only

**Given** the *Meine Reisen* dashboard
**When** this story ships
**Then** its "Offene Punkte" figure is unchanged

### Story 7.15: Weekday on Every Day Date

As a trip planner,
I want to see the weekday next to each day's date on the trip overview and in the day view,
So that I can tell weekends, market days and closing days apart at a glance without counting along a calendar.

**FRs covered:** none. This is a display refinement of FR9/FR22 screens built in this epic (7.2, 7.3), not a new capability.

**Context:** Added 2026-10-20 at Tommy's request. Every date involved is already in the payload (`day.date`, stored as a calendar day at midnight UTC), so nothing changes in the API, the schema or the migrations. Today the dates render through three formatters:
- `formatShortDate` (`lib/trips/formatShortDate.ts`, `month/day numeric`) for the overview's day rows (`TripTimeline.tsx`, "Tag 3 · 9.8.") and the accommodation dialog's day subtitle.
- `formatDate` in `TripDayView.tsx` (`month short, day, year`) for the hero under the day title ("9. Aug. 2026") and the whole-day transfer target picker ("Tag 5 · 11. Aug. 2026").
- The print sheet's own formatter in `TripDayPrintDocument.tsx` (`month long`, "10. August 2026").

Tommy's rulings (2026-10-20):
1. **Mixed format.** The overview and the accommodation dialog use the short weekday: "Mo, 9.8." / "Mon, 8/9". The day view and the print sheet use the long weekday with the month written out: "Montag, 9. August 2026" / "Monday, August 9, 2026".
2. **Scope.** Overview day rows, day-view hero, print sheet, accommodation dialog subtitle and the whole-day transfer target picker.

**Trap:** the weekday must be formatted with `timeZone: "UTC"`, exactly like the date beside it. Formatting in the viewer's zone moves the calendar day for anyone west of UTC, and the weekday shifts with it.

**Out of scope:** the trip's start–end range in the overview header, the "Handlungsbedarf" gap alert date and the *Meine Reisen* dashboard keep their current format.

**Acceptance Criteria:**

**Given** the trip overview
**When** a day row renders
**Then** its date reads "Tag 3 · Mo, 9.8." in German and "Day 3 · Mon, 8/9" in English (abbreviated weekday from `Intl`, in the UI language)
**And** at 390px width the row does not wrap any more than it does today

**Given** the accommodation dialog opened for a day
**When** its day subtitle renders
**Then** it uses the same short weekday format as the overview's day rows (one shared formatter, `formatShortDate` or its successor)

**Given** the day view
**When** the hero renders under the day title
**Then** the date reads "Montag, 9. August 2026" in German and "Monday, August 9, 2026" in English

**Given** the whole-day transfer dialog in the day view
**When** its target day list renders
**Then** each candidate shows its date in the same long weekday format as the hero

**Given** the day print sheet
**When** it prints in German or English
**Then** its date reads "Montag, 10. August 2026" / "Monday, August 10, 2026"

**Given** a day whose date is stored at midnight UTC
**When** any of these screens render in a time zone west of UTC (e.g. America/Los_Angeles)
**Then** the weekday and the date both show the stored calendar day, not the day before

**Given** a malformed `day.date`
**When** the overview row or the accommodation subtitle renders
**Then** the short date, weekday included, is dropped as today (no wrong weekday, no throw)

**Given** the trip header date range, the gap alert and the *Meine Reisen* dashboard
**When** this story ships
**Then** their dates are unchanged

## Epic 8: Maintenance & Infrastructure

The maintainer can keep the runtime, toolchain, and accumulated technical debt current without threading infrastructure work through feature or redesign epics. This epic is the standing home for work that is neither a feature nor a redesign — runtime and toolchain upgrades, and the deferred-work bundles that earn a story number after a `bmad-loop sweep` has verified them against the code.

### Story 8.2: `middleware.ts` Becomes `proxy.ts`

As the operator of this installation,
I want the deprecated `middleware` file convention replaced by `proxy`,
So that the warning on every server start stops being noise.

**Given** Next 16 deprecating the `middleware` file convention
**When** the file becomes `src/proxy.ts` and its export becomes `proxy`
**Then** the warning stops and `config.matcher` carries over unchanged — the same parser serves both conventions

**Given** the matcher entry `/api/trips/:path((?!import/?$).*)`
**When** the file moves
**Then** it survives character for character: the `/?` is what keeps both `/api/trips/import` and `/api/trips/import/` out, and `middleware.test.ts` pins both


### Story 8.1: Node 24 LTS Runtime Upgrade — CI, Local, and Server

As the maintainer of TravelPlan,
I want CI, my development machine, and the deployment server moved from end-of-life Node 20 to Node 24 LTS in one coordinated change,
So that the runtime under the app keeps receiving security patches — a gap the 0-vulnerability `npm audit` gate is structurally unable to see.

**FRs covered:** None (infrastructure; closes a security exposure the CI gate cannot detect)

**Context:** Node 20 reached end-of-life around Apr 2026 and no longer receives security patches, but `npm audit` scans *packages* and not the runtime beneath them — so the 0-vulnerability gate added in `a27f8f5` reports green while sitting on an unpatched runtime. Compatibility was verified statically at baseline `b18997c`: of 405 `engines.node` declarations in the installed tree, **zero** are incompatible with Node 24 (Node 20 has one — `@prisma/streams-local@0.1.11` requires `>=22.0.0`), and `better-sqlite3@12.6.2` publishes `node-v137` ABI prebuilds for both `linux-x64` and `darwin-arm64`. Node 24 rather than 22 because 22 left Active LTS in Oct 2025 and would need repeating in spring 2027. A bump landed while Epic 7 is still in flight would put a variable underneath in-flight UI work, which is why this waits for Epic 7 to complete — originally expressed as a dependency on Story 7.9, now on Story 7.11, Epic 7's last story. Separate from and downstream of `b18997c`, which fixed the audit gate's `npm ci` failure and cleared the GitHub Actions node20 action-runtime deprecation without changing `node-version`.

**Acceptance Criteria:**

**Given** both workflow files pin `node-version: 20`
**When** the upgrade lands
**Then** `.github/workflows/security-audit.yml` and `.github/workflows/migration-guard.yml` both specify `node-version: 24` and both pass on `main`
**And** the `--ignore-scripts` flag on the audit job's `npm ci` is left in place — it is unrelated to the Node version and exists because `postinstall` → `prisma generate` needs a `DATABASE_URL` that CI does not have

**Given** the test suite and `next build` both succeed on Node 20 at baseline
**When** each is run on Node 24 against a `node_modules` tree reinstalled from the lockfile
**Then** the suite passes with the same test count and the build succeeds, including the `prisma generate` postinstall hook and Next.js 16 SWC binary resolution

**Given** `better-sqlite3` is a native module compiled against Node's ABI
**When** dependencies are installed on Node 24 on both `darwin-arm64` and `linux-x64`
**Then** the prebuilt binary is downloaded rather than compiled from source, and SQLite-backed Prisma queries work at runtime — verified by loading a trip and a day view, not by a successful install alone

**Given** the deployment server also hosts a second application that runs on Node 20
**When** TravelPlan is moved to Node 24
**Then** Node 24 is installed alongside Node 20 and only TravelPlan's service is repointed at it, the system-wide default `node` is unchanged, and the second application continues running

**Given** `docs/deployment-guide.md` and `docs/deployment-configuration.md` are both 9-line TBD placeholders, and no `Dockerfile`, `docker-compose`, `.nvmrc`, or `.node-version` exists anywhere in the repo
**When** the server work requires discovering the actual process manager, service names, and install paths
**Then** both documents are filled in with what was found, including which application runs on which Node version — this is the first task in the project's history that requires knowing any of it


### Story 8.3: Uploaded Media Behind the Login

As a trip owner,
I want every uploaded photo and document to be reachable only by someone signed in with access to that trip,
So that content I hold no rights to is not published to anyone who learns a URL, and so that NFR2 is true of media and not only of database rows.

**FRs covered:** None (closes an existing NFR2 gap on already-shipped behaviour)

**Context:** Every upload route writes beneath `public/`, which Next.js serves statically ahead of any route handler and without consulting the session. NFR2 has always required authenticated access to all trip data; uploaded media is trip data, so the requirement has been unmet for media since Story 2.11 shipped the first hero image. The driver is rights rather than secrecy: trip photos are frequently not the owner's to publish. Documents (Epic 9) make it acute, which is why this story comes first — building Epic 9 on the public path means moving the same files and writing the same route afterwards.

The change is cheaper than it looks, and for a reason worth stating: every stored URL is `/uploads/trips/<tripId>/…` with `tripId` always the third segment, and `getPublicRoot()` (`uploadPaths.ts:19`) is already the single source of truth for the write path. A catch-all route handler can therefore authorise and serve every existing file with no URL change, no data migration, and no component change. The access predicates exist — `requireSession` plus `hasTripReadAccess`, which admits owners, viewers and contributors alike.

**Acceptance Criteria:**

**Given** uploaded files live under `public/uploads/trips/` and are served statically
**When** the move lands
**Then** they live under a root outside the statically served tree, `public/uploads/` no longer exists, and a test asserts its **absence** rather than merely that nothing writes to it — a file left behind stays publicly readable no matter what the code does
**And** `public/images/`, `public/hero-mountains.jpg` and the SVGs are untouched, because they are application assets and not trip data

**Given** a request for `/uploads/trips/<tripId>/…`
**When** it is served by the new route handler
**Then** an unauthenticated request is refused, a signed-in user with no access to that trip is refused, and the owner, a viewer and a contributor each succeed — the same three-way check `hasTripReadAccess` already encodes
**And** no stored URL anywhere in the database or in any component changes

**Given** the path segment arrives from the URL
**When** it is resolved to a file
**Then** a traversal attempt (`..`, an encoded separator, an absolute-looking segment) cannot escape the uploads root, and the resolution is asserted against those inputs rather than trusted to `path.join`

**Given** a browser PDF viewer requests a byte range
**When** the route answers
**Then** it serves `206` with the requested range, and a real multi-page PDF opens inline — a route that always answers `200` with the whole file makes some viewers refuse to open it at all

**Given** the files are no longer public
**When** the response headers are written
**Then** `Cache-Control` is `private`, the ETag and conditional-request behaviour are unchanged, `Content-Type` is derived from the stored extension only, and `X-Content-Type-Options: nosniff` is set — serving user bytes from our own origin is what makes sniffing a same-origin concern

**Given** `UPLOADS_PUBLIC_ROOT` is the env var the test setup uses to redirect writes away from real files
**When** the root is no longer public
**Then** the variable is renamed to match what it now means, all four image-route suites and the test setup follow, and the protection it exists for — that no test can reach the operator's real uploads — is re-verified rather than assumed

**Given** export and import reach files through the `uploadPaths.ts` helpers
**When** the root moves
**Then** both continue to work with no change of their own, verified by a round trip rather than by inspection

**Given** the uploads directory now sits outside the deployed application tree
**When** the deployment docs are updated
**Then** `docs/deployment-guide.md` and `docs/deployment-configuration.md` record where it lives, that the service user must be able to write to it, and that it must survive a redeploy — a media root inside the build output would be silently emptied on deploy

**Given** the printed day plan renders `<img>` tags against these URLs
**When** a day is printed after the move
**Then** the images still appear, because the browser sends the session cookie on a same-origin request — verified on screen, not reasoned about


### Story 8.4: Media Deletion That Deletes Only Its Own File

As someone who removes a day's cover photo,
I want exactly that file removed,
So that the tickets and photos attached to that day's stays and activities are still there afterwards.

**FRs covered:** None (defect bundle; contains the ledger's only `high`)

**Depends on:** nothing. Bundles four recorded deferred-work entries — DW-194, DW-86, DW-88, DW-195.

**Context:** Four entries that share one failure shape: a write path whose blast radius is wider than the thing it was asked to change.

The `high` one destroys data. `PATCH { imageUrl: null }` on the day-image route cleans up one file by recursively removing the entire day upload directory — which, by construction in `uploadPaths.ts`, is the parent of every stay and activity photo and every Story 9.1 document on that day. One click unlinks all of them while touching no row, so the chips keep rendering and every one 404s. The same condition fires when the day image is merely *replaced* with a URL outside the day directory. Note that the ledger entry's suggested fix rests on a false premise: it says the route already knows the previous `imageUrl`, and it does not — the repository looks the day up with `select: { id: true }`.

The other three: two concurrent overwrite imports of one trip can interleave and destroy each other's files; a create-new import restores a foreign `/uploads/trips/<id>/…` URL verbatim and renders another user's photo; and a filesystem failure after a committed row delete turns a completed deletion into a 500 that tells the user removal failed. DW-86 and DW-88 already carry recorded sweep decisions, which are the specification rather than an open question.

**Acceptance Criteria:**

**Given** a day carrying a day image, a stay photo and a stay document
**When** the day image is removed
**Then** only the day image file is gone — both entry files survive byte-identically, and the day image's own file is genuinely removed rather than orphaned

**Given** the same day
**When** the day image is replaced with a URL outside the day's upload directory
**Then** the same holds, because that is the condition's second trigger

**Given** a media row whose delete has already committed
**When** the subsequent unlink fails with anything other than a missing file
**Then** the failure is logged and the response reports the deletion that actually happened, on all four media routes at once

**Given** two overwrite imports of the same trip
**When** they run concurrently
**Then** they cannot both write into one directory — an exclusive per-trip sentinel released in a `finally`, with an explicit staleness timeout

**Given** a create-new import carrying an upload URL belonging to a different trip
**When** it is restored
**Then** the foreign URL is nulled and the summary names how many images were dropped, while a URL belonging to the trip being created is still restored verbatim and the existing v1 tests pass unmodified


### Story 8.5: Travel Segments That Match Their Day

As someone planning a day,
I want the travel legs on that day to be the ones I can see and change,
So that a stay I deleted or an activity I inserted does not leave minutes in my travel time that nothing on the screen can account for.

**FRs covered:** FR25, FR27

**Depends on:** nothing. Bundles four recorded deferred-work entries — DW-79, DW-215, DW-148, DW-151.

**Context:** Reported from production on 2026-08-07: an activity was deleted, a travel segment vanished that should have survived, and re-creating the route between two activities was refused with "Travel segment already exists". The row is genuinely there — but `buildSegmentTimeline` no longer produces that endpoint pair, so the day never draws it and `ensureSegmentItemsExist` answers `missing` for every attempt to edit or delete it. It is real, invisible, counted in the day's travel time, and unreachable through every control the UI offers.

Three entries produce such rows and one is the cost of living with them. The story turns on a distinction the fix must respect: when an **endpoint ceased to exist** (a deleted stay) nothing can repair the segment and it should be deleted, which is what the activity path already does and what DW-79's recorded decision asks for. When **both endpoints still exist and only adjacency changed** (an activity inserted or retimed between them) the segment still records a transport mode, a duration and a distance the user measured — none of it derivable — so it must be surfaced rather than silently discarded. Story 6.23 argued the same principle in the other direction: "a fabricated segment is worse than a visible gap".

**Acceptance Criteria:**

**Given** an accommodation that is an endpoint of one or more travel segments
**When** it is deleted
**Then** those segments are removed in the same transaction, through one helper serving both endpoint types rather than a second near-identical one

**Given** a day whose two activities are joined by a travel segment
**When** an activity is inserted between them, retimed so the order changes, or moved away
**Then** the segment survives with its mode, duration and distance intact — it is not silently deleted

> **Superseded 2026-10-10 by Story 11.1** (Sprint Change Proposal 2026-10-10). A leg left non-adjacent by a create, update or delete on its day is now deleted in the same transaction, and the change is reversible through undo. AC1, AC3, AC4 and AC5 remain in force.

**Given** a segment whose endpoints exist but are no longer adjacent
**When** the day is opened
**Then** it appears as an orphaned leg showing what it records, with a control that removes it, and the day's travel-time total counts only the legs the timeline actually draws

**Given** an orphaned leg
**When** its removal is requested
**Then** it is deleted — creation of a non-adjacent pair still refuses, but removal must not, or the row stays unreachable

**Given** a backup carrying a segment that is orphaned in its restored day
**When** it is imported
**Then** it is restored rather than dropped, and surfaces as an orphaned leg — import fidelity is unchanged


### Story 8.6: The Sixth Route Story 8.4 Left Out

As someone whose hero-image upload fails at the last step,
I want that failure to clean up the file it just wrote,
So that it does not take every photo and document in the trip with it.

**FRs covered:** None (defect; the ledger's only open `high`)

**Depends on:** Story 8.4, which built the instrument this story applies.

**Context:** Story 8.4 closed DW-194 by building `mediaCleanup.ts` around one rule — *one file, never a tree* — and applying it to five routes. Its spec excluded a sixth on the stated ground that the hero-image route "owns a flat file, not a tree". That is false: the rollback there removes `getTripUploadDir(tripId)` recursively, which is the root of the trip's entire media tree — every day image, every stay and activity photo, and every document, across every day. A failed hero upload therefore destroys the trip's whole media library while touching no row, so every chip keeps rendering a 404.

Recorded as DW-305 by Story 8.4's own review, which checked the spec's reasoning against the code rather than trusting it. The window is narrow — the trip must stop satisfying the writer clause between the route gate and the update — but the cost per occurrence is the trip's entire media library, and the fix is one call to a helper that already exists.

**Acceptance Criteria:**

**Given** a trip whose media tree holds a day image, a stay photo and a document
**When** a hero-image upload rolls back because the trip row no longer satisfies the writer clause
**Then** only the hero file that request wrote is removed, and every other file survives byte-identically

**Given** the same rollback
**When** it completes
**Then** the hero file it wrote is genuinely gone rather than orphaned, and the route still answers 404

**Given** Story 8.4's `removeManagedMediaFile`
**When** this route is fixed
**Then** it becomes that helper's sixth call site rather than a second implementation of the same rule


### Story 8.7: What the AI Searches Cost

As the administrator of this installation,
I want every AI day search to record what it consumed, the repeated part of each search to be cached, and both to be visible on an admin-only page,
So that I can see what the feature costs, and whether caching pays, from numbers instead of a guess.

**FRs covered:** None (operations; Epic 12's feature is unchanged for its users)

**Depends on:** Story 12.1. **Origin:** Tommy with John (PM), 2026-10-18. The model stays `claude-sonnet-5-5`. A Haiku comparison was considered and deliberately left out (see Context).

**Context:** `daySuggestionService.ts` reads `response.usage` nowhere, so today nobody can say what a search costs, and nothing would show a change in cost. Prompt caching was the reason to look. The useful saving is **inside** one search, not between searches. The cached prefix that repeats across searches (tool definition plus `SUGGESTION_SYSTEM_PROMPT`) is under ~1,000 tokens and lives 5 minutes, and at ≤ 20 searches per user per day it will mostly have expired before the next search. Inside one search, the server-side web search loop (up to 5 searches) re-reads the growing context on every step, and so do the `pause_turn` resumptions. With caching on, the API writes a cache entry after each search result by itself, so those re-reads are billed at the cache-read rate (0.1× input). This is an expectation, not a measurement, and the reason this story records numbers before anyone draws conclusions. `prompt.ts` already keeps the system prompt constant "so that a later story can cache" it, so no prompt change is needed.

Haiku 5.5 was weighed and set aside for now. It would need the older `web_search_20250305` (the current tool version 400s on Haiku), it adds unfiltered results to the context, and at this volume the saving is a few euros a month against the risk of worse suggestions. If it comes back, this story's records are the baseline it would be measured against.

**Acceptance Criteria:**

**Given** the Claude request in `requestDaySuggestions`
**When** caching is enabled
**Then** it carries top-level `cache_control: { type: "ephemeral" }` and nothing else about the request changes: same model, tool, effort, output format, deadline and retries
**And** nothing that varies per request (date, ids, the wish) moves into `system` or ahead of it

**Given** a search that reaches Claude
**When** it ends, whether it succeeds or fails as `ai_failed`
**Then** one usage record is stored in the database with: time, the requesting user, model, outcome (`ok` / `failed`), duration in ms, and the token counts **summed over the first request and every `pause_turn` resumption**: `input_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens`, `output_tokens` and the number of web searches (`usage.server_tool_use.web_search_requests`)
**And** a call that failed before any response arrived is recorded as `failed` with the counts it does have (zero if none), because it may still have been paid for
**And** a search refused before the model call (daily limit, validation, access) records nothing, the same line `consumeDailySearch` already draws

**Given** the privacy rule of Story 12.1
**When** a record is stored
**Then** it holds no prompt text, no wish, no place, no trip and no response content, only the fields listed above
**And** storing the record can never fail the search: a write error is logged and the user still gets their suggestions

**Given** an account deleted through the user administration (Story 5.10)
**When** it has usage records
**Then** the records stay, with the user cleared, and are shown as "deleted account". The cost history must not shrink when an account goes

**Given** a signed-in admin
**When** they open the global header menu (the hamburger on *Alle Reisen*)
**Then** a row "KI-Nutzung" / "AI usage" sits next to "Nutzerverwaltung" and leads to `/admin/ai-usage`
**And** non-admins see neither the row nor the page: the page and its `/api/admin/*` route refuse them through `requireAdmin`, exactly as `/admin/users` does. A hidden row is not a guard

**Given** the AI usage page
**When** it shows a month (current month by default, previous months selectable)
**Then** it shows the number of searches (and how many failed), the four token counts, the number of web searches, the **cache-read share** of all input tokens, the **estimated cost** for the month and **per search**, and a per-user breakdown of searches and estimated cost
**And** a month without searches says so instead of showing a table of zeros

**Given** the estimated cost
**When** it is computed
**Then** it is computed at display time from the stored counts and a price table in `lib/ai/config.ts` (input, output, cache write, cache read per million tokens, and the fee per web search), keyed by model, so a price change needs no data migration
**And** it is labelled as an estimate, and the Anthropic console stays the authoritative bill
**And** the prices are checked against Anthropic's current pricing page when the story is implemented, not copied from this text

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry every new string

**Given** the real run with Tommy
**When** two or more searches are made, at least one of which runs several web searches
**Then** the page shows them, and a search with several web searches shows `cache_read_input_tokens` above zero. If it is zero, caching is not working, and the story is not done until it is understood


### Story 8.8: Password-Reset Emails That Arrive

As someone who forgot their password,
I want the reset email to actually reach my inbox,
So that I can get back into my account without asking the operator.

**FRs covered:** FR29 (already marked done by Story 1.5, never delivered in production)

**Depends on:** nothing. **Origin:** Tommy with John (PM), 2026-10-21. See `sprint-change-proposal-2026-10-21.md` for the verified Strato facts.

**Context:** `sendEmail` in `src/lib/notifications/email.ts` is a stub: outside production it pushes into an in-memory outbox, in production it does nothing. The reset route then answers success. No password-reset email has ever been sent. Strato SMTP was verified by hand on 2026-10-21: `smtp.strato.de:465`, login `webmaster@dreyer-travels.de` (mailbox password), sender alias `system@plan.dreyer-travels.de` accepted, delivered to the inbox at GMX. `dreyer-travels.de` publishes DMARC `p=reject` and no SPF, so delivery rests on Strato's DKIM signature.

**Acceptance Criteria:**

**Given** `NODE_ENV=production` and the SMTP settings present
**When** `sendEmail` is called
**Then** the message is sent through SMTP with `nodemailer` using `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM`, with implicit TLS on port 465 and STARTTLS required on any other port. Certificate verification stays on
**And** the From header is `MAIL_FROM` (e.g. `TravelPlan <system@plan.dreyer-travels.de>`)

**Given** `NODE_ENV` is not `production` (dev, test, CI)
**When** `sendEmail` is called
**Then** it behaves exactly as today: the message goes into the in-memory outbox and no network connection is made, even if SMTP variables are set

**Given** `NODE_ENV=production` and any of the five SMTP variables missing or empty
**When** the server starts
**Then** it refuses to start with an error naming the missing variable(s), not their values. The same pattern as `MEDIA_STORAGE_ROOT`'s production fail-fast. Mail must never again be swallowed silently

**Given** an SMTP failure (connection, authentication, rejection)
**When** a reset is requested for an existing account
**Then** the response is still the same `{ success: true }` as for an unknown address, so the endpoint does not reveal which addresses have accounts
**And** the failure is logged with the SMTP error code and message, but never the password, the reset token, the reset URL or the message body
**And** a stuck SMTP server cannot hang the request: connection and send have a timeout of at most 15 s

**Given** the reset email
**Then** it is plain text, contains the reset link built from `APP_BASE_URL`, and is sent to exactly the requested address
**And** its subject and body are in the account's `preferredLanguage` (`de` or `en`, the language the user picked in the app), with both texts in `en.ts` and `de.ts`. The language of the page the request came from does not matter: the address is all the request carries, and the account is what the mail is about

**Given** the test suite
**Then** the production path is covered by tests that stub the transport (no real network): the config fail-fast, the From header, the error path logging without secrets, and the reset route still answering success when the transport throws
**And** a test asserts that the non-production path never creates a transport

**Given** the deployment docs
**Then** `docs/deployment-configuration.md` and `docs/deployment-guide.md` list the five variables, the Strato values, which mailbox the login belongs to, that the password is the **mailbox** password set under "Postfach bearbeiten" (not the Strato customer login), and the DMARC/DKIM dependency

**Given** the production server
**When** the story is deployed (Tommy, manual)
**Then** first a TCP connection from the server to `smtp.strato.de:465` succeeds (the host has no `nc`; `timeout 5 bash -c "</dev/tcp/smtp.strato.de/465"` works). If it does not, port 587 with STARTTLS is tried before anything else changes
**And** a real password reset requested on `https://plan.dreyer-travels.de` for Tommy's own account arrives in the inbox, its link points at `https://plan.dreyer-travels.de/auth/reset-password?token=…`, and setting a new password through it works
**And** the journal for that request shows no error

**Out of scope:** the nightly day-plan email for offline use (parked, Tommy 2026-10-21; it will build on this transport); HTML email (superseded 2026-10-21: Story 9.3 adds HTML for the day email; the reset email stays plain text); an SPF record (recommended `v=spf1 include:_spf.strato.com -all` for `dreyer-travels.de` and `plan.dreyer-travels.de`, a DNS step for Tommy, not code).


### Story 8.9: Security Updates for Next.js, Prisma and Tiptap

As the operator of TravelPlan,
I want the production dependencies updated past every published advisory,
So that the app is not running known-exploitable code and the `audit:check` gate is green again.

**FRs covered:** None (security maintenance; NFR2/NFR3 hygiene)

**Depends on:** Story 8.8 committed first, so the two diffs stay separate. **Origin:** Tommy, 2026-10-21, after Story 8.8's dev run found `npm run audit:check` red with 23 production findings, none from 8.8.

**Context:** On 2026-10-21 `npm audit --omit=dev` reports findings in `next@16.2.12` (8 advisories, 3 critical RCEs, all fixed by 16.3.8), `sharp@0.35.3` (via `next` and the `overrides` pin `^0.35.1`, fixed in 0.35.5), `source-map-js@1.2.1` (via `postcss`, fixed in 1.2.2), `prisma@7.9.1` → `mysql2@3.15.3` and `@prisma/config` → `deepmerge-ts@7.1.5` (fixed by `prisma@7.10.1`), `fast-uri@3.1.5` (via `@prisma/dev` → `ajv`, fixed in 3.1.8+), `@tiptap/*@3.29.1` (fixed in 3.30.5+) and `prosemirror-view@1.42.2` (paste XSS, fixed in 1.42.3+). The app renders plain `<img>` and never imports `next/image` or `next/og`, but Next serves `/_next/image` by default anyway, so exposure is not ruled out. The server is Linux, so the Windows-only RCE does not apply. `npm audit fix` proposes `next@16.4.2`.

**Acceptance Criteria:**

**Given** the dependency tree after the update
**When** `npm run audit:check` runs
**Then** it passes with **zero** production findings and **no** new entry in `audit-allowlist.json`
**And** `npm audit signatures` passes

**Given** `next` and `eslint-config-next`
**Then** both move together to the same exact version, at least `16.3.8` (default `16.4.2`, the current minor that still gets patches), and stay exact-pinned as today
**And** the `sharp` override is raised to at least `^0.35.5`. The `postcss` override stays unless the update makes it unnecessary, and the Completion Notes say which

**Given** `prisma`, `@prisma/client` and `@prisma/adapter-better-sqlite3`
**Then** all three move to the same version, at least `7.10.1`
**And** `prisma generate` output is regenerated, `npm run check:migrations` passes, and no new migration is created (no schema change)

**Given** the Tiptap packages (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-link`)
**Then** they resolve to one 3.x version of at least `3.30.5` and `prosemirror-view` resolves to at least `1.42.3`
**And** the rich-text editor still works: typing, bold/italic, lists, links, and saving and reloading a trip or day note keep their content, checked in a real browser

**Given** transitive findings with no direct-parent bump (`fast-uri`, `source-map-js`)
**Then** they are fixed by refreshing the lockfile within the declared ranges, and an `overrides` entry is added only if that is not enough, each with its reason in the Completion Notes

**Given** the full verification
**Then** `npm test`, `npm run typecheck`, `npm run lint` (no new errors) and `npm run build` pass
**And** the app runs under `next start` and the main flows work in a browser: sign-in, trip overview, day view with images, the print sheet, uploading and viewing a photo, the document packet download, and the password-reset request

**Given** the production server
**When** the story is deployed (Tommy, via the deploy script, which runs `npm ci` because the lockfile changed and then `prisma migrate deploy` and the build)
**Then** the service is active, a signed-in page answers 200 through the public hostname, `/uploads/…` still answers 401 to an anonymous request, and the journal shows no new errors

**Out of scope:** major-version upgrades not required by an advisory; dev-only findings (the gate is `--omit=dev`); dependency-update automation (Dependabot/Renovate), which is a separate decision.

### Story 8.10: *Alle flexibel machen* Goes Away

As someone whose trips are all migrated to durations,
I want the one-time *Alle flexibel machen* entry gone from the day menu,
So that the menu only offers what I still use.

**FRs covered:** None (removal of a migration aid from Story 13.3; FR43/FR46 unchanged)

**Depends on:** nothing. **Origin:** Tommy, 2026-10-21. See `sprint-change-proposal-2026-10-21-day-email.md`.

**Context:** Story 13.3 added *Alle flexibel machen* because every activity was fixed after the 13.1 migration. Tommy has released his days; nothing else needs the step. Undo receipts exist only in memory, so no stored data refers to the `madeFlexible` kind.

**Acceptance Criteria:**

**Given** the day view's ⋯ menu, for every role
**Then** *Alle flexibel machen* is not offered and its confirmation dialog no longer exists
**And** the menu's divider logic (`dayMenuItemsVisible`) still shows a divider only between two non-empty groups

**Given** the code base
**Then** the `make-flexible` route, the repository function and its error type, the `dayScheduleTransaction` branch, the `madeFlexible` receipt kind and its schema, the request schema, the client handler and the `trips.dayView.makeFlexible*` keys in `en.ts` and `de.ts` are deleted, with their tests
**And** a search for `makeFlexible`, `make-flexible` and `madeFlexible` in `src` and `test` finds nothing
**And** `POST /api/trips/{id}/day-plan-items/make-flexible` answers 404

**Given** `tripImportSchemas.ts`
**Then** the minimum duration of 1 stays, so exports made before or after the migration still import; its comment no longer names the removed feature as the reason

**Given** everything else Story 13.3 built
**Then** *Nach oben / Nach unten*, *Einfügen nach*, cross-day moves and their undo behave exactly as before, and their tests pass unchanged

**Given** the gates
**Then** `npm test`, `npm run typecheck`, `npm run lint` (no new errors), `npm run build` and `i18nDictionaries.test.ts` pass

**Out of scope:** anything else in the day menu; FR42/FR43/FR46 behaviour.

### Story 8.11: December Security Updates

As the operator of TravelPlan,
I want the production dependencies updated past every advisory published since Story 8.9, and a deploy that never waits for a keypress,
So that the app is not running known-vulnerable code, the `audit:check` gate on `main` is green again, and the service is never left offline by an interactive prompt.

**FRs covered:** None (security maintenance; NFR2/NFR3 hygiene)

**Depends on:** nothing. Story 9.4 is committed and deployed. **Origin:** Tommy with John (PM), 2026-12-02, after `npm run audit:check` was found red with 10 production findings and `next build` blocked the production deploy at an interactive upgrade menu. See `sprint-change-proposal-2026-12-02-security-updates.md`.

**Context:** On 2026-12-02 at `566fc76`, `npm audit --omit=dev` reports `next@16.4.2` (8 moderate advisories, fixed after 16.4.4), `zod@4.4.3` (high, GHSA-mrhx-c7xc-m3w5, fixed in 4.6.6), `cross-spawn@7.0.6` (critical but Windows-only, GHSA-ghv9-86vm-4v8m, via `prisma` → `@prisma/dev` → `foreground-child`, fixed in 7.1.x) and `effect@3.20.0` (high, GHSA-7589-6fvf-x4pw, via `prisma` → `@prisma/config`, which pins `effect` exactly; fixed in 3.22.1+). `prisma@7.10.1` is the newest stable 7.x; 8.x is a release candidate and out of scope. `npm audit fix --force` proposes `prisma@6.12.0`, a downgrade, which is not acceptable. The server is Linux, so the cross-spawn issue does not apply there, but the gate counts it. Separately, `next build` shows an interactive "security version upgrade available" menu when stdin and stdout are TTYs and `CI` is unset (`next/dist/esm/lib/upgrade/nudge.js:297`). In `deploy-travelplan.sh` the build runs while the service is stopped, so the menu kept production offline until Tommy pressed a key.

**Acceptance Criteria:**

**Given** the dependency tree after the update
**When** `npm run audit:check` runs
**Then** it passes with **zero** unsuppressed production findings
**And** `npm audit signatures` passes
**And** `audit-allowlist.json` gains at most one entry, and only under the `effect` fallback below

**Given** `next` and `eslint-config-next`
**Then** both move together to the same exact version, the lowest that clears every `next` advisory: `16.4.6` if that suffices, otherwise `16.5.0`, and stay exact-pinned
**And** the Completion Notes name the version and which advisory, if any, forced the minor bump

**Given** `zod` and `cross-spawn`
**Then** they resolve to at least `4.6.6` and `7.1.0` respectively by refreshing the lockfile within the declared ranges, with no `overrides` entry unless that is not enough (and then with the reason in the Completion Notes)

**Given** `effect`, which `@prisma/config@7.10.1` pins at exactly `3.20.0`
**Then** a scoped `overrides` entry lifts it to the lowest fixed 3.x that works (at least `3.22.1`)
**And** `prisma generate` runs, the generated client is regenerated and committed unchanged in behaviour, `prisma migrate deploy` succeeds against a scratch copy of the database, `npm run check:migrations` passes, and no new migration is created
**But** if Prisma fails under the override, the override is dropped and GHSA-7589-6fvf-x4pw goes into `audit-allowlist.json` with the reason (Prisma's build-time config loader, never fed request data) and an expiry of `2027-03-01`

**Given** the production deploy script
**When** it builds the app
**Then** the build runs with `CI=1` and stdin from `/dev/null`, so no Next.js prompt can wait for input while the service is stopped
**And** a comment in the script says why, in the style of the existing comments
**And** `docs/deployment-guide.md` notes that the deploy never prompts, and that an upgrade offered by `next build` is done in the repo as a story, never on the server

**Given** the full verification
**Then** `npm test`, `npm run typecheck`, `npm run lint` (no new errors) and `npm run build` pass
**And** the app runs under `next start` and the main flows work in a browser: sign-in, trip overview, day view with images, rich-text editing and saving a note, the print sheet, uploading and viewing a photo, the day document packet, the trip documents ZIP (9.4), and the password-reset request

**Given** the production server
**When** Tommy deploys the story with the deploy script (which runs `npm ci` because the lockfile changed, then `prisma migrate deploy` and the build)
**Then** the build shows no interactive prompt, the service is active, the session-gate check passes, a signed-in page answers 200 through the public hostname, `/uploads/…` still answers 401 to an anonymous request, and the journal shows no new errors

**Out of scope:** major-version upgrades not required by an advisory (MUI 9, Prisma 8, ESLint 10, TypeScript 7, `@anthropic-ai/sdk` 1.x, `better-sqlite3` 13, `dotenv` 18); dev-only findings (the gate is `--omit=dev`; the `vitest` 3 → 5 migration is a separate backlog item); dependency-update automation (Dependabot/Renovate); replacing `pdf-lib`.

## Epic 9: Travel Documents

Users can keep tickets and booking confirmations as the original files on the stay or activity they belong to, see and open them from the day timeline, and take them offline as one PDF per day or as a ZIP of all the trip's original files.

### Story 9.1: Documents on Stays and Activities

As a trip planner,
I want to attach the original ticket or booking confirmation to the accommodation or activity it belongs to,
So that I keep the multi-page, legible, forwardable file instead of a screenshot of its first screen.

**FRs covered:** FR38, FR39

**Depends on:** Story 8.3. Documents carry names, addresses and booking codes; they must not land in a publicly served directory even briefly.

**Context:** Photos already attach to both entry types (Stories 2.16, 6.6). Documents are the same gesture with a different payload and one genuinely different display problem: a document has no thumbnail, so the card element is a labelled chip rather than a square — see `DESIGN.md`'s `doc-chip`. Both dialogs already have a `Medien & Links` tab (Stories 6.22, 6.26); documents go there, not into a fifth tab.

PDF **and** image files are accepted, because the distinction between a photograph and a document is semantic rather than technical — a ticket screenshot is a document. The user places the file; the app does not guess from the MIME type.

**Acceptance Criteria:**

**Given** an accommodation and a day plan item
**When** the schema gains documents
**Then** `AccommodationDocument` and `DayPlanItemDocument` exist with the same shape and cascade behaviour as their image counterparts (`schema.prisma:239-267`), including the `(parentId, sortOrder)` uniqueness that keeps ordering total, and a migration is added

**Given** the `Medien & Links` tab of each dialog
**When** documents are added
**Then** the tab carries a document field **visibly distinct in label from the photo field**, so a JPEG's destination is the user's choice and not a guess, and a file placed in one bucket never appears in the other
**And** up to 10 documents per entry are accepted, each up to 10 MB — larger than the 5 MB photo limit because a ticket PDF carrying a map exceeds it

**Given** a picked file
**When** it is validated
**Then** PDF and the image types the photo fields already accept are allowed, the client-side gate mirrors the server's list the way `isSupportedImageUpload` already mirrors it (`imageUploads.ts:25`), and the upload route remains the authoritative check

**Given** an entry with documents
**When** its `tl-card` renders in the day timeline
**Then** `doc-chip`s appear per `DESIGN.md`: trailing on the media row beside the photo strip where the width allows at least two, wrapping to their own row below the photos where it does not, each labelled with the document's file name minus its extension and ellipsised
**And** the wrap threshold is **measured at 390px and at desktop width**, not chosen as a breakpoint — the arithmetic that motivates it (≈180px of photo strip against ≈150px of remaining row) is the reason it exists

**Given** more documents than the row shows
**When** the overflow control is used
**Then** it is the same `+N` affordance the photo strip uses, and it opens a list of document names rather than a viewer, each entry openable

**Given** a document chip or list entry
**When** it is activated
**Then** the document opens in a new tab — including image documents, which do not enter `FullscreenPhotoViewer`

**Given** a document attached to an entry
**When** it is deleted from the dialog
**Then** the row and the file on disk both go, matching how image deletion already behaves, and the dialog's dirty/discard semantics (Story 6.25) treat a staged-but-unsaved document the way it treats a staged photo

**Given** the v2 backup archive carries `trip.json` plus the uploaded photo files (Stories 2.31, 2.32)
**When** a trip with documents is exported and re-imported
**Then** the documents come back attached to the same entries with the same names and order — a backup mechanism that silently drops a class of files is worse than one that refuses to run

**Given** every user-facing string
**When** the feature lands
**Then** both dictionaries carry it under a `trips.documents.*` namespace, and `i18nDictionaries.test.ts` holds the two in agreement as it does for every other namespace

### Story 9.2: Documents in Print and an Offline Packet

As a traveller standing at a gate with no signal,
I want the day's tickets available as files I already have on my device,
So that the plan and the documents that make it usable are both offline.

**FRs covered:** FR40

**Depends on:** Story 9.1.

**Context:** The printed day plan is `window.print()` over an HTML page (`TripDayPrintPage.tsx:60`), and there is no PDF library in the project. Image documents can be appended to that output as full pages. **PDF documents cannot** — an embedded PDF in an `<iframe>` or `<embed>` is not rendered into print output by any browser, and tickets are the case this story exists for.

Two approaches were rejected. Rendering the whole day plan server-side through headless Chrome would produce one file, at the cost of a browser in the deployment for one feature. Listing documents by name only and leaving the user to print them is honest but is not an offline packet. So the day plan keeps printing as HTML, and the documents are merged server-side into their own PDF via `pdf-lib`. Two files offline, each doing its job, no rendering engine.

**Acceptance Criteria:**

**Given** a day whose entries carry image documents
**When** the day plan is printed
**Then** each image document appends as its own full page after the plan, page-broken, oriented so a portrait ticket is not printed sideways

**Given** a day whose entries carry PDF documents
**When** the day plan is printed
**Then** an appendix lists them by name and by the entry they belong to, and states plainly that they are not included in this output — a silent omission on an offline artefact is the failure mode that matters here

**Given** a day with documents of both kinds
**When** the document packet is requested
**Then** one PDF is returned containing every document of that day in timeline order: PDFs page-for-page, images embedded as pages, each preceded by or labelled with the entry name and the document name so the packet is navigable without the app

**Given** the packet route serves file contents
**When** it is called
**Then** it enforces the same access check as Story 8.3's serving route, and a day with no documents yields a clear refusal rather than an empty PDF

**Given** `pdf-lib` is a new dependency
**When** it is added
**Then** it is a runtime dependency of the server only, the 0-vulnerability audit gate stays green, and a real multi-page ticket PDF plus a portrait phone photo are both verified in the merged output — page count, orientation, and legibility, on screen

### Story 9.3: The Day in My Inbox

As a traveller who will be without signal tomorrow,
I want to send a day's plan and its tickets to my own email address from the day view,
So that both are on my phone in my mail app, offline.

**FRs covered:** FR51

**Depends on:** Story 8.8 (SMTP transport), Story 9.2 (document packet), Story 8.10 committed first (same menu, separate diffs). **Origin:** Tommy with John (PM), 2026-10-21. See `sprint-change-proposal-2026-10-21-day-email.md`.

**Context:** `sendEmail` sends plain text through Strato in production and fills an in-memory outbox elsewhere. The packet route builds the day's packet in timeline order. The print sheet already turns plan content into plain text. This story reuses all three. The nightly automatic mail stays parked; this is the manual first step.

**Acceptance Criteria:**

**Given** the day view's ⋯ menu, for owner, contributor and viewer
**Then** it offers *Per E-Mail senden* / *Send by email* beside print and the packet download

**Given** I choose it
**When** the request runs
**Then** the entry shows a pending state and cannot be triggered twice
**And** the mail goes to **my account's email address only**, taken from the session. The request carries no recipient, and one in the body is ignored
**And** the route guards with `requireSession`, `hasTripReadAccess` (others get 404) and the CSRF check the other mutating trip routes use

**Given** the mail
**Then** subject, body and every label are in my **currently selected UI language** (the language cookie, `getRequestLanguage`), with every string in `en.ts` and `de.ts`
**And** it has an HTML part and a plain-text alternative carrying the same content
**And** it contains the trip name, the day's date (formatted as in the day view), the previous night's stay, the activities in timeline order with times, durations, places and travel legs between them, the day's stay, and plan text converted with `parsePlanText`
**And** it contains a link to the day, built from `APP_BASE_URL` (`/trips/{id}/days/{dayId}`)
**And** it contains no images, no remote resources, no scripts and no external CSS. Styling is inline and simple enough that the mail reads well on a phone at 390px
**And** all user text (titles, places, notes, file names) is HTML-escaped. No stored HTML reaches the mail

**Given** the day has documents and the finished mail including the packet is **at most 20 MB**
**Then** the packet PDF is attached, built by the same code as the packet download (same order, same label pages, same failure pages for bad files)

**Given** the mail with the packet would exceed 20 MB, or the packet cannot be built at all (more documents than the packet's limits allow)
**Then** the mail is still sent without the attachment and says in a sentence of its own that the documents were too large for email and can be downloaded on the day page via the link
**And** the app shows a message saying the same

**Given** the day has no documents
**Then** the mail is sent without an attachment and says that the day has no documents; the app shows no extra message

**Given** the send succeeds
**Then** the app confirms it, naming the address it went to

**Given** SMTP fails or times out (8.8's 15 s timeouts)
**Then** the app shows that the mail could not be sent and nothing else changes. The send is **awaited**, unlike the reset mail, so the result is honest
**And** the log follows 8.8's rules: error code and message, never the body, the attachment or the address

**Given** `sendEmail`
**Then** it accepts optional `html` and `attachments` (filename, content type, bytes) and passes them to `nodemailer` in production and into the outbox elsewhere
**And** the password-reset mail is unchanged: plain text only

**Given** the test suite
**Then** route tests cover 401, non-member 404, viewer allowed, recipient from the session even when the body names another, language from the cookie (one German case), attachment present, attachment dropped over the cap, no-documents day, SMTP failure, and HTML escaping of a hostile title
**And** they run against the outbox, with no network

**Given** the production server
**When** the story is deployed (Tommy, manual)
**Then** a real day with documents sent from `https://plan.dreyer-travels.de` arrives in Tommy's inbox at GMX, the HTML reads correctly on his phone, the packet opens offline, and the link opens the day after signing in
**And** an oversized day produces the mail without the attachment and the in-app message

**Out of scope:** the nightly automatic mail; sending to other members or arbitrary addresses; a separate day-plan PDF; a ZIP of original files (added at trip level 2026-12-02 by Story 9.4); images in the mail; changing the password-reset mail.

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

## Epic 10: Costs in Another Currency

Users can type a price in the currency it was quoted in and have the app convert it to EUR, keeping what was entered and the rate that was applied so the stored figure stays explainable.

### Story 10.1: A Price in Another Currency

As someone planning a trip outside the euro area,
I want to type a price in the currency the booking site quoted,
So that I stop running every number through a converter in another tab before I can enter it.

**FRs covered:** FR41

**Depends on:** nothing.

**Context:** Every cost field is EUR by unstated convention — no control, no column, no stored currency. For the New Zealand trip the PRD uses as its primary journey, that means hand-converting every hotel and every activity, and storing a number that can no longer be checked against what was quoted. `184,06` records neither that it was `200,00 NZD` nor which rate produced it, so a wrong conversion is indistinguishable from a right one.

The design is decided by an invariant that already exists: `sum(payments.amountCents) === costCents` is enforced as exact integer equality in `accommodationSchemas.ts:92`, `dayPlanItemSchemas.ts:129`, and again on import at `tripImportSchemas.ts:381`. Two independently rounded conversions can miss each other by a cent; two conversions at rates fetched on different days miss by more, and the save is refused — or succeeds locally and fails on restore. So the currency is chosen **once per entry**, not once per field, and one rate converts the cost and all its payment rows in a single submit. Four money fields (stay cost, stay payment amount, activity cost, activity payment amount — the list Story 6.27 fixed together), two selectors.

Putting the currency and rate on the parent entry rather than the payment row makes this structural rather than conventional: the schema cannot express two rates on one entry, so no later change can quietly reintroduce the drift.

The rate source is the ECB's own daily reference file — keyless, ~3 KB, all 30 rates, published against EUR, which is the base this app already stores in. It is reached through a session-gated server-side proxy of the same shape as `api/geocode/route.ts`, whose comment already argues the courtesy-caching case for the app's other keyless public API.

**Acceptance Criteria:**

**Given** an accommodation and a day plan item
**When** the schema gains currency metadata
**Then** `Accommodation` and `DayPlanItem` each carry nullable `costOriginalAmount`, `costCurrency`, `costRate` and `costRateDate`, `CostPayment` carries a nullable `amountOriginal`, and a migration is added with no backfill — `NULL` is the correct and complete description of every existing row

**Given** the currency and rate live on the parent entry and only the amount on the payment row
**When** a reviewer asks whether two rates can apply within one entry
**Then** the schema is the answer: it cannot express that state

**Given** the accommodation dialog and the activity dialog
**When** a currency other than EUR is selected
**Then** one selector governs that entry's cost field and every one of its payment rows, and the 31 options are EUR first, then the ECB's 30 by code

**Given** EUR is selected, which is the default
**Then** no rate is fetched, no metadata is written, and the stored result is byte-for-byte what the same input stores today

**Given** amounts typed in a foreign currency
**When** the form is submitted
**Then** the payment-sum check runs **in the entered currency, before conversion**, so a mismatch is reported in the numbers the user typed rather than in converted cents

**Given** a valid foreign-currency entry
**When** it converts
**Then** one rate serves the whole submit, `costCents = round(costOriginalAmount / rate)`, each payment converts by that same rate, and the residual `costCents - sum(converted payments)` is applied to the largest payment, ties broken toward the last — so the sum invariant holds by construction and the server schema is satisfied without being relaxed

**Given** the ECB publishes units of foreign currency per one euro
**When** the conversion is implemented
**Then** the rate is stored exactly as published, un-inverted, so it can be checked against the ECB's own page, and a test asserts one hand-checked figure end to end — a round-trip test alone would pass with the direction reversed, which is the single likeliest silent error in this story

**Given** `costOriginalAmount` stores the typed value multiplied by 100 regardless of the currency's ISO 4217 exponent
**When** a currency without a minor unit is used
**Then** `¥5000` stores as `500000` and the conversion stays one integer division — no exponent table is shipped for a problem `Intl.NumberFormat` already solves at display time

**Given** the rate lookup fails — network error, non-200, unparseable XML — or a currency is not among the 30
**Then** the field degrades to plain EUR entry with an inline notice, never a blocking error and never a silent zero, and the notice uses the caption-plus-icon treatment rather than the `input` error state, because the field is not invalid

**Given** rates publish once daily around 16:00 CET
**When** several dialogs are opened in a session
**Then** the proxy serves a cached document rather than one outbound request per open, and the weekend needs no special case — the daily file continues to serve the last TARGET working day's rates with that date attached, which is what `costRateDate` records

**Given** an entry saved in a foreign currency
**When** it is reopened
**Then** the dialog shows the original amount and currency, not the EUR figure, and saving with nothing changed leaves the stored values and the metadata untouched — it does not silently re-convert at today's rate, and it does not drop the receipt

**Given** currencies without a minor unit, such as JPY and KRW
**When** a foreign amount is rendered
**Then** it renders through `Intl.NumberFormat` with that currency's own fraction digits, never through `formatCentsAsAmount`, whose fixed two decimals and documented `=== "de"` separator shortcut are correct only for the EUR field it was written for

**Given** the v2 backup archive
**When** a trip is exported and restored
**Then** all five new columns survive the round trip, and the import schema's own `Payments must sum to costCents` check still passes on converted data

**Given** both dictionaries
**When** the field ships
**Then** `en.ts` and `de.ts` carry every new string — the selector label, the converted caption, the rate-unavailable notice — and no key is added to one dictionary only

### Story 10.2: The Rate That Was Used, Where the Cost Is Read

As someone reviewing a plan weeks after entering it,
I want to see that 184,06 € was 200,00 NZD at a stated rate,
So that I can tell a correct conversion from a wrong one without opening the dialog.

**FRs covered:** FR41 (the explainability half)

**Depends on:** Story 10.1.

**Context:** Story 10.1 stores the receipt; without this story it is only visible to someone reading the database. The metadata exists precisely so a figure can be checked and corrected, and a figure nobody can see is not checkable.

Scope is display only — no new storage, no new lookup, no change to any total. Every figure on every surface stays EUR; the original is an annotation beneath it, in `{colors.ink-soft}`, never a second number competing with the first.

**Acceptance Criteria:**

**Given** an entry converted from a foreign currency
**When** its cost is shown on the day timeline `tl-card` and in the cost overview
**Then** the EUR figure keeps its existing prominence and tabular figures, and the original amount, currency and rate appear as secondary text beneath it

**Given** an entry entered directly in EUR
**Then** nothing is added — no empty annotation, no placeholder, no layout shift against today's rendering

**Given** the printed day plan and the offline PDF packet
**When** a converted cost appears
**Then** the annotation prints with it, because the printed plan is the artefact most likely to be read away from the app

**Given** the `card` and `tl-card` components at 390px
**When** the annotation is added
**Then** it does not push a cost onto a second line or displace the time pill, and the layout is verified at that width rather than assumed

## Epic 11: Day Plans That Recalculate Themselves

Users can change one time on a day and have the rest of the day follow — later activities pushed back as far as needed, travel legs that no longer fit removed, the order changed only when they ask — and take the whole change back in one step.

### Story 11.1: Travel Legs That Leave With Their Place in the Day

As someone rearranging a day,
I want travel legs that no longer connect two consecutive stops to disappear on their own,
So that I stop deleting them one by one from the orphan list, without losing the ability to take the change back.

**FRs covered:** FR42 (leg removal and undo)

**Depends on:** nothing. Supersedes Story 8.5's AC2.

**Context:** Story 8.5 keeps a leg whose endpoints still exist but are no longer adjacent, on the grounds that its mode, duration and distance are measured rather than derivable. In use, such a leg is never revived: it describes a trip between two places that are no longer consecutive, and the user deletes it every time from the *Verwaiste Reiseabschnitte* list, one confirmation per leg. This story deletes those legs in the same transaction as the change that orphaned them, and answers 8.5's concern with undo instead of retention.

The undo mechanism, a *change receipt* returned by the write and an endpoint that applies it in reverse, is built here because this is the first story that deletes something as a side effect. Stories 11.2 and 11.3 add to the same receipt rather than building their own.

**Acceptance Criteria:**

**Given** a day whose activities A and B are joined by a leg
**When** an activity is created with a time between them, an activity is retimed so the order changes, an activity's times are cleared, or an activity is deleted
**Then** every leg on that day whose endpoint pair is no longer consecutive in the resulting timeline, including legs to or from the day's stays, is deleted in the same transaction as the change

**Given** a create, update or delete on a day plan item
**When** it succeeds
**Then** the response carries, alongside today's payload, a change receipt listing: every leg it deleted as a full row, the previous state of the edited item (or that it was created), and the `updatedAt` of every row it touched

**Given** a change whose receipt is not empty
**When** the day view receives it
**Then** an `action-notice` appears below the day hero summarising what happened beyond the edit itself (e.g. "1 Fahrt entfernt"), with correct German number agreement, a *Rückgängig* action and a close control, and it does not auto-dismiss

**Given** a change whose receipt is empty
**Then** no notice appears, which is today's behaviour exactly

**Given** an `action-notice`
**When** *Rückgängig* is activated
**Then** one request restores the whole change in one transaction: the edited item returns to its previous state (or, if it was created, is deleted through the existing delete path, which cleans up its legs and media), and every deleted leg is recreated with its original id, mode, duration, distance and link

**Given** a receipt
**When** any row it touched has changed since it was issued
**Then** undo is refused, nothing is written, and the notice says the day has changed since — an undo must never overwrite a later edit

**Given** an `action-notice`
**When** it is closed, the user leaves the day, or another write is made on that day
**Then** the receipt is discarded; it is held in client state only and never persisted

**Given** a viewer without planning rights
**Then** no notice and no undo control is ever shown to them, and the undo endpoint refuses them with the same check as the other planning writes

**Given** the orphan list from Story 8.5
**When** this story ships
**Then** the list and its remove control remain, unchanged, for orphans that still arrive by other routes — a restored backup (8.5 AC5), shrinking a trip's dates (DW-318) — and for rows already in the database

**Given** moving an activity to another day (Stories 6.7, 6.23)
**Then** its behaviour is unchanged and it is not routed through the receipt

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry every new string, and no key is added to one dictionary only

### Story 11.2: The Rest of the Day Moves Back With It

As someone inserting a stop or letting an activity run longer,
I want every later activity pushed back just as far as it has to go,
So that I do not have to retime the rest of the day one entry at a time, working out the travel time in my head.

**FRs covered:** FR42 (push rule)

**Depends on:** Story 11.1, whose change receipt this story extends. Bundles DW-216.

**Context:** The day's order is derived from `fromTime` alone (`dayPlanItemOrder.ts:67-86`), and no write changes more than one row (`dayPlanItemRepo.ts:547-612`). This story makes a time change recalculate the day on the server, inside the same transaction. Two rulings by Tommy shape it. First, **push only as far as needed**: slack before the next activity absorbs the change, and the push stops at the first activity that already fits. Second, **never pull forward**: gaps may be deliberate and are never closed.

A third ruling, that **a time edit keeps the order**, means no `sortOrder` column is needed. Every push leaves the timed activities with non-decreasing start times, so the existing comparator still yields the right order after every write. A time that would put an activity before its predecessor's start is refused rather than read as a reorder. Reordering belongs to Story 11.3.

*Narrowed by Story 11.4 (2026-10-11): leg saves and a later check-out of the previous night's stay now run the same walk; the travel-segment routes are no longer excluded.*

**Acceptance Criteria:**

**Given** a timed activity that is created, retimed or extended
**When** it is saved
**Then** the following timed activities are walked in order, and each is moved to start no earlier than the previous one's end plus the duration of the drawn leg between them (or the previous end if there is none), keeping its duration

**Given** that walk
**When** an activity already starts at or after its earliest allowed start
**Then** the walk stops there, and no activity after it moves

**Given** an activity that is shortened, moved later with slack to spare, or deleted
**Then** no other activity moves earlier — gaps are never closed

**Given** untimed activities on the day
**Then** they are skipped by the walk and never acquire a time

**Given** a timed activity whose new start would fall before its timed predecessor's start
**When** it is saved
**Then** the save is refused with a message naming the predecessor and pointing to *Nach oben* — a time edit never changes the order

**Given** a timed activity whose new start falls after its successor's start
**Then** the save is accepted, the activity keeps its place, and the successor and everything after it are pushed

**Given** a new activity, or an untimed one given a time
**Then** it is placed where its start sorts, and the walk runs from it — insertion is the one time edit that sets a position

**Given** a push that would move any activity's `toTime` past `23:59`
**Then** nothing is written, and the dialog names the activity that would not fit — `HH:MM` cannot represent the next day, and clamping would silently change durations

**Given** a push after which the last timed activity's end plus the leg to the night's stay passes that stay's explicit `checkInTime`
**Then** the change is saved, and the `action-notice` carries a warning line in `{colors.warn}`; an assumed check-in time never triggers it

> **Superseded 2026-10-17 by Stories 13.1 and 13.2** (Sprint Change Proposal 2026-10-17). Flexible activities move earlier as well as later; a fixed activity takes its place by time instead of being refused (predecessor AC); midnight is a warning (midnight AC); check-in is no warning (this AC). The ACs above on gaps, predecessor and midnight are superseded accordingly.

**Given** a change that moved other activities
**Then** the change receipt lists each moved activity with its previous `fromTime` and `toTime`, the notice reports how many were moved ("3 Aktivitäten verschoben"), and *Rückgängig* restores them together with everything Story 11.1 already restores

**Given** the recalculation
**Then** it runs in the repository inside the edit's own transaction, reading the day's rows within that transaction, and the client renders the server's result rather than computing times itself

**Given** DW-216, a private copy of the order comparator in `dayPlanItemRepo.ts`
**Then** the walk uses the canonical `compareDayPlanItemsByStartTime`, and the private copy is removed

**Given** the push rule
**Then** it is implemented as a pure function over the day's timeline, with unit tests covering: slack absorbed with no push; a chain push; a push stopping mid-day; untimed activities skipped; a leg's duration counted; the midnight refusal; and the predecessor refusal

### Story 11.3: One Place Earlier, One Place Later

As someone who decides two stops would be better the other way round,
I want to move an activity up or down one place,
So that I can change the order of my day without retyping both sets of times.

**FRs covered:** FR43

**Depends on:** Stories 11.1 and 11.2. It reuses the leg removal, the receipt and the push rule unchanged.

**Context:** Since Story 11.2, a time edit never changes the order, so this is the way to reorder a day. Tommy's ruling is to start with *Nach oben / Nach unten* in the activity's menu, swapping with the neighbour. Drag and drop is not in scope.

**Acceptance Criteria:**

**Given** a timed activity with a timed neighbour above it
**When** *Nach oben* is chosen from its menu
**Then** it takes its neighbour's start time and keeps its own duration, the neighbour follows immediately after it and keeps its own duration, and the push rule from Story 11.2 runs from the neighbour — the day's start and both durations are preserved, slack between the pair is absorbed, and slack after it is kept

> **Superseded 2026-10-17 by Story 13.3** (Sprint Change Proposal 2026-10-17). Up/down changes order only and the day is recomputed; fixed activities are not moved by it.

**Given** a timed activity with a timed neighbour below it
**When** *Nach unten* is chosen
**Then** the same swap applies in the other direction

**Given** the swap
**Then** every leg that is no longer between consecutive endpoints, including the leg between the two swapped activities, is deleted as in Story 11.1 — a leg is not reversed automatically

**Given** the first timed activity of the day, the last timed activity, or an untimed activity
**Then** the control that has no timed neighbour in its direction is not offered — the order of untimed activities carries no time meaning and is not reorderable

**Given** a swap that would push any activity past `23:59`
**Then** nothing is written and the reason is shown, as in Story 11.2

**Given** a completed swap
**Then** the `action-notice` appears with the swap's receipt, and *Rückgängig* restores both times, every pushed activity and every deleted leg in one step

**Given** the activity's overflow menu
**Then** the two new items follow the existing menu conventions (44px row floor, the `'&&'` specificity fix from DW-180), and are shown only to users with planning rights

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry the new strings

### Story 11.4: When the Journey Takes Longer

As someone who finds out a drive takes longer than I planned, or that I leave the hotel later,
I want the activities after it pushed back just as far as they have to go,
So that my day never shows me arriving somewhere after I am supposed to be there.

**FRs covered:** FR42 (legs and check-out)

**Depends on:** Stories 11.1, 11.2 and 11.3. It reuses the walk, the receipt, the undo endpoint, the `action-notice` and the midnight refusal; it builds no second copy of any of them.

**Context:** 11.2 ran the walk only from an edited activity and left the travel-segment routes and the stays out (11.2 AC14, `dayPlanPush.ts:45`). In use, a leg made longer left the next activity overlapping the journey (Tommy, 2026-10-11: Glenfern Villas check-out 09:00 → car 3 h 15 min → Fantail Falls still at 12:10). Rulings: a leg's leaving end is the previous activity's end or, for the previous night's stay, its check-out (stored, or the 10:00 default the timeline already draws); creating or copying a stay never pushes; undo of a check-out change reverts the check-out time and the moves, not the rest of the stay save.

**Acceptance Criteria:**

**Given** a leg between two activities
**When** it is created, or saved with a longer duration or different endpoints
**Then** the walk from Story 11.2 runs from the activity it arrives at, whose earliest start is the leaving activity's end plus the leg's duration; slack absorbs it, the walk stops at the first activity that fits, and untimed activities are skipped

**Given** a leg from the previous night's stay to the day's first timed activity
**When** it is created or saved
**Then** that activity's earliest start is the stay's check-out plus the leg's duration, where the check-out is the stored `checkOutTime` or, if none is stored, the same 10:00 default the timeline draws (one shared constant for client and server)

**Given** a stay whose check-out is changed on an update
**When** it is saved
**Then** the walk runs on the next trip day from its first timed activity, whose earliest start is the new check-out plus the stored leg from the stay to it (or the check-out alone); the last night of a trip pushes nothing

**Given** a stay that is created or copied from the previous night
**Then** nothing is pushed

**Given** a shorter leg, a deleted leg, an earlier check-out, or a leg that arrives at tonight's stay
**Then** no activity moves

> **Superseded 2026-10-17 by Story 13.1** (Sprint Change Proposal 2026-10-17). These now pull flexible activities earlier.

**Given** a push from a leg or check-out that would move any activity past `23:59`
**Then** nothing is written — neither the leg nor the stay — and the leg dialog or the stay dialog shows 11.2's message naming the activity that would not fit

**Given** an activity edit (Story 11.2)
**Then** the stay is still not part of its walk: a first activity moved before the check-out is accepted, as an overlap with a predecessor's end is today

**Given** a leg or check-out save that moved activities
**Then** it returns a change receipt (version 2) with a new `edited` kind (`legCreated`, `legUpdated` with the leg's previous row, or `stayCheckOutChanged` with the previous check-out), every moved activity in `movedItems`, no removed legs, and 11.2's check-in warning when it applies; the `action-notice` appears with the count

**Given** *Rückgängig* on such a notice
**Then** one transaction restores every moved activity and the leg (deleted if created, its previous row if updated) or the previous check-out time, and the day reads exactly as before (whole-DB `toEqual`, including `updatedAt`); the stay's other saved fields are kept; if any named row changed since, undo is refused as `409 undo_stale`

**Given** a check-out edit made from the stay's own day that pushed the next day
**Then** the notice appears on the day where the save was made, names the pushed day in its summary, and *Rückgängig* works from there

**Given** the recalculation
**Then** it runs in the repository inside the leg or stay write's own transaction, through one new entry point over 11.2's extracted walk, unit-tested for: a longer leg absorbed by slack; a chain push from a leg; a stay leg with a stored and with a default check-out; a later check-out with and without a leg; an earlier check-out moving nothing; the midnight refusal

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry the new strings, including the notice summary that names another day

## Epic 12: AI Suggestions for the Day
Users who plan a trip can describe what they want from a day, get AI suggestions for stops between the morning's stay and the evening's, pick the ones they like, and have them placed on the day in visiting order with times and travel legs — undoable in one step.
**FRs covered:** FR44, FR45
```

**New section at the end of the file:**

---

## Epic 12: AI Suggestions for the Day

Users who plan a trip can describe what they want from a day, get AI suggestions for stops between the morning's stay and the evening's, pick the ones they like, and have them placed on the day in visiting order with times and travel legs, undoable in one step.

### Story 12.1: Ask Claude What the Day Could Hold

As someone planning a day,
I want the app to ask an AI for stops that fit my wish, my mode of travel and the day's route,
So that I start from concrete ideas instead of a blank day.

**FRs covered:** FR44 (search, without images and UI)

**Depends on:** nothing.

**Acceptance Criteria:**

**Given** `ANTHROPIC_API_KEY` is set in the server environment
**When** a user with planning rights on the trip (owner, contributor) or an ADMIN posts `{ prompt, mode: "car" | "walking" | "cycling" }` to `POST /api/trips/[id]/days/[dayId]/suggestions`
**Then** the server calls Claude through `@anthropic-ai/sdk`, using the model from `ANTHROPIC_MODEL` (default `claude-sonnet-5-5`) Claude's server-side web search tool (`max_uses` 5), and Zod-validated structured output. It returns 3–8 suggestions, each with `title`, `description` (plain text, at most about 600 characters), `locationLabel`, `lat`, `lng`, `durationMinutes` and an optional `wikiTitle` hint.

**Given** the request context
**Then** it contains the day's date, the start place (the previous night's stay, or the trip's start location if there is none), the end place (the day's stay, or none), the free-text wish, the mode with its meaning (walking or cycling means stops reachable on foot or by bike from start or end), and the titles of the day's existing activities so they are not suggested again. It contains no user, email or member data.

**Given** a suggestion
**When** its `locationLabel` is geocoded through the existing Nominatim integration and the result lies within 2 km of the AI's coordinates
**Then** the verified coordinates replace the AI's and the suggestion is `verified: true`. Otherwise it keeps the AI's coordinates with `verified: false`.

**Given** a viewer without planning rights
**Then** the endpoint refuses with the same check as other planning writes.

**Given** the key is not set
**Then** the endpoint answers `503` with code `ai_unavailable`, and a capability flag the day page can read reports the feature as off.

**Given** a user has made `AI_SUGGESTIONS_DAILY_LIMIT` searches (default 20) since midnight server time
**Then** further searches answer `429` with code `ai_limit_reached`. The count is kept in memory per process.

**Given** Claude times out (60 s, web search included), errors, or returns output that fails validation
**Then** the endpoint answers with the standard error envelope and code `ai_failed`, and nothing is written.

**Given** the change ships
**Then** `.env.example` and `docs/deployment-guide.md` document the three variables, the key never reaches the client bundle or logs, and tests cover the permission check, the missing key, the limit, the verification threshold and invalid model output (with the SDK mocked).

### Story 12.2: Pictures for Each Suggestion

As someone choosing between suggestions,
I want two or three small pictures of each place,
So that I can judge it at a glance.

**FRs covered:** FR44 (images)

**Depends on:** 12.1.

**Acceptance Criteria:**

**Given** a suggestion from 12.1
**Then** the server looks up up to 3 images on Wikimedia (the Wikipedia page images for `wikiTitle`/`title`, then Commons geosearch within 1 km of the coordinates). It returns for each image a thumbnail URL (at most 320 px wide) and the original URL. No author or licence data is kept. It never uses image URLs produced by the AI.

**Given** no image is found or Wikimedia fails
**Then** the suggestion is returned without images, and the search as a whole does not fail.

**Given** the lookups
**Then** they run in parallel with a total budget of 8 s, and requests send a descriptive `User-Agent` as Wikimedia's API policy requires.

**Given** tests
**Then** the lookup order, the 3-image cap, the missing-image case and the timeout are covered with Wikimedia mocked.

### Story 12.3: Look Through the Ideas and Tick the Good Ones

As someone planning a day,
I want a dialog where I describe the day, see the suggestions as cards and tick the ones I want,
So that I can choose calmly before anything is added to my plan.

**FRs covered:** FR44 (UI)

**Depends on:** 12.1, 12.2.

**Acceptance Criteria:**

**Given** the feature is on and the user may plan the trip
**Then** the day view shows an *Ideen finden* action next to the existing "add activity" action. It is never shown to viewers or when the feature is off.

**Given** the dialog opens
**Then** it shows the day's start and end (read-only), a multi-line field "Was willst du heute erleben?", a mode toggle (Auto / Zu Fuß / Fahrrad, default Auto) and a *Suchen* button. It is full-screen on phones and follows the existing dialog pattern.

**Given** a search is running
**Then** the button shows progress, the inputs are locked, and the dialog can still be closed.

**Given** results
**Then** each suggestion is a card with a checkbox, title, description, up to 3 small thumbnails, place label, typical duration ("ca. 1½ h") and, for `verified: false`, a visible *Ort nicht bestätigt* marker. A small map preview is not required.

**Given** the user changes the wish or mode and searches again
**Then** the list is replaced and earlier ticks are cleared.

**Given** at least one card is ticked
**Then** *Übernehmen (n)* is enabled. With none ticked it is disabled. (Applying is Story 12.4. Until then the button can be hidden behind the same flag.)

**Given** an error code from 12.1 (`ai_failed`, `ai_limit_reached`)
**Then** a German or English message appears in the dialog, and the inputs stay filled.

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry every new string.

### Story 12.4: Take Them Over in Visiting Order

As someone who has picked the ideas they like,
I want them added as activities in the order I would visit them, with times and travel legs,
So that the day is planned in one step and I can take it back if it is wrong.

**FRs covered:** FR45

**Depends on:** 12.3; Epic 11 receipts (Story 11.1).

**Acceptance Criteria:**

**Given** n ticked suggestions
**When** *Übernehmen* is pressed
**Then** they are ordered along the day's route. If start and end differ, they are sorted by their projection onto the start→end line. If they are equal or there is no end, the order is a nearest-neighbour tour from the start.

**Given** the ordered list
**Then** the time chain starts at the start stay's `checkOutTime`; when that is empty, at the timeline's default check-out (10:00), and with no start stay at all (the trip's first day) at 09:00 (amended 2026-10-16, Tommy's ruling). If the day already has activities with times, it starts after the one that ends last (amended 2026-10-16, code review). Each activity gets `fromTime` = previous end plus the OSRM travel time from the previous point in the chosen mode, and `toTime` = `fromTime` + `durationMinutes`, rounded up to 5 minutes.

> **Superseded 2026-10-17 by Story 13.4** (Sprint Change Proposal 2026-10-17). Applied suggestions become flexible activities placed by `scheduleDay`; its day starts (check-out, 10:00, 09:00 without a stay) are kept.

**Given** the dialog before applying
**Then** it shows the computed order and times as a preview. If an activity would end after 23:59, a warning is shown and applying is still allowed; that activity and every later one are added without times, because a time past 23:59 cannot be stored (amended 2026-10-16).

**Given** applying
**Then** in one transaction: each suggestion becomes a `DayPlanItem` with title, description as Tiptap paragraphs, verified location and times. A `TravelSegment` is created between each pair of consecutive new activities, and from the previous point (stay or last existing activity) to the first one, in the chosen mode (`CAR`, `WALKING`, `CYCLING`) with OSRM duration and distance. A leg is created only where the resulting timeline draws it, so no leg sits under an untimed activity sorting between two new ones; from the trip's start point (no stay last night) the travel time counts in the chain, but no leg is stored, and the preview says so (amended 2026-10-16, code review).

**Given** images
**Then** each is downloaded server-side into `MEDIA_STORAGE_ROOT` through the existing upload path and size limit, and linked as `DayPlanItemImage`. A failed download skips that image and does not block the apply.

**Given** OSRM is unavailable
**Then** activities are still created, the legs OSRM gave no value for are not created (a leg's duration cannot be empty; the user can add it later in the leg dialog), and the chain assumes 0 minutes of travel there (amended 2026-10-16).

**Given** the apply succeeds
**Then** it returns a receipt (Story 11.1). The `action-notice` reads e.g. "4 Aktivitäten und 4 Fahrten hinzugefügt", and *Rückgängig* removes every created activity, leg and image file in one step.

**Given** a viewer
**Then** the apply endpoint refuses them like other planning writes.

**Given** tests
**Then** they cover the ordering for both cases, the time chain from check-out, from the 10:00 default, from 09:00 on a first day and after existing activities, the OSRM fallback, a failed image download, and undo.


### Story 12.5: Search Before Suggesting

As someone asking for ideas for a day,
I want the suggestions to be checked against the web for that date,
So that what I get is open, actually taking place, and not a guess from the model's memory.

**FRs covered:** FR45 (the existing promise of 12.1: opening hours, closures and events on the given date)

**Depends on:** Story 8.7 (its usage records are the measurement). **Origin:** Story 8.7's real run and spike, with Tommy, 2026-10-19.

**Context:** Story 8.7's usage records showed that the day search **has never used web search**: 0 web searches in all 5 real searches, 3-9 s each. Story 12.1's Task 1.2 spike (structured output together with web search) was never run because there was no key. The API accepts the combination, but with `effort: "medium"`, `output_config.format` and `web_search_20260209`'s default `allowed_callers` (dynamic filtering through code execution), the model never searches. A spike on 2026-10-19 (one run per variant, same real prompt, Berlin, "Konzerte oder Sonderausstellungen an diesem Tag"):

| Variant | Web searches | Duration | Est. cost (Sonnet 5.5) |
|---|---|---|---|
| today (format, medium, default callers) | 0 | 13 s | ~$0.03 |
| without format | 5 | 36 s | ~$0.10 |
| format + `allowed_callers: ["direct"]` | 2 | 22 s | ~$0.09 |
| format + `effort: "high"` | 5 | 37 s | ~$0.09 |
| without format + direct | 2 | 19 s | ~$0.10 |

With searching on, a search costs roughly three times what it costs today, and two or more cents of it are the web search fee itself ($10 per 1,000). **Tommy wants Haiku 5.5 checked as well** (Story 8.7 left it out deliberately). Its token prices are a twentieth of Sonnet 5.5's ($0.10 input / $0.50 output per MTok, 2026-10-19), so on Haiku the web search fee would dominate. Constraints from 8.7's context: `web_search_20260209` returns 400 on Haiku, so it needs `web_search_20250305` (no dynamic filtering, unfiltered results in the context), and Haiku has higher prices above 100k prompt tokens.

**Acceptance Criteria:**

**Given** the candidates (at least: format + direct callers on Sonnet, format + `effort: "high"` on Sonnet, and Haiku 5.5 with `web_search_20250305`)
**When** each is run at least three times on the same few real wishes
**Then** web searches, duration, estimated cost (8.7's records and price table) and the quality of the suggestions (judged by Tommy: open that day, actually taking place) are written down side by side, and **Tommy picks one**

**Given** the chosen variant
**Then** a normal day search makes at least one web search, and 8.7's page shows it (`web_search_requests > 0`)
**And** the whole search stays within the 60 s deadline in the runs measured
**And** if the model changes, `AI_MODEL_PRICES` has an entry for it, checked against Anthropic's pricing page with a date

**Given** Story 8.7's caching
**Then** the comparison also shows `cache_read_input_tokens` per variant, so the top-level `cache_control` is kept only if it pays off with the chosen variant

## Epic 13: Days Planned by Duration

Users say how long they want to spend somewhere and the app works out when; only bookings keep a fixed time, and the app says plainly when the day no longer adds up.

### Story 13.1: Just Say How Long

As someone filling a day,
I want to give each activity only how long I want to spend there,
So that the app works out every start and end from the check-out and the travel times, and I never add up times again.

**FRs covered:** FR42 (rewritten), FR46

**Depends on:** Epic 11 (receipt, undo, sweep, `action-notice`). Architecture review of the schema before this story is contexted.

**Context:** Times are typed today and pushed back by Epic 11's walk, which never pulls forward. This story makes duration the input and times the result for *flexible* activities, keeps *fixed* activities exactly where they are booked, and recomputes the whole day on every write. Stored `fromTime`/`toTime` remain, as the computed result, so the gantts, cards, print, export and undo keep reading them. Rulings (Tommy, 2026-10-17): day starts at last night's check-out, else 10:00, and at 09:00 with no stay the night before; existing activities all become fixed; an activity without a duration takes 15 minutes; gaps before flexible activities close.

**Acceptance Criteria:**

**Given** the migration
**Then** `DayPlanItem` gains `scheduleMode` (`FLEXIBLE` | `FIXED`), `durationMinutes` (≥ 5) and `sortOrder`, all not null; every activity with both times becomes `FIXED` with its duration; every untimed activity becomes `FLEXIBLE` with 15 minutes, ordered after the timed ones in its current relative order; `sortOrder` reproduces today's comparator order; the migration is SQL-only (`ROW_NUMBER()` for the order), and untimed rows get times appended after the day's last end without leg times, normalised by `scheduleDay` on the day's next write; `fromTime`/`toTime` stay nullable (see Story 13.2)

**Given** a day whose activities were all timed before the migration
**Then** after it, every activity's `fromTime` and `toTime` are exactly what they were (whole-DB comparison in the migration test)

**Given** a day
**When** any of these is saved: an activity created, edited or deleted; a travel leg created, edited or deleted; last night's stay's check-out changed
**Then** the server recomputes the day inside the same transaction: from the day start (last night's `checkOutTime`, else 10:00, or 09:00 with no stay the night before, plus a drawn leg from the stay to the first activity), each flexible activity starts at the previous end plus the drawn leg between them and lasts its duration; each fixed activity keeps its times, and the cursor continues from the later of its end and the cursor

**Given** a flexible activity whose predecessor gets shorter, is deleted, or whose leg gets shorter
**Then** it and the flexible activities after it move earlier — no gap is left before a flexible activity

**Given** a flexible chain that reaches a fixed activity late, or two fixed activities that overlap
**Then** the save succeeds, the fixed activity does not move, and the `action-notice` carries a warning line naming it and the time it can be reached ("Fähre beginnt um 12:00, erreichbar erst um 12:40")

**Given** a recompute that would end a flexible activity after 23:59
**Then** in this story the save is still refused as today (`day_plan_past_midnight`); Story 13.2 turns this into a warning

**Given** an activity that becomes fixed, or whose fixed start changes
**Then** it is placed after the last activity whose computed start is at or before its start, and no save is refused for its position

**Given** the activity dialog
**Then** *Wann & Wo* starts with a `schedule-mode` toggle *Flexibel* / *Feste Zeit*; *Flexibel* (the default for a new activity) shows one duration field in hours and minutes prefilled with 1 h and the read-only line "Voraussichtlich 11:20 – 12:20" (or "wird nach dem Speichern berechnet"); *Feste Zeit* shows the start and either the end or the duration; an empty duration saves as 15 minutes

**Given** an activity switched between modes
**Then** its duration is kept: fixed → flexible keeps `toTime − fromTime`, flexible → fixed freezes the currently computed times

**Given** a new activity, a bucket-list take-over or a suggestion without a chosen position
**Then** a flexible one is appended at the end of the day and a fixed one is placed by time

**Given** an activity card
**Then** the time pill shows the computed times for flexible activities and adds a lock glyph for fixed ones

**Given** a change that moved other activities (later or earlier)
**Then** the receipt (version 3) lists each with its previous times, `sortOrder` and `updatedAt`, plus the edited activity's previous mode and duration; the notice reports "3 Aktivitäten verschoben"; and *Rückgängig* restores the day exactly (whole-DB `toEqual`), refusing as `409 undo_stale` if any named row has changed

**Given** the order of a day
**Then** every consumer reads it from `sortOrder` through one comparator — timeline, day view, gantts, print, document packet, adjacency, and the day route points query (which today orders by `createdAt`) — and `compareDayPlanItemsByStartTime` is removed

**Given** the schedule rule
**Then** it is one pure function `scheduleDay` replacing `planDayPush`, `planDayReorder` and `planDayPushFrom`, unit-tested for: day start from stored and default check-out and from 09:00 without a stay; a stay leg counted; a flexible chain; pull-forward on shortening and on delete; a fixed activity kept with waiting time before it; a late arrival at a fixed activity; two overlapping fixed activities; a fixed activity placed by time

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry every new string

### Story 13.2: When the Plan Doesn't Work Out

As someone with a booked ferry and a full morning,
I want to see, on the day and in the trip overview, when my plan no longer adds up,
So that I fix it while planning instead of finding out on the road.

**FRs covered:** FR47

**Depends on:** Story 13.1.

**Context:** 13.1 reports a collision once, in the notice after a save. A notice is dismissed; a broken day should stay visibly broken until it is fixed. Rulings (Tommy, 2026-10-17): collisions warn and never refuse; running past midnight is a collision; arriving at the stay after check-in is normal and warns nobody.

**Acceptance Criteria:**

**Given** a day and its activities
**When** it is read (day view, trip overview)
**Then** `scheduleDay` derives its conflicts — late arrival at a fixed activity, overlapping fixed activities, past midnight — and they are never stored

**Given** a fixed activity that cannot be reached in time
**Then** its card shows a `plan-conflict` marker: alert icon and "Erreichbar erst 12:40 (40 Min zu spät)"

**Given** a day with at least one conflict
**Then** the day hero shows "Der Plan geht nicht auf" with the count, and the trip overview's `day-row` shows the same gap-badge treatment as a missing stay

**Given** a recompute that would end a flexible activity after 23:59
**Then** the save succeeds; that activity and every later flexible activity are stored without times (`fromTime`/`toTime` null — a derived state meaning *does not fit in the day*, never entered by the user), their durations are untouched, and each carries "Passt nicht mehr in den Tag"; a fixed activity always keeps its times; when a later change makes room, their times are recomputed exactly from their durations (Winston, 2026-10-17: clamping to 23:59 would create zero-length rows that the gantt hides and the backup import rejects)

**Given** the push code's `day_plan_past_midnight` refusal and its i18n key
**Then** they are removed from activity, leg, stay and reorder writes

**Given** the check-in warning (`findCheckInWarning*`, the receipt's `checkInWarning`, `checkInWarningText`, the warning line and its key)
**Then** it is removed; no arrival time at the night's stay ever warns

**Given** a viewer without planning rights
**Then** they see the same conflict markers (they describe the plan, not an action)

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry every new string, and the removed keys are removed from both

### Story 13.3: Putting the Day in Order

As someone who has the right activities but not yet the right sequence,
I want to move flexible activities up and down, past bookings if needed, and drop a new one in where it belongs,
So that the order is mine to set and the times follow from it.

**FRs covered:** FR43 (amended)

**Depends on:** Story 13.1.

**Context:** Since 13.1, order is stored and flexible times follow from it. *Nach oben / Nach unten* (11.3) therefore becomes a pure order change. A fixed activity's place follows from its time, so it is not moved by these controls. Because every existing activity is fixed after the migration, the user needs one step to release a whole day. *(That step was removed again by Story 8.10 once the migration was done.)*

**Acceptance Criteria:**

**Given** a flexible activity with a neighbour in a direction, fixed or flexible
**When** *Nach oben* or *Nach unten* is chosen
**Then** it swaps places with that neighbour, the day is recomputed, non-consecutive legs are swept, and the notice offers *Rückgängig* for the whole change

**Given** a fixed activity
**Then** *Nach oben / Nach unten* are not offered; the menu shows instead "Feste Zeit — Platz ergibt sich aus der Uhrzeit"

**Given** the activity dialog for a new flexible activity
**Then** an *Einfügen nach* select lists the day's activities in order with "Am Ende" as the default, and the new activity is placed there

**Given** an activity moved to another day (Stories 6.7, 6.23, including whole-day move and swap)
**Then** a flexible one is appended to the target day, a fixed one is placed by time, and both days are recomputed in the same transaction (undo for this path remains out of scope, as in Epic 11)

~~**Given** a day with fixed activities
**When** *Alle flexibel machen* is chosen from the day menu and confirmed
**Then** every fixed activity on the day becomes flexible with its current duration, keeping the order, the day is recomputed, and the notice offers *Rückgängig*~~
> **Removed 2026-10-21 by Story 8.10.** A one-time migration aid; Tommy finished migrating his trips.

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry every new string

### Story 13.4: Suggestions and Backups Speak in Durations

As someone taking over AI suggestions or restoring a backup,
I want them to arrive as flexible activities with their durations,
So that they behave like everything else on the day.

**FRs covered:** FR45 (amended), FR46

**Depends on:** Story 13.1.

**Acceptance Criteria:**

**Given** selected suggestions applied (Story 12.4)
**Then** each becomes a `FLEXIBLE` activity with its suggested duration rounded up to 5 minutes, appended in visiting order after the day's last activity, with legs created as today, and the day is recomputed by `scheduleDay`; `chainTimes` and `planStartMinute` are removed, and suggestion overflow past midnight follows the 13.2 rule — flexible activities without times, shown as a conflict

**Given** the suggestions preview
**Then** it shows the times `scheduleDay` would produce, from the same function

**Given** a backup export
**Then** each activity carries `scheduleMode`, `durationMinutes` and `sortOrder`

**Given** a backup import from before this change (no `scheduleMode`)
**Then** activities with times become `FIXED`, untimed ones `FLEXIBLE` with 15 minutes, order follows the old comparator — the same rule as the migration — and a backup with the new fields round-trips exactly

## Epic 14: The Bucket List as a Parking Lot

Users park what does not fit into a day, an activity or an AI suggestion, in the bucket list with everything it carries, and schedule it onto another day later without retyping anything.

### Story 14.1: One Kind of Entry

As someone collecting ideas for a trip,
I want a bucket-list entry to be a full activity that simply has no day yet,
So that pictures, documents, costs and duration are never lost on the way to a day and back.

**FRs covered:** FR30 (amended), FR31 (amended)

**Depends on:** Story 13.1. Architecture review of the schema and media rule before this story is contexted.

**Context:** Today a bucket item is a separate, much thinner record (`TripBucketListItem`), and scheduling it converts it into a new activity. This story makes the bucket list the set of the trip's activities without a day, migrates the existing ideas into that shape, and makes scheduling a move. Rulings (Tommy, 2026-10-17): a bucket entry is an activity without a day; parked activities are flexible; everyone who can plan sees and uses the bucket list.

**Acceptance Criteria:**

**Given** the migration
**Then** `DayPlanItem` gains `tripId` (not null, backfilled from its day) and `tripDayId` becomes nullable; every `TripBucketListItem` becomes a `DayPlanItem` with the same id, `tripDayId = null`, `FLEXIBLE`, 15 minutes, its title, coordinates and label, and a `contentJson` built from description and position text as `buildBucketListContentJson` does today; and `TripBucketListItem` is dropped

**Given** a former bucket item
**Then** its new row carries the same title, place and text (migration test compares every row)

**Given** an activity without a day
**Then** it is `FLEXIBLE`, has no times and no travel legs, and no reader that works through the trip (cost totals and budget runway, trip overview gantt and route, trip map, print, document packet, suggestion context) includes it

**Given** the bucket list on the trip overview and on Day Detail
**Then** it lists the trip's activities without a day in alphabetical order; each row shows the first picture as a sharp-cornered thumbnail if there is one, the title, and a meta line with duration and place ("1 Std · Gullfoss")

**Given** an owner or a contributor
**Then** they see the bucket list on both surfaces and can add, edit, delete and schedule; a viewer sees no bucket list

**Given** *Idee hinzufügen* or a row's edit action
**Then** the activity dialog opens in parked mode: *Wann & Wo* shows only duration and place, *Feste Zeit* is not offered, and every other tab (description, link, pictures, documents, costs) works as on a day

**Given** a picture or document added to a parked activity
**Then** it is stored under the trip's `parked/` folder and can be deleted; pictures and documents from an earlier day keep working and can be deleted too

**Given** the "+" on a Day Detail bucket row
**Then** the same activity, with its id, pictures, documents, costs and payments, moves onto this day, is appended at the end as a flexible activity, the day is recomputed, the activity leaves the bucket list, and the notice offers *Rückgängig*, which returns it to the bucket list exactly

**Given** a backup export
**Then** parked activities are exported with all their data, including pictures, documents and payments

**Given** a backup from before this change, with bucket items
**Then** each becomes a parked activity by the same rule as the migration, and a backup with parked activities round-trips exactly

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry every new string, and keys only the old bucket dialog used are removed

### Story 14.2: Park It for Another Day

As someone whose day holds more than it can,
I want to move an activity out of the day into the bucket list with one action,
So that the day works again and the activity waits, complete, for a day that has room.

**FRs covered:** FR48

**Depends on:** Story 14.1.

**Acceptance Criteria:**

**Given** an activity on a day and a user who can plan
**When** *Parken* is chosen from its menu
**Then** it leaves the day with all its data; it becomes flexible, keeping its duration (a fixed one keeps `toTime − fromTime`); its travel legs are deleted and no-longer-consecutive legs are swept; the day is recomputed, so later flexible activities move earlier; and it appears in the bucket list

**Given** a parking
**Then** the notice reads "„Wasserfall" geparkt" plus the moved count if any, and *Rückgängig* restores the day exactly, including the activity's day, mode, times, order and the removed legs (whole-DB `toEqual`), refusing as `409 undo_stale` if any named row has changed

**Given** a parked activity scheduled onto another day (14.1)
**Then** it arrives with the same pictures, documents, costs, payments, link, description and duration it had before parking

**Given** a viewer
**Then** *Parken* is not offered

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry every new string

### Story 14.3: Park the Suggestions Too

As someone who got more good suggestions than fit into today,
I want to park the extra ones instead of losing them,
So that I don't have to search for them again for another day.

**FRs covered:** FR49

**Depends on:** Stories 13.4 and 14.1.

**Acceptance Criteria:**

**Given** the suggestions preview with ticked suggestions
**Then** each ticked card shows a `park-choice` toggle *Einplanen* / *Parken*, defaulting to *Einplanen*; the preview timeline, order and legs include only the ones being scheduled; and the apply button names both counts ("3 einplanen · 2 parken", or "2 parken" alone)

**Given** the apply
**Then** scheduled suggestions are applied as in 13.4; each parked one becomes an activity without a day, flexible, with its suggested duration rounded up to 5 minutes, its title, description, place and coordinates, and its pictures downloaded and stored as for scheduled ones; parked ones get no legs

**Given** an apply in which every suggestion is parked
**Then** the day is not written, no `day_plan_changed` check applies, and the suggestions appear in the bucket list

**Given** *Rückgängig* after an apply
**Then** both the scheduled and the parked activities, with their pictures and legs, are removed in one step

**Given** both dictionaries
**Then** `en.ts` and `de.ts` carry every new string

### Story 14.4: One Way to Another Day

As someone rearranging a trip,
I want one way to take an activity to another day,
So that the day's controls say one thing each and the way I use can always be undone.

**FRs covered:** none new (FR21, FR23 stay covered through FR48 and the bucket list's "+").

**Depends on:** Story 14.2. **Origin:** Tommy, 2026-10-18 (14.2 real run): *Parken* + "+" replace Story 6.23's "anderer Tag".

**Acceptance Criteria:**

**Given** the activity dialog
**Then** it no longer offers "anderer Tag" or the *Auf anderen Tag verschieben* picker, for any role

**Given** the server
**Then** `POST /day-plan-items/move` and its repository function are removed; the whole-day transfer (Story 6.7) is unchanged

**Given** an activity with pictures, documents, payments and a link
**When** it is parked on one day and scheduled onto another
**Then** it arrives with everything attached, and media cleanup still finds files uploaded on the earlier day

**Given** both dictionaries
**Then** the keys used only by the removed feature are deleted from `en.ts` and `de.ts`

## Epic 15: Plan with Claude — the TravelPlan Connector

Users who plan a trip connect their AI assistant to TravelPlan once, sign in, and from then on the assistant reads the trip and writes the planned days straight into it, every change marked KI/AI and undoable, instead of being copied over by hand.

**Rulings (Tommy, 2026-10-29):** only people who may edit a trip (owner, contributor) reach it through the connector, and view-only trips are invisible; full control over trip content; no trip creation, renaming, re-dating, budget, deletion or member changes; marker "KI" (de) / "AI" (en), gone once a person changes the entry; connector changes undoable like UI edits; documents downloadable and uploadable, inline and by URL; Epic 12 unchanged. See `sprint-change-proposal-2026-10-29-mcp.md`.

**Rulings (Tommy, 2026-10-31):** the day's note and picture are writable through the connector (15.9); the trip's hero picture stays out. A compact trip route read connects stops, not roads (15.10). See `sprint-change-proposal-2026-10-31-connector-day-and-route.md`.

**Shared rules for every tool in this epic:**
- Tools call the existing repositories and services (`dayPlanItemRepo`, accommodation, travel-segment, document and image repositories, `scheduleDay`, park/schedule), never Prisma directly, so FR42/FR43/FR46-FR48 and FR41 hold exactly as in the app.
- Every call re-checks access per trip with `getTripAccessForUser` + `canTripAccessRoleWrite`; a trip the user cannot write answers *not found*, never *forbidden* (no existence leak).
- Tool errors are returned as MCP tool errors with a short, actionable English message (for example "Activity changed since you read it; read the day again"); internal details never leak.
- Every tool is logged with tool name, user id, trip id, outcome and duration, never its arguments' content.
- Per-user rate limit through `rateLimit.ts` (120 tool calls per minute, 50 uploads per hour; raised from 20 on 2026-10-31, Tommy).
- Tool descriptions are in English, written for the model, and name units (minutes, EUR cents vs amount, `HH:MM`, ISO dates).

### Story 15.1: Add TravelPlan to Claude

As someone who plans trips with Claude,
I want to add TravelPlan as a connector, sign in with my TravelPlan account and confirm,
So that Claude can act for me in TravelPlan without ever seeing my password.

**FRs covered:** FR52 (connect), NFR14

**Depends on:** Architect review of the *Connector (MCP + OAuth)* architecture section (done 2026-10-29, Winston). **Origin:** Tommy with John (PM), 2026-10-29.

**Context:** TravelPlan has only cookie sessions. This story builds the OAuth 2.1 authorization server, the protected MCP endpoint and one tool, and proves the whole loop in claude.ai before any trip data is exposed.

**Acceptance Criteria:**

**Given** `MCP_ENABLED` is not `true`
**Then** every connector endpoint (metadata, authorize, consent, token, revoke, `/api/mcp`) answers 404

**Given** an unauthenticated request to `POST /api/mcp`
**Then** it answers 401 with `WWW-Authenticate: Bearer resource_metadata="<APP_BASE_URL>/.well-known/oauth-protected-resource"`
**And** the protected-resource metadata (RFC 9728) names exactly `<APP_BASE_URL>/api/mcp` as the resource (the URL as the user enters it in Claude), TravelPlan as its only authorization server, and `scopes_supported` with the one trip scope (`offline_access` is listed only in the authorization-server metadata)
**And** the authorization-server metadata (RFC 8414) lists the authorize, token and revocation endpoints, `code` as the only response type, `authorization_code` and `refresh_token` as grant types, `S256` as the only PKCE method, `client_id_metadata_document_supported: true`, `token_endpoint_auth_methods_supported: ["none"]`, `scopes_supported` with the trip scope and `offline_access`, `authorization_response_iss_parameter_supported: true`, and **no** `registration_endpoint`

**Given** a client identifies itself (MCP authorization spec 2026-07-28: Client ID Metadata Documents; Dynamic Client Registration is deprecated there and not offered)
**Then** its `client_id` must be an `https` URL whose host is in `MCP_CLIENT_ID_HOSTS` (default `claude.ai`, which covers the hosted Claude apps and Claude Code; Tommy, 2026-10-29: Claude only for now); any other client is refused before anything is fetched
**And** the metadata document is fetched through the guarded fetcher (https only, public addresses only, pinned IP, 15 s, 64 KB), validated (its `client_id` equals its URL, `redirect_uris` present), and cached for at most 24 h
**And** the authorize request's `redirect_uri` must be one the document lists; loopback URIs (`http://localhost`, `http://127.0.0.1`) match with the port ignored, as Claude Code uses an ephemeral port
**And** if the 15.1 production acceptance shows that a Claude surface does not use CIMD, Dynamic Client Registration is added behind its own switch, not by default

**Given** the authorize request from an allowed client with PKCE S256 and a `resource` equal to the MCP resource (RFC 8707)
**When** I am not signed in
**Then** I see TravelPlan's normal sign-in page and, after signing in, return to the authorization step
**When** I am signed in
**Then** I see a consent screen in my UI language naming the client, the host its redirect goes to, and what it may do ("Reisen lesen und bearbeiten, auf denen du planen darfst"), with *Erlauben* and *Ablehnen*
**And** when the client's only redirect URIs are loopback addresses, the screen adds a warning that a program on this computer will receive access
**And** consent is CSRF-protected and a fresh consent is required for every new authorization (no silent re-grant)

**Given** the code exchange
**Then** codes are single-use, expire after 60 s, are bound to client, redirect URI, PKCE challenge and resource, and a reused code revokes the tokens issued from it
**And** the access token lives 1 h and the refresh token 30 days, rotating on every use; the new refresh token is returned in the response that invalidates the old one
**And** a just-rotated refresh token presented again within 30 s answers `invalid_grant` without revoking anything (Claude refreshes proactively and can race itself); presented later, it revokes the whole token family
**And** `/token` accepts `application/x-www-form-urlencoded`, answers every invalid or expired grant with `invalid_grant`, and answers well within Claude's 10 s limit
**And** tokens are opaque random strings, stored only as SHA-256 hashes with user id, client id, scope, resource, expiry and last-used time

**Given** a valid bearer token
**Then** `/api/mcp` serves the MCP Streamable HTTP transport, stateless, with JSON responses, and accepts the token only if its audience is the MCP resource
**And** `GET /api/mcp` answers 405, and request bodies are limited to 2 MB through `bodyLimit.ts`
**And** the session cookie is never accepted on `/api/mcp`, and a bearer token is never accepted on any other route

**Given** the tool `whoami`
**Then** it returns my email and the number of trips I may plan, and nothing else

**Given** the test suite
**Then** it covers metadata (incl. no registration endpoint), a client ID from a host outside the allowlist refused without a fetch, a metadata document with a bad redirect, loopback redirects on any port, PKCE mismatch, code reuse, wrong resource, expired and revoked tokens, refresh rotation, a parallel refresh inside the grace window, reuse after it revoking the family, cookie refused on `/api/mcp`, bearer refused on a REST route, and `MCP_ENABLED` off

**Given** the production server
**When** the story is deployed (Tommy, manual)
**Then** Nginx passes `/.well-known/*` to the app, and TravelPlan added as a custom connector in claude.ai (web) and in Claude Code signs in, shows the consent screen, and `whoami` answers correctly in both

**Out of scope:** any trip data (15.2); the connections page (15.3); scopes finer than one.

### Story 15.2: Claude Knows the Trip

As someone planning with Claude,
I want Claude to read my trips, days, activities, stays, legs, bucket list, costs, links and documents,
So that its suggestions build on what is already planned instead of on what I retype.

**FRs covered:** FR53

**Depends on:** Story 15.1.

**Acceptance Criteria:**

**Given** the tool `list_trips`
**Then** it returns the trips where I am owner or contributor (id, name, start and end date, my role, number of days), and no trip where I am only a viewer

**Given** `get_trip(tripId)`
**Then** it returns name, dates, budget, the planned-cost total, and per day: id, date, index, the night's stay (name, status), the number of activities, plan warnings (FR47) and whether a stay is missing

**Given** `get_day(tripId, dayId or date)`
**Then** it returns the previous night's stay with check-out, the day's activities in order with id, title, description as plain text (from `contentJson`), mode (flexible/fixed), duration, computed from/to, place (label, lat, lng), link, cost (EUR and original currency/rate if any), payments, document and image ids with names, the travel legs between them (mode, duration, distance), the night's stay with all its fields, the day's warnings, and the KI/AI marker of each entry
**And** each entry carries its `updatedAt`, which write tools accept as an optimistic-concurrency check

**Given** `get_bucket_list(tripId)`
**Then** it returns the parked activities with the same fields as on a day, minus times and legs

**Given** any trip or day I cannot write, or that does not exist
**Then** the tool answers "not found"

**Given** the test suite
**Then** it covers a viewer-only trip being invisible in every read tool, an owner and a contributor reading, plain-text conversion of rich text, and the parked/day split

**Out of scope:** writing; file contents (15.7); AI suggestions (Epic 12).

### Story 15.3: Connected Apps

As an account holder,
I want to see which assistants are connected to my account and cut any of them off,
So that I stay in control before anything can write to my trips.

**FRs covered:** FR52 (see and revoke), NFR14

**Depends on:** Story 15.1.

**Acceptance Criteria:**

**Given** my account page
**Then** a section *Verbundene Apps* / *Connected apps* lists each connection: client name, redirect host, connected since, last used
**And** each has *Trennen* / *Disconnect*, with a confirmation, which revokes all its access and refresh tokens at once; the next tool call answers 401

**Given** I change my password, or my account is deleted
**Then** all my connector tokens are revoked

**Given** the token revocation endpoint (RFC 7009)
**Then** a client can revoke its own token

**Given** no connection exists
**Then** the section says so in one line and explains how to add TravelPlan as a connector, with the connector URL to copy

**Given** both dictionaries
**Then** every new string exists in `en.ts` and `de.ts`

**Out of scope:** admin view of other users' connections.

### Story 15.4: Claude Plans Activities, Marked and Undoable

As someone planning with Claude,
I want Claude to add, change, remove, reorder, park and schedule activities, and to see in the app what it did and take it back,
So that I can let it work and still trust my plan.

**FRs covered:** FR54 (activities), FR57

**Depends on:** Stories 15.2, 15.3; Architect review of *provenance* and *stored AI changes* (done 2026-10-29, Winston).

**Context:** receipts are client-held today, so an edit made through the connector would have no undo. This story stores the receipt of every connector write on the server and shows it on the day. It also adds the KI/AI provenance marker.

**Acceptance Criteria:**

**Given** the migration
**Then** activities, stays, travel legs, documents and images gain a nullable `aiChangedAt`, and a table `ai_changes` stores per connector write: id, trip, day (nullable), user, client, time, a one-line summary, the v3 receipt (nullable: a write the app cannot undo either, such as editing a parked activity, has none), and `undoneAt`
**And** `aiChangedAt` is part of the row snapshots in receipts, so undo restores the marker too; receipts issued to browsers before the deploy fail the strict parse and show "undo unavailable", as after Epic 14

**Given** the tools `create_activity`, `update_activity`, `delete_activity`, `move_activity` (earlier/later or to a position), `move_activity_to_day`, `park_activity`, `schedule_activity`
**Then** each calls the same repository function as the matching UI route, so the day is recomputed under FR42 exactly as in the app
**And** each takes plain text or simple Markdown for the description and stores it as the same rich-text JSON the editor writes
**And** a place given by name only is geocoded through the existing geocoder; coordinates given are used as they are
**And** `update_*` and `delete_*` accept the `updatedAt` read in 15.2 and refuse with "changed since you read it" on a mismatch, compared inside the write's transaction
**And** each sets `aiChangedAt` on the rows it targets (created or edited), not on activities only shifted by the recompute, and records one `ai_changes` entry with its receipt in the same transaction
**And** each returns the changed activity, the day's new order and times, the warnings, and the `ai_changes` id

**Given** the repository write functions
**Then** each takes a required `origin: "user" | "ai"` parameter with no default, so the compiler finds every caller; `"ai"` sets `aiChangedAt` on the targeted rows, `"user"` clears it (R4)

**Given** an entry with `aiChangedAt`
**Then** the day timeline, the bucket list and the dialogs show a small *KI* (de) / *AI* (en) badge on it

**Given** a day with connector changes not yet undone (from the last 14 days)
**Then** the day view shows a notice "KI hat diesen Tag geändert" / "AI changed this day", with each change's summary and time, newest first, and *Rückgängig* / *Undo* on each
**When** I choose *Rückgängig* (any owner or contributor of the trip may, not only the connected user)
**Then** `POST /api/trips/{id}/ai-changes/{changeId}/undo` applies the stored receipt through the undo core extracted from `day-plan-changes/undo` (stored receipts are trusted and carry no signature; client-held receipts keep theirs); on a stale receipt (409) the notice says that the day has changed since and the change can no longer be undone
**And** an undone change is marked `undoneAt` and leaves the notice
**And** a change without a receipt is listed without *Rückgängig*

**Given** the tools `list_ai_changes(tripId)` and `undo_ai_change(changeId)`
**Then** the assistant can see and undo its own changes under the same stale rule

**Given** `ai_changes` entries older than 14 days
**Then** they are deleted (no undo after that)

**Given** the test suite
**Then** it covers every tool as owner and contributor, a viewer-only trip answering not found, recompute parity with the UI route (same input gives the same day), marker set by the tool and cleared by a UI edit, undo from the app, undo by the tool, stale undo, and concurrency refusal

**Out of scope:** stays, legs, costs, links (15.6); files (15.7); bulk day plan (15.5).

### Story 15.5: Take Over the Day Plan

As someone who just planned tomorrow with Claude,
I want Claude to put the whole day into TravelPlan in one go,
So that the plan we agreed on is in the app in seconds and can be taken back in one step.

**FRs covered:** FR55

**Depends on:** Story 15.4.

**Acceptance Criteria:**

**Given** `apply_day_plan(tripId, dayId, mode: "append" | "replace", activities[], legs?)`
**Then** each activity carries title, description, flexible duration or fixed start with end or duration, place, link and cost; legs carry a transport mode from the app's `TravelTransportType` between consecutive activities
**And** in `append` the activities follow the day's last activity; in `replace` the day's existing activities and their legs are deleted first, in the same transaction
**And** missing leg durations and distances are computed as the app computes them (route preview), falling back to no duration if routing fails
**And** the day is recomputed once under FR42; the whole call is one `ai_changes` entry with a new receipt kind `dayPlanApplied` (the created activities and legs, plus in `replace` the deleted activities and legs as full snapshots), undone in one step
**And** every created row carries the KI/AI marker

**Given** a plan that does not fit (fixed overlaps, past midnight)
**Then** it is saved anyway and the tool returns the FR47 warnings, as the app would

**Given** invalid input (more than 50 activities, a fixed time without duration or end, an unknown mode)
**Then** nothing is written and the tool says which entry is wrong

**Given** the test suite
**Then** it covers append, replace with undo restoring the old day exactly, legs computed, a routing failure, warnings, and a rejected entry leaving the day untouched

**Out of scope:** applying to several days in one call (Claude calls the tool once per day).

### Story 15.6: Stays, Legs, Costs and Links

As someone planning with Claude,
I want Claude to also set the night's stay, the travel legs, costs and links,
So that a planned day is complete and the budget is right.

**FRs covered:** FR54 (stays, legs, costs, links)

**Depends on:** Story 15.4.

**Acceptance Criteria:**

**Given** `set_stay` (create or update) and `delete_stay`
**Then** they write the night's stay with name, status (planned/booked), check-in, check-out, place, link, cost and notes through the accommodation repository; a check-out change recomputes the next day as in the app (receipt included)

**Given** `create_leg`, `update_leg`, `delete_leg`
**Then** they write travel legs between two consecutive entries of a day through the travel-segment repository and recompute the day

**Given** a cost on an activity or stay
**Then** it can be given in EUR or in a foreign currency, converted at the ECB rate exactly as FR41 does, keeping amount, currency and rate; payments can be added, changed and removed as in the dialogs

**Given** every write here
**Then** it follows the 15.4 rules: KI/AI marker, one `ai_changes` entry, undo, `updatedAt` check, not found for non-writable trips
**And** stay writes use new receipt kinds `stayCreated`, `stayUpdated` (full previous row with payments) and `stayDeleted` (with its images and documents); legs and costs use the existing kinds

**Given** the test suite
**Then** it covers each tool, the next-day recompute on check-out change with undo, foreign currency conversion and an ECB failure answering with a clear error and writing nothing

**Out of scope:** trip budget, trip name and dates (R7); day image and hero image.

### Story 15.7: Documents and Images

As someone planning with Claude,
I want Claude to read my tickets and to attach new ones and pictures to the right activity or stay,
So that the documents end up where the day packet and the day email find them.

**FRs covered:** FR56

**Depends on:** Story 15.4.

**Acceptance Criteria:**

**Given** `get_file(tripId, fileId)`
**Then** it returns the document or image as an MCP embedded resource (MIME type and base64) up to 10 MB, and metadata only above that
**And** media access follows the same managed-file rule as the app (no path outside the trip's folder)

**Given** `attach_file(target: activity | stay, id, fileName, …)` with **either** `contentBase64` **or** `url`
**Then** the file type must be PDF, JPEG, PNG or WebP, decided by the file's content, not its name or the server's header
**And** inline content is limited to **1 MB decoded**, a URL download to **10 MB** (= import document limit)
**And** the 10-documents-per-entry limit and the file-name sanitisation of the app apply
**And** documents go to the same folders as UI uploads, so the packet (FR40) and the day email (FR51) include them
**And** images are attached as activity or stay images, with the same processing as UI uploads

**Given** a URL download
**Then** the guarded fetcher from 15.1 is used: only `https` on port 443, and the resolved address must not be loopback, private, link-local, unique-local, IPv4-mapped IPv6 or otherwise non-public, checked after DNS resolution and on every redirect (at most 3), with the checked IP pinned for the connection so DNS rebinding cannot redirect it
**And** the download stops at the size limit and after 15 s; cookies and credentials are never sent
**And** failures answer with a short reason and write nothing

**Given** `delete_file`
**Then** it removes the document or image row as the dialog does; the file stays on disk while its `ai_changes` entry (receipt kind `fileDeleted`) can be undone and is removed when the entry expires
**And** an attach is recorded as `fileAttached`; its undo deletes the row and the file

**Given** every write here
**Then** it follows the 15.4 rules (marker, `ai_changes`, not found for non-writable trips)

**Given** the test suite
**Then** it covers inline and URL upload, a too-large file, a wrong type with a PDF name, SSRF to `127.0.0.1`, `10.x`, `169.254.169.254` and a redirect to a private address, the per-entry limit, and the packet including an uploaded document

**Given** the production server
**When** deployed (Tommy, manual)
**Then** a ticket attached through Claude by URL appears on the activity with the KI badge and is part of the day packet

**Out of scope:** day images and trip hero images; OCR or reading ticket contents server-side.

### Story 15.8: Signed Download Links for Images and Documents

*Added 2026-10-31 (Tommy), from a request that came up while a client built a travel book from a trip.*

As someone who lets an AI client build something from a trip (a travel book),
I want every image and document the connector lists to come with a short-lived download link,
So that the client can fetch the files over HTTPS like any other file instead of only as embedded resources.

**Depends on:** Story 15.7.

**Acceptance Criteria:**

**Given** a public route `GET /f/{fileId}?w=&exp=&sig=`
**Then** `sig` is HMAC-SHA256 over `fileId|w|exp` with `FILE_LINK_SECRET`, compared in constant time; a wrong signature, an expired `exp` or a `w` outside 800, 1600, 2400 answers 403 without detail, an unknown file 404
**And** images are auto-oriented, scaled down only (never up) to `w`, re-encoded as JPEG or WebP and always stripped of metadata (EXIF, GPS), also without `w`; documents are streamed unchanged
**And** the response has the right `Content-Type`, `Cache-Control: private, max-age` up to `exp`, `nosniff`, and the route reaches nothing but the file the link names
**And** the route is rate-limited per IP

**Given** `get_day`, `get_bucket_list` and `get_file`
**Then** every image carries `downloadUrl` (`w=1600`), `width` and `height` (original pixels), every document `downloadUrl`; links live `FILE_LINK_TTL_SECONDS` (default 15 minutes)
**And** the tool descriptions say the link is short-lived, works without login, and has `w` fixed by its signature, so another size needs a new read

**Given** `MCP_ENABLED=true` in production
**Then** the server refuses to start without a `FILE_LINK_SECRET` of at least 32 bytes; the secret is never committed

**Given** the production server
**When** deployed (Tommy, manual)
**Then** a `downloadUrl` from `get_day` downloads with plain `curl`, without cookies or token, as an image at most 1600 px wide without EXIF, and answers 403 once expired

**Out of scope:** `caption` and `isCover` per image (deferred); permanent public URLs.

### Story 15.9: The Day's Own Note and Picture

*Added 2026-10-31 (Tommy), from user requests. Reverses, for the day picture, the "day image" line in the Out of scope of Stories 15.6 and 15.7.*

As someone planning with Claude,
I want Claude to read and change the day's own note and picture,
So that a day Claude planned also has its one-line summary and its picture without me opening the day details.

**FRs covered:** FR53, FR54, FR56 (day note and day picture, amended 2026-10-31), FR57

**Depends on:** Stories 15.4, 15.7, 15.8.

**Acceptance Criteria:**

**Given** `get_day`
**Then** it also returns the day's `note` (or null) and its `image` (or null) with `downloadUrl` (`w=1600`), `width` and `height` as in 15.8, and the day's `updatedAt`
**And** `get_trip` returns per day whether it has a note and a picture (`hasNote`, `hasImage`), not their content

**Given** `update_day(tripId, dayId, note, updatedAt)`
**Then** it sets the note (trimmed, at most 280 characters, empty or null clears it) under the same validation as the Tagesdetails dialog
**And** a stale `updatedAt` answers "Day changed since you read it; read the day again" and writes nothing
**And** it changes nothing else on the day, and in particular never touches the day picture

**Given** `attach_file(target: "day", id: dayId, …)` with `contentBase64` or `url`
**Then** only JPEG, PNG or WebP is accepted, decided by content; a PDF answers that day pictures must be images
**And** the 15.7 limits and the URL download rules (https only, public addresses after DNS and on every redirect, at most 3 redirects, 15 s, no credentials) apply unchanged
**And** the picture goes through the same processing and the same storage path as an upload in the Tagesdetails dialog
**And** if the day already has a picture, it is replaced; the old file is kept for undo (DW-187 rule) and never deleted while the day still points at it (Story 8.4)

**Given** `delete_file` with the day picture's id
**Then** it removes the picture as the dialog does, kept for undo

**Given** every write here
**Then** it follows the 15.4 rules: one `ai_changes` entry tied to the day, undoable from the app and through `undo_ai_change` unless the day changed since, *not found* for trips the user cannot write
**And** `trip_days.ai_changed_at` is set by a connector write and cleared by an app write to the note or picture, and the Tagesdetails section of the day view shows the KI/AI marker while it is set **[default; FR57]**
**And** the change is listed in the day view's AI-changes notice like any other

**Given** the test suite
**Then** it covers reading note and picture, setting and clearing the note, a stale `updatedAt`, a first picture, a replaced picture with undo restoring the old one, a PDF refused, a picture removed and undone, the marker set and cleared, and a view-only trip answering *not found*

**Given** the production server
**When** deployed (Tommy, manual)
**Then** a day picture set by Claude from a URL appears in the day view with the KI badge, and undo in the app brings back the previous picture

**Out of scope:** the trip's hero picture (trip-level, R7 spirit) **[default]**; several pictures per day; changing the day's date.

### Story 15.10: The Trip Route at a Glance

*Added 2026-10-31 (Tommy), from a request by a connected Claude client.*

As an AI client looking at a whole trip (to draw its map or judge each day's travel),
I want one compact read of where each day goes and how,
So that I do not have to read every day in full and fill my context with texts, costs and files.

**FRs covered:** FR53 (no new FR; a compact read of data already covered)

**Depends on:** Story 15.2.

**Acceptance Criteria:**

**Given** `get_trip_route(tripId)`, read-only
**Then** it returns per day in order: `date` (YYYY-MM-DD), `dayIndex`, `stay` (`name`, `lat`, `lng`, or null if there is no stay or it has no position)
**And** `legs`: per transport mode present that day (`car`, `ship`, `flight`, `train`, `bus`, `walking`, `cycling`; lower case as in 15.2) the `count`, the sum of `distanceKm` (null if no leg of that mode has one) and the sum of `durationMinutes`
**And** `path`: the day's stops in plan order (last night's stay → activities that have a place → tonight's stay) as sections `{ mode, points: [[lat, lng], …] }`, where a section's mode is the leg drawn between those stops, or null where no leg is drawn
**And** stops without a position are skipped and counted per day in `missingPositions`

**Given** the legs counted
**Then** only drawn legs count (the same `selectDrawnTravelSegments` rule as FR50 and 15.2), so the per-mode totals summed over the trip match the trip overview's planned distance

**Given** the answer
**Then** it contains no texts (no titles, descriptions or notes), no costs, no links, no images and no documents; coordinates are rounded to 5 decimals
**And** it makes no call to any routing service; the description tells the model the path connects stops in straight lines, not along roads

**Given** a trip of 60 days with 10 stops per day
**Then** the answer stays below 60 KB and the tool answers from the database in one read pass (no query per day) **[default]**

**Given** every call
**Then** it follows the shared rules (access check, *not found* for trips the user cannot write, rate limit, logging)

**Given** the test suite
**Then** it covers an empty trip, a day without stay, a ferry day giving a `ship` section, an undrawn leg left out of the totals, a stop without position, trip totals equal to `summarizeTripTravel`, and no text fields in the answer

**Out of scope:** road geometry (option C, a future story if needed); live routing; elevation.

## Epic 16: The Packing List

The travellers keep one shared packing list on the trip. They tick it off while packing, and each day shows what to take along that morning. Items found missing on a day go straight onto the list, and the connected assistant works on the same list.

**Rulings (Tommy, 2026-11-08):** one shared list per trip; free categories with suggestions, no tags (reversed later the same day, see below), no quantities; only the trip list has a checkbox; the day's list is information only; one item, many days; removing from a day only unlinks; deleting from the trip list removes it from every day after a confirmation; contributors can do everything; the day list goes into the day email; connector read/add/tick off/delete/link, marked KI and undoable; copying from any other TravelPlan trip; no file import or export, no per-person lists, no templates, no in-app AI suggestions. See `sprint-change-proposal-2026-11-08-packing-list.md`.

**Amended rulings (Tommy, 2026-11-08, later the same day):** items can carry **free tags** after all, several per item, for things still to do before packing ("Kaufen", "Reparieren", "Aufladen", "Zoll anmelden", and whatever else comes up). **"Nicht nötig" is a fixed item state, not a tag**: one master list is carried from trip to trip (the summer trip's swimwear stays on the winter trip's list without counting there). Tags show on the day list and in the day email. Ticking an item packed does not remove its tags. Copying from another trip carries the tags and resets "Nicht nötig". Two stories, 16.7 (Nicht nötig) and 16.8 (Tags), sequenced after 16.4 and before 16.5. Still no quantities, no per-person lists.

**Shared rules for every story in this epic:**
- Writes go through `packingListRepo`, never Prisma directly, and re-check access per trip: owner and contributor write, viewer reads (FR30, FR32).
- An item's name is trimmed, 1–80 characters, and unique per trip ignoring case. A second "Taucherbrille" resolves to the existing item.
- A category is free text, trimmed, at most 40 characters, optional. An item without a category is shown under "Sonstiges" (de) / "Other" (en). Suggested categories (localized, not stored as a fixed list): Kleidung/Clothing, Technik/Electronics, Hygiene/Toiletries, Dokumente/Documents, Medikamente/Medication, Sonstiges/Other, plus every category already used on the trip.
- Categories are sorted alphabetically, with "Other" last. Items within a category are sorted alphabetically. A packed item stays in place and is shown ticked and struck through.
- All UI text exists in German and English.

### Story 16.1: The Trip's Packing List

As a traveller packing for a trip,
I want one shared packing list on the trip, grouped by category, that I can extend and tick off,
So that we can collect items while planning and see while packing what is already in the suitcase.

**FRs covered:** FR58, FR33 (export carries the list)

**Acceptance Criteria:**

**Given** a trip
**Then** the trip overview shows a "Packliste" / "Packing list" entry with the progress ("18 von 30 eingepackt" / "18 of 30 packed"), and it opens the trip's packing list page
**And** a trip without items shows the entry with "Noch leer" / "Empty yet"

**Given** the packing list page as owner or contributor
**Then** I can add an item with a name and an optional category (category input offers the suggestions from the shared rules)
**And** adding a name that already exists (ignoring case) does not create a second item but highlights the existing one
**And** I can rename an item, change its category, and tick or untick it as packed in one tap
**And** I can delete an item. If it is linked to one or more days, a confirmation names how many days it disappears from ("Auch an 3 Tagen entfernen?" / "Also removed from 3 days?")

**Given** the page
**Then** items are grouped by category with a per-category count ("Technik 4/7")
**And** a filter shows "Alle" / "All" or "Noch offen" / "Not packed yet", remembered per viewer in the browser
**And** the page works one-handed at phone width (tick targets at least 44 px)

**Given** a viewer
**Then** they see the list and its progress, read-only, with no add, edit, tick or delete controls

**Given** the backup export (v2 archive)
**Then** `trip.json` carries `packingItems` (name, category, packed, the day indexes it is linked to)
**And** importing an archive restores them. An archive without `packingItems` still imports.

**Given** the test suite
**Then** it covers add, duplicate name, rename onto an existing name (refused), category change, tick and untick, delete with and without day links, viewer read-only, empty state, and export/import round trip

**Out of scope:** day links (16.2); copying from another trip (16.5); per-person lists, quantities, tags, templates.

### Story 16.2: What the Day Needs

As a traveller on the morning of a day,
I want the day to show what we should take along, and to add things I notice are missing,
So that we don't leave the swimwear behind on the beach day, and the trip list fills up over the days.

**FRs covered:** FR59

**Depends on:** Story 16.1.

**Acceptance Criteria:**

**Given** the day view
**Then** a "Mitnehmen" / "Take along" section lists the items linked to that day, grouped by category, as information only (no checkbox)
**And** each item shows whether it is packed on the trip list (a small packed mark) so a missing item stands out **[default]**
**And** a day without items shows the section collapsed with an "Hinzufügen" / "Add" action for planners, and nothing for viewers

**Given** "Add" on a day, as owner or contributor
**Then** a picker searches the trip's packing list. Picking an item links it to the day.
**And** typing a name that does not exist offers "„Taucherbrille“ neu anlegen" / "Create 'Snorkel mask'" with an optional category. The new item lands on the trip list unpacked and is linked to the day.
**And** typing an existing name (ignoring case) links the existing item, never a duplicate

**Given** "Remove from this day" on an item in the day section
**Then** only the link to this day is removed; the item stays on the trip list and on other days
**And** no confirmation is asked (it can be re-added in one step)

**Given** the trip's packing list page
**Then** each item shows the days it is linked to (short dates) **[default]**

**Given** the trip loses days (re-dated shorter)
**Then** links to the removed days disappear and the items stay

**Given** the test suite
**Then** it covers linking an existing item, creating from the day, duplicate name linking the existing item, unlinking, an item on several days, deleting from the trip list removing every link, a removed day, and viewer read-only

**Out of scope:** a per-day checkbox; linking items to activities instead of days.

### Story 16.3: Take-Along in the Day Email

As a traveller who reads the day offline in my mail app,
I want the day's take-along list in the day email,
So that I see it in the morning without opening the app.

**FRs covered:** FR51 (amended)

**Depends on:** Story 16.2.

**Acceptance Criteria:**

**Given** a day with linked packing items
**When** the day email is built (HTML and text)
**Then** it contains a "Mitnehmen" / "Take along" section after the day's plan, grouped by category, in the email's UI language
**And** a day without items has no such section (no empty heading)

**Given** the test suite
**Then** it covers both languages, HTML and text, a day without items, and HTML escaping of item names and categories

**Out of scope:** a separate packing email; the trip list in the email.

### Story 16.4: The Packing List through the Connector

As someone planning with Claude,
I want Claude to read, add, tick off, delete and link packing items,
So that Claude can draft the list from the trip's activities, places and season, and keep it current with me.

**FRs covered:** FR53, FR54 (packing list, amended 2026-11-08), FR57

**Depends on:** Stories 16.1, 16.2, 15.4.

**Acceptance Criteria:**

**Given** `get_packing_list(tripId, dayId?)`, read-only
**Then** without `dayId` it returns every item: `id`, `name`, `category` (or null), `packed`, `dayIds`, `updatedAt`, `aiChanged`; with `dayId` only the items linked to that day
**And** `get_trip` gains `packing: { total, packed }`, and `get_day` gains `packingItems` (id, name, category, packed)

**Given** `add_packing_items(tripId, items: [{ name, category? }], dayId?)` with 1–50 items
**Then** each name that exists (ignoring case) resolves to the existing item and is not duplicated; new names create unpacked items
**And** with `dayId` every resolved item is linked to that day
**And** the answer lists per input which item it resolved to and whether it was created or existed

**Given** `update_packing_item(tripId, itemId, updatedAt, name?, category?, packed?, addDayIds?, removeDayIds?)`
**Then** it changes only the given fields, under the shared rules (a rename onto an existing name is refused)
**And** a stale `updatedAt` answers "Packing item changed since you read it; read the list again" and writes nothing

**Given** `delete_packing_item(tripId, itemId)`
**Then** it deletes the item and every day link (the confirmation of the UI is the model's job; the description says it removes the item from every day)

**Given** every write here
**Then** it follows the 15.4 rules: one `ai_changes` entry (`tripDayId` null, or the day for a day-scoped add), *not found* for trips the user cannot write, the shared rate limit
**And** `packing_items.ai_changed_at` is set by a connector write and cleared by an app write, and the item shows the KI/AI badge while it is set
**And** every write is undoable through `undo_ai_change` and from the app, unless the item changed since, with a packing receipt (the items' prior state and day links) **[default; FR57]**
**And** the packing list page shows the AI-changes notice for packing changes (list, undo, OK), in the style of the day view's notice **[default]**

**Given** the test suite
**Then** it covers reading the whole list and a day's list, a batch add with an existing name, a day-scoped add, tick, rename refused on a duplicate, link and unlink days, delete, a stale `updatedAt`, undo of each write, badge set and cleared, and a view-only trip answering *not found*

**Given** the production server
**When** deployed (Tommy, manual)
**Then** "Make a packing list for this trip and put the beach things on the beach days" in Claude produces items with KI badges, linked to the right days, and undo in the app removes them

**Out of scope:** an in-app AI suggestion feature; copying between trips as a dedicated tool (the assistant reads one list and adds to the other).

### Story 16.5: Copy from Another Trip

As a traveller starting a new trip,
I want to take over items from another trip's packing list,
So that I don't type the swimwear and chargers again for every trip.

**FRs covered:** FR60 (amended 2026-11-08)

**Depends on:** Story 16.1; Stories 16.7 and 16.8 (sequenced after both, so the copy carries their fields from the start).

**Acceptance Criteria:**

**Given** the packing list page as owner or contributor
**When** I choose "Aus anderer Reise übernehmen" / "Copy from another trip"
**Then** I can choose any other trip I can see (owner, contributor or viewer), newest first, showing name and dates
**And** I see that trip's items grouped by category, all preselected, with select all / none per category

**When** I confirm
**Then** the selected items are added unpacked, with their category and tags and without day links
**And** they arrive as needed, even if they were "Nicht nötig" on the source trip (the summer trip's swimwear is needed again next summer); the source trip's not-needed items are listed and preselected like all others **[default]**
**And** names that already exist on this trip (ignoring case) are skipped, and the result says how many were added and how many already existed
**And** the source trip is never changed

**Given** the test suite
**Then** it covers copying all, a partial selection, duplicates skipped, categories and tags kept, packed state, "Nicht nötig" and day links not copied, a viewer-only source trip allowed, and a source trip the user cannot see refused

**Out of scope:** file import and export (handled by the assistant through the connector); saved templates.

### Story 16.6: My Part of the List

As a traveller who splits the packing with the others by area (one takes Technik, the other Kleidung),
I want to narrow the trip's packing list to my categories,
So that a long list shows only what I am responsible for, and "Noch offen" tells me what is left for me.

**FRs covered:** FR58 (category filter, amended 2026-11-08)

**Depends on:** Story 16.1. **Sequenced** directly after 16.2, before 16.3. Added 2026-11-08 at Tommy's request.

**Acceptance Criteria:**

**Given** the packing list page with items in two or more categories
**Then** a row of category chips sits next to the existing "Alle" / "Noch offen" filter: one chip per category group on the list (same groups, labels and order as the list itself, including "Sonstiges" / "Other" for items without a category)
**And** with no chip selected, every category is shown (today's behaviour)
**And** tapping a chip toggles it, so several categories can be selected at once; only the groups of the selected categories are shown
**And** a "Alle Kategorien" / "All categories" action clears the selection
**And** the chips scroll horizontally at phone width instead of wrapping into several rows, and tap targets are at least 44 px
**And** with only one category group on the list, no chips are shown

**Given** a category selection and the "Noch offen" filter
**Then** both apply together (selected categories AND not packed)
**And** when nothing is left to show, the existing "all packed" message reads for the selection ("In deiner Auswahl ist alles eingepackt" / "Everything in your selection is packed")

**Given** a category selection
**Then** the trip-wide progress in the header stays as it is, and a second line shows the progress of the selection ("Auswahl: 3 von 7 eingepackt" / "Selection: 3 of 7 packed") **[default]**

**Given** the selection
**Then** it is remembered per viewer in the browser, per trip (each trip has its own categories), with guarded storage access like the existing filter
**And** a remembered category that no longer exists on the list is ignored; if none of the remembered ones exists, all categories are shown
**And** matching ignores case, like the grouping (`groupPackingItems` group keys)

**Given** exactly one category is selected, as owner or contributor
**Then** the add form's category is prefilled with it (it can be changed) **[default]**
**And** an item added or recategorized into a category outside the selection stays visible for now, without changing the remembered selection, as the existing filter already does for a packed item **[default]**

**Given** a viewer
**Then** they can use the category filter too (it changes nothing on the list)

**Given** the test suite
**Then** it covers no selection, one and several categories, the "Other" group, combination with "Noch offen", the selection's progress line, the remembered selection per trip including a vanished category, a single category hiding the chips, the add-form prefill, the added-outside-the-selection case, and a viewer using the filter

**Out of scope:** a per-person assignment of categories or items ("who packs what" stays out, as ruled for Epic 16); a category filter on the day's "Take along" section (it is short); filtering in the day email or the connector.

### Story 16.7: Not Needed This Time

As a traveller who keeps one packing list going from trip to trip,
I want to mark an item as not needed on this trip without deleting it,
So that the summer swimwear stays on the list for later but doesn't clutter "Noch offen" or the progress of the winter trip.

**FRs covered:** FR58 (not needed, amended 2026-11-08), FR53, FR54 (connector), FR57

**Depends on:** Stories 16.1, 16.2, 16.4. **Sequenced** after 16.4, before 16.8 and 16.5. Added 2026-11-08 at Tommy's request.

**Acceptance Criteria:**

**Given** an item on the trip's packing list, as owner or contributor
**Then** I can mark it "Diesmal nicht nötig" / "Not needed this time", and mark a not-needed item "Doch nötig" / "Needed after all"
**And** an item is in exactly one of three states: open, packed, not needed. Marking a packed item not needed unticks it; marking it needed again returns it as open **[default]**

**Given** not-needed items on the list
**Then** they are shown after all categories in a collapsed section "Nicht nötig (4)" / "Not needed (4)", grouped by category inside, greyed out, without a checkbox **[default]**
**And** they count neither in the progress ("18 von 30 eingepackt" counts needed items only, on the page and on the trip overview entry), nor in the per-category counts, nor in 16.6's selection progress
**And** the "Noch offen" filter does not show them; the category filter (16.6) applies to the section as well
**And** when every item on the list is not needed, the overview entry shows "0 von 0 eingepackt · 4 nicht nötig" / "0 of 0 packed · 4 not needed" instead of "Noch leer" / "Empty yet" **[default]**

**Given** an item linked to one or more days
**When** I mark it not needed
**Then** a confirmation names how many days it disappears from ("Von 3 Tagen entfernen?" / "Remove from 3 days?"), and confirming removes those day links **[default]**

**Given** a day's "Add" picker (16.2)
**Then** it does not offer not-needed items in the search results
**And** typing the exact name of a not-needed item (ignoring case) offers "„Badehose“ wieder als nötig markieren und hinzufügen" / "Mark 'Swimwear' needed and add", never a duplicate **[default]**

**Given** adding an item on the trip list with the name of a not-needed item
**Then** the not-needed section opens and the existing item is highlighted, as for any existing name (16.1)

**Given** a viewer
**Then** they see the not-needed section read-only, without the marking actions

**Given** the backup export (v2 archive)
**Then** each item in `packingItems` carries `notNeeded`; an archive without it imports with `notNeeded: false`

**Given** the connector (16.4)
**Then** `get_packing_list` returns `notNeeded` per item, `get_trip`'s `packing` gains `notNeeded` (and `total`/`packed` count needed items only), `get_day` is unchanged (not-needed items are never linked)
**And** `update_packing_item` accepts `notNeeded`, under the same rules (marking a linked item not needed removes its day links; the tool description says so), and linking a not-needed item to a day is refused with "Item is marked not needed; set notNeeded false first"
**And** the change is marked KI and undoable with the packing receipt, which restores the prior state and the removed day links

**Given** the test suite
**Then** it covers marking and unmarking, a packed item becoming not needed, progress and counts excluding not-needed items on the page and the overview entry, the "Noch offen" and category filters, the collapsed section, removal of day links after confirmation, the day picker hiding the item and the exact-name re-add, viewer read-only, export/import with and without the field, and the connector read, write, refused link and undo

**Out of scope:** a reason or note for "not needed"; automatic suggestions of what isn't needed (Claude does that through the connector); hiding not-needed items in the day email (they are never linked to a day).

### Story 16.8: Tags on Packing Items

As a traveller preparing the trip,
I want to put tags like "Kaufen", "Reparieren", "Aufladen" or "Zoll anmelden" on packing items, and filter by them,
So that one tap shows me everything I still have to buy, or charge, before I can pack it.

**FRs covered:** FR58 (tags, amended 2026-11-08), FR59 (tags shown on the day), FR51 (tags in the day email), FR53, FR54 (connector), FR57

**Depends on:** Stories 16.1, 16.2, 16.3, 16.4, 16.6, 16.7. **Sequenced** after 16.7, before 16.5. Added 2026-11-08 at Tommy's request.

**Tag rules:**
- A tag is free text, trimmed, 1–30 characters. An item carries 0 to 10 tags **[default]**, unique per item ignoring case.
- Tags are matched ignoring case across the trip; the first spelling used on the trip is shown (like category groups) **[default]**.
- Suggested tags (localized, not stored as a fixed list): Kaufen/Buy, Reparieren/Repair, Aufladen/Charge, Zoll anmelden/Declare at customs, plus every tag already used on the trip.
- Ticking an item packed, or marking it not needed, keeps its tags; tags are removed by hand only.

**Acceptance Criteria:**

**Given** the packing list page, as owner or contributor
**Then** the add form and the item's edit take tags (several, with the suggestions above; Enter or comma adds one)
**And** each tag on an item can be removed in one tap from the item's edit

**Given** items with tags
**Then** each item shows its tags as small chips after its name, in the soft `badge-pill` variant, on the trip list, in the not-needed section and in the day's "Take along" section (16.2)
**And** the chips wrap below the name at phone width rather than truncating it

**Given** at least one tag on the trip
**Then** a row of tag chips appears below 16.6's category chips (or alone, if there is only one category group), one per tag on the trip, sorted alphabetically, with the same toggling, horizontal scrolling, 44 px targets and "Alle Tags" / "All tags" reset
**And** with several tags selected, an item with any of them is shown; tags combine with the category selection and "Noch offen" (selected categories AND any selected tag AND not packed)
**And** the selection progress line (16.6) and the "all packed" message apply to the combined selection
**And** the tag selection is remembered per viewer in the browser, per trip, like the category selection; vanished tags are ignored
**And** with exactly one tag selected, the add form prefills it **[default]**

**Given** the day email (16.3)
**Then** each take-along item shows its tags after the name ("Powerbank (Aufladen)"), in HTML and text, escaped

**Given** a viewer
**Then** they see the tags and can use the tag filter, without editing controls

**Given** the backup export (v2 archive)
**Then** each item in `packingItems` carries `tags` (array of strings); an archive without it imports with no tags

**Given** the connector (16.4)
**Then** `get_packing_list` and `get_day`'s `packingItems` return `tags` per item
**And** `add_packing_items` accepts `tags` per item; a name that resolves to an existing item adds the given tags to it **[default]**
**And** `update_packing_item` accepts `addTags` and `removeTags` (like `addDayIds`/`removeDayIds`), under the tag rules
**And** each change is marked KI and undoable with the packing receipt, which restores the prior tags

**Given** the test suite
**Then** it covers adding and removing tags, the limits and the case-insensitive uniqueness, suggestions from the trip, chips on the trip list, the not-needed section and the day section, the tag filter alone and combined with categories and "Noch offen", the remembered selection including a vanished tag, the add-form prefill, the day email in both languages, viewer read-only, export/import with and without tags, and the connector read, add, update and undo

**Out of scope:** renaming or deleting a tag across the whole trip in one step; tag colours; tag filters in the day section, the day email or the connector; automatic tags (e.g. "Kaufen" removed when packed).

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

**Note (2026-12-19):** The AC "offers to switch to live data and does not reload by itself" is replaced by Story 17.3.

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

**Note (2026-12-19):** On iPhone and iPad, the way a document opens is replaced by Story 17.5.

### Story 17.3: Back to Live Data by Itself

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


### Story 17.4: Start on Today's Day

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


### Story 17.5: Documents Open in the App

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
