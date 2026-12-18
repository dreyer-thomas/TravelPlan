# Deferred Work

### DW-1: Map points missing location data create direct-line shortcuts in Google Maps URL

origin: migrated from legacy ledger ("Deferred from: fix-68-print-navigation (2026-05-03)"), 2026-08-01
location: `TripDayPrintDocument.tsx`
reason: Items without coordinates are simply omitted from the generated route, so the Google Maps link draws a direct line past them with no indication anything is missing. `map.missingLocations` is already available in the payload but is not surfaced near the link — consider adding a "(X locations not shown)" note when `missingLocations.length > 0`.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-print-day-sheet-fixes

### DW-2: Test coverage gap: travel segment route label suppression when adjacent planItem has no title and empty content

origin: migrated from legacy ledger ("Deferred from: fix-68-print-navigation (2026-05-03)"), 2026-08-01
location: `tripDayPrintDocument.test.tsx`
reason: `getEntryDisplayName` correctly returns null for a plan item that has no title and empty content, which suppresses the travel-segment route label, but this exact case has no test pinning the behaviour.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-print-day-sheet-fixes

### DW-3: 21 `react-hooks/set-state-in-effect` sites newly enforced as errors by the `eslint-config-next` 16.2.x bump

origin: migrated from legacy ledger ("Deferred from: npm-audit-zero-vuln-gate (2026-07-27)"), 2026-08-01
location: 12 files, concentrated in `TripDayView.tsx` — also `HeaderMenu.tsx`, `TripAccommodationDialog.tsx`, `TripDayMapFullPage.tsx`, `TripDayPlanDialog.tsx`, `TripDayPrintPage.tsx`, `TripDayTravelSegmentDialog.tsx`, `TripImportDialog.tsx`, `TripOverviewMapFullPage.tsx`, `TripShareDialog.tsx`, `TripTimeline.tsx`, `TripsDashboard.tsx`
reason: Was 22 sites across 13 files; the 22nd went away with `TripFeedbackPanel.tsx` in Story 5.9. Most are already-guarded async-fetch patterns (`cancelled` flag) that the new rule flags regardless of the guard; a few (e.g. `TripDayPlanDialog.tsx:301`, ~15 setters resetting on dialog open) are genuine reset-on-open anti-patterns needing a `key`-based remount or render-time derivation. Downgraded to `"warn"` in `eslint.config.mjs` scoped to exactly these 12 files (not a blanket downgrade — new code elsewhere still fails at `error`), so it needs its own scoped story, particularly for `TripDayView.tsx` given its size and centrality. Note: a sibling finding, `react-hooks/immutability` at `TripDayView.tsx:682`, was originally grouped with these but turned out to be a real stale-closure bug rather than a false positive and was fixed directly as part of that change instead of deferred.
status: done 2026-08-08
resolution: resolved by sweep bundle dw-react-hooks-effect-hygiene
decision: 2026-08-01 Fix only the genuine reset-on-open sites, keep the scoped warn for the guarded fetches — Refactor only the sites where the rule is reporting a real bug: the reset-on-open cluster in `TripDayPlanDialog.tsx` (~15 setters around `:301`) and any sibling dialog with the same shape, using a `key`-based remount or render-time derivation rather than an effect. Leave the already-guarded async-fetch effects (`cancelled` flag) as they are and keep `eslint.config.mjs`'s scoped `"warn"` for the files that still hold them, narrowing the `files:` list to exactly those that remain. Record in the config comment that the remaining warnings are known false positives for a guarded-fetch pattern, so the next reader does not re-derive it.
decision: 2026-08-01 Fix only the genuine reset-on-open sites, keep the scoped warn for the guarded fetches — Refactor only the sites where the rule is reporting a real bug: the reset-on-open cluster in `TripDayPlanDialog.tsx` (~15 setters around `:301`) and any sibling dialog with the same shape, using a `key`-based remount or render-time derivation rather than an effect. Leave the already-guarded async-fetch effects (`cancelled` flag) as they are and keep `eslint.config.mjs`'s scoped `"warn"` for the files that still hold them, narrowing the `files:` list to exactly those that remain. Record in the config comment that the remaining warnings are known false positives for a guarded-fetch pattern, so the next reader does not re-derive it.

### DW-4: `brace-expansion`/`minimatch@3.1.5` npm audit finding cannot be fixed without breaking the lint toolchain

origin: migrated from legacy ledger ("Deferred from: npm-audit-zero-vuln-gate (2026-07-27)"), 2026-08-01
location: `travelplan/package.json`
reason: GHSA-mh99-v99m-4gvg (high, DoS) is required directly by ESLint 9 core (`@eslint/config-array`, `@eslint/eslintrc`) and by `eslint-config-next`'s bundled `eslint-plugin-react`/`-import`/`-jsx-a11y`, and no patched 1.x release of `brace-expansion` exists for this CVE. Three fixes were tried and all failed: ESLint 9 to 10 breaks (bundled `eslint-plugin-react` uses an API ESLint 10 removed), forcing `brace-expansion` to v5 crashes ESLint's glob matcher, and forcing `minimatch` to v9 does not crash but silently changes ignore-pattern matching and surfaces false-positive lint errors. devDependency-only, never ships, and requires attacker-controlled glob input to trigger, so it is unexploitable in this repo; `npm audit --omit=dev` is 0 and this is the sole remaining finding in the full audit. Blocked on Next.js shipping a newer `eslint-config-next` with an ESLint-10-compatible `eslint-plugin-react`.
status: done 2026-08-09
resolution: already resolved: commit d30735bc9ac69969cb78978837b60c354a920bfd bumped brace-expansion from 1.1.16 to 1.1.18 (travelplan/package-lock.json) alongside adding the audit-allowlist gate infrastructure. `npm audit` and `npm audit --omit=dev` both currently report 'found 0 vulnerabilities' in travelplan/. `npm view brace-expansion@1.1.18` confirms 1.1.18 is a real published 1.x release, contradicting the entry's premise that 'no patched 1.x release of brace-expansion exists for this CVE'.

### DW-5: No lockfile provenance/signature verification in the security-hardening pass

origin: migrated from legacy ledger ("Deferred from: npm-audit-zero-vuln-gate (2026-07-27)"), 2026-08-01
location: `travelplan/package-lock.json`
reason: `npm audit signatures` and general supply-chain provenance checking (compromised transitive deps, dependency confusion) were out of scope for a change that targeted known-CVE remediation, but adversarial review surfaced it as a real gap for anything calling itself a "security hardening" effort. Worth scoping as its own initiative.
status: done 2026-08-08
resolution: resolved by sweep bundle dw-deps-security-audit-gate

### DW-6: No scheduled re-audit for already-merged dependencies

origin: migrated from legacy ledger ("Deferred from: npm-audit-zero-vuln-gate (2026-07-27)"), 2026-08-01
location: `.github/workflows/security-audit.yml`
reason: The new gate only runs on `push`/`pull_request`, so a dependency that is already merged and untouched will not be re-checked when a new CVE is disclosed against it tomorrow. Before building a custom cron workflow, check whether GitHub Dependabot security alerts are already enabled for this repo — that would cover it for free.
status: done 2026-08-08
resolution: resolved by sweep bundle dw-deps-security-audit-gate

### DW-7: No override/allowlist mechanism if a future production-dependency CVE has no upstream fix

origin: migrated from legacy ledger ("Deferred from: npm-audit-zero-vuln-gate (2026-07-27)"), 2026-08-01
location: `travelplan/package.json` — the `audit:check` script
reason: Today's unfixable finding (`brace-expansion`, DW-4) happens to be dev-only, so `--omit=dev` sidesteps it cleanly. If a production dependency ever lands in the same situation, the gate as designed would hard-block `main` indefinitely with no escape hatch. Not needed now (production audit is 0), but worth designing before it is urgently needed.
status: done 2026-08-08
resolution: resolved by sweep bundle dw-deps-security-audit-gate

### DW-8: Image URLs rendered without domain allowlist validation

origin: migrated from legacy ledger ("Deferred from: code review of 6-8-export-day-itinerary-pdf-for-offline-use (2026-05-03)"), 2026-08-01
location: `TripDayPrintDocument.tsx:~213`
reason: An app-wide pattern rather than a defect in the print document; enforcing an allowlist requires a broader CSP/URL policy decision that spans every image-rendering surface.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-import-url-scheme-validation
decision: 2026-08-01 Validate at the import boundary only — Reject or strip any `heroImageUrl` (and any day/plan-item image URL the importer accepts) that is not a relative path under `/uploads/`, in `src/app/api/trips/import/route.ts`. That closes the one path by which a non-server-issued URL can enter the database, keeps every render site unchanged, and needs no CSP decision. Add a test asserting an absolute `http(s)://` hero URL in an imported backup is refused.
decision: 2026-08-01 Validate at the import boundary only — Reject or strip any `heroImageUrl` (and any day/plan-item image URL the importer accepts) that is not a relative path under `/uploads/`, in `src/app/api/trips/import/route.ts`. That closes the one path by which a non-server-issued URL can enter the database, keeps every render site unchanged, and needs no CSP decision. Add a test asserting an absolute `http(s)://` hero URL in an imported backup is refused.

### DW-9: `parsePrintablePlanText` in `tripRepo.ts` duplicates the `parsePlanText` client utility

origin: migrated from legacy ledger ("Deferred from: code review of 6-8-export-day-itinerary-pdf-for-offline-use (2026-05-03)"), 2026-08-01
location: `tripRepo.ts:344`
reason: The duplication exists because of the server/client boundary split; consolidating the two copies requires establishing a shared pure-function package boundary that does not exist yet.
status: done 2026-08-08
resolution: already resolved: `parsePrintablePlanText` no longer exists anywhere in src; the single definition now lives at travelplan/src/lib/trips/planText.ts:16 and is imported by both the server path (src/lib/trips/printDocuments.ts:24) and the client (re-exported at TripDayPlanItemContent.tsx:33) — the shared pure-function module this entry asked for, created by Story 9.2 (commit f990054).

### DW-10: `day.date.toISOString()` throws on a corrupted DB Date value

origin: migrated from legacy ledger ("Deferred from: code review of 6-8-export-day-itinerary-pdf-for-offline-use (2026-05-03)"), 2026-08-01
location: `tripRepo.ts:974`
reason: Data integrity is enforced at write time, and a defensive guard at this read site would mask a deeper DB problem rather than fix it — so the guard was deliberately not added.
status: done 2026-08-01
decision: 2026-08-01 Close - fail-fast is the intended behaviour — Deliberate design decision, re-affirmed: `day.date` integrity is enforced at write time and a read-site guard would mask a corrupted database rather than fix it. Failing loudly is correct.
resolution: closed by human decision: Deliberate design decision, re-affirmed: `day.date` integrity is enforced at write time and a read-site guard would mask a corrupted database rather than fix it. Failing loudly is correct.
decision: 2026-08-01 Close - fail-fast is the intended behaviour — Deliberate design decision, re-affirmed: `day.date` integrity is enforced at write time and a read-site guard would mask a corrupted database rather than fix it. Failing loudly is correct.

### DW-11: Unauthenticated user sees the print page loading state before the 401 redirect

origin: migrated from legacy ledger ("Deferred from: code review of 6-8-export-day-itinerary-pdf-for-offline-use (2026-05-03)"), 2026-08-01
location: `print/page.tsx`
reason: Consistent with every other client-rendered page in this app; moving to a server-side auth redirect is a broader architectural change than one print route.
status: done 2026-08-01
decision: 2026-08-01 Close - matches the app-wide client-rendering convention — Not a print-route defect: every client-rendered page in this app shows its loading state before an unauthenticated fetch redirects. Moving to server-side auth redirects is an architecture change to file as its own story if wanted, not a fix to this route.
resolution: closed by human decision: Not a print-route defect: every client-rendered page in this app shows its loading state before an unauthenticated fetch redirects. Moving to server-side auth redirects is an architecture change to file as its own story if wanted, not a fix to this route.
decision: 2026-08-01 Close - matches the app-wide client-rendering convention — Not a print-route defect: every client-rendered page in this app shows its loading state before an unauthenticated fetch redirects. Moving to server-side auth redirects is an architecture change to file as its own story if wanted, not a fix to this route.

### DW-12: New hardcoded hex/rgba literals contradict Story 7.1's token foundation

origin: migrated from legacy ledger ("Deferred from: code review of 7-2-trip-overview-redesign (2026-07-31)"), 2026-08-01
location: `TripTimeline.tsx:153`
reason: `HERO_SCRIM`, `DAY_ROW_GAP_BG = "#FBF6EE"` (a fourth near-duplicate of `warnBg`/`cardAlt`), plus `"#FFFFFF"`, `rgba(255,255,255,.18/.28/.55/.92)`, `"11.5px"` and `p: "16px 24px"` literals throughout the hero, stat strip, day row and sidebar. Several are spec-mandated literal values (the 4-stop scrim, the mockup's `#FBF6EE`, white-on-photo alphas), so this is not a straight defect — but retheming (dark mode, brand change) now requires editing component bodies again, which is exactly what 7.1 set out to eliminate. The story already flags the `#FBF6EE` vs `colors.warn-bg` `#F6ECE0` conflict between the mockup and DESIGN.md's token table; a token reconciliation pass is the natural home.
status: done 2026-08-10
resolution: already resolved: Retired by story 7-11-design-token-reconciliation (commit 33abbdf): DAY_ROW_GAP_BG/ROW_GAP_BG are gone, theme.ts:80 now carries warnBgRow with globals.css:22's --color-warn-bg-row, and HERO_SCRIM/ON_PHOTO_CHROME are documented shared constants at TripIcons.tsx:485,495 - the remaining literals are the spec-mandated white-on-photo values 7-11 deliberately kept out of scope.

### DW-13: Four one-off SVG icon components inlined in `TripTimeline.tsx`

origin: migrated from legacy ledger ("Deferred from: code review of 7-2-trip-overview-redesign (2026-07-31)"), 2026-08-01
location: `TripTimeline.tsx:92-151`
reason: `HouseIcon`, `WarningTriangleIcon`, `ChevronRightIcon` and `ShareGlyphIcon` are private to this file, but Story 7.3 (Day Detail) needs the same house and warning glyphs and will duplicate them. Each also types its prop as `sx?: object` rather than `SxProps<Theme>`, so style-key typos go unchecked. The call was to extract to a shared icon module when 7.3 needs them rather than pre-emptively.
status: done 2026-08-01
resolution: already resolved: Both halves done: the four glyphs are now shared exports in `TripIcons.tsx` (`HouseIcon:29`, `WarningTriangleIcon:52`, `ChevronRightIcon:68`, `ShareGlyphIcon:218`) imported by `TripTimeline.tsx:17-22`, and `IconProps` types `sx` as `SxProps<Theme>` at `TripIcons.tsx:27` (Story 7.11 AC8) rather than `object`.

### DW-14: `data-layout` re-derives the breakpoint in JS, duplicating the CSS grid's source of truth

origin: migrated from legacy ledger ("Deferred from: code review of 7-2-trip-overview-redesign (2026-07-31)"), 2026-08-01
location: `TripTimeline.tsx:623`
reason: Layout is driven by `sx` responsive objects, but `isNarrowLayout` (`useMediaQuery(theme.breakpoints.down("sm"))`) also stamps a `data-layout="stacked"/"inline"` attribute purely so tests can assert something jsdom cannot compute. Change one breakpoint and the attribute reports "inline" while the CSS renders stacked — and the test still passes. Pre-existing pattern, not introduced by 7.2; worth replacing with a real layout assertion (Playwright) when the responsive story is tackled.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-timeline-layout-source-of-truth
decision: 2026-08-08 Keep the attribute, document it as a jsdom shim — Keep `data-layout` but stop it from drifting silently: derive it from the same breakpoint token the `sx` rules use and add a comment at both the attribute and the `sx` block saying they must be edited together, naming the test that depends on it. Add a comment in the test too, so a future reader knows the assertion is a jsdom approximation rather than a layout guarantee.

### DW-15: Route card has no text caption

origin: migrated from legacy ledger ("Deferred from: code review of 7-2-trip-overview-redesign (2026-07-31)"), 2026-08-01
location: `TripOverviewMapPanel.tsx:41`
reason: `EXPERIENCE.md`'s Interaction Primitives and Accessibility Floor both state map previews are "always paired with a text caption/summary (station count…)", and the mockup has `.map-caption` "5 Stationen · Kartenvorschau öffnen". Task 4 explicitly authorized keeping the icon-button instead, so this is task-sanctioned — but the station count now lives in a different component (the stat strip) and the card carries only a "Route" label plus an icon button. Also the populated map wrapper has no border/background where the mockup's `.map-preview` has `1px solid #E4DFD3` on `#F7F4EC` (only the empty state kept a dashed border). Revisit if the caption pattern is standardized across map surfaces.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-map-panels-and-full-page
decision: 2026-08-01 Standardise the caption across all map surfaces — Add the text caption `EXPERIENCE.md` mandates to every map preview surface, not just this one: a station-count-plus-action summary beneath the map in `TripOverviewMapPanel` and `TripDayMapPanel`, with a shared i18n key in both dictionaries. Feed the count from the same data the map already receives so it cannot drift from the stat strip. While there, give the populated map wrapper the mockup's `1px solid` token border on the `paper` fill, matching what the empty state already does, so populated and empty previews read as the same card.
decision: 2026-08-01 Standardise the caption across all map surfaces — Add the text caption `EXPERIENCE.md` mandates to every map preview surface, not just this one: a station-count-plus-action summary beneath the map in `TripOverviewMapPanel` and `TripDayMapPanel`, with a shared i18n key in both dictionaries. Feed the count from the same data the map already receives so it cannot drift from the stat strip. While there, give the populated map wrapper the mockup's `1px solid` token border on the `paper` fill, matching what the empty state already does, so populated and empty previews read as the same card.

### DW-16: `trips.dashboard.dayCount` renders "1 days" / "1 Tage" for a one-day trip

origin: migrated from legacy ledger ("Deferred from: code review of 7-4-trips-list-redesign (2026-08-01)"), 2026-08-01
location: `src/i18n/en.ts`, `src/i18n/de.ts`
reason: A pre-existing key that Task 4 explicitly said to keep as-is, so not a regression — but newly conspicuous: a one-day gap trip now shows "Sep 12, 2026 - Sep 12, 2026 · 1 days" directly beside a pill that correctly says "1 day open", because Story 7.4 added a dedicated `statusGapOne` key for the pill and nothing for the meta line. `formatMessage` is a `{key}` substituter with no plural support, so every count-bearing key needs its own singular twin until that changes. Natural home: whichever story next touches the shared i18n layer, or a small sweep auditing every `{count}` key across both dictionaries.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-i18n-plurals

### DW-17: `listTripsForUser` materializes the full day/accommodation/plan-item tree of every trip to produce three integers

origin: migrated from legacy ledger ("Deferred from: code review of 7-4-trips-list-redesign (2026-08-01)"), 2026-08-01
location: `src/lib/repositories/tripRepo.ts:435-447`
reason: The `include` pulls every `TripDay` with its `accommodation` and all `dayPlanItems` for every trip the user owns, with no `take` and no upper bound, on the landing surface. An account with 30 trips × 30 days × 10 items joins ~9,000 rows to compute `openDayCount`/`planItemCount`/`plannedCostTotal`, all three of which are expressible as SQL aggregates. Not a defect in that story — Task 1 prescribed this exact `include` and explicitly forbade the alternatives (per-trip fetch, `getTripWithDaysForUser` in a loop) — but it scales linearly with the user's whole history. Revisit if the trips list ever gets slow, or alongside a broader read-path performance pass.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-trips-list-query-performance

### DW-18: Design-system color constants live in an icon module

origin: migrated from legacy ledger ("Deferred from: code review of 7-4-trips-list-redesign (2026-08-01)"), 2026-08-01
location: `src/components/features/trips/TripIcons.tsx:202-215`
reason: `ROW_GAP_BG = "#FBF6EE"` and `NEUTRAL_PILL_BG = "#F1ECE1"` are exported from a file whose stated purpose is SVG glyphs, and `TripTimeline.tsx` now imports a background color from `TripIcons`. Task 4 sanctioned this location and both carry mockup line references, so this is not a defect — but `theme.ts` already owns exactly this class of value (`warnBg`, `cardAlt`, `borderStrong`), and `NEUTRAL_PILL_BG`'s own docstring concedes it is "the one value on this screen with no token behind it", which argues for adding the token rather than housing it in the icon file. Folds into the hardcoded-literal reconciliation pass in DW-12.
status: done 2026-08-01
resolution: already resolved: Story 7.11 AC1-AC3 (commit 33abbdf): `ROW_GAP_BG` and `NEUTRAL_PILL_BG` no longer exist anywhere in `src/` (grep returns zero hits) and the values are now real tokens - `warnBgRow: "#FBF6EE"` at `theme.ts:78` and `pillNeutral: "#F1ECE1"` at `theme.ts:84`, mirrored in `globals.css` as `--color-warn-bg-row` / `--color-pill-neutral`.

### DW-19: The three new `/api/trips` payload fields are non-optional and unvalidated, while `updatedAt` right above them carries a defensive `?`

origin: migrated from legacy ledger ("Deferred from: code review of 7-4-trips-list-redesign (2026-08-01)"), 2026-08-01
location: `src/components/features/trips/TripsDashboard.tsx:39-45, 156, 523`
reason: `openDayCount`, `planItemCount` and `plannedCostTotal` are declared required, the fetch body is cast rather than parsed, and a response missing them makes `totalCost` `NaN` — rendering "€NaN" in the stat cell and every row — while `deriveTripStatus` silently returns `planned` for everything. Reachability is thin in practice (client bundle and route deploy together in Next.js, and `GET /api/trips` sets no cache headers), which is why this was deferred rather than patched; but the inconsistency with the `updatedAt` guard three lines above is worth resolving the next time this payload changes. A cheap `?? 0` at the two read sites closes it.
status: open

### DW-20: Past-row `opacity: 0.78` drops 12px `inkSoft` text below WCAG AA

origin: migrated from legacy ledger ("Deferred from: code review of 7-4-trips-list-redesign (2026-08-01)"), 2026-08-01
location: `src/components/features/trips/TripsDashboard.tsx:399`
reason: The sub-line (`#6B675C` on `#FFFFFF`) composites to about `#8B8880` at roughly 3.4:1 against the 4.5:1 floor for normal text, and the "Completed" pill (11.5px bold `inkSoft` on `#F1ECE1`) fails the same way. The code is spec-compliant — `DESIGN.md.components.trip-row.opacity-past` prescribes 0.78 and is explicit that opacity is the whole treatment for a past row — so the conflict lives in the design system, not on this screen, and it is the same class of problem as the `inkMuted` contrast finding carried from 7-2's review (DW-28). Resolving it per-screen would fragment the archival treatment across surfaces; resolve both together in a design-system contrast pass that decides whether the floor is a higher opacity (about 0.85), an opacity applied to the photo and border only, or a darker `inkSoft`. Deferred by Tommy during the 7-4 code review for exactly that reason.
status: done 2026-08-01
resolution: already resolved: Story 7.11 AC5: the row-level `opacity` is gone from `TripsDashboard.tsx` - the 0.78 now composites only the border (`:462` `alpha(tokens.borderStrong, 0.78)`) and the photo (`:537`), and the comment at `:446-457` states the new rule explicitly ("the row's text and status pill render at full opacity"). Pinned by `test/tripsDashboard.test.tsx:264`.

### DW-21: Coverage gaps in an otherwise well-tested change (7-4 trips list)

origin: migrated from legacy ledger ("Deferred from: code review of 7-4-trips-list-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/test/tripsDashboard.test.tsx`
reason: No assertion that the `start → destination` route string actually renders (the route test proves the two new API fields are returned, nothing proves they reach the DOM); no test for the empty state, for the error state and its zeroed stat strip, or for a trip whose `startDate` is today. The `:has(:focus-visible)` focus ring is untestable in jsdom as written and would need Playwright. No AC is left uncovered, so this is coverage depth rather than a gap in verification.
status: open

### DW-22: The test suite recursively deleted the developer's real upload directory

origin: migrated from legacy ledger ("Fixed during: hero-image investigation (2026-08-01)"), 2026-08-01
location: `test/setup.ts`, `src/lib/trips/uploadPaths.ts`
reason: Found while diagnosing "hero image appears on upload, then reverts to the blue/green background after navigating away and back". Four image-route suites cleaned up with `fs.rm(path.resolve(process.cwd(), "public", "uploads", "trips"), { recursive: true, force: true })` in `beforeEach` (`tripHeroImageRoute`, `tripDayImageRoute`, `tripAccommodationImagesRoute`, `tripDayPlanItemImagesRoute`). Under test `process.cwd()` is `travelplan/`, so that path is the live dev storage — every `npm test` destroyed all uploaded hero, day, accommodation and plan-item images. This actually happened: a 3.3 MB dev hero image and two day images were lost during the Story 5.9 code review, and it left the DB pointing at missing files, which is what seeded the cached 404 behind the reported symptom. Residual data state: `trips.hero_image_url` and 2 `trip_days.image_url` rows in `prisma/dev.db` still reference deleted files — re-uploading each image clears it, and until then those surfaces fall back to their placeholder/background.
status: done 2026-08-01
resolution: All 8 upload path sites across 6 routes now resolve through `src/lib/trips/uploadPaths.ts`, which honours `UPLOADS_PUBLIC_ROOT` (defaulting to `<cwd>/public`, so dev and prod behaviour and served URLs are unchanged); `test/setup.ts` points it at a per-worker temp dir. Verified with a canary file that survives a full suite run, and guarded by `test/uploadPaths.test.ts`, which fails if any path resolves inside the repo's `public/`.

### DW-23: The hero image URL was never versioned on any read path

origin: migrated from legacy ledger ("Fixed during: hero-image investigation (2026-08-01)"), 2026-08-01
location: `src/lib/repositories/tripRepo.ts`, `src/app/api/trips/[id]/route.ts`, `src/app/api/trips/route.ts`, `TripTimeline.tsx`, `TripsDashboard.tsx`
reason: Found while diagnosing "hero image appears on upload, then reverts to the blue/green background after navigating away and back". The upload route replaces `hero.<ext>` in place, so the stored URL is byte-identical across replacements and a cached response — including a cached 404 from the window described in DW-22 — wins indefinitely. `withImageCacheBuster` was called in only two places, both upload handlers, writing a stamped URL into local component state; every read path (`TripTimeline:371`, `TripsDashboard:174`) used the bare URL, and the trip API did not even return `updatedAt`, so no reader could version it. Hence the symptom: the image appears right after upload and vanishes the moment the component refetches. Day images never had this bug because they were already versioned at read time from `day.updatedAt`.
status: done 2026-08-01
resolution: `trip.updatedAt` is now returned by `GET`/`PATCH /api/trips/:id` and `GET /api/trips`, and both read paths version the hero through the existing `withImageCacheBuster`; the two dialogs now pass a raw URL plus its version instead of a pre-stamped URL, so it cannot double-stamp into `?v=A&v=B`. Regression tests in `test/tripTimelineRoles.test.tsx`; the added `updatedAt` key was correctly caught by the payload key-set test added in the same review.

### DW-24: The destructive drop migration has no expand/contract sequencing and no rollback path

origin: migrated from legacy ledger ("Deferred from: code review of 5-9-remove-comments-and-voting-feature (2026-08-01)"), 2026-08-01
location: `prisma/migrations/20260801090000_remove_trip_feedback/migration.sql:5-7`
reason: Two coupled gaps. (1) Applying the migration while any process still runs the pre-removal code breaks the entire trip-detail read path, not just comments: at `cacfa72` `getTripWithDaysForUser` calls `listTripFeedbackForUser` unconditionally, so a missing `trip_feedback_targets` table throws, hits the route's bare `catch`, and returns 500 for the whole trip detail page and `PATCH` — nothing sequences this as ship-code-first-then-drop-tables. (2) There is no reverse path: `20260309090000_add_trip_feedback` is already recorded in `_prisma_migrations`, so a `git revert` of this story plus `prisma migrate deploy` applies nothing, the tables stay dropped and the reverted code 500s per (1); the only alternative, `prisma migrate dev`, sees drift and offers a full DB reset. Prisma has no down migrations and none was authored. Not actionable now — the app is single-instance SQLite (`prisma/dev.db`, one trip) with no rolling deploy, so neither path is reachable today; it becomes real the moment this is deployed to more than one instance or gets a staging environment. Revisit as part of any deployment-story work.
status: open

### DW-25: `currentUserId` is an orphaned response field with no consumer

origin: migrated from legacy ledger ("Deferred from: code review of 5-9-remove-comments-and-voting-feature (2026-08-01)"), 2026-08-01
location: `travelplan/src/app/api/trips/[id]/route.ts:47,169`
reason: Still serialized into both the `GET` and `PATCH` trip payloads, but its only reader was the deleted `TripFeedbackPanel`'s comment-authorship check. AC 5 forbade changing any surviving response field, so Story 5.9 correctly left it on the wire and the code review removed only the two dead client-local type declarations (`TripTimeline.tsx`, `TripDayView.tsx`). The field itself is now dead weight shipped to every client on every trip read — harmless, but it should either be dropped in a story that is allowed to change the response contract, or gain a real consumer. Recorded so the next reader does not have to rediscover that nothing reads it.
status: open
decision: 2026-08-01 Drop it from both responses — Remove `currentUserId` from the `GET` and `PATCH` payloads in `src/app/api/trips/[id]/route.ts` (`:46`, `:171`) and update the key-set assertion at `test/tripDetailRoute.test.ts:244` plus the test fixtures that carry it. Confirm with a grep across `src/` first that no client reads it - it is dead weight shipped to every client on every trip read. The client bundle and the route deploy together in Next.js, and `GET /api/trips/:id` sets no cache headers, so there is no stale-consumer window to sequence around.
decision: 2026-08-01 Drop it from both responses — Remove `currentUserId` from the `GET` and `PATCH` payloads in `src/app/api/trips/[id]/route.ts` (`:46`, `:171`) and update the key-set assertion at `test/tripDetailRoute.test.ts:244` plus the test fixtures that carry it. Confirm with a grep across `src/` first that no client reads it - it is dead weight shipped to every client on every trip read. The client bundle and the route deploy together in Next.js, and `GET /api/trips/:id` sets no cache headers, so there is no stale-consumer window to sequence around.

### DW-26: `cachedClientMatchesCurrentSchema` is structurally blind to removal-only schema changes

origin: migrated from legacy ledger ("Deferred from: code review of 5-9-remove-comments-and-voting-feature (2026-08-01)"), 2026-08-01
location: `src/lib/db/prisma.ts:40-47`
reason: All three surviving predicates are field-exists assertions (`CostPayment.sortOrder`, `User.mustChangePassword`, `TripMember.role`), every one of which a client generated from the pre-removal schema still satisfies — so the function returns `true` for precisely the staleness Story 5.9 creates, and only the `PRISMA_SCHEMA_TAG` string comparison forces the teardown. The edit is exactly what Task 1 mandated and works today, but the guard no longer does what its name claims: the next removal-only schema change that forgets to bump the tag silently reuses a stale client with no second line of defence. A field-absence predicate, or deriving the tag from a schema hash, would restore defence-in-depth.
status: open

### DW-27: `formatCost` now diverges across screens

origin: migrated from legacy ledger ("Deferred from: code review of 7-3-day-detail-redesign (2026-07-31)"), 2026-08-01
location: `TripCostOverview.tsx:245-251`
reason: Day Detail switched to the currency-aware formatter (`style: "currency", currency: "EUR"`) that 7.2 landed in `TripTimeline.tsx`, but `TripCostOverview.tsx` is a third copy still emitting a bare number wrapped in the `trips.stay.costSummary` "Cost: {value}" template. The same amount therefore reads "€160.00" on Day Detail and "Cost: 160.00" on the cost overview, and `test/tripCostOverview.test.tsx:137` pins the old form. All three copies also hardcode EUR with no trip-level currency field feeding them. Task-sanctioned (the story scoped the switch to this screen), but the debt is now three-way. Natural home: one shared `formatCost` helper plus a trip currency field, or the 7.4-7.7 screen that owns the cost route.
status: done 2026-08-03
resolution: resolved by story 7-13-cost-overview-redesign — the divergence half only: the cost overview now imports the shared `src/lib/trips/formatCost.ts` and the `trips.stay.costSummary` wrapper is gone, so all three screens render the same form. The EUR-hardcoding half named in this entry's reason is NOT closed here and continues as DW-151.

### DW-28: `inkMuted` fails AA at the size it is used

origin: migrated from legacy ledger ("Deferred from: code review of 7-3-day-detail-redesign (2026-07-31)"), 2026-08-01
location: `theme.ts:61`, consumer `TripDayView.tsx:1787-1789`
reason: `#8A8677` on `tokens.card` `#FFFFFF` is 3.65:1, below the 4.5:1 floor, and the new coverage-axis tick labels render it at 10px. The token is Story 7.1's and predates 7.3; darkening it is a system-wide visual change. Belongs to the standing design-token reconciliation pass deferred from 7.2 (DW-12) and shares the contrast question in DW-20 — see also DW-61, which measured the post-7.11 residue of the same token.
status: done 2026-08-01
resolution: already resolved: Story 7.11 AC4: `colors.inkMuted` is `#7A7667` at `theme.ts:61` (4.55:1 on `card`), darkened from the `#8A8677` this entry measured at 3.65:1; `globals.css:10` carries the same value. DW-61 already tracks the post-7.11 residue on non-`card` surfaces, and says so.

### DW-29: "Total travel time" counts travel the coverage bar refuses to draw

origin: migrated from legacy ledger ("Deferred from: code review of 7-3-day-detail-redesign (2026-07-31)"), 2026-08-01
location: `TripDayGanttSegments.ts:98-111`, consumer `TripDayView.tsx:1055-1062`
reason: `buildTravelSegments` skips any segment whose origin has no resolvable end time (`if (!endTime || !endTime.trim()) continue`), while the new stat cell sums every `travelSegments[].durationMinutes` unconditionally. A day whose activities have no `toTime` therefore shows "Total travel time 2h 10m" above a bar containing zero travel segments. The stat is arguably the more truthful of the two and the bar's skip is the limitation. Pre-existing asymmetry, newly made visible — fixing it means deciding whether an untimed travel segment should be positioned by inference or excluded from both surfaces.
status: open
decision: 2026-08-01 Exclude untimed segments from the stat as well — Make the "Total travel time" stat sum only the segments the coverage bar actually draws, by having `TripDayView.tsx:1055-1062` read the built segment list rather than the raw `travelSegments` array. The two surfaces then agree and neither over-claims, at the cost of under-reporting travel on days with no `toTime` set. If the number can differ from the raw total, say so in the stat's label or hint rather than silently reporting a smaller figure.
decision: 2026-08-01 Exclude untimed segments from the stat as well — Make the "Total travel time" stat sum only the segments the coverage bar actually draws, by having `TripDayView.tsx:1055-1062` read the built segment list rather than the raw `travelSegments` array. The two surfaces then agree and neither over-claims, at the cost of under-reporting travel on days with no `toTime` set. If the number can differ from the raw total, say so in the stat's label or hint rather than silently reporting a smaller figure.

### DW-30: `MiniImageStrip` thumbnails are mouse-only

origin: migrated from legacy ledger ("Deferred from: code review of 7-3-day-detail-redesign (2026-07-31)"), 2026-08-01
location: `TripDayPlanItemContent.tsx:170-197`
reason: The images carry `onClick` and `cursor: pointer` but no `role`, `tabIndex` or key handler, so the lightbox cannot be opened from the keyboard; the "+N" overflow indicator is plain caption text and the 4th and later photos are unreachable by any input. Pre-existing and untouched by 7.3's `variant` addition — but that story promoted the strip to the timeline's primary photo affordance on Day Detail, so the blast radius grew. Fix belongs with a photo-viewer story covering this plus the two map-dialog call sites and `TripDayMapFullPage`; see DW-51, which is the same defect in the newer shared `PhotoUploadField` primitive.
status: done 2026-08-02
resolution: resolved by story 6-12-fullscreen-photo-viewer

### DW-31: The day-detail route has no `h1`-`h4`

origin: migrated from legacy ledger ("Deferred from: code review of 7-3-day-detail-redesign (2026-07-31)"), 2026-08-01
location: `TripDayView.tsx:1722`
reason: The day title is the page's top heading at `h5`, chosen because about 14 existing assertions pin `level: 5`. `<h1>` exists only in `HomeHero.tsx` and `TripDayPrintDocument.tsx`, so this is an app-wide convention rather than a Day Detail defect, and fixing it means re-levelling every screen and its assertions at once.
status: open
decision: 2026-08-01 Re-level Day Detail to h1 and update its assertions — Promote the day title to `component="h1"` on both branches (`TripDayView.tsx:1798` and the loading/not-found heading at `:1653`), keeping the visual `variant` unchanged so nothing moves on screen, and re-level the section labels beneath it (`h6` at `:1827`, `:2026`, `:2338`) so the outline descends without skipping. Update the ~14 `level: 5` assertions in `test/tripDayViewLayout.test.tsx` to match. Note that custom typography variants carry no `variantMapping`, so `component=` is mandatory or the element renders a `<span>`.
decision: 2026-08-01 Re-level Day Detail to h1 and update its assertions — Promote the day title to `component="h1"` on both branches (`TripDayView.tsx:1798` and the loading/not-found heading at `:1653`), keeping the visual `variant` unchanged so nothing moves on screen, and re-level the section labels beneath it (`h6` at `:1827`, `:2026`, `:2338`) so the outline descends without skipping. Update the ~14 `level: 5` assertions in `test/tripDayViewLayout.test.tsx` to match. Note that custom typography variants carry no `variantMapping`, so `component=` is mandatory or the element renders a `<span>`.

### DW-32: The day photo has no text alternative anywhere

origin: migrated from legacy ledger ("Deferred from: code review of 7-3-day-detail-redesign (2026-07-31)"), 2026-08-01
location: `TripDayView.tsx:1611-1613`
reason: The hero is a decorative CSS `background-image` per `DESIGN.md.Photo Alt-Text` (the adjacent title names the day) and `trips.dayImage.previewAlt` was deleted from both dictionaries as the story required — correct for the hero. The residual gap is that the day-details edit dialog has no preview `<img>` either: it only says "No day image selected yet." when the image is absent, so a non-sighted owner cannot confirm an upload succeeded. That dialog's internals are Story 7.7's surface.
status: done 2026-08-01
resolution: already resolved: Story 7.7 (a4f553b) closed the residual gap: the day-details dialog now renders the current day image through `PhotoUploadField`'s `images` prop with a real text alternative, `alt: t("trips.dayImage.previewAlt")` at `TripDayView.tsx:2576`, and the key is back in both dictionaries (`en.ts:335`, `de.ts:332`).

### DW-33: Alerts are the one surface in the redesigned share dialog left on stock MUI colours

origin: migrated from legacy ledger ("Deferred from: code review of 7-5-share-dialog-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripShareDialog.tsx:369-371`
reason: `theme.ts` defines `primary`, `secondary` and `warning` but no `error` palette entry, so `<Alert severity="error">` renders MUI's default `#d32f2f` and `severity="success"` its default green — two colours absent from the token set, inside a dialog where every other element was re-tokenised. The system does have an error colour, `colors.errorBorder` `#C97A3E` (`theme.ts:71`), already used for input error borders; it just never reached the alerts. Not 7.5's doing: the alerts predate it, Task 2 explicitly kept them in place ("Alerts stay where they are") and the Dev Notes forbade touching `theme.ts`. Every other dialog in the app has the same gap, so the fix is a theme-level `error` palette entry plus an `MuiAlert` treatment, not a local `sx` on one component. Natural home: Story 7.7, which owns the remaining dialog chrome, or the standing design-token reconciliation pass (DW-12); see also DW-49.
status: done 2026-08-01
resolution: already resolved: Story 7.11 AC7: `theme.ts` now defines `error: { main: colors.errorBorder }` (`:178`), `success` (`:179`) and `info` (`:184`), plus an `MuiAlert` block (`:429-444`) giving all four severities a token border - so no alert renders MUI's `#d32f2f` or stock green, and no component-local `sx` was needed.

### DW-34: The CSRF preamble is now copy-pasted an eleventh time

origin: migrated from legacy ledger ("Deferred from: code review of 7-5-share-dialog-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/app/api/trips/[id]/members/route.ts:123-127`
reason: The new `DELETE` opens with the same four lines as the `POST` twenty lines above it (`:50-54`), and a private `requireCsrf` helper is independently redefined in ten other route files (`bucket-list-items`, `accommodations`, `day-plan-items`, `travel-segments`, `hero-image`, and more). The duplication is task-sanctioned and was the correct call there — Dev Notes rule 1 says to copy `POST`'s guard order from the same file rather than re-derive it, precisely because a clever abstraction is how access-control drift starts. The debt is that the CSRF check now has twelve independent implementations: change the header name, or add a constant-time compare or a second accepted header, and the copies that are missed keep passing their own tests. Fix is one shared guard in `src/lib/security/csrf.ts` applied across all twelve routes in a single change, which is a route-layer story, not a redesign story.
status: open

### DW-35: Every `variant="contained"` MUI button in the app has no visible keyboard focus state

origin: migrated from legacy ledger ("Deferred from: 7-6-login-register-and-password-reset-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/theme.ts:78-104, 253-273`
reason: Found by Story 7.6's manual browser check, pre-existing and outside its scope boundary. MUI's contained-button focus indicator is `boxShadow: theme.shadows[6]`, and `theme.ts` replaces the entire `shadows` array with `"none"` at every index except 24 (the modal shadow), so a keyboard-focused primary button computes to `outline: none` / `box-shadow: none` — measured directly in Chrome on `/auth/login`, where the submit button was the only focusable element on the screen with no focus indicator at all (inputs get the accent halo from `MuiOutlinedInput`, links get the UA ring). This fails `EXPERIENCE.md`'s Accessibility Floor ("visible keyboard focus everywhere"). Story 7.6 patched it only for the five auth submits via `AUTH_SUBMIT_SX` (`src/components/features/auth/authSubmitSx.ts`) because its scope boundary excludes `theme.ts`, but the gap is app-wide: every "Reise hinzufügen", every dialog confirm, every save button. The real fix is a `MuiButton` `&.Mui-focusVisible` treatment in `theme.ts` (plus deciding whether `shadows[6]` should stay blanked), after which the auth-local override should be deleted rather than left as a second source of truth. `EXPERIENCE.md:95` notes focus visuals were never mocked, so the design system has to choose the ring.
status: done 2026-08-01
resolution: already resolved: Story 7.11 AC6: `theme.ts:302-305` adds `MuiButton` `"&.Mui-focusVisible": { outline: "2px solid #2B2A26", outlineOffset: "2px" }` app-wide, and the auth-local second source of truth is gone - `src/components/features/auth/` now holds only `AuthScreenShell.tsx` and `AuthTabs.tsx`, with zero references to `AUTH_SUBMIT_SX` in `src/` or `test/`.

### DW-36: `register/page.tsx` leaves BOTH the `fetch` and the `response.json()` unguarded, so a network failure or a 5xx with an empty body shows the user nothing

origin: migrated from legacy ledger ("Deferred from: 7-6-login-register-and-password-reset-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/app/(auth)/auth/register/page.tsx:77,86`
reason: Amended by the code review of 7.6 — the original entry named only `response.json()`, but `await fetch(…)` at `:77` is equally unwrapped, confirmed by probe: with `fetch` rejecting the result is zero alerts plus a `TypeError: Failed to fetch` unhandled rejection, so a fix that wraps only the `json()` call leaves the offline case broken and both need the same treatment. `const body = (await response.json()) as ApiEnvelope<…>` is unwrapped, unlike `login`, `forgot-password`, `reset-password` and `first-login-password`, which all wrap the same call in `try/catch` and fall back to their `*.error` message. When `POST /api/auth/register` returned a 500 with an empty body during the browser check (a Prisma failure in the throwaway environment), `response.json()` threw, the rejection went unhandled (`unhandledRejection: SyntaxError: Failed to execute 'json' on 'Response'`), `isSubmitting` reset, and the form showed no error notice whatsoever — the user sees a spinner flick and nothing else. Also `register`'s CSRF-bootstrap `catch` sets `auth.register.initError` where `login`'s sets `csrfToken` to null, so the five pages have three different error-handling shapes for the same two calls. Pre-existing and deliberately untouched: Story 7.6's Task 4 scoped every line above the `return` to a zero diff. Fix is a four-line `try/catch` matching its four siblings, ideally alongside extracting the shared CSRF-fetch/`resolveApiError` preamble the five pages each re-declare (DW-42).
status: open

### DW-37: `token_invalid` / `token_expired` are unmapped, and the reset screen offers no recovery path

origin: migrated from legacy ledger ("Deferred from: code review of 7-6-login-register-and-password-reset-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/app/(auth)/auth/reset-password/page.tsx:121-134`
reason: The `resolveApiError` switch handles `rate_limited`, `csrf_invalid`, `server_error` and `invalid_json`; the confirm route's two token codes (`api/auth/password-reset/confirm/route.ts:50,54`) fall through to the generic `auth.reset.error` ("Password reset failed. Please try again."), which invites a retry that can never succeed. Every expired or already-used reset link lands here, making it the flow's most reachable failure. The switch is byte-identical to the pre-change page, so this is pre-existing — but 7.6 grew its blast radius: the token field is now hidden on exactly this path (`:200`) and the only footer link is `auth.backToLogin` (`:186`), so there is no route from the dead end to `/auth/forgot-password` for a fresh link. Fix is two switch cases plus a conditional "request a new link" footer link, which means adding `auth.reset.tokenInvalid` / `auth.reset.tokenExpired` to both dictionaries — copy work this story's AC6 ("no endpoint, schema, session or redirect changes") did not authorise. Natural home: a story that owns the reset flow's error surface.
status: open

### DW-38: A 2.27 MB unoptimised JPEG is now the LCP element on all five auth screens

origin: migrated from legacy ledger ("Deferred from: code review of 7-6-login-register-and-password-reset-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/auth/AuthScreenShell.tsx:29,116`
reason: `public/hero-mountains.jpg` is 2,272,765 bytes and is painted as a CSS `background-image` via `toCssUrl(HERO_IMAGE)`, so it gets no `next/image` format negotiation, no responsive `srcset`, no `priority` preload and no lazy/eager control — including at 390px, where it is cropped to a 180px band. The `primary.main` pre-load fill means users on slow links stare at a flat green panel for the duration. Not 7.6's doing: the asset shipped for the marketing landing page (`page.module.css:84`) and Task 2 prescribes the CSS-background treatment verbatim (the hero must be decorative with no `<img>`, per `DESIGN.md.Photo Alt-Text`). The debt is that the app's front door now depends on it. Fix is an optimised/resized derivative plus a `<picture>`-style AVIF/WebP path, or a `next/image` `fill` with `aria-hidden` — both of which change the shell's markup. Natural home: an asset-pipeline or performance pass; the same treatment applies to the trip and day heroes.
status: open
decision: 2026-08-10 Add AVIF/WebP derivatives, keep the CSS background — Produce resized AVIF and WebP derivatives of public/hero-mountains.jpg and keep the decorative CSS-background treatment in AuthScreenShell, selecting them with image-set() so no <img> element and no alt-text question is introduced. Reuse the same derivative set anywhere else the asset is painted. Record the measured byte reduction in the entry's resolution.

### DW-39: No `noValidate` on any auth form, so native browser validation preempts the styled error treatment

origin: migrated from legacy ledger ("Deferred from: code review of 7-6-login-register-and-password-reset-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/app/(auth)/auth/login/page.tsx:150` and the four sibling pages
reason: The forms are `<Box component="form" onSubmit={…}>` with no `noValidate`, and `AuthField` forwards `type="email"` straight to the input. Typing `abc` into any email field and submitting fires the browser's own `typeMismatch` bubble — in the browser's UI language, outside the design system — and the RHF handler never runs, so `auth.emailInvalid` and the whole `WarningTriangleIcon` warn-toned hint this story built are bypassed for the most common invalid-email case. Pre-existing (the old pages had the same shape) and invisible in jsdom, which does not implement constraint validation. Fix is one `noValidate` attribute per form, but it should land with a check that every native constraint currently doing real work has an RHF equivalent — the `required` attributes MUI emits from `register` included. Natural home: the same form-primitive pass that would add `autoComplete`.
status: open

### DW-40: `AuthField` merges a caller `sx` by object spread

origin: migrated from legacy ledger ("Deferred from: code review of 7-6-login-register-and-password-reset-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/auth/AuthField.tsx:60`
reason: `...rest.sx` is spread into an object literal, but `AuthFieldProps` extends `TextFieldProps`, so `sx` is legally `SxProps<Theme>`: an array or a `(theme) => …` callback as well as an object. An array spreads to `{ 0: {…} }` and a callback spreads to `{}`, so a future caller's styles would be silently dropped — and the placeholder and helper-text overrides above may be clobbered — with no type error. Latent: no current call site passes `sx`. Fix is the array form (`sx={[baseSx, ...(Array.isArray(rest.sx) ? rest.sx : [rest.sx])]}`), which MUI supports natively. Recorded rather than patched because it has no live consumer and the same pattern likely exists in other wrapper components.
status: done 2026-08-01
resolution: already resolved: `AuthField.tsx` no longer exists; its successor `src/components/forms/FormField.tsx` merges the caller `sx` with MUI's array form at `:77` and `:96-98` (`...(Array.isArray(rest.sx) ? rest.sx : [rest.sx])`), with a comment naming exactly this defect - so an array or callback `sx` is no longer silently dropped.

### DW-41: AC3 of Story 7.6 ships with no automated assertion

origin: migrated from legacy ledger ("Deferred from: code review of 7-6-login-register-and-password-reset-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/test/authScreens.test.tsx`
reason: Nothing in the suite asserts that the five auth routes render without an `AppHeader` ancestor, which is the entire point of the `(auth)` route group and the story's one structural change. It was verified twice by other means (the `npm run build` route manifest, and the browser check confirming no `header`/`.MuiAppBar-root` in any of the five DOMs), so the risk is regression rather than correctness: a future story moving a page back under `(routes)`, or adding a header to the `(auth)` layout, would pass every test. The obstacle is that a page-component test renders the page in isolation and never sees its layout — asserting this needs either a route-level render harness or an E2E check. Natural home: the E2E suite (`bmad-qa-generate-e2e-tests`), where a single `expect(page.locator("header")).toHaveCount(0)` across the five URLs covers it.
status: open

### DW-42: The CSRF bootstrap has three different shapes across the five auth pages

origin: migrated from legacy ledger ("Deferred from: code review of 7-6-login-register-and-password-reset-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/app/(auth)/auth/register/page.tsx:49-63` and the four siblings
reason: `register` catches and sets `auth.register.initError` with `[]` deps; `first-login-password` uses `[t]`; `login` silently leaves `csrfToken` at `null` and shows nothing. The `[]` variants close over a stale `t`, so a language change during mount would render the wrong string. The same five files each re-declare their own `resolveApiError` switch. Explicitly out of bounds for 7.6 — "Refactoring the CSRF-fetch effects" is on the story's "What must not be built" list, and Task 7 says that if `react-hooks/set-state-in-effect` newly fires the correct response is to report it, not refactor auth bootstrapping inside a visual story; that story created `components/features/auth/` for exactly this kind of sharing and correctly limited it to presentation. Fix is one `useCsrfToken()` hook plus a shared `resolveApiError` factory across all five pages in a single change. Natural home: the same route-layer story that would consolidate the twelve copies of the CSRF server guard (DW-34).
status: open

### DW-43: Three success notices are rendered for a frame no user sees

origin: migrated from legacy ledger ("Deferred from: code review of 7-6-login-register-and-password-reset-redesign (2026-08-01)"), 2026-08-01
location: `login/page.tsx`, `register/page.tsx:119-121`, `first-login-password/page.tsx`, shell at `AuthScreenShell.tsx:213`
reason: Each page sets `setSuccess(true)` and then immediately calls `router.push(…)`, so `AuthScreenShell`'s success `AuthNotice` paints and is torn down in the same tick. Meanwhile `auth.login.success`, `auth.register.success` and `auth.firstLogin.success` are maintained in both dictionaries and the shell's `success` prop is threaded through three pages to serve them. Pre-existing: the old pages did the same with `<Alert severity="success">`. Either the redirect should await a brief confirmation dwell, or the three keys and the three `success` wirings are ceremony that should be deleted. Recorded because deciding which is a UX call, not a cleanup — and because a reviewer will otherwise re-derive it every time. Only `forgot-password` and `reset-password`, which do not redirect, use the success notice for real.
status: open
decision: 2026-08-01 Delete the three keys and their wiring — Remove the unreachable success path from the three redirecting pages: drop the `setSuccess(true)` calls, stop threading `success` through `login`, `register` and `first-login-password`, and delete `auth.login.success`, `auth.register.success` and `auth.firstLogin.success` from both dictionaries. Leave `AuthScreenShell`'s `success` prop and the notice itself in place - `forgot-password` and `reset-password` use them for real. Deleting orphaned keys from both dictionaries is the convention 7.3 set and 7.8 followed.
decision: 2026-08-01 Delete the three keys and their wiring — Remove the unreachable success path from the three redirecting pages: drop the `setSuccess(true)` calls, stop threading `success` through `login`, `register` and `first-login-password`, and delete `auth.login.success`, `auth.register.success` and `auth.firstLogin.success` from both dictionaries. Leave `AuthScreenShell`'s `success` prop and the notice itself in place - `forgot-password` and `reset-password` use them for real. Deleting orphaned keys from both dictionaries is the convention 7.3 set and 7.8 followed.

### DW-44: The day-detail page overflows horizontally by 25px at a 390px viewport

origin: migrated from legacy ledger ("Deferred from: 7-7-trip-create-and-add-entry-dialog-redesign (2026-08-01)"; re-raised by the code review of the same story), 2026-08-01
location: `travelplan/src/components/features/trips/TripDayView.tsx` — the Gantt coverage block, around `:1780-1800`
reason: Found by Story 7.7's browser check, outside its scope boundary. A visually-hidden `<span>` carrying `trips.dayView.coverageAxisDescription` ("The coverage bar spans the full day, from 00:00 to 24:00.") is positioned but never clipped, so its full text box extends to x=415 on a 390px viewport and `document.scrollWidth - clientWidth` measures 25. It is the sole overflowing element, it is present with no dialog open, and `/trips` and `/trips/t1` both measure 0 — so this is the day page's own defect, not the redesigned dialogs' (all four measured `scrollWidth === clientWidth` at 390px). Story 7.3 owns this page and is `done`; Story 7.7 owns exactly one block of the file (the day-details dialog), so it was measured and recorded rather than fixed. Fix is the standard screen-reader-only clip (`position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0)`) — the same treatment `AuthScreenShell.tsx:87` already uses for its language-name spans, which suggests extracting one `visuallyHidden` constant rather than a third hand-rolled copy. Natural home: whichever story next touches Day Detail, or the standing accessibility pass.
decision: 2026-08-01 Resolved by Story 6.9 — reproduced, re-diagnosed and fixed. Measured 25px at 390px and 169px at 1440px on `4978db8`, re-measured 0px in both after the fix. The prescribed clip was **already present and already working**: the span really is clipped, and that is why nobody ever saw the text. The actual cause was a unit — `sx={{ width: 1, height: 1 }}` reads as 1px but MUI maps a bare 0..1 `width`/`height` to a *percentage*, so it compiled to `width: 100%; height: 100%`, and `clip` hides an element without shrinking its layout box, leaving the span to set `scrollWidth` on its own. So this entry's "positioned but never clipped" was wrong about the mechanism and right about the culprit. Fixed via one shared `VISUALLY_HIDDEN` constant with explicit `px` strings, applied to **both** occurrences of the recipe in `TripDayView.tsx` — the twin on the travel-segment edit button was latent only because an `IconButton` is `position: relative` and 28px wide. The entry's own suggestion to extract a single constant rather than hand-roll a third copy was the right instinct; note `AuthScreenShell.tsx:87` still carries its own copy and was left alone as out of scope.
status: done 2026-08-01

### DW-45: The three photo-upload surfaces still state three different size limits

origin: migrated from legacy ledger ("Deferred from: 7-7-trip-create-and-add-entry-dialog-redesign (2026-08-01)"), 2026-08-01
location: `trips.form.heroImageHelper` ("up to 5MB"), `trips.dayImage.fileHelper` ("up to 15MB"), and the two galleries which state none
reason: `PhotoUploadField` deliberately takes its hint line as a prop so each call site passes its own existing key, and the mockup's invented "bis zu 10 MB pro Foto" was adopted nowhere. Reconciling them is a validation/data question (what does the server actually enforce, per surface?) rather than a visual one, so Story 7.7 left all three strings as it found them. Fix is to establish the real per-route limit, then either converge the three or make the helper derive from a shared constant.
note: 2026-08-05 — **documents joined the set, making it four distinct stated limits: 5 / 5 / 15 / 10 MB.** Story 9.1's `trips.documents.uploadZoneHint` states 10 MB, which is what its two upload routes enforce (`MAX_FILE_SIZE_BYTES` in each). The number is deliberately above the 5 MB photo limit because a ticket PDF carrying a map exceeds it, so this is a real fourth value rather than an accidental fifth spelling of an existing one. Tommy's answer to Story 9.1's open question 3 was to fold the reconciliation into that story; the story's own Task 9 said the opposite, and it was **not** done there. The reasons are in 9.1's Completion Notes and they are about specification: no target value was ever named, and converging the four changes the behaviour of three pre-existing upload surfaces that carry no acceptance criterion in that story. It needs `bmad-correct-course` and its own ACs.
status: open
decision: 2026-08-08 Keep enforced numbers, fix only the stated hints — Export each surface's existing `MAX_FILE_SIZE_BYTES` as a shared constant and format every hint string from it, so the stated number is derived from the enforced one and cannot drift again. Give the two galleries the hint they currently lack. No enforced limit changes, so no shipped surface loses capability.

### DW-46: `TripShareDialog.tsx` still carries its own inlined copy of the dialog chrome

origin: migrated from legacy ledger ("Deferred from: 7-7-trip-create-and-add-entry-dialog-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripShareDialog.tsx:404-432, 600-620`
reason: Story 7.5 built the head/body/footer treatment inline (including both MUI traps: the `DialogContent` sibling-selector padding reset and the explicit `aria-labelledby` so the sub-line stays out of the accessible name), and 7.7 extracted exactly that into `components/ui/DialogShell.tsx` for its four dialogs. The share dialog was deliberately not converted — it was in `review`, and rewriting a story under review is how merge conflicts and re-review loops start. It is now the only dialog in the app with a second copy of this chrome, so a change to `DialogShell` will silently not reach it. Fix is a mechanical swap once 7.5 is `done`.
status: open

### DW-47: `TripImportDialog.tsx` now has zero production call sites

origin: migrated from legacy ledger ("Deferred from: 7-8-trip-overview-lower-sections-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripImportDialog.tsx`
reason: Story 7.8 removed the "Import JSON" button (AC3) and the dialog's mount from `TripTimeline.tsx`; the component is now reachable only from `test/tripImportDialog.test.tsx`, and its i18n key `trips.import.action` still resolves for its own submit button label. AC3 explicitly required the underlying import dialog and route to stay intact (`FR33`/`FR34` marked "capability retained and functional; UI entry point removed from the trip overview by Story 7.8"), so this is an intentional zero-call-site state, not dead code. Recorded here so the next reader does not delete the file, its tests or the surviving i18n keys as unused; the next surface to reconnect it (or a redesigned equivalent) inherits this note.
status: done 2026-08-02
resolution: already resolved: Story 2.32 AC6 (UI half) re-landed the entry point. `TripsDashboard.tsx` now renders an outlined "Import backup" button beside "Add trip" in the header and mounts `<TripImportDialog>` at the end of the tree, so the component has a production call site again. The surface chosen is the **trips list, not the trip overview** — an import creates or replaces a whole trip, and 7.8's removal from the overview stands. The dialog itself changed with the reconnect: the `tripId` prop is gone (the overwrite target now comes only from the server-returned conflict set, never from an ambient trip), submission is `multipart/form-data` because the v2 package is a ZIP, and success holds the dialog open on a photo / travel-segment / bucket-list count summary. Pinned by `test/tripsDashboard.test.tsx` ("import entry point") and `test/tripImportDialog.test.tsx`. Note the export half has **not** re-landed — see DW-76, which this entry is paired with.

### DW-48: `TripBucketListPanel.tsx` swallows load errors while collapsed

origin: migrated from legacy ledger ("Deferred from: code review of 7-8-trip-overview-lower-sections-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripBucketListPanel.tsx:464-477`
reason: `loadError`, `loading` and `emptyState` all live inside `<Collapse in={!isCollapsed} unmountOnExit>`. The panel is default-collapsed (Story 4.4 shipped that) and Story 7.8 hoisted the count line into the always-visible header, so on a load failure a user sees "0 entries" in the header — a lie — with no visible error until they click to expand. Not caused by 7.8 (the Collapse behavior pre-dates it) but exposed by the count-line hoist. Fix is either to render `loadError` outside `Collapse` or to gate the count line on `!loadError`. Natural home: the accessibility/error-surface pass that already owns the `data-layout` re-derivation deferred from 7-2 (DW-14).
status: done 2026-08-09
resolution: resolved by sweep bundle dw-trip-bucket-list-panel-error-and-a11y-fi

### DW-49: Bucket-item delete-confirmation dialog uses off-palette `color="error"` red

origin: migrated from legacy ledger ("Deferred from: code review of 7-8-trip-overview-lower-sections-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripBucketListPanel.tsx:647`
reason: Story 7.8 removed exactly this off-palette `#d32f2f` treatment from the trip-level Delete button (`TripTimeline.tsx`, AC2), but the delete-confirmation dialog inside the same panel that story restyled still ships `<Button color="error" variant="contained">`. Task 4 explicitly deferred dialog internals to Story 7.7's scope and 7.7 landed without touching this dialog, so the two Delete confirmations on the Trip Overview now diverge in palette. Fix is a one-word deletion (`color="error"` removed) once the dialog-audit pass is scoped. `theme.palette` has no `error` entry; MUI's stock `#d32f2f` is the value being removed — see DW-33 for the missing theme-level error palette.
status: done 2026-08-01
resolution: already resolved: The off-palette red is gone at the theme level: `MuiButton.containedError` (`theme.ts:320-324`) paints both delete confirms `colors.warn` `#8A5A2B` with a white label at 5.87:1, so `TripBucketListPanel.tsx:647` and `TripDeleteDialog.tsx:125` now render identically and neither shows MUI's `#d32f2f`.

### DW-50: Row-level edit/delete `IconButton`s have 2px cluster gap and no `:focus-visible` treatment

origin: migrated from legacy ledger ("Deferred from: code review of 7-8-trip-overview-lower-sections-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripBucketListPanel.tsx:534-551`
reason: The two 44×44 hit areas sit `gap: 0.25` apart (2px) with no keyboard-focus signal beyond the browser default. WCAG 2.2 target-size guidance and the iOS HIG both call for spacing between adjacent touch targets, and a tab-through user has no signal which button is focused. Pre-existing at the shell level (Day Detail's bucket panel has the same 44px pattern from Story 7.3), so the fix belongs to the standing accessibility polish pass rather than that story. A wider gap (at least 8px) plus a `&:focus-visible` outline treatment on both `IconButton`s closes it; see DW-65 for the app-wide `MuiIconButton` focus gap.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-trip-bucket-list-panel-error-and-a11y-fi

### DW-51: Photo thumbnails are click-only — keyboard and AT cannot open the fullscreen viewer

origin: migrated from legacy ledger ("Deferred from: code review of 7-7-trip-create-and-add-entry-dialog-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/forms/PhotoUploadField.tsx:196-213`
reason: The `<Box component="img">` carries `onClick={image.onOpen}` and `cursor: pointer` but no `tabIndex`, no `role="button"` and no key handler. Pre-existing: HEAD's gallery blocks had the identical pattern, and the Dev Notes explicitly place the `MiniImageStrip` keyboard defect (DW-30) out of scope. What changed is the blast radius and the location — the defect now lives in a new shared primitive used by three surfaces (accommodation gallery, day-plan gallery, day-details preview) rather than in one display component, and the component's own docblock at `:17-21` cites exactly this defect in `MiniImageStrip` as the reason not to reuse it. Fix both together in the photo-viewer story that already owns DW-30: `PhotoUploadField`, `MiniImageStrip`, the two map-dialog call sites and `TripDayMapFullPage`.
status: done 2026-08-02
resolution: resolved by story 6-12-fullscreen-photo-viewer

### DW-52: The file input is never reset, so the same file cannot be re-selected after an upload-then-remove cycle

origin: migrated from legacy ledger ("Deferred from: code review of 7-7-trip-create-and-add-entry-dialog-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/forms/PhotoUploadField.tsx:117-138`
reason: The `<Box component="input" type="file">` has no `value=""` reset and none on the `onChange` path. Pick `photo.jpg`, upload (succeeds, `setGalleryFiles([])`), remove the thumbnail, then pick `photo.jpg` again: the DOM input's `value` still holds it, no `change` event fires, `galleryFiles` stays `[]` and the Upload button stays `disabled`, so the user must choose a different file first. The same shape exists in the day-details dialog around `setDayImageFile(null)`. Pre-existing — HEAD's `TextField type="file"` had no reset either — but now centralised in one component, so one `event.target.value = ""` after `onFilesSelected` fixes all three surfaces at once.
note: 2026-08-05 — **there is now a working reference implementation and a regression test for it in this repo.** Story 9.1's `DocumentUploadField.tsx` carries the `event.target.value = ""` line, and `test/documentUploadField.test.tsx` pins the behaviour by uploading the same file twice and asserting the handler fires twice — verified to go red when the line is removed (`input.value` comes back as `C:\fakepath\…` and the second upload is a no-op, because `userEvent.upload` compares against `input.files` by identity exactly as a browser does). 9.1 deliberately did not fix `PhotoUploadField` itself: it belongs to the accommodation gallery, the day-plan gallery and the day-details dialog, so the one-line change needs its own three-surface check. The fix and the test to copy both exist now, which makes this cheaper than it was.
status: open

### DW-53: The wholesale `@mui/material` mock in `tripDayPlanDialog.test.tsx` has drifted further from real MUI, in ways that hide what it is used to check

origin: migrated from legacy ledger ("Deferred from: code review of 7-7-trip-create-and-add-entry-dialog-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/test/tripDayPlanDialog.test.tsx:33-176`
reason: Three specifics. (a) `MUI_ONLY_PROPS` now includes `open`/`onClose` and `Dialog: Simple`, so the mocked dialog renders its whole body regardless of `open` — an `open` regression in `DialogShell` is structurally uncatchable in the file that pins the most contracts, and `DialogShell`'s real output (`role="dialog"`, `aria-labelledby`, focus trap) is exercised nowhere except three shallow cases in `formPrimitives.test.tsx`. (b) The `TextField` mock wraps its `<input>` in `<label><span>{label}</span>…</label>`, which real MUI never does — and since `FormField` no longer passes `label` to `TextField` at all, every field is now nested in an anonymous empty `<label>` with no production counterpart. (c) The mock hardcodes `value={value ?? ""}` with `onChange`, forcing every field controlled, so a `register()`-driven `FormField` (the pattern in `TripAccommodationDialog` and `TripCreateForm`) would render permanently empty under it. Survivable only because this one file happens to use `useState` throughout — a trap for the next dialog converted onto these primitives. Story 7.7 extended the mock rather than introducing it; the real fix is deleting it and rendering against real MUI with `renderWithProviders`, as the other three contract files now do.
status: open

### DW-54: The accommodation dialog's sub-line is composed by template literal with a hardcoded separator

origin: migrated from legacy ledger ("Deferred from: code review of 7-7-trip-create-and-add-entry-dialog-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx:707`
reason: The sub-line is built as `` `${dayLabel} · ${date}` ``, but Task 7 says "interpolate with `formatMessage`, never template-literal concatenation", and the `·` and the ordering are hardcoded for both languages. Deviation #9 discloses the inlined `Intl.DateTimeFormat` but not this. Folds naturally into the follow-up the notes already record: once 7.8 lands, the short-date formatter moves out of `TripTimeline.tsx` and the sub-line can take a real key at the same time.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-trip-accommodation-dialog-daysubtitle-fi

### DW-55: `daySubtitle`'s `Intl.DateTimeFormat` has no invalid-date guard

origin: migrated from legacy ledger ("Deferred from: code review of 7-7-trip-create-and-add-entry-dialog-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx:700-707`
reason: `format(new Date(day.date))` throws `RangeError: Invalid time value` on an empty or unparseable `day.date`, inside a `useMemo` with no error boundary above it, white-screening the day view rather than dropping the sub-line. `day.date` is typed `string` (`:37`) with no compile-time protection. Reachability is essentially nil given the API contract — recorded only because the sibling helper `toDateOnly` (`TripDayPlanDialog.tsx:168-173`) guards precisely this case for the same field, so the codebase already treats the input as untrusted in one place and not the other.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-trip-accommodation-dialog-daysubtitle-fi

### DW-56: Both full-page maps render "No mapped places yet" underneath their own error banner when the load fails

origin: migrated from legacy ledger ("Deferred from: code review of 7-9-full-page-map-screens-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripOverviewMapFullPage.tsx:151-196`, `TripDayMapFullPage.tsx:392-427`
reason: The empty state is gated on `mapData.points.length === 0` alone. When the fetch throws or returns non-ok, `error` is set and `detail`/`dayDetail` stay `null`, so `points` is empty and the screen shows an `Alert severity="error"` immediately above a full-height box asserting the trip has no locations. The two messages contradict each other, and the empty state's advice ("Add locations to stays or plan items") sends the user to fix data that may be fine. Pre-existing — the branch predates the redesign and Story 7.9 was visual-only — but the empty state is now a full-viewport `minHeight: FULL_PAGE_MAP_HEIGHT` panel rather than a modest one, so the false claim is much louder. Fix is a `&& !error` on the empty-state condition in both files; the same shape exists in both preview panels, so do all four together.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-map-panels-and-full-page

### DW-57: The full-page day map identifies neither the day nor the trip

origin: migrated from legacy ledger ("Deferred from: code review of 7-9-full-page-map-screens-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripDayMapFullPage.tsx:395-403`
reason: After 7.9 the screen's only heading is the card label "Day map" / "Tageskarte". `/trips/{id}/days/{dayId}/map` is reachable by direct URL and by browser history, and nothing on it says which day or which trip is shown. The sibling trip map deliberately kept its trip-name subline for exactly this reason (7.9 Task 4), but the same reasoning was never applied to the day map, which has no AC covering it. Not a regression — the pre-redesign `h6` said "Day map" too — but the asymmetry between two screens redesigned in the same pass is now visible. Fix is a `trips.dayView.title`-based subline (`formatMessage(t("trips.dayView.title"), { index: dayDetail.day.dayIndex })`) in the panel-caption rhythm, matching the trip map's.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-map-panels-and-full-page

### DW-58: The `card` token bundle is now literally duplicated in six components

origin: migrated from legacy ledger ("Deferred from: code review of 7-9-full-page-map-screens-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripDayMapFullPage.tsx:107-113`, `TripOverviewMapFullPage.tsx:66-72`, `TripDayMapPanel.tsx:52-59`, `TripOverviewMapPanel.tsx:30-37`, `TripDayView.tsx:1114-1120`, `TripTimeline.tsx`
reason: `backgroundColor: tokens.card` / `1px solid tokens.borderStrong` / `8px` / `18px`, copied verbatim each time, and the comments in the two newest copies say "identical to …" outright. Story 7.9 was told to copy it verbatim (the reference-not-refactor rule that kept 7.2/7.3's shipped panels untouched), so this is task-sanctioned accumulation rather than a mistake. It is now the most-duplicated token bundle in the app and a change to the `card` treatment has six edit sites. Fix is a single exported `cardSx(tokens)` helper (or a `MuiCard`-style theme slot); the natural home was the token-reconciliation work in Story 7.11.
status: open
seen-again: 2026-08-03 (story 7-13-cost-overview-redesign) — a seventh verbatim copy, `TripCostOverview.tsx`'s `cardSx`, added under the same reference-not-refactor rule; that file also adds a `nestedGroupSx` sibling bundle (`cardAlt` / `border` / 6px / 16px) whose own copies live in `TripsDashboard.tsx`, `TripShareDialog.tsx` and `DialogShell.tsx`, so the extraction now has two bundles to own, not one.

### DW-59: `FULL_PAGE_MAP_HEIGHT = "calc(100vh - 220px)"` under-measures the real chrome, and both full-page map screens scroll

origin: migrated from legacy ledger ("Deferred from: code review of 7-9-full-page-map-screens-redesign (2026-08-01)"; empirically confirmed by the retroactive operator verification of 7-9 and 7-11 on 2026-08-01), 2026-08-01
location: `travelplan/src/components/features/trips/TripDayMapFullPage.tsx:73`, `TripOverviewMapFullPage.tsx:57`
reason: Static measurement of the day-map stack at `md` puts the real chrome near 291px (72px `Toolbar` + 1px `AppBar` border + 96px `Container` `py:6` + 44px back button + 24px `gap={3}` + 2px card border + 36px card padding + about 16px `labelCaps` title + 16px inner `gap={2}`), and the trip map adds a further ~23px for its trip-name subline plus `gap={0.75}` — so the two screens need different offsets while sharing one constant. Empirically confirmed afterwards: `calc(100vh - 220px)` leaves `document.scrollHeight - clientHeight` at 208px on the trip map and 153px on the day map, identical at 1440×1080 and 1280×620, so it is fixed chrome rather than a viewport-dependent effect, and both estimates above are in the right direction and roughly the right size. Pre-existing (`220px` predates the redesign) and 7.9 recovered about 28px by shrinking the card padding and the title. Story 7.9's Task 3 routed the decision to a browser measurement and its Task 8 flagged exactly this ("adjust the constant only if the page actually scrolls"), but the story was advanced to `done` by `bmad-loop confirm` before that pass ran, and the verification happened afterwards against a throwaway copy of `dev.db` on an isolated port in a separate worktree. The fix is a per-file constant change plus a re-measure; it was not folded into 7.9 because that story is committed and confirmed.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-map-panels-and-full-page

### DW-60: Nothing enforces key parity between the two i18n dictionaries

origin: migrated from legacy ledger ("Deferred from: code review of 7-9-full-page-map-screens-redesign (2026-08-01)"), 2026-08-01
location: `travelplan/test/i18nDictionaries.test.ts`, `travelplan/src/i18n/index.ts:4,20`
reason: The only dictionary test asserts `typeof en === "object"`; `Dictionary` is `Record<string, string>` so a key present in `en.ts` and missing from `de.ts` is not a type error; and `translate()` falls back to `dictionary[key] ?? key`, so the miss ships as the raw key string (`trips.dayView.mapBack`) rendered as visible German UI. Story 7.9 added one key and removed one from both files correctly, but by hand and unguarded — as has every i18n-touching story in Epic 7. Fix is a three-line test asserting `Object.keys(en).sort()` equals `Object.keys(de).sort()`, which would also have caught the orphaned-key cleanups that 7.2's review found left behind.
status: done 2026-08-08
resolution: already resolved: travelplan/test/i18nDictionaries.test.ts:25 now asserts `expect(Object.keys(de).sort()).toEqual(Object.keys(en).sort())`, added by Story 6.17 per the docblock at :14-20, and :28-31 additionally pins non-empty values.

### DW-61: `inkMuted` clears the 4.5:1 target on `card` only, and the app's smallest text does not sit on `card`

origin: migrated from legacy ledger ("Deferred from: code review of 7-11-design-token-reconciliation (2026-08-01)"), 2026-08-01
location: `travelplan/src/theme.ts` `colors.inkMuted`; consumers `travelplan/src/components/forms/PhotoUploadField.tsx:174`, `TripDayView.tsx:1866`
reason: Story 7.11 AC4 specified the target against `tokens.card` `#FFFFFF` and `#7A7667` meets it at 4.55:1, but the same token measures 4.33:1 on `cardAlt` `#FBF9F4`, 4.14:1 on `paper` `#F7F4EC` and 3.80:1 on `paperOuter` `#EFEAE0`. The two live consumers on non-`card` surfaces are the 11px photo-upload-zone hint and the 10px coverage-axis tick labels — the smallest text in the app. Clearing `paper` too needs roughly `#736F62`, a visibly darker token, which is a design call rather than a measurement, so it was correctly out of AC4's scope. Recorded because the story statement's goal is that the contrast baseline is "actually met", and for these two sites it is not. Natural home: whichever pass decides whether tertiary text is allowed on `paper` at all, or gives those two sites `inkSoft`. Supersedes the pre-7.11 measurement in DW-28.
status: open
decision: 2026-08-08 Move the two non-card sites to inkSoft — Switch the upload-zone hint and the coverage-axis ticks to `inkSoft`, leaving `inkMuted` unchanged, then extend theme.test.tsx to assert the token's contrast on every surface it is actually used on rather than on `card` alone. Record in the token's comment that `inkMuted` is card-only.

### DW-62: `globals.css`'s `:root` token block has almost no consumers, and nothing enforces parity with `theme.ts`

origin: migrated from legacy ledger ("Deferred from: code review of 7-11-design-token-reconciliation (2026-08-01)"), 2026-08-01
location: `travelplan/src/app/globals.css:1-30`, `travelplan/src/theme.ts` `colors`
reason: `grep -rn "var(--color" src` finds exactly three live reads in the whole app (`--color-ink` twice, `--color-paper` once) plus the `page.module.css` back-compat aliases; nothing reads `--color-ink-muted`, `--color-warn-bg`, `--color-warn-bg-row` or `--color-pill-neutral`. Story 7.11's Task 1 asserted that missing one of the two files means "either TypeScript fails or a CSS consumer silently reads an undefined variable", but for the CSS half the opposite is true — with no consumer, a missed or wrong CSS var produces no symptom, ever, so the darkened `--color-ink-muted` has zero runtime effect and only `theme.ts` matters. Trap 7 ("change one, change both") is enforced by no test, no lint rule and no build step. Same unguarded-parity class as the i18n-dictionary entry DW-60. Fix is either a test asserting the two palettes agree key-for-key, or deleting the unread half of the `:root` block so there is one source of truth rather than two that only look like they agree.
status: open

### DW-63: A past trip with no hero photo loses most of its archival cue

origin: migrated from legacy ledger ("Deferred from: code review of 7-11-design-token-reconciliation (2026-08-01)"), 2026-08-01
location: `travelplan/src/components/features/trips/TripsDashboard.tsx:446-535`
reason: Story 7.11 AC5 correctly moved the `0.78` off the row onto the trip photo and the row border, because a row-level opacity dropped the sub-line and status pill below the contrast target (DW-20). When `heroImageUrl` is null the photo is a near-white `rgba(0,0,0,0.04)` placeholder, so fading it is invisible and the only remaining visual cue is the border composited at 0.78 — a subtle step from `#D9D0BE`. The "abgeschlossen" pill still carries the state as text, which is what `DESIGN.md`'s "colour is never the sole signal" rule requires, so nothing is broken; but a photoless past row now reads much closer to an active one than a photographed one does. AC5 prescribed photo-and-border and was followed exactly — the photoless case is an edge the spec did not consider. Fix needs a UX call: either a second carrier for that case (`filter: grayscale(1)` is a no-op on a grey placeholder, so more likely a step to `tokens.border` on the row edge, or a `cardAlt` row fill), or an explicit decision that the pill alone suffices.
status: done 2026-08-01
decision: 2026-08-01 Close - placeholder fade plus the pill is enough — The photoless case is covered: the world-map placeholder is real image content that receives the 0.78 fade, the row border composites at the same value, and the status pill carries the state as text per DESIGN.md's "colour is never the sole signal" rule.
resolution: closed by human decision: The photoless case is covered: the world-map placeholder is real image content that receives the 0.78 fade, the row border composites at the same value, and the status pill carries the state as text per DESIGN.md's "colour is never the sole signal" rule.
decision: 2026-08-01 Close - placeholder fade plus the pill is enough — The photoless case is covered: the world-map placeholder is real image content that receives the 0.78 fade, the row border composites at the same value, and the status pill carries the state as text per DESIGN.md's "colour is never the sole signal" rule.

### DW-64: Story 7-9's frontmatter says `done` while its body still reads as unverified

origin: migrated from legacy ledger ("Deferred from: code review of 7-11-design-token-reconciliation (2026-08-01)"), 2026-08-01
location: `_bmad-output/implementation-artifacts/7-9-full-page-map-screens-redesign.md`
reason: The frontmatter is `status: done` and `sprint-status.yaml` agrees, but the body's `Status:` line still reads `awaiting-operator`, all six of Task 8's checkboxes are still `[ ]`, and the Change Log has no verification-dated entry — its last line still ends "Status: awaiting-operator." Those three edits were exactly what the story's final `operator_actions` entry required, and the appended Operator Confirmation block both asserts the external actions were carried out and re-lists that entry verbatim, so the file simultaneously claims the bookkeeping was done and shows that it was not. Not caused by Story 7.11; found while reading the epic's recent history. Fix is the three edits the operator action already specified, plus a look at whether the same drift exists on 7-8, which has the same shape — see DW-66 for the structural cause.
status: done 2026-08-01
resolution: already resolved: Reconciled by hand on 2026-08-01: `7-9-full-page-map-screens-redesign.md` now has `status: done` in frontmatter (`:4`) and `Status: done` in the body (`:20`), all six Task 8 checkboxes are `[x]` (`:86-95`), and a verification-dated Change Log entry records the retroactive browser pass. (The `## Auto Run Result` block still reads `awaiting-operator` - that third copy is DW-66's subject, not this entry's three edits.)

### DW-65: `MuiIconButton` gets no focus ring, so the header menu button has no visible keyboard focus

origin: migrated from legacy ledger ("Deferred from: retroactive operator verification of 7-9 and 7-11 (2026-08-01)"), 2026-08-01
location: `travelplan/src/theme.ts` — the `MuiButton` block
reason: Story 7.11 AC6 added `&.Mui-focusVisible` to `MuiButton`, which fixed every `variant="contained"` button as specified (confirmed: `outline: 2px solid #2B2A26` at 2px offset on both auth submits and the trips-list "Add trip"). `MuiIconButton` is a separate component and inherits nothing from that rule: tabbing to the header's `aria-label="Open menu"` button yields `outline: none` / `box-shadow: none` with `:focus-visible` matching. Strictly outside AC6, which named contained buttons only — but `EXPERIENCE.md:104` makes visible focus an unconditional baseline, so the gap survives 7.11. Fix is an `MuiIconButton` `&.Mui-focusVisible` treatment alongside the `MuiButton` one. Note that plain links correctly fall back to the UA ring and need nothing. Verified empirically 2026-08-01 against a throwaway copy of `dev.db` on an isolated port in a separate worktree.
status: done 2026-08-10
resolution: resolved by sweep bundle dw-dw-icon-button-focus-ring

### DW-66: `bmad-loop confirm` sets the frontmatter status but not the body's `Status:` line, so every confirmed story drifts

origin: migrated from legacy ledger ("Deferred from: retroactive operator verification of 7-9 and 7-11 (2026-08-01)"), 2026-08-01
location: `_bmad-output/implementation-artifacts/*.md`
reason: The spec template carries the status twice — once in YAML frontmatter and once as a `Status:` line in the body, plus a third time in `## Auto Run Result`. `confirm` writes only the frontmatter and appends its Operator Confirmation block, then leaves the body untouched, which is why each story's final `operator_actions` entry has to ask the human to "set status: done in BOTH the frontmatter and the body's 'Status:' line" by hand. 7-9 drifted exactly there (DW-64) and 7-11 drifted the same way minutes later despite its own action 10 explicitly warning against repeating it, so this is a structural property of the tool rather than operator error and it will recur on every future park. Fix is either teaching the confirm path to rewrite the body line, or removing the duplicate status from the template so the frontmatter is the only source. Recorded 2026-08-01 after reconciling both stories by hand.
status: open
decision: 2026-08-01 Make the frontmatter the only source in the local template — Remove the body `Status:` line from `.claude/skills/bmad-create-story/template.md` and from the corresponding emission in `SKILL.md`, so newly created stories carry the status only in YAML frontmatter and there is nothing for `confirm` to leave behind. Check which other local skills read the body line before removing it - `bmad-dev-story`, `bmad-dev-auto` and `bmad-loop-*` are the likely readers - and point any that do at the frontmatter instead. Leave existing story files alone: this stops new drift rather than rewriting history, and the `## Auto Run Result` copy is a run record, not a status field.
decision: 2026-08-01 Make the frontmatter the only source in the local template — Remove the body `Status:` line from `.claude/skills/bmad-create-story/template.md` and from the corresponding emission in `SKILL.md`, so newly created stories carry the status only in YAML frontmatter and there is nothing for `confirm` to leave behind. Check which other local skills read the body line before removing it - `bmad-dev-story`, `bmad-dev-auto` and `bmad-loop-*` are the likely readers - and point any that do at the frontmatter instead. Leave existing story files alone: this stops new drift rather than rewriting history, and the `## Auto Run Result` copy is a run record, not a status field.

### DW-67: The bucket-list empty message renders alongside the load-error alert when the fetch fails

origin: code review of 7-12-bucket-list-sidebar-card, 2026-08-01
location: `travelplan/src/components/features/trips/TripBucketListPanel.tsx:394` (`emptyState`), `:415-425` (`loadItems` error paths)
reason: `emptyState` is `!loading && items.length === 0`, and both failure paths in `loadItems` call `setItems([])` alongside `setLoadError(...)`. So a failed `GET /api/trips/{id}/bucket-list-items` renders the error alert *and* "Noch keine Ideen gesammelt." / "No bucket list items yet." together, telling the user their bucket list is empty when the truth is that it could not be read — the one reading under which they might stop looking for data that exists. Pre-existing: the `emptyState` computation predates Story 7.12, which only relocated the panel and capped its height. Surfaced now because 7.12 made the empty-state treatment a confirmed spec decision (`EXPERIENCE.md:81`), so the branch is worth getting right. Fix is a one-line gate: `!loading && !loadError && items.length === 0`. `TripDayBucketListPanel.tsx` should be checked for the same shape.
status: done 2026-08-09
resolution: already resolved: travelplan/src/components/features/trips/TripBucketListPanel.tsx:634-636 — emptyState is now useMemo(() => !loading && !loadError && items.length === 0, ...), gating on !loadError. Fixed by commit 0ebcaed ("sweep dw-trip-bucket-list-panel-error-and-a11y-fi: DW-48, DW-50 via bmad-loop", 2026-08-09).

### DW-68: `trips.bucketList.countLine` has no singular form, so a one-item list reads "1 entries" / "1 Einträge"

origin: code review of 7-12-bucket-list-sidebar-card, 2026-08-01
location: `travelplan/src/i18n/en.ts:378`, `travelplan/src/i18n/de.ts:375`; consumer `TripBucketListPanel.tsx:412`
reason: Both dictionaries define the key as a bare `"{count} entries"` / `"{count} Einträge"` and `formatMessage` does no pluralization, so `items.length === 1` renders ungrammatically in both languages. Pre-existing since Story 4.4 introduced the collapsed count line. The app already has the precedent for handling this: the trips-list gap pill singularizes "N Tage offen" to "1 Tag offen" for N=1 (`EXPERIENCE.md:81`, Trip status variants). Visible on the collapsed card, which is the default state, so it is the first thing a user with one collected idea sees. Worth pairing with a sweep for other unpluralized `{count}` keys rather than fixing this one key alone.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-i18n-plurals

### DW-69: `tripTimelineRoles.test.tsx` unstubs `fetch` at the end of each test body instead of in an `afterEach`, so a failing assertion leaks the stub

origin: code review of 7-12-bucket-list-sidebar-card, 2026-08-01
location: `travelplan/test/tripTimelineRoles.test.tsx` — no `afterEach`; per-test `vi.unstubAllGlobals()` calls as the last statement of most test bodies, and absent entirely from two (`:250`, `:279`)
reason: The file stubs `fetch` per test and tears it down as the final statement of the body. Any assertion that throws before that line leaves the stub installed, so the *next* test in the file runs against the previous test's canned response and fails for reasons unrelated to its own subject — the classic cascading-failure pattern that makes a single real regression look like five. Two tests omit the call entirely, so the leak already exists on the happy path there. Pre-existing; Story 7.12's new case copied the surrounding convention rather than introducing it. Fix is a file-level `afterEach(() => vi.unstubAllGlobals())` and deleting the per-test calls — mechanical, but it touches every test in the file, which is why it was not folded into 7.12. `tripBucketListPanel.test.tsx` already does it the right way and is the model.
status: done 2026-08-08
resolution: already resolved: travelplan/test/tripTimelineRoles.test.tsx:172-176 now has a file-level `afterEach(() => { vi.unstubAllGlobals(); })` (commit 607ddc6, Story 6.10, 2026-08-02), so a failing assertion can no longer leak the stub; only redundant per-test calls remain.

### DW-70: Day Detail's bucket-list card is still unbounded, so Tommy's "optisch übermächtig" concern is only half addressed

origin: code review of 7-12-bucket-list-sidebar-card, 2026-08-01
location: `travelplan/src/components/features/trips/TripDayBucketListPanel.tsx:62` (a plain `Box component="ul"` with no `maxHeight`/`overflow`)
reason: Story 7.12 capped the *Trip Overview* bucket list at 5.5 rows because an unbounded card next to the day list reads as visually overwhelming at twenty collected ideas. Day Detail's sidebar carries a bucket-list card too, but it is a different component with no cap, no scroll region and no collapse, so the same twenty items grow it without limit there. Correctly outside 7.12's scope, which named the trip overview only — recorded because the decision behind the cap is a general one about the card, not about one screen, and because `EXPERIENCE.md:81` now has to explicitly say Day Detail is not capped in order to stay truthful. Fix is applying the same breakpoint-scoped `maxHeight`/`overflowY` pair; the derivation constants in `TripBucketListPanel.tsx` would need to move somewhere shared, and the day panel's rows have the same 12.5px/11px + 44px-hit-area shape, so the metric transfers. Note the day panel has no collapse toggle, so whether it should also start collapsed is a UX call, not a mechanical port.
status: open

### DW-71: The bucket-list scroll container is a tab stop at every width, including where nothing scrolls

origin: retroactive operator verification of story 7-12, 2026-08-01
location: `travelplan/src/components/features/trips/TripBucketListPanel.tsx` — the `List` carrying `tabIndex={0}`
severity: low
reason: Story 7.12 AC3 required the capped scroll container to be keyboard-operable, so the `List` carries `tabIndex={0}`. Verified working at desktop width — ArrowDown moves scrollTop 0 to 40, PageDown to 305 (bottom), and Tab leaves cleanly into the row edit/delete buttons rather than cycling. But the attribute is unconditional while the cap is not: measured at 820px the list reads `maxHeight: none`, `overflowY: visible` and is not scrollable, yet it still takes focus. So below `md` every keyboard user passes through a stop that does nothing. Fix is to make `tabIndex` track the same breakpoint the cap does, which needs the breakpoint in JS rather than only in `sx` — or to accept it. The story's own operator action 6 asked for this judgement and it was never made; recorded here so it is not lost. Related: the same `List` carries `aria-label="Bucket-Liste"`, duplicating the card heading a screen reader already announces (operator action 10, also unjudged — needs a real screen reader, not an automated check).
status: open
decision: 2026-08-08 Accept the tab stop, drop the duplicate aria-label — Leave `tabIndex={0}` unconditional — a focusable region that happens not to scroll at one width is harmless and keyboard-reachable scrolling is the point — and record that reasoning in a comment beside the cap. Remove the List's `aria-label`, which duplicates the card heading a screen reader has just announced.

### DW-72: `AuthScreenShell`'s visually-hidden language names carry the same `width: 1` percentage bug DW-44 turned out to be

origin: Story 6.9's DW-44 fix, 2026-08-01
location: `travelplan/src/components/features/auth/AuthScreenShell.tsx` — the language-switcher's screen-reader span, `sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}`
severity: low
reason: DW-44 looked like a missing clip and was actually a unit: in MUI's `sx`, a bare `width`/`height` between 0 and 1 is a *percentage*, so `width: 1, height: 1` compiles to `width: 100%; height: 100%`. `clip` still hides the text, so nothing is visible — but `clip` does not shrink the layout box, and on Day Detail that span alone gave the page 25px of horizontal overflow at 390px. Story 6.9 fixed both occurrences in `TripDayView.tsx` behind one `VISUALLY_HIDDEN` constant. This third copy has the identical defect and was left alone as out of scope: it is a different screen owned by a different story (7.6), and it may well measure 0 overflow today because its container is narrow and the auth screens are simple. **Not verified either way** — nobody has measured `scrollWidth - clientWidth` on `/auth/login` at 390px. Fix is to promote `VISUALLY_HIDDEN` out of `TripDayView.tsx` into a shared module and use it here, which also removes the third hand-rolled copy DW-44 already complained about. Measure before and after, since the point of the entry is a number.
status: open

### DW-73: The coverage block has no heading and no outline entry after AC9 removed its label

origin: code review of Story 6.9, 2026-08-01
location: `travelplan/src/components/features/trips/TripDayView.tsx` — the Gantt coverage block, around `:1896`
severity: low
reason: Story 6.9 AC9 required `trips.dayView.coverageTitle` to stop rendering, and it does — the code is compliant, this is not a defect in the change. The side effect is that the `Typography variant="labelCaps" component="h6"` it rendered was the coverage band's only entry in the document outline, so heading-based screen-reader navigation now steps from the day title straight past the coverage bar. The band is not nameless (`TripDayGanttBar` carries `ganttAriaLabel`, and the visually-hidden axis description survives), so nothing is unreachable — only unnavigable by heading. This belongs with **DW-31** (the day-detail route has no `h1`-`h4` at all), which Story 6.9 explicitly excluded and whose approach Tommy already decided on 2026-08-01: promote the day title to `h1` and re-level the sections beneath it. Fold this in there rather than fixing it alone.
status: open

### DW-74: `canEditPlanning` defaults to `true` when the day-detail response omits `accessRole`

origin: code review of Story 6.9, 2026-08-01
location: `travelplan/src/components/features/trips/TripDayView.tsx:339` — `const canEditPlanning = detail?.trip.accessRole ? detail.trip.accessRole !== "viewer" : true;`
severity: low
reason: Pre-existing, and `isOwner` on the line above uses the identical fail-open pattern. Recorded now because Story 6.9 widened its blast radius: the flag used to gate a 28px pencil and now gates the whole activity card's `role="button"`, tab stop, pointer cursor and click-to-edit. If the endpoint ever omits `accessRole`, or returns a role string added later that is neither `owner`, `contributor` nor `viewer`, a genuine read-only user gets a fully editable-looking card. No test covers the undefined-role branch — the viewer test stubs an explicit `"viewer"`. Fix is to fail closed, or to narrow the type so an unknown role is a compile error rather than a silent grant. Check whether the same pattern exists on the other trip surfaces before changing one in isolation.
status: done 2026-08-11
resolution: resolved by sweep bundle dw-dw-access-role-fail-closed

### DW-75: Activity cost and accommodation cost are styled two different ways on the same timeline

origin: code review of Story 6.9, 2026-08-01
location: `travelplan/src/components/features/trips/TripDayView.tsx` — `costPillSx` at `:1193` vs `tlCostSx` at `:2385`
severity: low
reason: Story 6.9 AC1 turned the activity card's cost into a filled accent pill in the card head. The accommodation card immediately below it on the same timeline keeps the old plain-bold `tlCostSx`. Newly created by this change rather than pre-existing, but out of scope by design: AC1 is written about the activity card specifically, the two cards have different head structures, and Tommy settled the filled-pill decision on 2026-08-01 for activities only. Worth a deliberate judgement rather than a drive-by: either the accommodation cost becomes a pill too, or the divergence is confirmed as intentional (the accommodation cost is a nightly rate, not a slot cost, so a different treatment may be right). Note the code Story 6.9 deleted carried the opposite rationale — "the mockup puts tl-cost on every card that has one". Related: DW-27, `formatCost` diverges across screens.
status: open
decision: 2026-08-08 Apply the accent pill to the stay cost too — Apply `costPillSx` to the accommodation card's cost, accounting for that card's different head structure, so the timeline reads as one system. Update the layout suite's assertions on the stay cost's styling.

### DW-76: The v2 trip backup export has no user-facing entry point

origin: 2-31-complete-trip-backup-export-with-photos-travel-segments-and-bucket-list, 2026-08-02
location: `travelplan/src/app/api/trips/[id]/export/route.ts` — reachable only by requesting the URL directly
severity: low
reason: Story 7.8 removed the "Export JSON" button from the trip overview (its AC3), and PRD FR33/FR34 record the consequence: "No user-facing entry point exists until one is decided." Story 2.31 deliberately did not pre-empt that decision — its AC8 forbids adding a button, an i18n key or a component test, so the complete v2 ZIP backup (manifest + photo bytes + travel segments + bucket list) now exists behind a URL nobody can reach from the UI. This is the contract *behind* the parked decision, not a half-finished feature. Recorded so the next reader does not treat the missing button as an oversight, and so whoever re-lands the surface knows what is already there to wire up. **Same surface as DW-47** (`TripImportDialog.tsx` has zero production call sites for exactly the same reason): the export trigger and the import dialog will re-land together or not at all — deciding one without the other leaves the pair asymmetric. Note that Story 2.32's AC6 *does* require a reachable "Import trip backup" control, which will make the asymmetry visible the moment 2.32 ships; if that reads wrong, it is a product call for Tommy, not something to fix by quietly adding an export button. **Update 2026-08-02 — the pair is now asymmetric in fact, not in prospect.** Story 2.32's UI half shipped the import control (`TripsDashboard.tsx`, "Import backup", beside "Add trip") and DW-47 is closed; this entry stays open because no export control was added. The "re-land together or not at all" pairing was overruled by an AC, not by a decision: 2.32 AC6 mandated the import half and 2.31 AC8 forbade the export half, so the two stories could not have landed it together even in principle. Standing consequence: a user can restore a backup from the UI but cannot create one there — the only way to produce the `.zip` an import consumes is to request `/api/trips/{id}/export` directly. The remaining work is one button on the trip overview (or on the trips list beside the import control, which is now the nearer precedent) plus its i18n keys; the route, the format and the whole v2 payload already exist. Still a product call for Tommy.
status: done 2026-08-03
resolution: The surface question this entry left open ("still a product call for Tommy" — overview card vs. trips list beside Import) was answered by Story 2.33's own AC1, authored in `epics.md`, not by the implementer: the control belongs in the trip-controls card. Story 2.33 landed that entry point on the **trip overview's controls card, owner-only** — a third `variant="outlined"` button beside "Edit trip" and "Delete trip", gated on `isOwner` to match the route's `hasTripOwnerAccess` 404 (the mismatch that made Story 7.8 remove the old one), with new keys `trips.export.open` / `trips.export.error` in `en.ts` and `de.ts`. It fetches the route and saves the blob under the server's `content-disposition` filename rather than being a plain anchor, so the route's JSON error envelopes surface as an alert in the card instead of being saved to disk as a file. The route, format and payload are consumed exactly as 2.31 shipped them. The asymmetry with the import control is closed, though the two surfaces differ deliberately: import creates or replaces a whole trip and stays on the trips list, export is about the trip you are looking at.

### DW-77: Story 2.32's `## Package Format Contract v2` still describes the base64-in-JSON container that 2.31 did not ship

origin: 2-31-complete-trip-backup-export-with-photos-travel-segments-and-bucket-list, 2026-08-02
location: `_bmad-output/implementation-artifacts/2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list.md` — `## Package Format Contract v2`, and its Open Item #1
severity: medium
reason: 2.32 is already `ready-for-dev` and was authored against a single `.json` file with photo bytes embedded as base64 in `photos[id].data`; its Open Item #1 asserts that a real `.zip` "needs a new dependency." That premise is wrong — `node:zlib` ships `crc32` and a STORE-only archive needs no compressor — and Tommy settled the container as a hand-rolled ZIP on 2026-08-01, after that spec was written. Story 2.31 shipped the ZIP. 2.32's spec was deliberately **not** edited from inside 2.31 (amending another story's spec from within one is how two specs end up disagreeing about who changed what), so the delta is recorded here and 2.32's dev session must read it before it starts. Everything else in 2.32 survives unchanged: the pool indirection, `heroPhotoId` / `imagePhotoId` / `images[].photoId`, `bucketListItems` under `trip`, per-day `travelSegments`, the cross-reference validation and the whole id-remapping design. The four deltas:

- `photos[id]` is `{ contentType, archivePath }`, not `{ contentType, data }`.
- The uploaded package is a `.zip`; the manifest is the member `trip.json`; photo bytes are the members named by `archivePath`.
- Its base64 decode-and-round-trip validation is replaced by ZIP member extraction plus CRC verification; its 5 MB per-photo cap and `contentType` allow-list still apply, to the extracted bytes.
- Its Open Item #1 is closed: the format is a ZIP and no dependency was added.

status: done 2026-08-08
resolution: already resolved: The spec was rewritten to the shipped ZIP container on 2026-08-02: _bmad-output/implementation-artifacts/2-32-...md:36-50 records the correction, :44-45 and :106 use `archivePath`, :199-201 describe zipReader/importPackage with CRC and magic-byte validation, and the change-log entry at :528 states Open Question 1 answered with no zip dependency added.

### DW-78: A v2 manifest POSTed to the v1 import API is silently accepted and stripped

origin: 2-31-complete-trip-backup-export-with-photos-travel-segments-and-bucket-list, code review, 2026-08-02
location: `travelplan/src/lib/validation/tripImportSchemas.ts` — `tripImportPayloadSchema`, the `formatVersion` field
severity: medium
reason: `tripImportPayloadSchema` validates `formatVersion` only as `z.number().int().positive()`, and its objects are non-strict, so zod's default strip silently discards every field v2 added. A user who extracts `trip.json` from a v2 archive and POSTs it to `/api/trips/import` gets a `200` and a restored trip that has lost all travel segments, all bucket-list items, all gallery photos and every pool reference — reported as success. Not caused by this story's code (the v1 importer was already permissive), but this story is what makes a v2 manifest exist, so the hazard is newly reachable. Deliberately not fixed here: Story 2.31's Dev Notes forbid touching the import side or relaxing `tripImportSchemas.ts` in anticipation, and Story 2.32 owns the v2 importer. 2.32 should either gate on `formatVersion` explicitly or reject an unknown version rather than degrading, and note that today's failure mode is silent data loss rather than an error. See also DW-77 (the container delta 2.32 must read first) and DW-76 (neither export nor import is reachable from the UI today, which is why this is not yet user-visible).
status: done 2026-08-08
resolution: already resolved: travelplan/src/lib/validation/tripImportSchemas.ts:506-510 now bounds `formatVersion` by MAX_SUPPORTED_FORMAT_VERSION and answers 'Backup was written by a newer version of this app', and the payload schema models every v2 field (photos/documents/travelSegments/bucketListItems) rather than stripping them.

### DW-79: Deleting an accommodation leaves orphan travel segments with dangling endpoint ids

origin: 2-31-complete-trip-backup-export-with-photos-travel-segments-and-bucket-list, code review, 2026-08-02
location: `travelplan/src/lib/repositories/accommodationRepo.ts:413` — `deleteAccommodationForTripDay`
severity: medium
reason: `TravelSegment.fromItemId` / `toItemId` are plain `String` columns with no foreign key — only `tripDayId` cascades (`prisma/schema.prisma`, `model TravelSegment`). `deleteDayPlanItemForTripDay` compensates by calling `tx.travelSegment.deleteMany(...)` (`dayPlanItemRepo.ts:532`, `:578`), but `deleteAccommodationForTripDay` deletes the accommodation row without any equivalent cleanup, so a segment whose endpoint was that accommodation survives pointing at an id that no longer exists. Pre-existing and not caused by this story — but Story 2.31 is the first code to *export* those endpoint ids, so a backup taken after such a delete carries a dangling `fromItemId`/`toItemId` that Story 2.32's id-remapping cannot resolve. Two candidate fixes, and the choice is a real one: clean up on delete in `accommodationRepo` (fixes the data, matches what `dayPlanItemRepo` already does), or have the export filter segments whose endpoints are absent from the same day's exported records and warn. The first is the root-cause fix; the second alone would leave the orphan rows in the database. Note the `@@unique([tripDayId, fromItemType, fromItemId, toItemType, toItemId])` constraint, which 2.32 will hit if a remap ever collapses two distinct old ids onto one new one.
status: done 2026-08-12
resolution: resolved by story 8-5-travel-segments-that-match-their-day (`e7c1539`) — type-agnostic `removeTravelSegmentsReferencingItemInTransaction` called from both repositories, orphaned-leg classification in `daySegmentPairs.ts`, and undrawn legs excluded from the day's travel-time total. Annotated by hand on 2026-08-12: that story shipped and was reviewed, but its session did not write these closures.
decision: 2026-08-09 Clean up on delete in accommodationRepo (root-cause fix) — Inside deleteAccommodationForTripDay's flow, add a tx.travelSegment.deleteMany({ where: { OR: [{ fromItemId: existing.id }, { toItemId: existing.id }] } }) call before/alongside the accommodation delete, mirroring the pattern already used in dayPlanItemRepo.ts.

### DW-80: The exporter can pool a photo whose `contentType` Story 2.32's importer is specified to reject

origin: 2-31-complete-trip-backup-export-with-photos-travel-segments-and-bucket-list, follow-up code review, 2026-08-02
location: `travelplan/src/lib/repositories/tripRepo.ts` — `toExportPhotoExtension`, `EXPORT_PHOTO_FALLBACK_CONTENT_TYPE`
severity: medium
reason: An `imageUrl` whose extension is outside `jpg|jpeg|png|webp` is still archived, with `archivePath` `photos/pN.bin` and `contentType` `application/octet-stream`, and **no `meta.warnings` line** — `tripRepo.test.ts` "falls back to a binary content type for an extension outside the upload allow-list" pins exactly that, asserting `warnings: []`. Story 2.32's `photoSchema` pins `contentType` to `z.enum(["image/jpeg", "image/png", "image/webp"])` with an explicit "do not widen it", so such a package fails import wholesale — and the export gave no hint at the time it was produced. The `bin` fallback is what Story 2.31's Task 2 mandates, so this is not a deviation and was not patched here; the decision belongs to the importer's story. Only reachable today via a legacy or hand-written DB row (the upload routes accept the three types only), which is why this is low-frequency rather than low-consequence. Three candidate resolutions for 2.32's dev session: widen the allow-list to accept and pass through `application/octet-stream`, have the exporter warn when it uses the fallback, or have the exporter drop the row like any other unarchivable image. Note DW-77 records four 2.31→2.32 deltas and this is not among them.
status: done 2026-08-08
resolution: already resolved: travelplan/src/lib/validation/tripImportSchemas.ts:117-131 now types `photoSchema.contentType` as a non-empty trimmed string with an explicit comment that the exporter's application/octet-stream fallback must pass, with the bytes sniffed instead; pinned by test/tripImportPackage.test.ts:891 and test/tripImportSchemas.test.ts:392-399.

### DW-81: Nothing enforces the Node floor that `zlib.crc32` needs

origin: 2-31-complete-trip-backup-export-with-photos-travel-segments-and-bucket-list, follow-up code review, 2026-08-02
location: `travelplan/package.json` — no `engines` field; `.github/workflows/*` pin `node-version: 20` (floating minor)
severity: low
reason: `zipArchive.ts` depends on `zlib.crc32`, added in Node 20.15.0 / 22.2.0. Story 2.31 verified it against Node 20.19.2, but that is an observation, not a constraint: `package.json` declares no `engines` at all and CI pins only the major. A self-hosted deployment on Node 20.0–20.14 gets `crc32 is not a function` on every export request, which the route's bare `catch` turns into an unexplained `500` with nothing logged. Pre-existing in the sense that the project has never declared an engine floor — this story is the first code that makes one load-bearing. Fix is one line (`"engines": { "node": ">=20.15" }`), but it is a project-wide toolchain policy rather than a story-scoped change, and note npm does not enforce `engines` without `engine-strict`. Worth pairing with Story 8.1's Node 24 bump, which will want to revisit the floor anyway.
status: done 2026-08-15
resolution: already resolved: travelplan/package.json:5-7 now declares `"engines": { "node": ">=24 <25" }` and both workflows plus .nvmrc pin Node 24 (migration-guard.yml:22, security-audit.yml:46, .nvmrc), landed in f6ed931 / 66b0b01 — the floor is far above the 20.15 zlib.crc32 needs.

### DW-82: A photo file that disappears between the assembly-time stat and the stream-time read truncates an archive already sent as 200

origin: 2-31-complete-trip-backup-export-with-photos-travel-segments-and-bucket-list, follow-up code review, 2026-08-02
location: `travelplan/src/lib/trips/zipArchive.ts` — the `fs.readFile` inside `pull`; `tripRepo.ts` — `registerPhoto`'s `fs.stat`
severity: low
reason: The design deliberately stats every pooled photo during payload assembly so AC4's pool/member set equality holds before the first byte goes out, and the code comment says so. But the bytes are read much later, inside the stream's `pull`. If the file is deleted, replaced or made unreadable in between — a concurrent image delete, an operator pruning uploads — `fs.readFile` rejects, the stream errors after the `200` and the `Content-Disposition` are on the wire, and there is no way to retract them. Chunked transfer means a well-behaved client sees a network error rather than silently saving a corrupt file, which is why this is low rather than medium, but a client that saves what it got keeps a ZIP with no end-of-central-directory record. No test covers the path and `pull` has no `try`/`catch` that could skip the member instead. Not patched here: the honest fixes are structural (hold an open file descriptor from assembly through to the read, or capture `stats.size` — already in hand at the stat and currently discarded — and fail deterministically when it changes), and neither is a drive-by. The same window is what makes a post-check symlink swap theoretically exploitable, though that already requires write access to the upload directory.
status: open
decision: 2026-08-09 Capture stats.size at assembly time and fail deterministically if it changes at read time — Store stats.size (already computed in registerPhoto's existing fs.stat call, currently discarded) alongside each pooled photo, then in pull() compare the freshly-read buffer's length against the stored size and throw/abort the stream if they differ, rather than silently emitting a truncated member.

### DW-83: One `application/octet-stream` photo makes a whole v2 backup unrestorable

origin: 2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list, dev session, 2026-08-02
location: `travelplan/src/lib/validation/tripImportSchemas.ts` — `photoSchema`; `travelplan/src/lib/trips/importPackage.ts` — `PHOTO_SIGNATURES`
severity: low
reason: Story 2.32 Task 1 mandates a `contentType` allow-list of exactly `image/jpeg` / `image/png` / `image/webp`, matching `ALLOWED_TYPES` in the three upload routes, with an explicit "do not widen it". The export's `application/octet-stream` / `photos/pN.bin` fallback (`tripRepo.ts`, `toExportPhotoExtension`) is therefore **rejected**, and because the check is a whole-payload Zod failure the entire backup fails to import rather than degrading — one anomalous image row makes the file unrestorable, with no way for the user to skip it. This is the AC3-faithful reading (a photo whose type cannot be validated is not written to disk unvalidated) and it is what shipped, but it is a real sharp edge and it is the resolution of DW-80's open three-way choice. Only reachable via a legacy or hand-written `imageUrl` row — the upload routes accept the three types only — so it should never fire in practice. The alternative, if it ever does: skip the offending photo and surface it as a warning alongside `meta.warnings`, which needs a warning channel on the import response that does not exist today. Open Question 5 in the story flags the same trade-off as a product call.
status: done 2026-08-02
resolution: The premise was wrong on both ends and the fix removed it. `contentType` is no longer an allow-list enum — `tripImportSchemas.ts`'s `photoSchema` takes any non-empty string, because the declared type was never evidence of anything: `trips/[id]/hero-image/route.ts:86` picks the stored extension from the client-supplied `file.type` **without sniffing**, so a PNG uploaded as `image/jpeg` is stored `hero.jpg`, exported as `image/jpeg`, and was then rejected on import — the enum was making the app's own backups unrestorable, not just hand-written ones. It could also fire on this importer's own output, since a v1 `imageUrl` is written verbatim and `/uploads/.../day.jfif` round-trips back out as octet-stream. The bytes are now the sole authority: `sniffPhotoContentType` (`importPackage.ts`) allow-lists JPEG/PNG/WebP signatures, `validatePackagePhotos` fails a member matching **none** of them (still a `validation_error`, which is AC3's real intent — reject data that is not a decodable image), and `tripRepo.ts` rewrites each pool entry's `contentType` from the sniff before `importPhotos.ts` derives the on-disk extension, so a mislabelled member lands as `hero.png` rather than as a `.jpg` that is not one. No warning channel was needed after all. Pinned by `test/tripImportPackage.test.ts` (declared-vs-sniffed, octet-stream accepted, no-signature rejected), `test/tripImportSchemas.test.ts` and `test/tripRepo.test.ts` ("names a restored file for what its bytes are"). Open Question 5 in the story is rewritten to record that the question is moot.

### DW-84: `meta.formatVersion` is still validated only as "a positive integer"

origin: 2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list, dev session, 2026-08-02
location: `travelplan/src/lib/validation/tripImportSchemas.ts` — `tripImportPayloadSchema`, `meta.formatVersion`
severity: low
reason: DW-78 asked Story 2.32 to "either gate on `formatVersion` explicitly or reject an unknown version rather than degrading". The backend half resolved the *consequence* DW-78 was actually about — a v2 manifest sent to the JSON body path is no longer silently stripped: `photos`, `travelSegments`, `bucketListItems`, `images`, `heroPhotoId` and `imagePhotoId` are all in the schema now, so they survive, and a manifest that declares a photo pool with no accompanying bytes is rejected with a `validation_error` 400 instead of quietly losing every image. What is *not* done is the version gate itself: `formatVersion: 99` still parses, and a future v3 field would be stripped by zod's default strip exactly as v2's were. Not tightened here because a hard gate would make the importer reject its own forward-compatible input for no benefit while there is no v3, and the story's task list does not ask for one. Whoever adds v3 must add the gate at the same time.
status: done 2026-08-02
resolution: Gated in the 2.32 review pass. `meta.formatVersion` is now `.max(MAX_SUPPORTED_FORMAT_VERSION)` (`= 2`, declared in `travelplan/src/lib/trips/importLimits.ts`) and answers "Backup was written by a newer version of this app". The reasoning for deferring turned out to be backwards: the concern was that a gate would reject "forward-compatible input", but zod's default strip means a v3 manifest does not degrade gracefully — it imports, reports **success**, and silently discards every field v3 added. Silent partial restore is the one failure mode a backup tool must not have, and it is strictly worse than a clear refusal the user can act on. Whoever adds v3 now raises one constant rather than remembering to add a guard. Pinned by `test/tripImportSchemas.test.ts` → "manifest ceilings" ("accepts the newest format version it knows" / "refuses a format version newer than it can read").

### DW-85: Overwriting a trip with a **v1** backup deletes the upload directory that backup's own URLs point at

origin: 2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list, dev session, 2026-08-02
location: `travelplan/src/lib/repositories/tripRepo.ts` — the post-commit stash/discard around `importTripFromExportForUser`'s overwrite mode; `travelplan/src/lib/trips/importPhotos.ts` — `stashTripUploadDir`
severity: medium
reason: AC5 requires an overwrite to replace "previously uploaded files on disk" with no orphans left, and Task 3 spells out the mechanism: rename `getTripUploadDir(targetTripId)` aside before writing, delete it on success. That is what shipped, and it is unconditional. A **v1** backup carries no photo pool — only verbatim `heroImageUrl` / `imageUrl` strings — so overwriting a trip with its own pre-2.31 export deletes the very files those strings name, leaving rows pointing at 404s. Before this story the overwrite path never touched the disk, so this is a behaviour change for that one combination. Not special-cased because every alternative trades one AC against the other: skipping the cleanup when the payload has no pooled photos satisfies the v1 case but lets a photo-free v2 backup leave orphans behind, and detecting "this v1 URL names the target trip's own directory" is a heuristic on a free-text column. A v2 backup, which is what the export produces today, restores its photos correctly and is covered by `tripBackupRoundTrip.test.ts`. Candidate fix if it bites: keep any file whose path is still referenced verbatim by a restored row, and delete only the rest.
status: done 2026-08-02
resolution: Superseded rather than deferred, and neither AC had to give. The filesystem replacement stays unconditional — AC5's "no orphaned files" is untouched — but the *rows* no longer keep a string naming a file the same operation just deleted, which is the other half of AC5 ("no orphaned rows"). `tripRepo.ts`'s `dropReplacedUploadUrl` stores `null` in place of a v1 `heroImageUrl` / `imageUrl` when, and only when, three things hold at once: the mode is **overwrite**, the reference has no pooled replacement, and the URL points into the *target trip's own* upload directory (`/uploads/trips/<targetId>/`). That last condition is what the original entry dismissed as "a heuristic on a free-text column", and it is not one — the prefix is the exact directory being deleted, so containment is decidable rather than guessed. Create-new is deliberately untouched: it deletes nothing, the URL names some other trip's directory, and AC2 plus the seven original v1 tests require it back verbatim. A null renders as "no image" instead of as a broken one. Pinned by `test/tripRepo.test.ts` ("clears v1 image urls that name files the overwrite just deleted" and its create-new counterpart, "keeps a v1 url pointing at another trip's directory").

### DW-86: Two concurrent overwrite imports of the same trip can destroy each other's photo files

origin: 2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list, code review, 2026-08-02
location: `travelplan/src/lib/trips/importPhotos.ts` — `stashTripUploadDir` / `restoreStashedTripUploadDir`; `travelplan/src/lib/repositories/tripRepo.ts` — the post-commit disk phase
severity: medium
reason: Nothing serializes imports against a trip id. Import A renames `<tripDir>` to its stash; import B's rename then hits `ENOENT`, which `stashTripUploadDir` swallows by design (a photo-free trip has no directory), so B proceeds believing there was nothing to stash. Both then write into `<tripDir>`, and the hero and day filenames are deterministic (`hero.<ext>`, `day.<ext>`) rather than randomized, so they collide. If B fails, its cleanup unlinks paths that may now be A's files and its `restoreStashedTripUploadDir(null)` is a no-op; if both succeed, A's `discardStashedTripUploadDir` deletes the original directory while the surviving rows are B's, leaving a mix of both imports on disk. Not patched here: the fix is a real per-trip lock (an exclusive `mkdir` sentinel, or a DB advisory row) with its own stale-lock and crash-recovery semantics, which is a design decision rather than a drive-by. Requires the same owner to run two overwrites of one trip at once, so it is unlikely but not synthetic — a double-clicked submit on a slow upload is enough.
status: done 2026-08-11
resolution: resolved by Story 8.4 (commit 9a99dda), implementing this entry's recorded decision. `acquireTripImportLock` / `releaseTripImportLock` in `travelplan/src/lib/trips/importPhotos.ts` use an exclusive `mkdir` of `<tripDir>.import-lock` with a `randomUUID` holder nonce; `importTripFromExportForUser` wraps `runTripImport` and acquires BEFORE the transaction (not at `stashTripUploadDir`, or the loser would commit rows it then had to unwind), releasing in a `finally`. Three properties review had to add on top of the decision: the key is resolved through `findFirst({ id, userId })` because locking on the raw `targetTripId` produced `mkdir` then `rm -rf` outside the media root; the stale reclaim is `ino`-verified because `fs.rename` alone let two callers both hold one lock; and a 60s `mtime` heartbeat makes the staleness timeout mean 'the process is gone' rather than 'the import is slow'. `stashTripUploadDir`'s `ENOENT` swallow is unchanged, as this entry requires. The sentinel is also removed when the trip is deleted.
decision: 2026-08-09 Exclusive mkdir sentinel per trip — Before stashTripUploadDir runs, attempt an exclusive directory creation (e.g. `<tripDir>.import-lock`) as a lock; release it in a finally after the import completes or fails. Needs an explicit staleness timeout (e.g. lock older than N minutes is assumed abandoned and reclaimed) since a crashed process leaves the sentinel behind forever otherwise.

### DW-87: The overwrite stash lives inside the publicly-served uploads root and can outlive the request

origin: 2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list, code review, 2026-08-02
location: `travelplan/src/lib/trips/importPhotos.ts` — `stashTripUploadDir`, `discardStashedTripUploadDir`
severity: medium
reason: The stash is `${tripDir}.import-<timestamp>-<random>`, a sibling of the trip's own upload directory and therefore under `public/uploads/trips/`, which Next serves statically with no auth check. `discardStashedTripUploadDir` is deliberately called with `.catch(() => undefined)` — correctly, since the import has already succeeded and a failed cleanup must not be reported as a 500 — and an existing test pins that behaviour. The consequence is that a cleanup failure (held handle, AV scanner, EBUSY) leaves a complete copy of every photo the overwrite replaced permanently readable at a guessable path and referenced by no row. The code comment calls this "untidy, not harmful", which understates it. Fix is to stash outside the public root, but the naive version risks `EXDEV` if the uploads root is its own mount, so it needs a deliberate choice of location plus a sweeper for whatever is left behind.
status: done 2026-08-09
resolution: already resolved: travelplan/src/lib/trips/uploadPaths.ts:35-83 (getMediaRoot) and travelplan/src/app/uploads/[...path]/route.ts:252-286 - Story 8.3 (commit 3be7c37, 'story 8-3-uploaded-media-behind-the-login') moved the media root outside public/ via MEDIA_STORAGE_ROOT, with a runtime guard at uploadPaths.ts:53-64 that throws if MEDIA_STORAGE_ROOT is ever configured inside public/, and the only read path (src/app/uploads/[...path]/route.ts) now requires requireSession + hasTripReadAccess (route.ts:254, :284) before streaming any byte.

### DW-88: A create-new import restores a v1 image URL verbatim, cross-linking another trip's — possibly another user's — upload directory

origin: 2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list, code review, 2026-08-02
location: `travelplan/src/lib/repositories/tripRepo.ts` — `dropReplacedUploadUrl`, called with `replacedUploadPrefix: null` on the create-new path
severity: medium
reason: AC2 requires a v1 backup to restore "exactly as before", and the seven original v1 tests pin the verbatim string, so create-new deliberately keeps `heroImageUrl` / `imageUrl` as written (DW-85's resolution narrowed the nulling to overwrite only, on purpose). The case that was not considered: user X imports a backup exported by user Y whose photo the *export* had to skip, so `heroPhotoId` is null but the v1 URL survives. X's trip then stores `/uploads/trips/<Y-trip-id>/hero.jpg` and renders Y's image — no bytes were copied and no access check applies, because the file is served statically. It breaks silently the moment Y deletes or overwrite-imports that trip. Not patched here because the honest fix is a product call between three options that AC2 does not choose between: refuse the cross-trip URL, null it, or copy the bytes if the file happens to be present. Reachable only through a shared export whose photos were already incomplete.
status: done 2026-08-11
resolution: resolved by Story 8.4 (commit 9a99dda), implementing this entry's recorded decision on the create-new path. `isForeignTripUploadUrl` in `tripRepo.ts` nulls a stored URL that does not resolve into the created trip's own directory, decided on the RESOLVED path rather than a string prefix (three spellings evade a prefix test while resolving to the same file) and failing closed for a URL that escapes the media tree; the count is reported as `droppedImageCount` with a warning. Note the security half of this entry was already closed by Story 8.3's authorising serve route, so the harm addressed here is a row coupled to another trip's lifetime, not a cross-user read - the ledger's original wording predates 8.3. AC7's claim that seven v1 tests pass unmodified was a miscount: two are create-new tests over a foreign URL and their assertions moved to `null`; the overwrite path is unchanged, and the residual there is recorded as DW-302.
decision: 2026-08-08 Null the foreign URL and warn — On the create-new path, null any `/uploads/trips/<id>/...` URL whose trip id is not the trip being created and add an import warning naming how many images were dropped. The imported trip then has no image instead of a broken one, and the v1 verbatim rule is narrowed to URLs that still resolve.

### DW-89: The precise diagnostics the package reader produces never reach the user

origin: 2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list, code review, 2026-08-02
location: `travelplan/src/app/api/trips/import/route.ts` — the `parseImportPackage` failure branch and the Zod failure branch; `travelplan/src/components/features/trips/TripImportDialog.tsx` — `resolveApiError` / `readIssues`
severity: low
reason: `zipReader.ts` and `importPackage.ts` produce genuinely useful, member-level messages ("Archive entry failed its CRC-32 check: photos/p3.jpg", "Archive is missing its trip.json manifest"), and the route returns each as `apiError(code, message)` — with no `details`. The dialog renders `resolveApiError(code)` plus `readIssues(details)` and never `error.message`, so all of them collapse into "This backup could not be read. It may be incomplete or damaged." The `details` path works only for `validatePackagePhotos`, which is the one failure that populates `issues`. Zod payload failures are worse: their `details` is `error.flatten()`, whose `{ formErrors, fieldErrors }` shape yields an empty `issues` array, so the multi-issue list the dialog builds never renders for them either. The reader's diagnostics are the main thing that makes a damaged package diagnosable, and today they exist only in the server response body. Fix is to route both through the same `{ issues: string[] }` channel `validatePackagePhotos` already uses — cheap, but it needs a deliberate decision about how much server-side detail to expose to a client, which is why it is not a drive-by.
status: open
decision: 2026-08-09 Route every failure through the same {issues: string[]} channel — Wrap the reader's/importPackage's message (and, for Zod, a flattened list of field errors converted to strings) into `{ issues: [message, ...] }` on every failing apiError call in route.ts, so TripImportDialog's existing readIssues renders them without any client-side change.

### DW-90: An archive re-zipped from an extracted folder is rejected, though the code reads as though it is supported

origin: 2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list, code review, 2026-08-02
location: `travelplan/src/lib/trips/importPackage.ts` — `isArchiveBookkeeping` and the manifest lookup (`member.name === "trip.json"`)
severity: low
reason: `isArchiveBookkeeping` and `zipReader.ts`'s zero-length-DEFLATE tolerance exist to accept a backup a user unzipped and re-zipped with a desktop tool, and the comments say so. But the manifest is found by exact name and every member outside `photos/` is a hard rejection, so the ordinary way of doing that — right-click → Compress on the *extracted folder* — produces `trip-italy/trip.json` and `trip-italy/photos/p1.jpg` and is rejected with "Archive is missing its trip.json manifest". Only selecting the folder's *contents* works. The rejection is safe, so this is a usability and comment-accuracy gap rather than a defect: either strip a single common top-level directory prefix before matching, or correct the comments to say which re-zip shapes are actually supported.
status: open
decision: 2026-08-10 Correct the comments to state only folder-contents re-zips are supported — Rewrite the isArchiveBookkeeping and openImportPackage comments so they state plainly that members must sit at the archive root and that an archive re-zipped from an extracted folder is refused by design, and make the user-facing refusal message say so. No change to the triage itself.

### DW-91: A conflicting import re-uploads the entire package to answer the conflict prompt

origin: 2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list, code review, 2026-08-02
location: `travelplan/src/components/features/trips/TripImportDialog.tsx` — `submitImport`
severity: low
reason: The first submit sends the file with no strategy; the route answers 409 with the same-name conflicts; the user picks overwrite or create-new and `submitImport(strategy)` builds a fresh `FormData` around the same `File`. A 100 MB backup whose trip name already exists therefore costs 200 MB of upload and two full ZIP parse + CRC verification passes before a single row is written, and on a slow connection the user waits through the whole upload twice. Inherent to the stateless two-request conflict protocol Story 2.10 established, which was cheap when the body was JSON and is not now that it can be 100 MB. Fixes all have real cost: a pre-flight name check before uploading (racy, but cheap and probably right), or a server-side staged upload the second request refers to by token (needs storage and expiry).
status: done 2026-08-08
resolution: closed by human decision: Accepted: the second upload happens only on a name conflict, the package is already bounded by the import size limit, and both alternatives add either a race or server-side staged storage with an expiry sweeper for no user-visible gain.
decision: 2026-08-08 Accept the double upload — Accepted: the second upload happens only on a name conflict, the package is already bounded by the import size limit, and both alternatives add either a race or server-side staged storage with an expiry sweeper for no user-visible gain.

### DW-92: A failed overwrite leaves the trips list showing the trip as it was before the import that already replaced it

origin: 2-32-complete-trip-backup-import-with-photos-travel-segments-and-bucket-list, code review, 2026-08-02
location: `travelplan/src/components/features/trips/TripImportDialog.tsx` — the error branch of `submitImport`; `travelplan/src/lib/repositories/tripRepo.ts` — the post-commit disk phase in overwrite mode
severity: low
reason: Overwrite commits its rows and only then writes photos, and on a write failure it deliberately does **not** delete the trip (destroying the trip the user was replacing would be strictly worse — see the story's Completion Notes, decision 2). So a `photo_write_failed` 500 means the database *has* been replaced while the response says the import failed. The dialog calls `onImported()` only on success, so the list behind it is never refetched and keeps showing the pre-import trip until the user reloads. The row state is correct and recoverable by re-running the import; only the client's view of it is stale. Fix is to refetch on the overwrite-error path too, which is a few lines, but "the request failed, therefore refresh the list" is confusing enough to be worth pairing with copy that explains the trip was replaced but its photos were not written.
status: open

### DW-93: Next's 10MB body cap makes the 100MB import limit unreachable — every photo-bearing import fails

origin: retroactive operator verification of story 2-32, 2026-08-02
location: `travelplan/next.config.ts` (empty), `travelplan/src/lib/trips/importLimits.ts:14`, `travelplan/src/middleware.ts:66`
severity: critical
reason: `MAX_IMPORT_PACKAGE_BYTES` is 100 MB, but `middleware.ts:66`'s matcher includes `/api/trips/:path*`, so Next buffers the import request for the middleware and caps that buffer at **10 MB** by default. A 13.4 MB export (one trip, four photos) is truncated mid-body; `request.formData()` then throws and the route answers `400 invalid_form_data` — "this backup could not be read, it may be incomplete or damaged" — for a backup that is perfectly intact. Next logs the real cause server-side ("Request body exceeded 10MB for /api/trips/import"), which no user sees. `importLimits.ts:14` states the wrong premise: "The App Router has no bodyParser.sizeLimit equivalent, so nothing caps a request body unless the handler does." That is false for Next 16 whenever the route is in the middleware matcher. **Verified empirically 2026-08-02**: the same import returns 400 with the stock config and 200 with `experimental: { proxyClientMaxBodySize: "110mb" }` in `next.config.ts` (note the key moved — `middlewareClientMaxBodySize`, which Next's own error message still names, is deprecated in this version). Raising nginx's `client_max_body_size` is necessary but not sufficient; the app's own cap sits behind it. This blocks story 2-32's core purpose.
status: done 2026-08-08
resolution: already resolved: Story 2.34 fixed the premise: travelplan/src/middleware.ts:121 excludes the import route from the matcher, next.config.ts:50 sets `experimental.proxyClientMaxBodySize`, the body is streamed to a temp file, and importLimits.ts's docblock now records the corrected reasoning.

### DW-94: A skipped photo's URL is carried into the imported trip, pointing back at the source trip's directory

origin: retroactive operator verification of story 2-32, 2026-08-02
location: `travelplan/src/lib/trips/importPhotos.ts`
severity: low
reason: When the export skips an image whose file is missing on disk (it warns, correctly), the import still writes the *original* `image_url` onto the new trip's row. Measured after a `createNew` import: the copy carried `/uploads/trips/<SOURCE-ID>/days/<SOURCE-DAY>/day.png` alongside its own correctly-rewritten `/uploads/trips/<NEW-ID>/…` paths. Nothing renders either way — the file never existed — so no pixel is lost. But the row is a dangling cross-trip reference, and after the source trip is deleted it points into a removed directory. Nulling the URL when the photo is skipped would be the honest write. Everything else verified clean: byte-identical copies under the new trip's own ids, the source's upload dir removed on delete, the copy surviving that delete, a v1 (`formatVersion: 1`) backup importing with no error, and overwrite replacing rather than duplicating (41 days not 82, 2 bucket items not 4, zero orphan rows).
status: done 2026-08-02
resolution: fixed in `travelplan/next.config.ts` with `experimental.proxyClientMaxBodySize = \"110mb\"`; proven by a 16.0 MB round-trip returning HTTP 200 with 5 photos written and no truncation warning, where the stock config returned 400 invalid_form_data

### DW-95: 143 pre-existing `tsc --noEmit` errors and no typecheck gate

origin: incidental to story 6-10 review, 2026-08-02
location: `travelplan/package.json` (scripts), `travelplan/test/**`
severity: low
reason: `npx tsc --noEmit` reports **143 errors**, identical on the 6-10 branch and on its baseline `e990d3f` — none introduced by this story, and none in application source. They are concentrated in test files, overwhelmingly one shape: hand-rolled `fetch` stubs typed as `{ ok, status, json }` object literals assigned where `Promise<Response>` is expected ("missing the following properties from type 'Response': headers, redirected, statusText, type, and 9 more"). `package.json` has no `typecheck` script — `lint` is the only static gate — so nothing in CI or the dev loop ever surfaces these, and the count is free to grow. The consequence today is nil at runtime (Vitest transpiles without typechecking, and `next build` only checks the app graph), but it means TypeScript cannot be trusted as a signal in the test suite: a genuine type error in a new test is indistinguishable from the 143 already there. Fix is a shared typed `mockFetchResponse` helper in `test/helpers/` plus a `typecheck` script wired into the same gate as `lint`.
status: done 2026-08-08
resolution: resolved by sweep bundle dw-lint-typecheck-and-test-helpers

### DW-96: DESIGN.md's "hero shows one navigation or action button only" rule is now contradicted by the day hero it governs

origin: incidental to story 6-11 review, 2026-08-02
location: `_bmad-output/planning-artifacts/ux-designs/ux-TravelPlan-2026-07-27/DESIGN.md` — the `hero-photo (with scrim)` component entry
severity: low
reason: The design spine states the hero shows "**title, date/breadcrumb, and one navigation or action button only** — never stats". Story 6.9 already put two controls there (back-to-trip plus the owner-gated day-image action); story 6.11 adds a `⋯` overflow and two chevrons, taking the day hero to five. The controls themselves are not the problem — Tommy decided the chevron placement on 2026-08-01 and Epic 6's context records "The hero carries navigation" as the settled pattern — but DESIGN.md was never updated to match, so the approved spine now describes something the flagship screen contradicts, and the next screen built from it will inherit a rule nobody follows. Either restate the rule (e.g. one *labelled* action in each header slot, with photo-edge navigation exempt) or record the exception against the day hero. Not fixed in 6-11: DESIGN.md is an approved design artifact and amending it is a design-authority call, not a side effect of a layout story.
status: open
decision: 2026-08-08 Restate the rule to match the shipped pattern — Rewrite DESIGN.md's hero rule to describe what shipped and why: one labelled action per header slot, with photo-edge navigation and the overflow menu exempt because they are chrome rather than actions. Keep the intent the original rule protected — a hero must not become a toolbar — as an explicit ceiling on the number of visible controls.

### DW-97: The global header menu's trigger announces no popup, on the same defect just fixed on the day hero

origin: incidental to story 6-11 review, 2026-08-02
location: `travelplan/src/components/HeaderMenu.tsx` — the hamburger `IconButton`
severity: low
reason: The trigger carries `aria-label` but no `aria-haspopup`, `aria-expanded` or `aria-controls`, so a screen-reader user hears "Open menu, button" with no indication it opens a menu or whether it is currently open. Story 6.11 introduced a second menu trigger on the day hero and gave it all three, which is what surfaced this — the two now diverge. Not fixed in 6.11 because that story's AC5 explicitly forbids modifying `HeaderMenu.tsx`; the same one-line fix applies there and should be taken with whatever next touches that component.
status: done 2026-08-10
resolution: resolved by sweep bundle dw-dw-header-menu-a11y-and-navigation

### DW-98: On-photo chrome is unreadable over bright photography — the scrim only protects the title

origin: operator verification of story 6-11, 2026-08-02
location: `travelplan/src/components/features/trips/TripIcons.tsx` (`HERO_SCRIM`, `ON_PHOTO_CHROME`), applied in `TripDayView.tsx` and `TripTimeline.tsx`
severity: medium
reason: `ON_PHOTO_CHROME` is a white glyph on `rgba(255,255,255,.18)` with a `rgba(255,255,255,.55)` border, and `HERO_SCRIM` is a four-stop gradient reaching 0.88 only at the **bottom** of the hero. Everything above the title therefore sits on the raw photograph. Measured against a near-white (`#FAFAF8`) day image, rendered pixels: header row (back button, day-image edit, the new overflow) composites to `rgb(220,220,217)` — **white on it is 1.37:1**; the chevrons' midpoint to `rgb(168,167,164)` — **2.41:1**; only the title's band reaches 5.66:1. A snow, sky or sand photo makes the entire control row invisible. Not introduced by 6.11: the back button and the day-image pencil predate it and score worse than its chevrons, and the same treatment carries the trip overview's share action. The fix is a design-system decision, not a story-level patch — either the scrim gains coverage at the top (which changes every hero's look), or on-photo controls take a dark translucent fill with a light glyph instead of the current light-on-light. Same class as DW-71 and the standing contrast pass: it is about what the tokens promise, not about who applied them.
status: open
decision: 2026-08-15 Promote HERO_CHEVRON_BACKING to a shared on-photo backing, applied only where measured — Move HERO_CHEVRON_BACKING out of TripDayView.tsx:291 into TripIcons.tsx beside ON_PHOTO_CHROME, exported as the shared backing for on-photo controls that sit on unscrimmed photo area, and carry its measurement comment (TripDayView.tsx:265-290) with it. Apply it to the trip-overview share button at TripTimeline.tsx:695 and to the day hero's back button and day-image pencil, which score worse than the chevrons did. Leave ON_PHOTO_CHROME itself unchanged, so FullscreenPhotoViewer's controls over the rgba(0,0,0,0.92) backdrop keep the border-plus-white-glyph treatment 6-19 measured as correct there. Done means every hero control clears 3:1 against the near-white #FAFAF8 reference photo, FullscreenPhotoViewer is untouched, and iconButtonFocusRing.test.tsx plus any on-photo chrome pins still pass with the new export named.
decision: 2026-08-08 Dark fill, light glyph for on-photo chrome — Re-token `ON_PHOTO_CHROME` as a dark translucent fill with a light glyph and border, so every on-photo control carries its own contrast regardless of the photograph beneath it. The scrim keeps its current gradient, so no other hero surface changes.

### DW-99: `PhotoUploadField`'s remove button covers ~40% of the open button that Story 6.12 just made an advertised affordance

origin: incidental to story 6-12 review, 2026-08-02
location: `travelplan/src/components/forms/PhotoUploadField.tsx` — the thumbnail cell
severity: medium
reason: The remove control is a 44×44 transparent target at `top: -8px; right: -8px` over a 56×56 thumbnail, so it occupies x∈[20,56], y∈[0,36] — 1296 of the cell's 3136 px², the whole upper-right quadrant. Aiming at the top-right of a photo to enlarge it deletes it instead. The geometry predates this story (the thumbnail already carried a click-to-open handler), but Story 6.12 turned that handler into a real `<button>` with a focus ring and an accessible name, which is what promotes a latent mis-click into a control users are now told to use. Keyboard order is unaffected — the two are separate tab stops. The fix is a geometry decision, not a patch: either the remove disc moves fully outside the 56px cell, or the open target is inset to the area the remove button does not claim, and both change a layout `mockups/forms-authoring.html:346-395` pins. Same class as the standing 44px-target work.
status: open
decision: 2026-08-08 Move the remove target outside the cell — Offset the thumbnail cell's own padding so the 44px remove disc sits fully outside the 56px open target, leaving the open affordance whole. Update the forms-authoring mockup to the new geometry so code and mockup agree.

### DW-100: In the two gallery dialogs the fullscreen viewer announces its position twice, once as the photo and once as the caption

origin: incidental to story 6-12 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` and `TripDayPlanDialog.tsx` (their `galleryPreviews` memos), against `travelplan/src/components/ui/FullscreenPhotoViewer.tsx`
severity: low
reason: Both dialogs build each preview's `alt` from `trips.gallery.imageAlt` ("Image 3 of 4"), and the viewer renders that same key as its position line. An assistive-tech user browsing the open viewer therefore hears "Image 3 of 4" from the graphic and "Image 3 of 4" again from the status text, with nothing distinguishing the photo from its caption. Reusing the key inside the viewer is right — it is the sentence that states the position, and composing a second one would be worse. The real defect is upstream: a positional string is a poor `alt` for a photograph in the first place, which is why `MiniImageStrip` synthesises `"<activity> <n>"` instead and reads correctly in the same viewer. Fixing it means deciding what a gallery photo's alt should say when the surface has no per-image caption to draw on — a content question that outlives this story.
status: open
decision: 2026-08-09 Synthesise a content-derived alt (mirroring MiniImageStrip's `"<activity/stay name> <n>"` pattern) for both dialogs' galleryPreviews — Change galleryPreviews in TripAccommodationDialog.tsx and TripDayPlanDialog.tsx to build alt text from the stay/activity name plus index, so it reads distinctly from the viewer's own position announcement.

### DW-101: The `+N` overflow control widens the timeline photo-strip row by ~26px to meet the 44px target floor

origin: incidental to story 6-12 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayPlanItemContent.tsx` — `MiniImageStrip`'s overflow indicator
severity: low
reason: Making the indicator operable (AC6, DW-30) turned an inline ~18px caption into a real `<button>` with `minWidth: 44` / `minHeight: 44`. The height was chosen to stay under the 56px thumbnails so the row's height is unchanged, and it is; the width is new. On a four-photo activity the strip row goes from roughly 204px to 230px, and the row is `display: flex` with no wrap, so on the narrowest timeline card the overflow indicator is what gets squeezed. Story 6.12's AC10 asks that the strip's layout not change, and this is the one place it does — unavoidably, since an 18px tap target is its own accessibility defect. jsdom lays nothing out, so whether it actually crowds at 390px is a browser observation, folded into that story's operator pass. If it does, the answer is a smaller minimum with a padded hit area rather than reverting to inert text.
status: open
decision: 2026-08-15 Keep open until the owed 390px operator pass measures it
decision: 2026-08-10 Keep open until the owed browser pass measures it

### DW-102: `tripDayPlanDialog.test.tsx`'s `@mui/material` mock now also hides the shared photo viewer

origin: incidental to story 6-12 review, 2026-08-02
location: `travelplan/test/tripDayPlanDialog.test.tsx` — the `MUI_ONLY_PROPS` / `Dialog` mock
severity: low
reason: One more increment of [[DW-53]]. Story 6.12 taught the mocked `Dialog` to honour `open` — strictly more faithful than before, and the reason that file's suite still passes — but `slotProps` remains in `MUI_ONLY_PROPS`, so under this mock `FullscreenPhotoViewer` renders as a bare `<div>`: no `role="dialog"`, no `aria-label`, no dark paper, no click-to-close, no backdrop. Every structural claim the viewer's own suite makes is untestable in the file that pins the most day-plan-dialog contracts, and a future assertion about the viewer there would pass or fail for reasons unrelated to the real component. Not separately actionable: it closes when DW-53 does, by deleting the wholesale mock and rendering against real MUI through `renderWithProviders`. Recorded so the growth is visible rather than absorbed.
status: open

### DW-103: The stay name — the most copy-worthy string on a stay card — is no longer drag-selectable

source_spec: `_bmad-output/implementation-artifacts/6-13-stay-cards-editable.md`
origin: incidental to story 6-13 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayView.tsx` — both stay cards' head rows (`tlCardTopSx` + `overlaidContentSx`)
severity: medium
summary: Making the stay cards click-to-edit put their head rows under `pointerEvents: "none"`, so dragging across a hotel name starts no selection and the mouse-up lands on the edit overlay instead.
evidence: `overlaidContentSx` sets `pointerEvents: "none"` on the content layer and re-enables only `a` and `button`. Story 6.9 measured this exact effect and judged it unacceptable for prose — the activity card's comment records that "the drag never reaches the text and the mouse-up lands on the overlay, so the reader gets an edit dialog instead of a selection" — and carved the notes block out with `pointerEvents: "auto"` for that reason. Stay cards got no equivalent carve-out, and their head row holds precisely the class of string that exception exists for: hotel names, and through them addresses and booking references. Not patched here because activity card *titles* have the same property, so exempting only the stay name would make the three card kinds diverge on text selection — the drift Task 1 exists to prevent. The fix is one decision applied to all three: either card titles become selectable everywhere, or they do not.
status: open
decision: 2026-08-08 Keep the head row clickable, document it — Leave all three head rows as click-to-edit targets and record the consequence where the rule is defined: card titles are not selectable, and the editor is where their text can be copied. Add the note at the `pointerEvents` block so the next reader does not carve out a title and break the edit affordance.

### DW-104: `i18nDictionaries.test.ts` does not enforce en/de parity, and dictionary keys are untyped

source_spec: `_bmad-output/implementation-artifacts/6-13-stay-cards-editable.md`
origin: incidental to story 6-13 review, 2026-08-02
location: `travelplan/test/i18nDictionaries.test.ts`, `travelplan/src/i18n/index.ts`
severity: medium
summary: Story 6.13's spec assumed `i18nDictionaries.test.ts` enforces en/de key parity; it does not, and `Dictionary = Record<string, string>` means a mistyped key type-checks and degrades to the key string as a user-visible accessible name.
evidence: The suite asserts only that both modules export objects. Parity for the four keys this story added was verified by hand (519/519 keys, no gaps) — which is exactly the manual step a test should be doing. `translate` is `dictionary[key] ?? key`, so renaming `trips.stay.editCurrentNightAria` in the dictionaries but not at the call site yields a stay card whose screen-reader name is the literal string `trips.stay.editCurrentNightAria`, with nothing failing. Two independent fixes, both cheap: a real parity assertion over `Object.keys`, and a `keyof typeof en` key type so call sites are checked at compile time. Pre-existing; surfaced because 6.13 is the first story to make a dictionary key the *only* signal distinguishing two controls (add vs edit on a card that looks identical either way).
status: open

### DW-105: The photo-strip's pointer-events wrapper spans the card's full width, so the band right of the last thumbnail swallows clicks

source_spec: `_bmad-output/implementation-artifacts/6-13-stay-cards-editable.md`
origin: incidental to story 6-13 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayView.tsx` — the `<Box sx={{ pointerEvents: "auto" }}>` around each `MiniImageStrip` (activity card, both stay cards)
severity: low
summary: The wrapper that restores pointer events for the photo strip is block-level, so it claims the full card width; clicking the empty band to the right of the last thumbnail hits a dead zone instead of opening the editor.
evidence: The wrapper exists to stop a near-miss between two thumbnails falling through to the overlay, and for that it is correct. But a `Box` in a column flex container stretches to the card's width, and the strip itself is only as wide as its thumbnails, so on a card with one or two photos most of that row is wrapper and nothing else — an inert strip across the bottom of an otherwise fully clickable card. Introduced for stay cards by 6.13, pre-existing on activity cards since 6.9. `width: "fit-content"` on all three closes it, but it is a one-line change to a pattern 6.9 verified in a browser, and this repo has no way to re-verify it there; folded into the next browser pass rather than patched blind.
status: done 2026-08-08
resolution: already resolved: travelplan/src/components/features/trips/TripDayView.tsx:1956-1999 — the media-row refactor made the photo-strip wrapper a flex item inside the shared `renderMediaRow` container (`display: flex`, `flexWrap: wrap`, `justifyContent: space-between` at :1968-1991), so it shrink-wraps to the strip instead of stretching across the card as it did in the old column layout.

### DW-106: `useMediaQuery` now decides DOM structure, not just a `data-` attribute — DW-14 escalated

source_spec: `_bmad-output/implementation-artifacts/6-14-trip-controls-last-on-phone.md`
origin: incidental to story 6-14 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripTimeline.tsx:115`
severity: medium
summary: Three components carry the comment "pure sx breakpoints, never `useMediaQuery` (deferred finding from 7.2)", and DW-14 is open against this file's existing `isNarrowLayout` for exactly that reason; Story 6.14 adds a second instance and promotes the pattern from a cosmetic attribute to where an element mounts.
evidence: `DialogShell.tsx:113` and `TripCreateForm.tsx:434` state the convention; DW-14 states the failure mode ("change one breakpoint and the attribute reports 'inline' while the CSS renders stacked — and the test still passes"). With the new mount point that failure is no longer cosmetic: a mismatch puts the trip-controls card back between the day list and the sidebar at some widths, which is the defect 6.14 exists to remove. The story's Task 1 named a pure-`sx` alternative (direct grid child with `order` + `gridColumn`), and it does not hold: at `md`+ the card auto-places into grid row 2, so it sits below the *taller* column and opens a visible gap whenever the sidebar outruns the day list; every fix for that (`gridRow` spanning, `alignItems: start`) redistributes row height back into row 1 and re-opens the same gap, and none of it is checkable without a browser. So the mechanism is right for this story and the convention is still owed a real answer. The review closed the specific escape by asserting the grid's own `grid-template-columns` media condition (`tripTimelineRoles.test.tsx`, "declares the grid's own column split…"), which pins the CSS and JS halves to one number — but that is one declaration guarded by hand, not the convention. Natural home: the browser-level layout-assertion pass (Playwright) DW-14 already reserves.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-trip-controls-usemediaquery-convention
decision: 2026-08-08 Sanction useMediaQuery for structural decisions — Write the exception down where it will be read: `sx` owns styling breakpoints, `useMediaQuery` is allowed when the breakpoint decides which subtree mounts, with the trip-controls card named as the case. Update the three convention comments so they no longer contradict the code, and note the remount consequence tracked as DW-107.

### DW-107: Crossing `md` unmounts and remounts the trip-controls card, and jsdom cannot test the transition

source_spec: `_bmad-output/implementation-artifacts/6-14-trip-controls-last-on-phone.md`
origin: incidental to story 6-14 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripTimeline.tsx:752` and `:853`, `travelplan/test/tripTimelineRoles.test.tsx` (`setViewportWidth`)
severity: low
summary: The card's two mount points are different React positions, so resizing, rotating or split-screening across 900px destroys the card and rebuilds it — a keyboard user focused on "Edit trip" loses focus to `<body>` — and the test harness pins one width per case and can never fire a change event, so nothing automated covers the crossing.
evidence: `{isTwoColumnLayout ? tripControlsCard : null}` and `{isTwoColumnLayout ? null : tripControlsCard}` are separate slots in the tree; React unmounts one and mounts the other rather than moving the node, and focus does not survive that. Narrow trigger — the viewport has to change while one of the two buttons holds focus — which is why it is deferred rather than patched. The harness half is structural: `setViewportWidth` installs a `matchMedia` whose `addEventListener` is a bare `vi.fn()`, so an implementation that read `window.innerWidth` once at mount would pass all 16 cases identically. Both halves want the same thing DW-14 and DW-106 want: a browser-level layout pass.
operator_measurement (2026-08-02, Chromium, `dcfb859`): **Confirmed, in both directions.** With "Reise bearbeiten" focused at 1400px, resizing to 820px moves `document.activeElement` to `<body>`; resizing back to 1400px leaves it on `<body>`. The reviewer called the trigger narrow, and for a mouse user it is — but **tablet rotation crosses 900px** (1024x768 landscape to 768x1024 portrait), so it is reachable without anyone deliberately resizing a window. Consequence is bounded: focus is lost, nothing else, and one Tab recovers. Judged **non-blocking** for story 6.14 on that basis; the entry stays open because the fix (one mount point, or restoring focus after the swap) is still worth doing.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-trip-controls-usemediaquery-convention

### DW-108: The import size-cap suite still asserts the old 100 MB ceiling and fails on `main`

source_spec: `_bmad-output/implementation-artifacts/6-15-move-swap-into-overflow.md`
origin: incidental to story 6-15 review, 2026-08-02
location: `travelplan/test/tripImportDialog.test.tsx` (four cases) and `travelplan/test/tripImportRoute.test.ts:560`
severity: medium
summary: `MAX_IMPORT_PACKAGE_BYTES` was raised from 100 MB to 300 MB, but five tests still spell out `101 * 1024 * 1024` and the string "Backup file is larger than 100 MB."; the fixture is now comfortably *under* the cap, so the route accepts it and fails downstream with `invalid_json`, and `npm test` has been red on `main` since.
evidence: Not a product defect — the cap enforces correctly at its new value; the assertions are stale. `importLimits.ts` documents the raise ("Raised from 100 MB on 2026-08-02 because it made real backups unrestorable"), and the failures read exactly as a fixture that no longer trips the guard: `expected 'invalid_json' to be 'file_too_large'`. Confirmed pre-existing at `dcfb859` — both files are unmodified by this story and fail identically with story 6-15's changes reverted. A fix was in the working tree at the start of this run (deriving `OVER_LIMIT_BYTES` and the message from `MAX_IMPORT_PACKAGE_BYTES` rather than hard-coding either) and was reverted before it landed; that derive-don't-duplicate shape is the right one, since the same duplication is what `importLimits.ts` exists to prevent. Left to the import story rather than patched here: a red suite on `main` masks real regressions, but it is a different feature and this story must not carry an unrelated fix into its commit.
status: done 2026-08-08
resolution: already resolved: travelplan/test/tripImportDialog.test.tsx:7-16 now derives OVER_LIMIT_BYTES and TOO_LARGE_MESSAGE from MAX_IMPORT_PACKAGE_BYTES, and test/tripImportRoute.test.ts:12,289,593,615,630 derive from the same constant; no asserted 100 MB literal remains in test/.

### DW-109: The print sheet shows a distance for ship and flight while the day view hides it

source_spec: `_bmad-output/implementation-artifacts/6-16-walking-and-cycling-travel-modes.md`
origin: incidental to story 6-16 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayPrintDocument.tsx:180` and `travelplan/src/components/features/trips/TripDayView.tsx:1177`
severity: medium
summary: The same stored row renders "Flight · 5h" in the day view and "Flight · 5h · 800 km" on the printed day sheet, because the print document shows any non-null `distanceKm` regardless of mode while the day view now gates on a mode list.
evidence: Reachable because `tripImportSchemas.ts:184-207` deliberately does *not* enforce the transport/distance coupling on import, so a backup carrying `{transportType: "flight", distanceKm: 800}` restores intact. The divergence predates story 6-16 — the day view previously gated on `=== "car"` and the print doc already did not gate at all — but 6-16 is what made the day view's rule explicit and list-driven (`TRANSPORT_TYPES_WITH_DISTANCE`) without bringing the fourth surface along. Natural fix is the same one DW-112's sibling finding wants: one shared mode list all four surfaces import, rather than a fourth copy. Left out of 6-16's patch set because the print document is not otherwise touched by the story and the mismatch is not new.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-print-day-sheet-fixes

### DW-110: A prefilled duration of 24 h or more is written by the form and then rejected by it

source_spec: `_bmad-output/implementation-artifacts/6-16-walking-and-cycling-travel-modes.md`
origin: incidental to story 6-16 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:105-114` (`parseTimeToMinutes`) and `:357`
severity: low
summary: `formatMinutesToTime` happily writes `"120:00"` into the duration field and reports "Route imported successfully", but `parseTimeToMinutes` caps at `\d{1,2}` and `hours > 23`, so Save answers "Duration is required" over a field that visibly contains a duration and the user cannot proceed without hand-editing.
evidence: Pre-existing — car could already reach it, but only on a ~2000 km leg. Walking and cycling reach it at ordinary distances (a 120 km walk is ~24 h), so story 6-16 widens the door rather than opening it. Currently masked by the open decision finding in the 6-16 story file (the OSRM demo host serves car times for every profile): while that holds, a walking leg gets the car duration and stays under the cap. It becomes reachable the moment per-mode routing actually works, so it should be fixed in the same pass that resolves the routing decision rather than before it. The fix is a decision as much as a patch — either widen the field's format to accept `HHH:mm`, or treat a multi-day leg as an input the segment model should reject explicitly instead of via a misleading "required" message.
status: done 2026-08-02 — **closed 2026-08-02** - fixed in the story 6.16 review's decision pass, as this entry said it should be. Unmasked the moment per-mode routing started returning real walking speeds (~4.5 km/h makes a ~110 km leg exceed 24 h, where car speed needed ~700 km). `parseTimeToMinutes` now accepts three digits of hours: a duration is not a time of day. Also fixes multi-day ship crossings, which could never be entered by hand. Pinned by "accepts a prefilled duration longer than a day" in `travelSegmentDialog.test.tsx`.

### DW-111: No rollback path — WALKING/CYCLING rows are unreadable by a pre-6.16 build

source_spec: `_bmad-output/implementation-artifacts/6-16-walking-and-cycling-travel-modes.md`
origin: incidental to story 6-16 review, 2026-08-02
location: `travelplan/prisma/schema.prisma:36-45`
severity: low
summary: The enum widening ships no migration because `transport_type` is bare `TEXT` with no CHECK — correct for rolling forward, but it also means a rollback to a pre-6.16 build leaves values in the column that the older generated enum does not contain, and Prisma validates enum values on deserialization.
evidence: The failure would not be scoped to the offending row: every `travelSegment` include on that trip day throws, taking the day view, the export and the print payload with it. The schema comment reasons only about the additive direction. Deferred rather than patched because the story's Dev Notes already accept one-way compatibility explicitly for the backup format and this is the same trade in the database, and because the deployment is single-operator self-hosted where a rollback is a deliberate act. What is owed is a line in the schema comment or the deploy notes saying so, not code.
status: open

### DW-112: A NUL byte in tripRepo.ts makes plain `grep -r` skip the file silently

source_spec: `_bmad-output/implementation-artifacts/6-16-walking-and-cycling-travel-modes.md`
origin: incidental to story 6-16 review, 2026-08-02
location: `travelplan/src/lib/repositories/tripRepo.ts:1424`
severity: low
summary: A literal NUL in a template string (`` `${sortOrder}\x00${imageUrl}` ``) makes `file` report the source as `data`, so `grep -r` treats it as binary and omits it without saying so — and that file held three of the five silently-defaulting transport mappers story 6-16 had to fix.
evidence: Pre-existing at baseline `68607e0`, and nothing was actually missed — the dev found and fixed all five mappers. The hazard is the audit method, not the code: story 6-16's Task 5 mandates "grep for the three literals across `src/`", and the mandated sweep cannot see the file it most needed to see unless the operator happens to pass `-a`. Worth either replacing the NUL with a delimiter that is not a NUL, or recording `grep -a` as the convention for repo-wide sweeps.
status: open

### DW-113: A route OSRM cannot find is reported as a successful import of zero

source_spec: `_bmad-output/implementation-artifacts/6-16-walking-and-cycling-travel-modes.md`
origin: operator browser pass for story 6-16, 2026-08-02
location: `travelplan/src/lib/routing/dayRouteService.ts` (the `code: "Ok"` success path)
severity: low
summary: When no routable network exists near either point, OSRM snaps both to the same node and answers `code: "Ok"` with `distance: 0, duration: 0`. The service passes that straight through, so the dialog shows "Route erfolgreich importiert" with 00:00 and 0 km — the one situation `routing_no_route` was added for, and it does not fire.
evidence: Measured through the app's own request shape on 2026-08-02. Cycling from 30,-40 to 31,-41 (mid-Atlantic) returned HTTP 200 with `{"distanceMeters":0,"durationSeconds":0}` and a two-point polyline at 39.376475,-31.248047 — the Azores, roughly 1000 km from both requested coordinates. Upstream confirms it: `routed-bike` answers `{"code":"Ok","routes":[{"distance":0,"duration":0}]}`. The saved value is caught one step later by the distance rule the same review added ("Gib eine Entfernung größer als 0 ein"), so nothing wrong is stored — but the *import* claims success, and the snapped polyline is silently a thousand kilometres away. A zero-length route between two distinct requested points is a reliable "no route for this mode" signal and is what `routing_no_route` should key on, alongside the `NoRoute`/`NoSegment` codes the review already wired. Not a regression: this path was unreachable before 6.16 because only car could import.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-routing-zero-distance-detection

### DW-114: The standing helper tests for a Maps link before it tests routability, so ship and flight are told to add locations that cannot help them

source_spec: `_bmad-output/implementation-artifacts/6-17-travel-segment-dialog-on-a-phone.md`
origin: incidental to story 6-17 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:520-526` (`staticRouteHelper`)
severity: low
summary: Add mode, transport = ship or flight, one or both neighbours unplaced: the outer `mapsLink` arm wins, so the dialog renders "Add a location to both adjacent items." The user complies and the helper flips to "Automatic route import covers car, walking and cycling. Ship and flight are entered manually" — the instruction bought them nothing.
evidence: The branch order predates story 6-17 (the same ternary sat under the old `!isEditing ?` guard), so this is not a regression, but 6-17 removed the clause that made the sentence conditionally true: it used to read "…to calculate a Google Maps route", which scoped the promise. Fix is to test routability first — `!isRoutableTransportType(transportType) ? manualModeHelper : mapsLink ? null : unavailableHelper` — plus a case for add-mode + Flight + unplaced neighbours, which no test currently covers (the new 6-17 no-location cases all run under the default `car`). Not patched inside 6-17 because that story's AC6 is "nothing functional changes" and its Dev Notes forbid restructuring the dialog; changing which of two helpers appears in a reachable state is a behaviour change a copy story should not make unannounced.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-travel-segment-static-helper-routability

### DW-115: In the edit dialog a permanently disabled "Plan" button has no explanation at all

source_spec: `_bmad-output/implementation-artifacts/6-17-travel-segment-dialog-on-a-phone.md`
origin: incidental to story 6-17 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:520` (the `isEditing ? null :` arm) with the button state at `:643-647`
severity: low
summary: Open an existing segment whose neighbours have since lost their locations: `mapsLink` is null, so the "Maps" link is not rendered and "Plan" is disabled — and because the standing helper is suppressed entirely when editing, nothing says why. The identical state in the add dialog gets `googleMapsUnavailableHelper`.
evidence: Carried over from the pre-6.17 `!isEditing ?` guard rather than introduced by it, but 6-17's new "renders no standing helper at all when editing an existing segment" case now pins the gap shut, so a future fix has to argue with a test. Cheapest correct shape is to let the unavailable branch through in edit mode too, since it is the one helper that is actionable in both states. Left out of 6-17 for the same reason as DW-114: a copy story that promises no functional change.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-travel-segment-static-helper-routability

### DW-116: A zero-length route, or one missing only its distance, is reported as "Route import failed"

source_spec: `_bmad-output/implementation-artifacts/6-17-travel-segment-dialog-on-a-phone.md`
origin: incidental to story 6-17 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:425-432`
severity: medium
summary: The `> 0` guards collapse three different outcomes into one message. Two neighbours pinned at the same coordinates — a hotel and a restaurant inside it, an everyday case — produce `distance: 0 / duration: 0`, and the user is told the import failed and that retrying is worth trying, which it never is. A route that returned a valid duration but a non-numeric distance discards the duration that did arrive.
evidence: Same root as DW-113 (OSRM answers `code: "Ok"` with zeros where no network exists), but a different surface and a different symptom: DW-113 describes the pre-6.16-review behaviour where zeros were reported as *success*; the `> 0` guards added in that review turned it into a reported *failure*. Story 6-17 sharpened the wording from "Automatic route import is not available in this build" to "Route import failed", which is more truthful at three of the four call sites and less truthful at this one — the shortening made the message assert an event that did not occur. What is owed is to split the branch: a genuinely zero-length route between two distinct requested points is `routing_no_route`, and a partial route should fill in the field it did receive.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-routing-zero-distance-detection

### DW-117: `googleMapsNoRouteForMode` is the dialog's longest helper and was outside story 6-17's review list

source_spec: `_bmad-output/implementation-artifacts/6-17-travel-segment-dialog-on-a-phone.md`
origin: incidental to story 6-17 review, 2026-08-02
location: `travelplan/src/i18n/de.ts:333-334` and `travelplan/src/i18n/en.ts:333-334`
severity: low
summary: At 108 characters in German and 110 in English it is longer than every helper story 6-17 shortened, and it renders in exactly the state cycling produces most often — a walking or cycling leg where OSRM answers `NoRoute`/`NoSegment`. AC4 enumerated four keys by name and this one, added by story 6-16, was not among them.
evidence: Measured from the dictionaries; reachable via `TripDayTravelSegmentDialog.tsx:416-419` on the 404 `routing_no_route` path. It is now bounded at its current length by the per-key budget test 6-17's review added to `i18nDictionaries.test.ts`, so it cannot grow silently — but it was never judged against the "actionable, not explanatory" standard the other four were, and the second sentence ("Trage Dauer und Entfernung manuell ein" / "Enter the duration and distance manually") is the only part the user must act on. Worth one pass with the same standard, together with DW-116, since both live on the failure branches of the same import.
status: open

### DW-118: Pressing "Plan" on a ship or flight leg discards a hand-pasted link before returning without a route

source_spec: `_bmad-output/implementation-artifacts/6-17-travel-segment-dialog-on-a-phone.md`
origin: incidental to story 6-17 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:379-381`, above the non-routable early return at `:386`
severity: low
summary: `setLinkUrl(modeAwareMapsLink)` runs unconditionally at the top of `handleGoogleMapsRoute`, so a URL the user typed into the link field is replaced by a generated Google directions link even on the paths that import nothing — ship and flight, no locations, no route for this mode.
evidence: Pre-existing, from story 6-16's "point the fallback link at the mode being imported" change, and deliberate for the paths that go on to import. On the early-return paths it is a silent overwrite of user input with no undo, and story 6-17 makes it marginally easier to hit by accident: the action row is now three short words, so "Plan" is a smaller and less deliberate target than "Plan with Maps" was. Fix is to move the assignment below the early returns, or to skip it when `linkUrl` differs from `seededLinkRef.current`, which is exactly the "user typed this" signal the ref already tracks.
status: open

### DW-119: The travel-segment dialog's external Maps action has a two-word accessible name and no new-tab announcement

source_spec: `_bmad-output/implementation-artifacts/6-17-travel-segment-dialog-on-a-phone.md`
origin: incidental to story 6-17 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:638-642`
severity: low
summary: The link is rendered as `<Button component="a" target="_blank">` with no `aria-label` and no `title`, and since story 6-17 its whole accessible name is "Maps". A screen-reader user hears "Maps, link" and gets a new browser tab with no warning.
evidence: `target="_blank"` predates 6-17 and the same pattern appears on other external links in the app, so this is a convention question rather than a defect this story introduced. It is recorded because 6-17 shortened the visible text, which is the only thing that was carrying the meaning. Deliberately not patched inside 6-17: adding `aria-label` to the *save* button — the reviewer's suggested fix — would give it an accessible name ("Save travel segment") that does not contain its visible label ("OK"), which is a WCAG 2.5.3 Label-in-Name failure and worse than what it replaces. The right scope is one pass over external links app-wide, deciding a single convention for the new-tab announcement.
status: open
decision: 2026-08-09 Adopt a suffix convention, e.g. visually-hidden " (opens in new tab)" appended via aria-label built from the existing visible label, applied app-wide to every target="_blank" link — Add a small shared helper/wrapper for external links that composes aria-label from the visible text plus a fixed suffix, and migrate every target="_blank" usage (including this Maps button) to it.

### DW-120: "Duration is required" names neither the box nor the rule that broke

source_spec: `_bmad-output/implementation-artifacts/6-18-one-way-to-enter-a-time.md`
origin: incidental to story 6-18 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx` — `combineDurationToMinutes`, and `trips.travelSegment.durationRequired` in both dictionaries
severity: low
summary: Every way of failing the duration produces the same sentence. 1 h 99 min, 1000 h, a stray letter and two empty boxes all read "Duration is required" over two boxes that in most of those cases visibly contain a duration.
evidence: The message is pre-existing and story 6.18's AC5 pinned it verbatim ("this story changes how a value is entered, not what is accepted"), so it could not be improved inside that story. Splitting one field into two multiplied the ways to reach it and made the mismatch more visible: with a single `HH:mm` box the message at least described the whole control. The same docblock that defines the accepted set calls "an error over a field that visibly contained a duration" the failure signature it exists to prevent. A story allowed to touch the strings would give the ceiling cases their own message ("Minutes must be under 60") and leave "Duration is required" for the empty case.
status: open

### DW-121: The duration pair never stacks below `sm`, unlike the two form rows it was modelled on

source_spec: `_bmad-output/implementation-artifacts/6-18-one-way-to-enter-a-time.md`
origin: incidental to story 6-18 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx` — the `Box display="flex" gap={2}` wrapping the two duration boxes
severity: low
summary: The two boxes sit side by side at every width. The equivalent pair in `TripAccommodationDialog.tsx:889-895` uses `flexDirection: { xs: "column", sm: "row" }`, and `TripDayPlanDialog.tsx:1064` documents its row as stacking to a column at xs.
evidence: Deliberate, not overlooked — story 6.18's Task 3 required the pair to gain the dialog no vertical height, which is exactly what stacking would cost, and story 6.17 had just spent itself reclaiming that height. But the trade-off was never seen: at 390px the dialog paper is about 326px, so each box gets roughly 155px for a floating label of "Duration (min)" / "Dauer (Min.)". Whether that reads or crowds is a browser measurement, and story 6.18's browser pass is owed to the operator. Resolve it from that session: if the labels crowd, the cheap first move is `gap={1}`, and stacking is the fallback.
status: open
decision: 2026-08-10 Tighten the gap and stack below sm, matching the sibling rows — Drop the duration pair's gap to 1 and add flexDirection: { xs: "column", sm: "row" } so it stacks below sm exactly like the two accommodation-dialog rows it was modelled on, and record the intent in a comment beside the breakpoint.
decision: 2026-08-08 Measure at 390px, then gap or stack as needed — Measure both labels at 390px in a real browser. If they crowd, drop to `gap={1}` first; only if they still crowd, add `flexDirection: { xs: "column", sm: "row" }` and accept the extra height. Record the measurement in the change so the next reader does not re-derive it.

### DW-122: A stored duration above 59,999 minutes cannot be edited, and the route import can produce one

source_spec: `_bmad-output/implementation-artifacts/6-18-one-way-to-enter-a-time.md`
origin: incidental to story 6-18 review, 2026-08-02
location: `travelplan/src/lib/validation/travelSegmentSchemas.ts` (`durationMinutes: z.number().int().positive()`) against `combineDurationToMinutes`'s 999-hour ceiling in `TripDayTravelSegmentDialog.tsx`
severity: low
summary: The server accepts any positive integer; the dialog accepts hours 0-999. A segment stored above 59,999 minutes (about 41 days) opens with hours ≥ 1000 in the box and answers "Duration is required" on save — a segment that cannot be edited without retyping. The route import at `handleGoogleMapsRoute` is unclamped, so a long enough walking route could write one.
evidence: Pre-existing and unchanged by story 6.18 — the old `^(\d{1,3}):(\d{2})$` regex had exactly the same ceiling, and 6.18's AC5 required the accepted set to stay identical. Recorded because the docblock on `combineDurationToMinutes` presents this failure mode ("the field could reject its own prefill") purely as history, when a narrower version of it survives. Fix is either a `.max()` on the schema that agrees with the form, or clamping the import to the form's ceiling; the two should be one number stated once.
status: open

### DW-123: The two duration boxes are one value with no programmatic grouping, and the shared error is not announced

source_spec: `_bmad-output/implementation-artifacts/6-18-one-way-to-enter-a-time.md`
origin: incidental to story 6-18 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx` — the duration `Box` and its `FormHelperText`
severity: low
summary: The hours and minutes boxes are two independent fields sharing one `aria-describedby` target. There is no `role="group"` or fieldset naming them as one control, and the error is not a live region, so it is announced only if the user happens to be on one of the two inputs when it appears.
evidence: Each box carries a self-describing label ("Duration (h)", "Duration (min)"), so nothing is unlabelled and the error is correctly associated — this is a polish gap, not a barrier. It is not specific to this dialog either: no error in the app is announced through a live region, and no split control anywhere is grouped. Recorded as the concrete instance of a convention the app has not yet chosen; deciding it once, app-wide, beats grouping one pair.
status: open
decision: 2026-08-09 Add aria-live to shared errors only (skip grouping) as the narrower, lower-risk convention — Add aria-live="polite" to the shared FormHelperText pattern app-wide without introducing role="group".

### DW-124: The travel-segment distance field does not clear its error when corrected

source_spec: `_bmad-output/implementation-artifacts/6-18-one-way-to-enter-a-time.md`
origin: incidental to story 6-18 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx` — the distance `TextField`'s `onChange`
severity: low
summary: After a failed save, editing the distance leaves the field red under the old message until the next OK press. `TripDayPlanDialog.tsx:1078-1081` clears its field errors on change; this dialog's distance field does not.
evidence: Pre-existing. Surfaced because story 6.18's review added exactly this clearing to the two new duration boxes — one message painting two boxes made a stale error twice as loud — which leaves the distance field the odd one out inside the same dialog. `handleTransportTypeChange` already clears `distanceKm`, so the pattern is half there; the fix is the same two lines used on the duration boxes.
status: open

### DW-125: The day-hero overflow menu can outlive its trigger and anchor to a detached node

source_spec: `_bmad-output/implementation-artifacts/6-19-day-hero-three-surfaces.md`
origin: incidental to story 6-19 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayView.tsx` — `dayMenuAnchor`, the `Menu`'s `open` prop, and `loadDay()`
severity: low
summary: Anything that re-enters the day's loading state without changing `dayId` — a transfer submit, an accommodation dialog's `onSaved`, or `notFound` — unmounts the hero and its `⋯` trigger while the menu is open, leaving `anchorEl` on a node no longer in the document. MUI then warns about an invalid `anchorEl` and paints an empty paper in the viewport corner.
evidence: Pre-existing, and the guard that appeared to cover it never did. Until 6.19 the menu read `open={hasDayMenuItems && Boolean(dayMenuAnchor)}`, with a comment attributing exactly this protection to the first conjunct — but `hasDayMenuItems` was `Object.values({ dayImage, transfers, print: true }).some(Boolean)` and `print` is a literal `true`, so it was tautologically true for every role and suppressed nothing. Story 6.19 removed the conjunct (the trigger is unconditional now that back-to-trip is ungated), which is a behavioural no-op and neither introduces nor worsens the hole. The only reset that clears the anchor fires on a `dayId` change, and none of the three paths above change `dayId`. The fix is to clear `dayMenuAnchor` where the hero unmounts — alongside `setLoading(true)` in `loadDay()` and `setNotFound(true)` — not to add a term to `open`.
status: open

### DW-126: A non-404 failure on the day screen leaves no in-app route back to the trip

source_spec: `_bmad-output/implementation-artifacts/6-19-day-hero-three-surfaces.md`
origin: incidental to story 6-19 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayView.tsx` — the `error && !detail` branch
severity: medium
summary: When the day fetch fails for any reason other than 404, the page renders an `Alert` and nothing else. The hero does not render, so neither does the `⋯` menu that now holds back-to-trip, and the user's only way out is the browser's own back gesture.
evidence: Pre-existing — the back button lived inside the same `detail && day` branch before story 6.19 moved it into the menu, so the error state has never carried a route out. Surfaced by 6.19 because that story made the hero menu the *sole* route to the parent trip: `AppHeader.tsx` renders the brand as a `Typography` rather than a link, `getAuthMenuItems` returns only `logout` for an authenticated user, and the 6.9 breadcrumb is gone, so on this screen `document.querySelectorAll('a[href="/trips/{id}"]')` returns zero outside the open menu. The 404 branch already renders its own back link and is the model; the error branch wants the same one.
status: open

### DW-127: A future menu action without an `href` renders a dead `#` anchor instead of failing to compile

source_spec: `_bmad-output/implementation-artifacts/6-20-trips-link-into-the-header-menu.md`
origin: incidental to story 6-20 review, 2026-08-02
location: `travelplan/src/lib/navigation/authMenu.ts` (`href?: string`) against `travelplan/src/components/HeaderMenu.tsx:209-223`
severity: medium
summary: `HeaderMenu` decides link-versus-action by the literal `item.key === "logout"`, and renders everything else as `MenuItem component={Link} href={item.href ?? "#"}`. `href` stays optional on a union that now contains a destination, so the invariant the menu depends on — a non-logout item always carries an href — is enforced by nothing. The next *action* item added to the list renders as an anchor to `#` and silently does nothing.
evidence: Not introduced by 6-20 — the `?? "#"` fallback and the `key === "logout"` branch both predate it, and every item shipping today satisfies the invariant, so nothing is broken now. Surfaced because 6-20 widened the union for the first time and deliberately left `HeaderMenu.tsx` untouched (the story's whole point was that the existing href branch already handled a destination). The fix is a discriminated union — `{ kind: "destination"; href: string } | { kind: "action" }` or equivalent — which turns the failure into a compile error and lets the renderer branch on shape rather than on a key literal; the unreachable `?? "#"` then goes away with it. Touching a global component that three stories have warned against extending, so it wants its own scoped change rather than a drive-by.
status: done 2026-08-10
resolution: resolved by sweep bundle dw-dw-header-menu-a11y-and-navigation

### DW-128: The header menu never revalidates its auth state, and now carries navigation rather than only session actions

source_spec: `_bmad-output/implementation-artifacts/6-20-trips-link-into-the-header-menu.md`
origin: incidental to story 6-20 review, 2026-08-02
location: `travelplan/src/components/HeaderMenu.tsx` — `authState`, seeded from the `isAuthenticated` prop
severity: medium
summary: `authState` is seeded from a server-rendered prop and only ever changes on prop change or an explicit logout. A tab left open past session expiry keeps offering "All trips", which `middleware.ts`'s `isProtectedPath` then bounces to the login screen — the outcome story 6-20's AC3 calls "worse than none".
evidence: Pre-existing staleness: the menu has always been able to show "Sign out" to an expired session. Surfaced by 6-20 because it changed what a stale row costs — a stale session *action* is a failed click on something the user was finishing anyway, while a stale *navigation* row is a broken promise about where the app can take them. Cheap mitigation: the menu already fetches `/api/auth/csrf` when it opens, so a `401` there is a ready signal to flip `authState` to false without any new endpoint. Not urgent — the bounce lands on a login screen that then returns the user to the app — but it is the one hole in AC3's guarantee, and AC3 is stated absolutely.
status: done 2026-08-10
resolution: resolved by sweep bundle dw-dw-header-menu-a11y-and-navigation

### DW-129: The global menu's trips row is not marked as the current page when it already is

source_spec: `_bmad-output/implementation-artifacts/6-20-trips-link-into-the-header-menu.md`
origin: incidental to story 6-20 review, 2026-08-02
location: `travelplan/src/components/HeaderMenu.tsx:209-223`, decision recorded at `travelplan/src/lib/navigation/authMenu.ts`
severity: low
summary: On `/trips` the row links to the page already shown. Story 6-20 AC4 decided deliberately to keep it visible there, but nothing marks it as current: a screen-reader user gets an identical announcement on `/trips` as on a trip page, and activating it produces no perceptible change.
evidence: The self-link is intentional and argued (the global menu is a function of auth state alone, and route-awareness is the coupling stories 6.11 and 6.15 refused), so this is not a defect in the decision — it is the one piece of polish the decision leaves owing. `aria-current="page"` plus MUI's `selected` would signpost it without making menu *content* route-dependent, but both need `usePathname()`, which is exactly the dependency AC4 declined; whether that trade is worth making is a design call, not a patch. Worth deciding once for the whole menu rather than for this row.
status: done 2026-08-10
resolution: resolved by sweep bundle dw-dw-header-menu-a11y-and-navigation
decision: 2026-08-08 Mark the current row with aria-current — Add `usePathname()` in HeaderMenu and set `aria-current="page"` plus MUI's `selected` on the row whose href matches the current path. Menu content stays auth-derived and route-independent; only its presentation becomes route-aware, which is the narrowest form of the coupling those stories declined.

### DW-130: One breadcrumb moved into the menu; its three structural twins stayed above the content

source_spec: `_bmad-output/implementation-artifacts/6-20-trips-link-into-the-header-menu.md`
origin: incidental to story 6-20 review, 2026-08-02
location: `travelplan/src/app/(routes)/trips/[id]/costs/page.tsx:20` (`TripDayMapBackButton`), plus the `trips.overviewMap.back` and `trips.dayView.mapBack` readers
severity: low
summary: The costs page still renders a back link as the first child of the same `Container` → `Box` → column shell that 6-20 just dismantled on the trip detail page, and the two full-page map screens do the same. As of this commit the app holds two idioms for "the way out of this page": a menu row on one screen, a breadcrumb above the content on three others.
evidence: Correctly out of scope — 6-20's argument is specifically that a *global constant* destination (`/trips`) belongs in the global menu, while a trip- or day-scoped one (`/trips/{id}`) must not be pushed into a component built from auth state alone, and all three survivors are trip-scoped. So the rule is consistent; what is missing is a stated scope, because a reader who sees only the diff will read it as "breadcrumbs are wrong" and apply it to the wrong screens. Either write the scope down where those pages can see it, or decide the trip-scoped back links belong in their pages' own overflow menus the way story 6.19 did for the day hero.
status: open
decision: 2026-08-08 Document the scope rule, keep the breadcrumbs — Write the rule where those pages' authors will see it: destinations that are constant app-wide live in the header menu, trip- and day-scoped back links stay as above-content breadcrumbs. Put it in a docblock on `TripDayMapBackButton` and one line in DESIGN.md, and leave all three pages as they are.

### DW-131: The trip detail page's full-height wrapper now holds one child and guarantees a scrollbar

source_spec: `_bmad-output/implementation-artifacts/6-20-trips-link-into-the-header-menu.md`
origin: incidental to story 6-20 review, 2026-08-02
location: `travelplan/src/app/(routes)/trips/[id]/page.tsx` — the outer `<Box sx={{ minHeight: "100vh" }}>`
severity: low
summary: `minHeight: "100vh"` plus `AppHeader`'s `minHeight: 72` Toolbar makes the document at least 100vh + 72px, so even a one-day trip scrolls. The Box also wraps a single child and paints nothing — unlike the costs page's equivalent, which at least sets a background.
evidence: Pre-existing arithmetic; the Box and the Toolbar both predate this story. Recorded because 6-20 audited the *inner* wrapper for exactly this reason (single child, no effect) and removed it, which leaves the adjacent wrapper — the one with an actual layout consequence — as the arbitrary survivor. The sibling day page renders a bare `Container` with no such Box, so the app already disagrees with itself. The fix is either `minHeight: "calc(100vh - 72px)"` against a shared header-height constant or dropping the Box, and it should be decided for every page that carries this pattern at once.
status: open
decision: 2026-08-10 Share a HEADER_HEIGHT constant and use calc(100vh - header) — Introduce one exported HEADER_HEIGHT constant consumed by AppHeader and by the six page shells, and change each wrapper to minHeight: calc(100vh - HEADER_HEIGHT) so the full-height intent is preserved without guaranteeing a scrollbar. Apply it to all six pages in one pass.

### DW-132: The "trip not found" panel is duplicated verbatim, and the cost overview reads `trips.detail.*` keys

source_spec: `_bmad-output/implementation-artifacts/6-20-trips-link-into-the-header-menu.md`
origin: incidental to story 6-20 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripTimeline.tsx:286-302` and `TripCostOverview.tsx:335-349`
severity: low
summary: Both components render the same panel — `Paper` → column `Box` → title `Typography` → body `Typography` → `Button component={Link} href="/trips"` — reading the same three keys, including `trips.detail.notFoundTitle/Body/back` inside a *cost overview*, where that namespace does not belong.
evidence: Story 6-20 correctly protected both from deletion (AC5) and now pins each with its own test, so the duplication is held in place by two tests as well as two components. Nothing is broken; the cost is that a copy change to the panel has to be made twice and the keys mis-describe one of their readers. Fix is a small shared `TripNotFoundPanel` with its own key namespace, which also gives the third caller — `TripDayView`'s day-not-found card — somewhere to go.
status: open
seen-again: 2026-08-03 (story 7-13-cost-overview-redesign) — the two copies are no longer verbatim: this story restyled the cost-overview copy onto the token card with `variant="heading" component="h1"` in `tokens.ink`, while `TripTimeline.tsx` still renders `Paper elevation={1}` with `h6 fontWeight={600}`. The line numbers above are stale and the extraction now has to reconcile two treatments rather than lift one, with the redesigned copy being the correct target.

### DW-133: The home page offers Register and Sign in to a signed-in user

source_spec: `_bmad-output/implementation-artifacts/6-20-trips-link-into-the-header-menu.md`
origin: incidental to story 6-20 review, 2026-08-02
location: `travelplan/src/components/HomeHero.tsx:24-32`, called from `travelplan/src/app/page.tsx:32`
severity: low
summary: `HomeHero` renders its two CTAs — "Create account" (`/auth/register`) and "Sign in" (`/auth/login`) — unconditionally. `app/page.tsx` passes only `showHowItWorks={!isAuthenticated}`, so an authenticated visitor on `/` is invited to register while the header menu beside it offers "All trips" and "Sign out".
evidence: Pre-existing and untouched by story 6-20. Surfaced by it because `/` is now one of the pages where the new menu row pays off ("reachable from every page an authenticated user can open"), which makes the contradiction on the same screen visible: the menu knows who the user is and the hero does not. The prop to thread already exists — `resolveAuthState()` is called two lines above the `HomeHero` render — so the fix is small; what it needs is a decision about what the hero should say instead ("Open my trips", or no CTA block at all).
status: open
decision: 2026-08-09 Replace both CTAs with a single "Open my trips" button linking to /trips when authenticated — Thread isAuthenticated into HomeHero as a prop; when true, render one CTA to /trips instead of the Create account/Sign in pair.

### DW-134: Two `react/no-children-prop` errors in `theme.ts` block a clean `npm run lint`

source_spec: `_bmad-output/implementation-artifacts/6-20-trips-link-into-the-header-menu.md`
origin: incidental to story 6-20 review, 2026-08-02
location: `travelplan/src/theme.ts:120` and `:137`
severity: low
summary: `npm run lint` ends at "2 errors, 83 warnings" on a clean tree — both errors are `Do not pass children as props` in `theme.ts`, in component slots that pass `children` inside a props object. Lint is the repo's only static gate (see DW-95: there is no `typecheck` script), and it exits non-zero regardless of what a story changed.
evidence: Confirmed pre-existing: the same two errors and the same 83 warnings appear before and after story 6-20's changes, and neither line is in any file this story touched. The consequence is that "is lint clean?" cannot be used as a signal — every story has to diff the output by hand to tell its own findings from the baseline, which is precisely the trap DW-95 describes for `tsc`. Fix is small and local (pass the children as an argument rather than a prop in both slots), and it is worth doing at the same time as wiring the typecheck gate.
status: done 2026-08-08
resolution: resolved by sweep bundle dw-lint-typecheck-and-test-helpers

### DW-135: The stat strip's row-growth defect survives in cell 4's *value*, on every day without a stay

source_spec: `_bmad-output/implementation-artifacts/6-21-shorter-day-stat-labels.md`
origin: incidental to story 6-21 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayView.tsx` — `statValueSx` and the `checkInStatValue` render in cell 4
severity: medium
summary: Story 6.21 removed the accommodation name from cell 4's *label*, which is where a long hotel name grew row 2 and dragged the spend cell up with it. `statValueSx` still carries `overflowWrap: "anywhere"`, and cell 4's value on a day with no accommodation is the sentence "No accommodation" / "Keine Unterkunft" at 21px/900 in a ~130px column at 390px. It wraps to two lines and grows the same row, by the same mechanism, on every gap day — which is a far more common state than "the hotel has a long name".
evidence: Correctly out of scope: story 6.21's Trap 4 says explicitly that a strip which still does not fit after the labels shorten is "a finding for a new story, not licence to restructure the grid", and AC5 requires the two-state value to keep reading as it does. So nothing here contradicts the story. What the story's Change Log now claims is narrower than it sounds — "no user-supplied text can set the strip's row height" is true, and is not the same as "the strip no longer grows". The fix is a decision about the value, not the label: a shorter string for the empty state (an em dash, matching the "check-in unset" case, loses the distinction AC5 protects), a smaller font for that one value, or letting the cell clip. Worth measuring in a browser first — the manual pass owed by story 6.21's Task 5 is the natural place to confirm it.
operator_measurement (2026-08-02, Chromium, `cec3505`): **Confirmed, and larger than this entry assumed.** On a day with no accommodation the value "Keine Unterkunft" wraps to **2 lines at 390px** and **3 lines at 600px**, growing the strip's row by **+31px at both widths** (85px -> 117px, and 117px -> 148px). Story 6.21 removed exactly this mechanism from the *label*; it survives untouched in the *value*. Worth raising in priority on frequency alone: a day without a booked stay is far more common than a day whose hotel name is long enough to have triggered the original complaint.
status: open
decision: 2026-08-08 Shorter string for the empty state — Replace cell 4's empty-state value with a short phrase that still reads differently from the em-dash 'check-in unset' case, keeping AC5's distinction, and update the two pinned assertions. The row then holds one line on every day.

### DW-136: The same number is "Ausgaben" in the stat strip and "Kosten heute" in the card below it

source_spec: `_bmad-output/implementation-artifacts/6-21-shorter-day-stat-labels.md`
origin: incidental to story 6-21 review, 2026-08-02
location: `travelplan/src/i18n/de.ts` — `trips.dayView.statSpendToday` vs `trips.dayView.costCardTitle`; same pair in `en.ts`
severity: low
summary: `dayTotalCents` is rendered twice on the day screen — once in stat cell 3, now labelled "Ausgaben" / "Spend", and once as the cost card's title "Kosten heute" / "Costs today" with the subtitle "bisher erfasste Ausgaben, Tag {index}". Two nouns for one figure, and the subtitle uses the other one.
evidence: Recorded because story 6.21's Dev Notes call for it by name and its reasoning is worth keeping: the two were already inconsistent before the story, and shortening one of them does not create the ambiguity — the card's own subtitle already says which day it means. So this is a vocabulary decision ("does this app call day money Ausgaben or Kosten?"), not a defect, and it should be settled once across the strip, the card and the cost overview rather than renamed inside a copy story. The key `statSpendToday` also still says "today" after the copy dropped it; fold that rename in when the word is decided.
status: open
decision: 2026-08-08 Standardise on Kosten / Costs — Use one noun for money across the stat strip, the day cost card and the cost overview — Kosten / Costs — align both dictionaries, and rename `statSpendToday` so the key stops claiming 'today'. Update the dictionary suite's assertions on those keys.

### DW-137: On a day with two stays, the check-in cell no longer says which one it means

source_spec: `_bmad-output/implementation-artifacts/6-21-shorter-day-stat-labels.md`
origin: incidental to story 6-21 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayView.tsx` — stat cell 4, and `previousStay` / `currentStay`
severity: low
summary: A moving day has a `previousStay` being checked out of and a `currentStay` being checked into. The cell used to read "Check-in <name>"; it now reads "Check-in" over a bare time, so the strip states a check-in time without naming which of the day's two accommodations it belongs to.
evidence: Real but small, and the fix is explicitly not "put the name back" — story 6.21 AC2 requires the label to be the same string in both states, which is the entire point of the change. The information is still on screen: the timeline card for the arriving stay carries its name and the same time. If the strip should disambiguate, the place is the value's accessible name (an `aria-label` on the value carrying the stay's name), which costs the layout nothing because it is not rendered text. Worth doing at the same time as any other accessible-name work on the strip — the four cells currently expose label and value as two unassociated text nodes to a screen reader.
status: open

### DW-138: The stat labels now clip silently instead of truncating visibly

source_spec: `_bmad-output/implementation-artifacts/6-21-shorter-day-stat-labels.md`
origin: incidental to story 6-21 review, 2026-08-02
location: `travelplan/src/components/features/trips/TripDayView.tsx` — `statLabelSx`, inside the wrapper that sets `overflow: hidden`
severity: low
summary: Story 6.21 dropped `overflowWrap: "anywhere"` from the stat labels for a good reason — mid-word breaking is what converted one long string into a taller grid row. But the strip sits inside a wrapper with `overflow: hidden`, so the failure mode it leaves behind is a label cut off at the cell edge with no ellipsis and no other signal, rather than a label visibly spilling. `whiteSpace: nowrap` + `textOverflow: ellipsis` + `overflow: hidden` on the label would give all three properties at once: no row growth, no silent loss, and a visible "…" that says the string is too long.
evidence: Not a defect today — all four labels are short dictionary constants, a computed-style test pins the decision, and `i18nDictionaries.test.ts` caps the longest word in each at 10 characters. It is recorded because the character cap is a proxy for a pixel constraint measured on text that is uppercased at render, and because the narrowest cell is not the phone: at `sm` the grid goes to four columns, so a 600px viewport gives each cell roughly 89px against ~130px at 390px. An ellipsis would make the guard's inevitable eventual miss visible instead of silent. Deliberately not done inside a copy story whose AC6 says the label typography is untouched.
status: open

### DW-139: A shipped spec still names `trips.dayView.statCheckIn` as the stat strip's key set

source_spec: `_bmad-output/implementation-artifacts/6-21-shorter-day-stat-labels.md`
origin: incidental to story 6-21 review, 2026-08-02
location: `_bmad-output/implementation-artifacts/7-3-day-detail-redesign.md:265`, and the same key quoted in 7-11
severity: low
summary: Story 6.21 deleted `trips.dayView.statCheckIn` from both dictionaries. Story 7.3's spec, which is the document that defined the stat strip, still lists it with its `{name}` placeholder as one of the strip's four labels.
evidence: Completed spec files are records of what was decided at the time, not live documentation, so amending 7.3 in place would cost more than it saves — this ledger entry is the pointer. It matters only for the specific case of someone rebuilding the strip from 7.3 and reintroducing the interpolated label along with it. The concrete mitigation is already in place and is the reason `statCheckInGeneric` deliberately kept its now-meaningless suffix: `statCheckIn` was left retired rather than rebound to the short string, so an old reference to it reads as obviously stale instead of silently resolving to something with different semantics.
status: open

### DW-140: The hamburger trigger announces no menu — no aria-haspopup, aria-expanded or aria-controls

source_spec: `_bmad-output/implementation-artifacts/6-20-trips-link-into-the-header-menu.md`
origin: operator browser pass for story 6-20, 2026-08-02
location: `travelplan/src/components/HeaderMenu.tsx:161-174`
severity: low
summary: The global menu's `IconButton` carries `aria-label` alone. A screen-reader user is told it is a button named "Menü öffnen" but not that it opens a menu, nor whether that menu is currently open — while the page-local day-hero `⋯` has carried all three attributes since Story 6.11.
evidence: Measured on 2026-08-02: `trigger.getAttribute("aria-expanded")` is `null` before opening, while open, and after closing. `TripDayView.tsx` sets `aria-haspopup="menu"`, `aria-expanded={Boolean(dayMenuAnchor)}` and `aria-controls` on its own trigger, so the app already has the pattern and this one component diverges. Pre-existing and not introduced by 6.20 — but 6.20 is the story that gave this menu a navigation destination, which makes it the point at which the gap starts to matter. Fix is three attributes plus an `id` on the `Menu`, mirroring what `TripDayView` already does.
status: done 2026-08-10
resolution: resolved by sweep bundle dw-dw-header-menu-a11y-and-navigation

### DW-141: `isOwner`/`canEditPlanning` default to `true` when the payload omits `accessRole`, and owner-only controls inherit that

source_spec: `_bmad-output/implementation-artifacts/2-33-restore-export-entry-point.md`
origin: 2-33-restore-export-entry-point, code review, 2026-08-03
location: `travelplan/src/components/features/trips/TripTimeline.tsx:180-181`, same shape in `TripDayView.tsx`
severity: low
summary: `detail?.trip.accessRole ? detail.trip.accessRole === "owner" : true` opens the owner-only controls — now Delete, Share and Export — to anyone whose trip payload arrives without an `accessRole` field. The fallback is permissive where every other guard in the app is restrictive.
evidence: Unreachable today and therefore low: `getTripAccessForUser` (`src/lib/auth/tripAccess.ts:21-59`) always sets the role and the detail route forwards it (`src/app/api/trips/[id]/route.ts:47,172`), so no live response omits the field — verified during this story's review, not assumed. It is recorded because Story 2.33 makes the consequence larger than it was: the export button is the third owner-only control riding on this flag, and the failure mode it would produce for a non-owner is precisely the ungated-button-yields-404 defect Story 7.8 removed the old export button over. Pre-existing and explicitly out of 2.33's scope (its Dev Notes forbid changing the fallback). Fix is to default the two flags to `false` and let the loading state cover the gap, which needs a check of every consumer — the same expression exists in `TripDayView.tsx` and both feed several controls.
status: done 2026-08-11
resolution: resolved by sweep bundle dw-dw-access-role-fail-closed

### DW-142: The v1 fallback still materialises the whole upload, plus a second copy as a JS string

source_spec: `_bmad-output/implementation-artifacts/2-34-import-archive-from-disk.md`
origin: 2-34-import-archive-from-disk, code review, 2026-08-03
location: `travelplan/src/app/api/trips/import/route.ts:215-225` (the `!looksLikeZipFile` branch), same shape in the `request.json()` branch at `:150-159`
severity: medium
summary: Story 2.34 made the ZIP path disk-backed, but the container is chosen by magic bytes, so anything whose first four bytes are not `PK\x03\x04`/`PK\x05\x06` takes the v1 branch and is read whole with `fs.readFile` and then converted with `bytes.toString("utf8")` — a second, wider copy. 300 MB of noise is roughly 1 GB resident before `JSON.parse` even fails.
evidence: Measured during review: 100 MB of random bytes cost +189 MB for the string alone and 321 MB peak. Deliberately not fixed in 2.34. It is not a regression — the pre-story multipart path held four copies of the same upload and this one holds two — but it is the last unbounded materialisation on the route, and `importLimits.ts` now claims the opposite. A cap is the obvious fix and is exactly what AC8 forbids ("v1 JSON backups … behave exactly as today"), so it needs its own story and a decision on what a v1 backup may legitimately weigh. Note the same shape sits in the untouched `application/json` branch, which 2.34 did not go near.
status: open
decision: 2026-08-08 Separate, much smaller ceiling for non-ZIP bodies — Add a distinct non-ZIP ceiling — a v1 manifest is text and a legitimate one is orders of magnitude smaller than a photo-bearing archive — and enforce it before the `readFile`, with a message about the backup rather than about the reader. Keep the 300 MB ceiling for ZIP packages so v1 behaviour is unchanged for any body that could plausibly be one. This is the same number DW-144 needs, so decide them together.

### DW-143: Nothing bounds concurrent imports, so the temp-file disk cost is N × 300 MB

source_spec: `_bmad-output/implementation-artifacts/2-34-import-archive-from-disk.md`
origin: 2-34-import-archive-from-disk, code review, 2026-08-03
location: `travelplan/src/app/api/trips/import/route.ts:168-176`, `travelplan/src/lib/trips/importLimits.ts:11-46`
severity: medium
summary: `MAX_IMPORT_PACKAGE_BYTES`'s rewritten docblock names "temp-file disk per concurrent import" as the first reason the ceiling stays at 300 MB, but no guard enforces a concurrency limit. Each in-flight import holds up to 300 MB in `os.tmpdir()` for the life of a request whose transaction budget is 120 s.
evidence: The reason is stated in the code and the guard is not written — found by review, not by failure. Trading memory for disk was the whole point of 2.34, so the resource that now scales with concurrency is the one nothing counts; on the production box `os.tmpdir()` is `/tmp`, shared with the second application the story's Dev Notes describe. Out of scope for 2.34, which was asked to remove the memory coupling and did. Fix is a small in-process counter answering 503 past a ceiling, which needs a decision on what that ceiling is for a single-box deployment.
status: open
decision: 2026-08-08 Cap concurrent imports, 503 past the ceiling — Add a module-scoped in-flight counter incremented at the start of the import POST and released in the same `finally` that frees the temp file, answering a retry-friendly 503 past a small ceiling (two is a reasonable default for a single-box, single-household deployment). Pin the ceiling as a named constant beside the size limits so the disk arithmetic stays in one place.

### DW-144: `tripImportRequestSchema` puts no ceiling on the manifest, so `trip.json` is bounded only by the ZIP reader

source_spec: `_bmad-output/implementation-artifacts/2-34-import-archive-from-disk.md`
origin: 2-34-import-archive-from-disk, follow-up code review, 2026-08-03
location: `travelplan/src/lib/validation/tripImportSchemas.ts`, ceiling currently enforced in `travelplan/src/lib/trips/zipReader.ts` (`MAX_MEMBER_UNCOMPRESSED_BYTES`)
severity: low
summary: The row caps in `importLimits.ts` do not bound the manifest anywhere near a size worth caring about — `MAX_IMPORT_DAYS` 7300 × `MAX_IMPORT_SEGMENTS_PER_DAY` 200 admits well over a million segments, and day-plan items per day are not capped at all — so the de-facto ceiling on `trip.json` is `MAX_MEMBER_UNCOMPRESSED_BYTES` (64 MB) in the ZIP reader, and a manifest that trips it is refused with "Archive entry is larger than this reader will read: trip.json", a message about the reader's internals rather than about the payload.
evidence: Found by review of Story 2.34, whose per-member cap is what made the reader the effective limit; the miscount was in that cap's own justification, which cited the row caps as bounding the manifest "in practice" and has been corrected in place. No real backup comes close — a genuine manifest is a few hundred kilobytes — so nothing user-facing is broken today and this is not a regression: before 2.34 nothing bounded the manifest at all. What is deferred is the right fix, which is a size or item ceiling in the schema so the refusal comes with a message about the backup, plus deciding what a legitimate manifest may weigh. That decision is the same one DW-142 needs for a v1 payload and the two should probably be taken together.
status: open
decision: 2026-08-08 Cap items per day and manifest bytes — Add a per-day `dayPlanItems` maximum in the schema and a manifest byte ceiling checked in `importPackage` before parsing, both stated as named constants beside the other import limits, and refuse with a message describing the backup. Use the same figure decided for DW-142 where they overlap.

### DW-145: No API route logs anything, so every 500 in the app is unattributable

source_spec: `_bmad-output/implementation-artifacts/5-8-view-all-registered-system-users.md`
origin: 5-8-view-all-registered-system-users, follow-up code review, 2026-08-03
location: repo-wide across `travelplan/src/app/api/**/route.ts`; surfaced at `travelplan/src/app/api/users/route.ts:44`
severity: low
summary: Every `catch` in every route handler discards the caught error and answers `server_error` — `grep -rn "console\.\|logger" src/app/api src/lib` returns nothing, so the application emits no server-side record of any failure it converts into a 500.
evidence: Verified by grep during this review, not assumed: zero matches in both `src/app/api` and `src/lib` (the only `no-console` directives in the repo are in `test/zz-hero-diagnostic.test.tsx`). Pre-existing and repo-wide, not introduced by Story 5.8 — the new `/api/users` handler inherits the established skeleton exactly. Recorded because the consequence is now slightly larger: `/api/users` is the one read in the app that leaves the caller's own trip graph, and a production failure there leaves no trace of what broke or who asked. Fixing it is not a one-line change in this story's file — it needs a logging seam chosen once (a `src/lib/logging` helper plus the `no-console` rule's disposition) and applied to roughly thirty handlers, which is its own story.
status: open
decision: 2026-08-10 Add a logging helper and sweep every silent catch — Add a small src/lib/logging helper wrapping the console.error pattern the five logging routes already use, settle the no-console lint rule to permit it only through that helper, and convert every silent catch block in the API routes to log the error with its route and code before answering the existing envelope. Response bodies must not change.

### DW-146: AC7's arrow-key tab navigation is asserted against a hand-written mock of MUI `Tabs`, never against MUI itself

source_spec: `_bmad-output/implementation-artifacts/6-22-activity-dialog-in-tabs.md`
origin: 6-22-activity-dialog-in-tabs, code review, 2026-08-03
location: `travelplan/test/tripDayPlanDialog.test.tsx` (the `@mui/material` mock), covering `travelplan/src/components/features/trips/TripDayPlanDialog.tsx`
severity: low
summary: Story 6.22's AC7 asks for arrow-key navigation between tabs and roving `tabIndex`, and the component gets both by using MUI `Tabs`/`Tab` — but the suite replaces those with `<div role="tablist">` / `<button role="tab">` that have no keyboard handling at all, so nothing in the repo executes the behaviour the criterion names.
evidence: Verified during review of 6.22, not assumed: `test/tripDayPlanDialog.test.tsx` is the only suite that renders this dialog (the four `tripDayPlanDialog*Import*` files test import shape and never render), and it mocks `@mui/material` wholesale. The mock does assert the tab *semantics* — `role`, `aria-selected`, `aria-controls` — so a regression from tabs to plain styled buttons still breaks the suite; what is unprotected is losing `value`, the roving `tabIndex`, or the arrow-key handling, all of which come from MUI and all of which would leave 28 green tests. The mocking is a pre-existing repo-wide pattern, not something 6.22 introduced, which is why the fix is not local: it needs one dialog suite that renders against real MUI (or a jsdom keyboard test at a level above the mock), and that decision applies to every dialog in the app.
status: open
decision: 2026-08-09 Add one real-MUI (or jsdom keyboard-level) test for TripDayPlanDialog now — Write a focused test rendering TripDayPlanDialog's Kosten/other tabs against real MUI, or a jsdom test above the mock, exercising arrow-key navigation and roving tabIndex, without changing the wholesale mock used elsewhere in the suite.

### DW-147: The `trips.payments.minRows` validation branch looks unreachable, and its focus target is justified by a claim that would not hold if it revived

source_spec: `_bmad-output/implementation-artifacts/6-22-activity-dialog-in-tabs.md`
origin: 6-22-activity-dialog-in-tabs, code review, 2026-08-03
location: `travelplan/src/components/features/trips/TripDayPlanDialog.tsx` — the `payments.length < 2` guard in `handleSave`, the split-mode normalisation effect, and the row `Remove` button
severity: low
summary: In split mode the normalisation effect pads `payments` up to two rows and the per-row `Remove` button is `disabled={payments.length <= 2}`, so `payments.length < 2` should never be true when `handleSave` reaches its split branch — the `minRows` message and its i18n keys appear to be dead.
evidence: Read during review of 6.22 while auditing the error→tab map, which has to assign every error a tab and a focus target whether or not the error can occur. Pre-existing: both the guard and the two things that make it unreachable pre-date this story, and 6.22 only moved the block. Recorded rather than deleted for two reasons. Removing a validation branch needs certainty that no path (a restored draft, a future bulk edit, an import) can produce a one-row split, and that was not established here. And if it is kept, its focus target should be revisited: `planErrorFocusId` sends the caret to the cost box for every `paymentError`, which is right for the sum-mismatch and cost-required cases but wrong for `minRows`, where the action the user must take is pressing "Zahlung hinzufügen".
status: open
decision: 2026-08-09 Keep the guard but fix its focus target — Leave payments.length < 2 as a defensive guard, but change planErrorFocusId so a minRows error focuses the 'Zahlung hinzufügen' button instead of the cost box.

### DW-148: Inserting an activity into a day strands its new neighbours' travel segment — invisible, still counted

source_spec: `_bmad-output/implementation-artifacts/6-23-move-a-single-activity-to-another-day.md`
origin: 6-23-move-a-single-activity-to-another-day, code review, 2026-08-03
location: `travelplan/src/lib/repositories/dayPlanItemRepo.ts` (`createDayPlanItemForTripDay`, `updateDayPlanItemForTripDay`, `moveDayPlanItemToTripDay`), surfacing in `travelplan/src/components/features/trips/TripDayView.tsx` (`totalTravelMinutes` vs `segmentsByKey`)
severity: medium
summary: A day with A →(car, 40 min)→ B gains an activity M whose time falls between them. The timeline is now A, M, B, so the view draws A→M and M→B as empty gaps and never looks up A→B — but `totalTravelMinutes` sums every segment row on the day, so those 40 minutes go on being reported as "Fahrzeit" with no control anywhere that can remove them.
evidence: Both reviewers found this independently. It is the same invisible-and-permanent over-count Story 6.23's AC6 closed for *removal*, reached instead by *insertion*, and it is pre-existing rather than introduced here: `grep -n "travelSegment" dayPlanItemRepo.ts` shows neither `createDayPlanItemForTripDay` nor `updateDayPlanItemForTripDay` touches segments at all, so creating an activity in the middle of a day, or retiming one so it reorders, already does this today. Story 6.23's move is a third trigger of the same cause. It is not patchable inside this story: the fix is a "reconcile this day's segments against its current timeline" routine — needing `buildSegmentTimeline`'s adjacency rules and the accommodation endpoints, and a decision about whether a stranded segment is deleted or shown for the user to resolve — applied to create, update and move alike. `createTravelSegmentForTripDay` already refuses to re-create a non-adjacent pair, so a day in this state cannot be repaired through the UI either.
status: done 2026-08-12
resolution: resolved by story 8-5-travel-segments-that-match-their-day (`e7c1539`) — type-agnostic `removeTravelSegmentsReferencingItemInTransaction` called from both repositories, orphaned-leg classification in `daySegmentPairs.ts`, and undrawn legs excluded from the day's travel-time total. Annotated by hand on 2026-08-12: that story shipped and was reviewed, but its session did not write these closures. Note the `decision:` line below is **superseded**: Story 8.5 kept a segment whose endpoints both still exist and only stopped being adjacent, because its mode, duration and distance are user-measured and not derivable — it is surfaced as a removable orphaned leg rather than deleted.
decision: 2026-08-08 Reconcile and delete stranded segments — Write one routine that reconciles a day's travel segments against its current timeline — using the same adjacency rules the timeline builder applies, including the accommodation endpoints — and call it from create, update and move alike. A segment whose endpoints are no longer adjacent is deleted, so the data matches what the page can show.

### DW-215: Deleting an accommodation leaves its travel segments behind — the other half of the enum Story 6.23 fixed

source_spec: `_bmad-output/implementation-artifacts/6-23-move-a-single-activity-to-another-day.md`
origin: 6-23-move-a-single-activity-to-another-day, code review, 2026-08-03
location: `travelplan/src/lib/repositories/accommodationRepo.ts` (`deleteAccommodationForTripDay`)
severity: medium
summary: `TravelSegmentItemType` has exactly two members. Story 6.23 gave `DAY_PLAN_ITEM` a sweep on both the move and the delete path; `ACCOMMODATION` has none, and `deleteAccommodationForTripDay` is a bare `prisma.accommodation.delete` with no transaction and no segment cleanup.
evidence: `TravelSegment` has no foreign key to `Accommodation` either — only `tripDayId` cascades (`prisma/schema.prisma`) — so a deleted stay leaves every segment that pointed at it on the day, counted by `totalTravelMinutes` and drawn by nothing. The repo test Story 6.23 added for the activity path (`dayPlanItemRepo.test.ts`, "removes the travel segments referencing a deleted activity so the day stops counting them") would fail the same way if written against the stay path. Deferred rather than patched because it is outside this story's files and its ACs, and because the fix should decide once whether `removeTravelSegmentsReferencing` becomes type-agnostic (`itemType` + `itemId`) rather than growing a second near-identical helper.
status: done 2026-08-12
resolution: resolved by story 8-5-travel-segments-that-match-their-day (`e7c1539`) — type-agnostic `removeTravelSegmentsReferencingItemInTransaction` called from both repositories, orphaned-leg classification in `daySegmentPairs.ts`, and undrawn legs excluded from the day's travel-time total. Annotated by hand on 2026-08-12: that story shipped and was reviewed, but its session did not write these closures.

### DW-216: One day-plan-item ordering comparator, copied verbatim into three repositories

source_spec: `_bmad-output/implementation-artifacts/6-23-move-a-single-activity-to-another-day.md`
origin: 6-23-move-a-single-activity-to-another-day, code review, 2026-08-03
location: `travelplan/src/lib/repositories/dayPlanItemRepo.ts`, `travelplan/src/lib/repositories/tripRepo.ts` (`compareDayPlanItemsByStartTime`), `travelplan/src/lib/repositories/travelSegmentRepo.ts` (`comparePlanItemsByStartTime`)
severity: low
summary: `DayPlanItem` has no `sortOrder` column; its order is `fromTime` → `createdAt` → `id`, expressed three times in three files. Story 6.23's AC7 (where a moved activity lands) rests entirely on those three staying identical, and the story's tests reach the ordering only through `listDayPlanItemsForTripDay` — the order the user actually sees comes from `getTripWithDaysForUser`.
evidence: All three copies read during this review. Pre-existing duplication; recorded now because Story 6.23 made a *correctness claim* depend on it rather than just a display detail. The fix is one exported comparator plus a test that pins the rendering path's ordering, not just the repository's.
status: done 2026-10-11
resolution: resolved by Story 11.2 (`11-2-the-rest-of-the-day-moves-back-with-it`). Story 8.5 had already extracted the canonical `compareDayPlanItemsByStartTime` into `src/lib/trips/dayPlanItemOrder.ts` and pointed `tripRepo.ts` and `travelSegmentRepo.ts` at it, leaving `dayPlanItemRepo.ts`'s private copy as the last one. Story 11.2 deleted it: `listDayPlanItemsForTripDay` and the new push walk (`src/lib/trips/dayPlanPush.ts`) both sort with the canonical comparator, and `test/dayPlanChangePush.test.ts` pins the list's order. No copies remain.

### DW-217: Every `formatCost` copy hardcodes EUR, and no trip carries a currency

origin: Deferred from: 7-13-cost-overview-redesign (2026-08-03)
location: `travelplan/src/lib/trips/formatCost.ts`, `travelplan/src/components/features/trips/TripTimeline.tsx:220`, `travelplan/src/components/features/trips/TripDayView.tsx:539`
severity: medium
reason: All three surviving copies of the formatter pass `style: "currency", currency: "EUR"` as a constant, and `prisma/schema.prisma`'s `Trip` model has no currency field for them to read. A trip priced in dollars, pounds or francs therefore renders as euros on every screen that shows money — the trip overview's cost summary, Day Detail, the cost overview's per-day and per-month lists and its trip total alike — with no indication the symbol is wrong and no way for the user to correct it. Story 7.13 converged the *divergence* half of DW-27 (this screen now uses the shared `src/lib/trips/formatCost.ts` rather than a bare-number local copy wrapped in `trips.stay.costSummary`), which is why DW-27's closure must not be read as covering this. Fixing it is not a formatting change: it needs a `currency` column on `Trip` plus a migration and a backfill default, a way to set it in the trip create/edit dialog, and a decision about whether existing amounts are re-interpreted or re-entered — all outside a visual-only story's scope, and all touching schema rather than paint.
operator_decision (2026-08-03): **Non-blocking, stays open.** This is the same family as the defect Story 6.23 fixed for activities, one level up: 6.23 removes the segments that reference a deleted *activity*, but a segment on day N pointing at day N−1's accommodation is orphaned when that *day* is deleted, and `TravelSegment` cascades on `tripDayId` alone. Story 2.35 is right to restore such rows rather than drop them — the archive is a faithful record and the gap is on the UI side, which counts what it will not draw and offers no way to remove it. The fix belongs with 6.23's helper, extended to the cross-day case.
status: open
decision: 2026-08-15 Keep deferring until a non-euro trip is actually planned
decision: 2026-08-10 Reaffirm the deferral and repair the pasted-in rationale
decision: 2026-08-09 Continue deferring
decision: 2026-08-08 Keep it open until a non-euro trip is planned

### DW-218: `trips.stay.costSummary` is now a dead key in both locales

source_spec: `_bmad-output/implementation-artifacts/7-13-cost-overview-redesign.md`
origin: 7-13-cost-overview-redesign, implementation verification, 2026-08-03
location: `travelplan/src/i18n/en.ts:570`, `travelplan/src/i18n/de.ts:540`
severity: low
summary: Story 7.13's AC6 dropped the `"Cost: {amount}"` wrapper from the cost overview's four amount call sites, which were the key's last readers — `grep -rn "stay.costSummary" src/` now returns only the two definitions. The key remains defined in both locales with nothing reading it.
evidence: The story's Project Structure Notes justified keeping the key with "it has other readers", and that premise was false at the time it was written — verified by grep after the change. The key was left in place deliberately rather than removed, because the same note scopes i18n changes out of a visual-only story. Fix is two deleted lines plus a check that no dynamic key construction reaches it; small enough to ride along with the next story that touches `src/i18n`.
operator_decision (2026-08-03): **Left to Tommy.** The new line is English in a German UI, which is a visible inconsistency — but it is consistent with every other string in that channel, so translating one means translating the channel, and that means sending a structured warning shape rather than sentences. Worth doing; not worth blocking a restored backup for.
status: done 2026-08-08
resolution: already resolved: Both definitions are gone — `grep 'stay.costSummary' src/` returns nothing — and travelplan/test/i18nDictionaries.test.ts:648-650 now asserts the key's absence from both dictionaries.

### DW-149: The Kosten tab is unbounded, so AC9's fixed 1341px figure stops holding at four payment rows

source_spec: `_bmad-output/implementation-artifacts/6-22-activity-dialog-in-tabs.md`
origin: operator browser pass for story 6-22, 2026-08-03
location: `travelplan/src/components/features/trips/TripDayPlanDialog.tsx` (the Kosten panel's split-payment rows)
severity: low
summary: Story 6.22's AC9 compares the tallest tab against a fixed 1341px, measured on the empty form with a single payment. Each split-payment row adds ~246px to the Kosten panel, so it passes that figure at four rows and reaches 1634px at five.
evidence: Measured at 390x844 on 2026-08-03: single payment 516px, then 895 / 1141 / 1388 / 1634px at two through five rows. The other three panels sit at 478-513px regardless. AC9's *intent* still holds — the same content before the change would have been ~2080px in one scroll, so the tab still saves ~700px — but its literal wording does not, because the baseline was taken under different content. Not a defect in 6.22: the payment list is unbounded by nature and no grouping fixes that. Worth revisiting only if split payments become common enough to make the Kosten tab its own long scroll; the fix would be a collapsible or paged payment list, which is its own story.
status: open
decision: 2026-08-15 Reaffirm the wait — no change until split payments are common
decision: 2026-08-10 Reaffirm the wait - no change until split payments are common
decision: 2026-08-09 Wait for evidence of real-world need

### DW-150: A user-facing German error reads "gueltigen" instead of "gültigen"

source_spec: `_bmad-output/implementation-artifacts/6-22-activity-dialog-in-tabs.md`
origin: incidental to the operator browser pass for story 6-22, 2026-08-03
location: `travelplan/src/i18n/de.ts` (`trips.plan.costInvalid`)
severity: low
summary: The invalid-amount message on the activity dialog reads "Bitte einen gueltigen nicht-negativen Betrag …" — an ASCII fallback where its two nearest neighbours both write the umlaut.
evidence: Seen on screen during the 6-22 error-path check, then confirmed in the dictionary: `trips.travelSegment.linkInvalid` reads "Bitte einen gültigen http(s)-Link eingeben" and `trips.stay.costInvalid` reads "Bitte einen gültigen Betrag eingeben". Only `trips.plan.costInvalid` diverges. Pre-existing, one character, and the sort of thing a sweep should pick up rather than a story.
status: done 2026-08-08
resolution: already resolved: travelplan/src/i18n/de.ts:500 now reads 'Bitte einen Betrag wie 10,00 oder 10.00 eingeben — höchstens 2 Nachkommastellen'; Story 6.27 (commit 8d06abb, 2026-08-07) rewrote both cost-invalid messages and `grep -n gueltig src/` returns nothing.


### DW-151: A day's travel-time total counts segments its timeline refuses to draw, and the UI offers no way to delete them

source_spec: `_bmad-output/implementation-artifacts/2-35-import-accepts-a-valid-backup.md`
origin: both review passes on story 2-35, 2026-08-03
location: `travelplan/src/components/features/trips/TripDayView.tsx` (`totalTravelMinutes` vs `segmentsByKey`), `travelplan/src/lib/repositories/travelSegmentRepo.ts` (`buildSegmentTimeline`, `ensureSegmentItemsExist`)
severity: medium
summary: `totalTravelMinutes` sums every travel segment fetched for a day, while the timeline draws only segments whose endpoint pair `buildSegmentTimeline` produced. A segment whose endpoints fall outside that timeline is therefore invisible on the day yet permanently included in its "Fahrzeit" stat, and `ensureSegmentItemsExist` answers `missing` for it — so it cannot be edited or deleted through the UI either.
evidence: `buildSegmentTimeline` offers the *immediately preceding* day's accommodation and nothing further back (`dayIndex: { lt }`, `orderBy` desc, `findFirst`), plus this day's plan items and stay. Any segment outside that set is dropped by `segmentsByKey.get(buildSegmentKey(from, to))` in `renderTravelSegment` but still reduced into `totalTravelMinutes`. Reachable today with no import involved: delete a day sitting between a segment's two endpoints and a drawable distance-1 previous-stay reference silently becomes an undrawable distance-2 one in place. Story 6.23 removed one *producer* of orphaned segments; this is the *consequence* side, which nothing addresses. Story 2.35 knowingly restores such rows rather than dropping them — a restore that discarded them would make the backup differ from what was backed up — so import fidelity is correct and the gap is here. Fix is either to count only drawn segments, or to surface undrawable ones as a removable "orphaned leg" row; both are behaviour changes needing their own story.
status: done 2026-08-12
resolution: resolved by story 8-5-travel-segments-that-match-their-day (`e7c1539`) — type-agnostic `removeTravelSegmentsReferencingItemInTransaction` called from both repositories, orphaned-leg classification in `daySegmentPairs.ts`, and undrawn legs excluded from the day's travel-time total. Annotated by hand on 2026-08-12: that story shipped and was reviewed, but its session did not write these closures.
decision: 2026-08-09 Surface undrawable segments as a removable row — Add a UI affordance listing orphaned/undrawable segments with a delete action, keeping the total honest while giving the user visibility and control, consistent with the app's 'visible gap over silent loss' philosophy seen elsewhere (DW-138, DW-148).

### DW-152: `meta.warnings` is an untranslated English channel rendered under a translated heading

source_spec: `_bmad-output/implementation-artifacts/2-35-import-accepts-a-valid-backup.md`
origin: both review passes on story 2-35, 2026-08-03
location: `travelplan/src/components/features/trips/TripImportDialog.tsx` (`trips.import.warningsHeading` and the list below it), `travelplan/src/lib/repositories/tripRepo.ts` (`skippedTravelSegmentWarnings`)
severity: low
summary: The import dialog's warnings list is server-generated English prose beneath a translated heading, so a German user reads "In diesem Backup fehlt: Skipped 1 travel segment whose start or end point is missing from this backup".
evidence: Pre-existing by construction — every string in `meta.warnings` is written in English by the exporter, and `TripImportDialog`'s own comment justifies leaving the list alone on the grounds that "both lists name archive members, photo ids and file paths, so there is nothing to translate". Story 2.35 added the first entry that rationale does not cover: a count sentence with no identifier in it. It followed the existing precedent deliberately, because AC3 required the existing channel and translating would mean sending a structured warning shape (code + params) instead of strings — which is a second channel, and the one thing AC3 forbids. That structured shape is the actual fix and it is its own story, covering the exporter's warnings at the same time.
status: open
decision: 2026-08-08 Structured warnings translated in the dialog — Replace the free-string channel with a structured `{ code, params }` shape the dialog translates through the dictionaries, keeping a raw-string fallback for manifests written by older versions so no existing backup regresses. Add the keys in both languages.

### DW-153: `OK` silently discards staged-but-unuploaded photos on the activity dialog, while the new `✕` asks about them

source_spec: `_bmad-output/implementation-artifacts/6-24-a-calmer-activity-dialog.md`
origin: code review of story 6-24, 2026-08-03
location: `travelplan/src/components/features/trips/TripDayPlanDialog.tsx` (`handleSave` at `:1123`, `uploadGalleryImages` at `:1316`, its only call site at `:1965`, and the `PlanFormValues.pendingPhotoCount` comment at `:432`)
severity: medium
summary: Staging photos in `Medien & Links` and pressing `OK` without pressing `Upload` drops the files with no question and no notice. Story 6.24's dirty guard now asks "Änderungen verwerfen?" about those same files on the `✕`, so the dialog warns about data on the exit that was never destructive and stays silent on the one that is.
evidence: `uploadGalleryImages` has exactly one caller — the Media tab's own `Upload` button — and `handleSave` never touches `galleryFiles`; on a successful save it calls `onSaved()`, and `TripDayView.handlePlanDialogSaved` (`TripDayView.tsx:862`) closes the dialog. The loss is pre-existing: `Speichern` behaved identically before 6.24, which only added `pendingPhotoCount` to the fingerprint (correctly — the `✕` does lose them). What is new is the asymmetry. Fixing it means either uploading staged files as part of the save or blocking the save until they are uploaded, both of which are behaviour changes AC9 explicitly forbids, so it cannot land inside 6.24. Note the comment at `:432` asserts the opposite of the code ("`uploadGalleryImages` only runs from a save"); correcting that comment is part of 6.24's review patches, but the behaviour itself belongs here.
status: open
decision: 2026-08-08 Upload staged files as part of the save — Make OK finish the work the user staged: upload any pending photos and documents as part of the save, reporting a partial failure the way the explicit upload path does. The ✕ keeps its discard question, and the two paths stop disagreeing about what pending files mean.

### DW-154: The app-wide focus ring is scoped to `MuiButton`, so every `IconButton` in the app shows nothing under keyboard focus

source_spec: `_bmad-output/implementation-artifacts/6-24-a-calmer-activity-dialog.md`
origin: code review of story 6-24, 2026-08-03
location: `travelplan/src/theme.ts` (`MuiButton.styleOverrides.root`, the `&.Mui-focusVisible` block), against the ~17 `<IconButton` sites in `src/components/`
severity: medium
summary: `theme.ts` defines the app's focus ring inside `MuiButton` only. MUI's `IconButton` is a different component and inherits none of it, and `ButtonBase` ships `outline: 0`, so every icon-only control in the app computes to no visible focus indicator at all. EXPERIENCE.md's Accessibility Floor makes a visible focus state unconditional and DESIGN.md's `icon-button` entry names the ring explicitly ("Hover and focus follow the Accessibility Floor — the app-wide focus ring, never colour alone").
evidence: `grep -n "MuiIconButton\|MuiButtonBase" src/theme.ts` returns nothing, and there is no global CSS focus rule in `src`. Measured against real MUI in jsdom: `getComputedStyle(closeButton).outline` was `0px` before the fix. `TripIcons.tsx:447` is the only site that has ever carried one, and it spells its own out for on-photo chrome. Story 6.24 fixed its own two controls per-site (`DialogShell`'s `✕` and the activity dialog's trash glyph) rather than adding a `MuiIconButton` theme override, because a theme override would have put a ring on sixteen other icon buttons across the app — a visual change on surfaces AC9 says this story does not touch. The correct fix is one `MuiIconButton` (or `MuiButtonBase`) override plus a check that the on-photo chrome, which needs a white ring rather than an ink one, still overrides it. Story 6.25's Task 2 is the natural place: it extracts a shared close control across a dozen dialogs and can carry the ring with it.
status: done 2026-08-10
resolution: resolved by sweep bundle dw-dw-icon-button-focus-ring

### DW-155: The activity dialog's frame still moves on tab switch for activities with a long description — no static floor can prevent it

source_spec: `_bmad-output/implementation-artifacts/6-24-a-calmer-activity-dialog.md`
origin: code review of story 6-24, 2026-08-03 (browser re-measure)
location: `travelplan/src/components/features/trips/TripDayPlanDialog.tsx` (`PLAN_PANEL_MIN_HEIGHT`, `PLAN_PANEL_FLOOR_SX`, applied at the `plan-tabpanel-floor` wrapper)
severity: low
summary: Story 6.24's `minHeight: 475px` floor holds the dialog's edges still for the ordinary case, but the `Was` panel carries the rich-text description and is therefore unbounded — just as `Kosten` is unbounded via split-payment rows (DW-149). For an activity whose description exceeds the floor, switching tabs still resizes the frame, so AC1 is satisfied conditionally rather than unconditionally.
evidence: Measured in Chromium across **18 real activities** on a throwaway DB copy. Natural panel heights: `Was` 361–606px at 1400x1000 and 361–930px at 390x844; `Wann & Wo` 194/406; `Kosten` (single payment) 266/392; `Medien & Links` 315–354 at both. Outcome at 475: **17 of 18 activities hold perfectly still at 1400px** (0.0px swing) and the exception swings 131px (a 606px description panel); at 390px 14 of 18 hold still and the worst case is only **13.3px**, because the taller ones hit MUI's `calc(100% - 64px)` cap and are pinned by it. Against the 167px swing and 84px top-edge displacement the story set out to remove, the ordinary case is fixed and the phone is an order of magnitude better, which is why 475 was kept rather than changed. Raising the floor to cover the 606px outlier costs +131px on every activity and the 930px phone case cannot be covered below the viewport cap; lowering it to the tallest non-`Was` panel (406) would make *more* activities jump. A real fix is a design change rather than a constant: either give the description panel its own bounded scroll region, or accept a taller uniform frame, or drive the floor from the tallest panel of the activity actually open. All three are behaviour changes 6.24's AC9 forbids.
status: open
decision: 2026-08-08 Bounded scroll region for the description panel — Give the rich-text description panel a bounded height with its own scroll, so the frame holds the floor for every activity regardless of content length. Keep the floor as the frame's height and verify the editor's toolbar stays reachable while scrolled.

### DW-156: Eleven dialogs still build their own `<Dialog>` instead of using `DialogShell`, so the `✕` sits 4px higher on them than on the four that do

source_spec: `_bmad-output/implementation-artifacts/6-25-close-is-a-cross-keeping-is-named.md`
origin: browser pass of story 6-25, 2026-08-04
location: `travelplan/src/components/ui/DialogShell.tsx` (head padding `20px 24px 16px`) against `DialogTitleWithClose` in `travelplan/src/components/ui/DialogCloseButton.tsx` (MUI's `DialogTitle` default padding, `16px 24px`)
severity: low
summary: Story 6.25 put the same close control on every dialog and Task 2 explicitly deferred migrating the eleven non-shell dialogs onto `DialogShell`. The residual difference is vertical: the glyph is 11px from the paper's top edge on the four shell dialogs and 7px on the eleven that build their own, because the two heads carry different top padding. Horizontally they are identical (15px from the right edge on all thirteen measured, at 390px and 1400px alike).
evidence: Measured in Chromium at 390x844 and 1400x1000 on a throwaway DB copy. `insetRight` was **15.0px on every dialog at both widths** — the "same place every time" claim AC1 and Task 7 are about. `insetTop` was 11.0px on the four `DialogShell` consumers (Reise erstellen, Unterkunft, Tagesdetails, Aktivität) and 7.0px on the raw ones measured (Backup importieren, Reise bearbeiten, Reise löschen, Bucket-Liste, Aktivitäten verschieben, anderer Tag, Reiseabschnitt, Tag-Karte, Übersichtskarte). The 4px is the head padding difference and predates this story: the *title text* sits 4px lower in the shell too, so in both shapes the glyph is correctly aligned to its own title's first line — the inconsistency is between two head paddings, not between two glyph placements. Migrating the eleven onto `DialogShell` removes it and is the cleanup Task 2 names as "a worthwhile cleanup and a different story"; it also brings the token-styled `.dialog-head` border and padding to eleven dialogs that currently render MUI defaults, which is a visible change to each and why it cannot ride along on a chrome sweep.
status: open

### DW-157: `TripShareDialog`'s close is a footer button rather than the title-row `✕`, so it is the one dialog outside the system's close pattern

source_spec: `_bmad-output/implementation-artifacts/6-25-close-is-a-cross-keeping-is-named.md`
origin: story 6-25, 2026-08-04 (recorded exemption)
location: `travelplan/src/components/features/trips/TripShareDialog.tsx` (`:405` the `<Dialog>`, `:620` the `DialogActions`, `:628` the `common.close` button), and `_bmad-output/planning-artifacts/ux-designs/ux-TravelPlan-2026-07-27/mockups/trips-list-share-login.html:585`
severity: low
summary: `DESIGN.md.Components → icon-button → close` says every dialog's dismissal is a 44px `✕` at the top right of its title row. The share dialog's dismissal is a named 44px `Schließen` in its footer instead — one close control, in the wrong place rather than missing or duplicated. Story 6.25 exempted it deliberately; this is the entry that says so.
evidence: Story 6.25's Task 2 instructs "Confirm before adding a second" for this dialog, and a second control is the wrong answer: the dialog would then have two dismissals with the same name. Moving the existing one into the title row is the right answer and costs more than a chrome sweep can carry — the footer holds nothing else, so it goes with the button, and that deletes a bordered `{colors.card-alt}` footer bar that `mockups/trips-list-share-login.html:585` draws and that Story 7.5 designed. Story 6.25's Task 6 scopes the mockup work to `forms-authoring.html` only, so changing a second mockup is outside it. `FullscreenPhotoViewer` is the other exemption and needs no entry: it has no title row at all and its close is already a named 44px control at the top right, in the on-photo chrome DESIGN.md specifies for a glyph over a photo. Pinned by `test/dialogCloseAffordance.test.tsx` ("the two dialogs that already had a close control keep exactly one"), so neither drifts into a second control unnoticed.

status: open
decision: 2026-08-09 Migrate TripShareDialog to the title-row ✕ — Move TripShareDialog's dismissal to a title-row ✕ (via DialogShell or DialogTitleWithClose), remove the footer 'Schließen' button and its bordered footer bar, and update trips-list-share-login.html to match the new chrome, keeping dialogCloseAffordance.test.tsx's 'exactly one close control' invariant.

### DW-158: `TripDayView`'s travel-segment add/edit buttons are named "Reise hinzufügen" / "Reise bearbeiten" — the same words as the trip-level actions

source_spec: `_bmad-output/implementation-artifacts/6-25-close-is-a-cross-keeping-is-named.md`
origin: browser pass of story 6-25, 2026-08-04 (incidental finding)
location: `travelplan/src/components/features/trips/TripDayView.tsx` (the travel-segment row controls between plan items), `travelplan/src/i18n/de.ts` / `en.ts` (`trips.travelSegment.*` labels)
severity: medium
summary: On a day with travel segments, the buttons that add or edit a *leg between two activities* carry the accessible names "Reise hinzufügen" and "Reise bearbeiten" — identical to the trip-level "add a trip" and "edit this trip" actions, one of which is on the same page. A screen-reader user hears the same two names for four different actions and cannot tell which is which; a test has to select by position, which is what surfaced it.
evidence: Enumerated in Chromium at 390px on day 3 of a real trip: `["Menü öffnen", "Weitere Aktionen", "+ Aktivität", "Unterkunft der vorherigen Nacht bearbeiten: …", "", "Reise hinzufügen", "Planpunkt bearbeiten: Ankunft in Auckland", "Reise hinzufügen", "Planpunkt bearbeiten: Mietwagen abholen", "Reise bearbeiten", …]` — "Reise bearbeiten" appears twice on the page (once trip-level, once per segment) and "Reise hinzufügen" three times. `EXPERIENCE.md`'s `icon-button` row requires an accessible name "written per Voice and Tone ('Planpunkt löschen', not 'Löschen')" — naming the object, which these do not: the object is a leg, not the trip. The neighbouring plan-item buttons get it right ("Planpunkt bearbeiten: {title}"). Outside Story 6.25's scope: it is a wording change to keys that story does not touch, on controls that carry no close affordance. Fix is a dictionary change plus the `{from} → {to}` interpolation the plan-item labels already model.
status: open

### DW-159: The `✕` is disabled during an in-flight write but Escape and the backdrop are not, on the eleven dialogs that build their own `<Dialog>`

source_spec: `_bmad-output/implementation-artifacts/6-25-close-is-a-cross-keeping-is-named.md`
origin: code review of story 6-25, 2026-08-04
location: `travelplan/src/components/features/trips/TripDeleteDialog.tsx:112`, `TripEditDialog.tsx:337`, `TripImportDialog.tsx:371`, `TripDayTravelSegmentDialog.tsx:599`, `TripBucketListPanel.tsx:633` and `:709` — against `travelplan/src/components/ui/DialogShell.tsx:110-115`
severity: medium
summary: Each of these dialogs passes `disabled={isSubmitting|isDeleting|saving|deleteBusy}` to its `DialogTitleWithClose`, so the glyph correctly refuses a click while a request is in flight — but the same handler reaches `<Dialog onClose>` with no `reason` check, so Escape and a backdrop click walk straight past the guard and close the dialog mid-request. `DialogShell` is the only place the in-flight flag reaches the dismissal gestures, via its `disableDismiss` branch.
evidence: Pre-existing, not introduced here — `git show HEAD:…/TripDeleteDialog.tsx:111` is already `<Dialog open={open} onClose={onClose}>` beside a `disabled={isDeleting}` footer cancel at `:122`. Story 6.25 replaced the footer button with the glyph and carried the `disabled` prop across faithfully, so the asymmetry survived rather than appeared. Recorded because the story's stated invariant — "whatever the shell does, these must match it… true by construction rather than by review" (`DialogShell.tsx:50-53`) — now holds for the glyph's geometry, name, tooltip and focus ring but not for dismissal-during-write, which is the one behaviour where the shell and the eleven still differ. Concrete path: `TripDeleteDialog` → "Reise löschen" → press Escape while the DELETE is in flight → the dialog closes and the caller never learns the outcome. Fix is the same three-line `reason` guard `DialogShell` already carries, applied in `DialogTitleWithClose`'s callers or hoisted into a shared `<Dialog>` wrapper — which is really the deferred shell migration of DW-156.
status: open

### DW-160: The eleven non-shell dialogs have no `aria-labelledby`, so a screen reader announces an unnamed dialog

source_spec: `_bmad-output/implementation-artifacts/6-25-close-is-a-cross-keeping-is-named.md`
origin: code review of story 6-25, 2026-08-04
location: `travelplan/src/components/ui/DialogCloseButton.tsx:93-105` (`DialogTitleWithClose`) and its eleven call sites — against `travelplan/src/components/ui/DialogShell.tsx:138`
severity: medium
summary: MUI does not wire `DialogTitle` to its `Dialog` automatically. `DialogShell` does it explicitly with `aria-labelledby={titleId}`, and `formPrimitives.test.tsx` asserts `getByRole("dialog")).toHaveAccessibleName("Add stay")` for that path. `DialogTitleWithClose` renders `<Box component="h2">` with no `id`, and none of its eleven call sites sets `aria-labelledby` on the `<Dialog>` — so a screen-reader user entering `TripDeleteDialog`, `TripEditDialog` or any of the four map popups hears an unnamed dialog.
evidence: `grep -rn "aria-labelledby" travelplan/src/components/features/trips travelplan/src/components/ui` returns it on `DialogShell.tsx:138` and `TripShareDialog.tsx:413` only; the other eleven dialogs have none. Pre-existing — the baseline `<DialogTitle>` was not wired either, and MUI v5+ has never done it implicitly. Recorded here because Story 6.25 created `DialogTitleWithClose` as the single place the heading semantics now live: it already moved the `<h2>` role down off the `DialogTitle` so the glyph's name would stop joining the heading's, and adding a generated `id` plus returning it (or accepting one) would close this for all eleven at the same seam, where before it was eleven separate fixes. `dialogCloseAffordance.test.tsx` asserts the glyph's accessible name on the non-shell path but never the dialog's own, which is why the asymmetry shipped as "identical by construction".
status: open

### DW-161: The travel-segment dialog's open snapshot is derived from live props rather than captured at open

source_spec: `_bmad-output/implementation-artifacts/6-25-close-is-a-cross-keeping-is-named.md`
origin: code review of story 6-25, 2026-08-04
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:277-300` (the `useMemo` that replaced `openSnapshotRef`), read by the dirty comparison at `:590-595` and by `handleTransportTypeChange`'s stale-route-restore path
severity: low
summary: Story 6.25 turned the dialog's "what the form opened with" baseline from a ref written inside the open effect into a `useMemo` over the `segment` / `mapsLink` props. The lint reason is sound — a ref read during render is `react-hooks/refs` and a genuine stale-read hazard, since nothing re-renders when a ref changes — but the two are equivalent only while the props stay stable for the dialog's lifetime. If the parent re-supplies `segment` while the dialog is open, the dirty baseline and the restore target both shift under the user, where the ref would have held the values the form actually opened with.
evidence: The `useMemo` is derived from exactly the inputs the open effect keys on, which is what makes seeding and comparing unable to drift apart — that part of the story's reasoning holds. What is untested is the re-supply case: no suite renders this dialog and then changes `segment` while `open` stays true. Today the parent (`TripDayView`) does not re-supply it mid-open, so this is latent rather than live; it becomes reachable the moment the day's data is refetched behind an open dialog (a websocket push, a background `loadDay`, or a sibling edit). Fix is either a `useMemo` keyed on a captured open-generation counter, or a `useState` seeded in the open effect, both of which keep the lint clean while restoring capture-at-open semantics.
status: open

### DW-162: No destructive confirmation is drawn in `forms-authoring.html`, which DESIGN.md names the binding reference for dialog footers

source_spec: `_bmad-output/implementation-artifacts/6-25-close-is-a-cross-keeping-is-named.md`
origin: story 6-25, 2026-08-04 (self-declared in the mockup's own rationale block, confirmed by code review)
location: `_bmad-output/planning-artifacts/ux-designs/ux-TravelPlan-2026-07-27/mockups/forms-authoring.html` (the rationale block, and the `btn-secondary` specimen in the swatch sheet)
severity: low
summary: Story 6.25 made the one-button form footer the rule and the two-button destructive confirmation the carve-out. The mockup now draws the rule correctly, but the carve-out is not drawn anywhere in it — so after this story the two-button footer is the only footer shape in the app that its own binding reference does not contain. The `btn-secondary` specimen was relabelled "Reise behalten" and given a usage constraint ("nur als sichere Hälfte einer zerstörenden Bestätigung"), which is a rule with no drawn instance to check against.
evidence: Recorded by the implementation itself rather than found afterwards — the file's rationale block says so, and the reasoning given is that drawing one from the code would be a transcription rather than a design decision. That is the right call for a chrome story and it is why this is deferred rather than patched. The gap is real all the same: `DESIGN.md` cites this file as binding for dialog footers, and the pair that AC3 exists to protect — "Reise behalten" beside a red contained "Reise löschen", at deliberately near-equal width (measured 139px against 137px) — is the one arrangement a future editor cannot check against a picture. Closing it needs a UX pass that decides the destructive confirmation's layout rather than copying the implementation's.
status: open
decision: 2026-08-08 Transcribe the shipped pair into the mockup — Draw the two-button destructive footer in forms-authoring.html as it ships — the safe 'Reise behalten' beside the red contained 'Reise löschen' at near-equal width — so the binding mockup documents the pattern the code already implements. No code changes.

### DW-163: Deleting an account does not invalidate its seven-day session

source_spec: `_bmad-output/implementation-artifacts/5-10-user-administration-for-admins.md`
origin: code review of story 5-10, 2026-08-04
location: `travelplan/src/lib/repositories/adminUserRepo.ts:234-270` (`deleteUserForAdmin`), against `travelplan/src/lib/auth/sessionGuard.ts` and `travelplan/src/lib/auth/jwt.ts`
severity: medium
summary: Story 5.10 created the first way to delete an account from the UI. Nothing revokes the deleted account's session JWT, which is valid for seven days, and no route other than the admin ones re-reads the user row. So a deleted user's token keeps passing `requireSession` for up to a week.
evidence: `adminAccess.ts:30-33` handles its own half correctly and says so — a missing row means "not an admin", and the comment names exactly this state as reachable. What it cannot do is speak for the ~30 other routes that call `requireSession` alone. `POST /api/trips` with a deleted user's token would insert a `Trip.userId` pointing at a row that no longer exists, surfacing as a foreign-key 500 rather than a 401. Pre-existing in the sense that this app has never had session revocation — there is no denylist, no session table, no token version column — but unreachable before this story because accounts could not be deleted. Closing it needs a revocation mechanism (a `tokenVersion` column bumped on delete, or a server-side session table), which is a schema change and its own story rather than a patch here.
status: open
decision: 2026-08-08 tokenVersion column compared per request — Add a `tokenVersion` column to User, mint it into the session JWT, compare it in `requireSession`, and bump it on account deletion and on admin role change so the token fails closed with 401. Costs one indexed read per authenticated request and one migration; scope it as its own story given it touches every authenticated path.

### DW-164: The admin role toggle can resurrect a membership another admin just detached

source_spec: `_bmad-output/implementation-artifacts/5-10-user-administration-for-admins.md`
origin: code review of story 5-10, 2026-08-04
location: `travelplan/src/components/features/admin/AdminUsersList.tsx:321-337` (`changeMembershipRole`), against `travelplan/src/lib/repositories/adminUserRepo.ts:316-321`
severity: low
summary: `changeMembershipRole` sends `POST …/memberships`, which is an `upsert`, with the target role computed from the locally cached `membership.role`. If the row was detached between the last `load()` and the click, the upsert takes its **create** branch and re-grants trip access that was deliberately revoked — and the UI reports success.
evidence: The sibling `removeTripMembershipForAdmin` guards against exactly this class of staleness, using a guarded `deleteMany` so a concurrent duplicate removal reports `missing` rather than throwing; the role-change path has no equivalent "only if it still exists" condition. Requires two admins acting concurrently, and the installation has one admin today, which is why this is deferred rather than patched. Becomes live the moment a second admin exists — which this story's own AC8a makes a one-click operation. Fix is a distinct role-change operation that updates by the compound key without creating, leaving `upsert` to the attach path that actually wants it.
status: open

### DW-165: `busyUserId` is one slot shared by every row, so two in-flight actions clear each other's spinner

source_spec: `_bmad-output/implementation-artifacts/5-10-user-administration-for-admins.md`
origin: code review of story 5-10, 2026-08-04
location: `travelplan/src/components/features/admin/AdminUsersList.tsx:88` (the state) and `:491` (`const busy = busyUserId === user.id`)
severity: low
summary: `busy` is computed per row by comparing against a single `busyUserId`, so a click on row B is not disabled while row A's mutation is still in flight. Whichever request returns first calls `setBusyUserId(null)`, re-enabling the other row's buttons and hiding its spinner while its request is still outstanding; the two `load()` calls then resolve in arbitrary order.
evidence: All four mutation helpers (`setAdminRole`, `changeMembershipRole`, `detach`, and the delete path's own flag) write the same single slot. The consequence is cosmetic and self-healing — both mutations still complete server-side and the final `load()` reconciles — which is why it is deferred. It is worth recording because the same structure is what makes DW-163's sibling finding (the unguarded `fetch` in `mutate`, patched under this story) able to strand the flag permanently: a set of per-row flags, or a `Set` of in-flight ids, removes both classes at once.
status: done 2026-08-08
resolution: already resolved: travelplan/src/components/features/admin/AdminUsersList.tsx:137 is now `useState<ReadonlySet<string>>(() => new Set())` with markBusy/clearBusy at :138-145 and per-row `busyUserIds.has(user.id)` at :747; the docstring at :130-136 names this exact fix from the Story 5.11 review.

### DW-166: The admin payload is the whole account-and-trip graph, unpaginated, refetched after every mutation

source_spec: `_bmad-output/implementation-artifacts/5-10-user-administration-for-admins.md`
origin: code review of story 5-10, 2026-08-04
location: `travelplan/src/lib/repositories/adminUserRepo.ts:51-112` (`listUsersForAdmin`, `listTripsForAdmin`), served by `travelplan/src/app/api/admin/users/route.ts:33-38`
severity: low
summary: `GET /api/admin/users` returns every account with every owned trip and every membership, plus every trip in the installation with its owner's email. No `take`, no `skip`, no pagination. Each of the six mutations then re-reads all of it, and the attach picker is a flat select over every trip that exists.
evidence: The refetch-everything decision is well argued for correctness and documented at `AdminUsersList.tsx:75-79` — half these actions change a row other than the one clicked, so a local splice would show a list that disagrees with the database precisely where being wrong matters. That reasoning is sound and should not be undone. What is missing is any boundary at which the page degrades: combined with no `take`, one role toggle is an O(users × trips) transfer. Harmless at this installation's size (a handful of accounts, one trip) and genuinely not worth solving yet, which is why it is deferred rather than patched. Recorded so that "it refetches everything" is a known property with a known cost rather than a surprise at the first installation with a hundred accounts.
status: done 2026-08-08
resolution: closed by human decision: Accepted for this installation's scale: the admin screen is used by one or two people over tens of accounts, so the refetch-everything shape is a documented property rather than a defect; revisit if an installation grows past a few hundred users.
decision: 2026-08-08 Document the unbounded payload as acceptable — Accepted for this installation's scale: the admin screen is used by one or two people over tens of accounts, so the refetch-everything shape is a documented property rather than a defect; revisit if an installation grows past a few hundred users.

### DW-167: The admin wire contract is hand-written twice, with the role enums as string literals on both sides

source_spec: `_bmad-output/implementation-artifacts/5-10-user-administration-for-admins.md`
origin: code review of story 5-10, 2026-08-04
location: `travelplan/src/components/features/admin/AdminUsersList.tsx:30-49` against `travelplan/src/lib/repositories/adminUserRepo.ts:15-36`
severity: low
summary: `AdminUser`, `AdminMembership` and `AdminTrip` are declared independently on both sides of the fetch, and both hard-code `"OWNER" | "VIEWER" | "ADMIN"` and `"VIEWER" | "CONTRIBUTOR"` rather than importing the generated `UserRole` / `TripMemberRole` that this very story just widened. Renaming `ownedTrips` or adding a fourth role compiles clean on both sides and fails only at runtime.
evidence: This story is itself the proof the enum grows — it added the third `UserRole` member and had to bump `PRISMA_SCHEMA_TAG` to make a stale client notice. The duplication follows 5.8's existing pattern for `RegisteredUsersList`, so it is the house shape rather than a new deviation, and the client genuinely should not import from a repository module. Deferred because the right fix is a shared contract type (a `types/` module both sides import, or the role unions imported from the generated enums) which touches 5.8's surface too and is a small refactor rather than a patch to this story.
status: open

### DW-168: The attach `upsert` has no `P2002` handler where its sibling detach explicitly guards `P2025`

source_spec: `_bmad-output/implementation-artifacts/5-10-user-administration-for-admins.md`
origin: code review of story 5-10, 2026-08-04
location: `travelplan/src/lib/repositories/adminUserRepo.ts:316-321` (`setTripMembershipForAdmin`), against `:343-353` (`removeTripMembershipForAdmin`)
severity: low
summary: Two admins attaching the same account to the same trip concurrently can make the upsert's create branch collide on `@@unique([tripId, userId])`. The `PrismaClientKnownRequestError` escapes the repository into the route's bare `catch` and becomes a 500 `server_error`.
evidence: The asymmetry is the finding: `removeTripMembershipForAdmin` documents avoiding exactly this class ("a guarded `deleteMany` rather than `findFirst` then `delete`, so a concurrent duplicate removal reports `missing` instead of throwing Prisma's `P2025`"), and `createUserForAdmin` at `:155-160` catches `P2002` deliberately for the same reason. The attach path is the one of the three that does not. Requires two concurrent admins on the same trip and the same account, which is why it is deferred; the fix is a `P2002` catch returning `{ outcome: "set" }`, since a collision means the row the caller wanted now exists.
status: open

### DW-169: `userId` reaches Prisma unbounded while every id in the request body is capped at 64

source_spec: `_bmad-output/implementation-artifacts/5-10-user-administration-for-admins.md`
origin: code review of story 5-10, 2026-08-04
location: `travelplan/src/app/api/admin/users/[userId]/route.ts:37-40` and `:99-102`, `…/[userId]/memberships/route.ts:49-52` and `:115-118`, against `travelplan/src/lib/validation/adminUserSchemas.ts:44`
severity: low
summary: `adminUserSchemas.ts` bounds `tripId` with `z.string().trim().min(1).max(64)` and states the reason in a comment — "these are fixed-length cuids, so an unbounded string only ever reaches Prisma as an oversized query parameter". `userId` comes straight off `context.params` with only an emptiness check and goes into `findUnique` / `upsert` / `deleteMany`.
evidence: Four route handlers, same omission in each. Not an injection risk — Prisma parameterises — so the consequence is only that an arbitrarily long path segment is handed to the driver, which is precisely the consequence the schema comment says the bound exists to prevent. The reasoning is already written down in this story; it is simply unapplied to the one id that does not travel in the body. Deferred rather than patched because the fix wants a shared path-param helper across the four handlers rather than four inline checks, and it touches no behaviour anyone can reach.
status: open

### DW-170: `grant-admin.mjs` picks arbitrarily among the case variants the binary-collated unique index permits

source_spec: `_bmad-output/implementation-artifacts/5-10-user-administration-for-admins.md`
origin: code review of story 5-10, 2026-08-04
location: `travelplan/scripts/grant-admin.mjs:78-84`
severity: low
summary: SQLite's unique index on `users.email` is binary-collated, so `Foo@x.com` and `foo@x.com` can coexist as two rows. `SELECT id, role FROM users WHERE lower(email) = ?` can match both, and `.get()` returns whichever the query planner yields. The script then promotes one of them and reports success naming the normalised address, with no hint that a second matching account exists.
evidence: The `lower(email)` match is deliberate and correct in intent — the comment explains that an operator types the address however it was written to them, while `normalizedEmailSchema` lowercases everything on the way in. That normalisation is why no such pair exists today: every row was written through the schema. The hazard is only reachable via a row inserted outside the app (a manual `INSERT`, a restored backup from before the normalisation, a future import path). Deferred because it is unreachable through any code path in the tree; recorded because the one-shot production command reporting `Granted ADMIN to x@y` while having promoted a different row than the operator meant is a bad way to find out. Fix is `.all()` plus a refusal when more than one row matches.
status: open

### DW-171: bcrypt runs inside the trip-share transaction, and the extraction moved it out of sight of the call site

source_spec: `_bmad-output/implementation-artifacts/5-10-user-administration-for-admins.md`
origin: code review of story 5-10, 2026-08-04
location: `travelplan/src/lib/repositories/userRepo.ts:44-56` (`createAccountWithTemporaryPassword`), called from `travelplan/src/lib/repositories/tripRepo.ts:2591-2596` inside an interactive transaction
severity: low
summary: The extracted helper is `async` and hashes internally, so the trip-share invite path holds its interactive transaction open across the ~100 ms bcrypt call. Behaviour is preserved exactly from before the refactor — the old inline code hashed in the same place — but the cost is now invisible at the call site.
evidence: The contrast is inside this same story: `register/route.ts:70-72` documents keeping `hashPassword` *outside* its new transaction, because "bcrypt takes ~100ms and holding a SQLite write transaction open across it would serialise every concurrent registration behind it". That reasoning applies verbatim to the trip-share path, which does the opposite — and after the extraction a reader of `tripRepo.ts:2591` sees only a function call with no indication that a 100 ms CPU-bound hash happens inside their transaction. One step from Prisma's 5 s `P2028` interactive-transaction timeout under concurrent invites. Deferred because it is genuinely pre-existing and fixing it means restructuring the caller to hash before opening its transaction, which is a change to Story 5.1's path rather than to this story's.
status: open

### DW-172: `STAY_PANEL_MIN_HEIGHT = 300` is unmeasured, and the same diff that introduced it invalidated its arithmetic

source_spec: `_bmad-output/implementation-artifacts/6-26-accommodation-dialog-in-tabs.md`
origin: code review of story 6-26, 2026-08-04
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx:203-231`
severity: medium
summary: The constant is arithmetic over the panels' composition rather than a browser measurement, as its own docstring says. Three things are wrong with the arithmetic independently of the missing measurement: (a) the table's own figures put `Medien` at ≈307, above the 300 floor, so the floor stills nothing for the tallest panel — the frame still moves ~7px between that tab and the other three, which is the exact motion AC5 exists to remove; (b) the table assumes a 44px input at 13.5px type, and fix 6.26a in the same commit raises every input to 16px on precisely the touch devices the story targets; (c) the table is desktop-only — at `xs` the basics row is `flexDirection: column`, adding ~79px that appears nowhere in it.
evidence: The review found the arithmetic not merely unverified but internally inconsistent, and declined to guess a second number.
resolution: **Measured and fixed 2026-08-04**, in the Task 7 browser pass, on two stays at 747px and 390x844. `Medien & Links` measured 355.2–358.8 (the comment had estimated ~307) and `Ort & Notizen` reached 399.0 with 102 characters of notes. **The constant is now 400**, chosen because it puts three of the four panels at exactly the floor at both widths — only `Kosten` exceeds it, which AC5 exempts. Re-measured after the change: 400 / 400 / 400 / 762.3, `clipped: false` throughout. The comment's table now carries the measurements. Two things the measurement settled that the desk could not: any width above `sm` reproduces the desktop column, because the dialog is `width={520}`; and the `minHeight`-not-`height` distinction is now proven on screen, since `Kosten` grew to a used height of 467.4px against the old 300px floor rather than clipping.
status: done — resolved

### DW-173: native constraint validation pre-empts the dialog's own validation whenever the offending field is on the active tab

source_spec: `_bmad-output/implementation-artifacts/6-26-accommodation-dialog-in-tabs.md`
origin: code review of story 6-26, 2026-08-04
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx:1583` (`type="url"`), `:1426` and `:1466` (`type="number"`)
severity: medium
summary: With `Medien & Links` selected, an invalid Link value makes the browser block the submit event on the type mismatch, so neither `handleSubmit` nor the `onSubmit` re-run ever executes: no POST, no `aria-invalid`, no inline message, no tab marker, no focus move. In a real browser the user gets a native bubble; in jsdom, nothing at all. `linkRules` and `costRules` can therefore only ever be *seen* from a tab that does not contain their field.
evidence: Both input types predate this story (`git show def8618` has `type="url"` and `type="number"` in the same places), so the pre-emption is genuinely pre-existing rather than introduced. What Story 6.26 changed is the *character* of it: the same invalid value now produces a native browser bubble when its tab is active and the app's own styled `trips.stay.linkInvalid` when it is not, which is a split the tab layout created. Deferred because the honest fix is `noValidate` on the form so the app's validation is authoritative, and that would surface every other native-blocked message in this dialog at once — an app-wide behaviour change well beyond a review patch, and one that wants the same treatment on the sibling dialog.
status: open
decision: 2026-08-09 Add noValidate to both dialogs' forms app-wide, letting every native-blocked message route through the app's own validation/focus/aria-invalid path — Add `noValidate` to TripAccommodationDialog.tsx's and TripDayPlanDialog.tsx's `<Box component="form">`, verify every native-constrained input (url, date, time) still gets a working react-hook-form rule producing an inline message, tab marker and focus move, and adjust/add tests for the newly-reachable native-blocked cases.

### DW-174: the error-focus effect fails open, with no fallback and no diagnostic

source_spec: `_bmad-output/implementation-artifacts/6-26-accommodation-dialog-in-tabs.md`
origin: code review of story 6-26, 2026-08-04
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx:414-419`
severity: low
summary: `document.getElementById(pendingErrorFocus.elementId)?.focus()` degrades to no focus change at all when the id resolves to nothing. Two documented cases reach it: a server error naming `checkOutTime` while `stayType === "current"` (only the rendered half of the check-in/check-out pair is mounted), and `stayErrorFocusId(prefix, key, {})` called with an empty errors object from the server path for a row-level `payments` error. AC2's "puts focus on the offending field" silently becomes a no-op.
evidence: Both cases are reasoned about in the source — `stayErrorFocusId`'s docstring calls the unmounted `checkOutTime` outcome "the honest outcome for a field this surface does not show", and the `payments` fallback to `-cost` is stated as correct for a block-level message. So this is a known, deliberate edge rather than an oversight, which is why it is deferred rather than patched. Recorded because the tab is still selected in both cases, so the user is moved to a panel with the caret left wherever it was; focusing the revealed panel or its tab as a fallback would at least keep the caret inside the right section. Applies to `TripDayPlanDialog` too.
status: open

### DW-175: German tab-label fit at 390px is unverified, and the error triangle reflows the label mid-session

source_spec: `_bmad-output/implementation-artifacts/6-26-accommodation-dialog-in-tabs.md`
origin: code review of story 6-26, 2026-08-04
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx:1239-1289`
severity: low
summary: Four labels share one 390px row at `variant="fullWidth"`, `fontSize: 12`, `px: "6px"`: "Basisdaten", "Zahlung", "Ort & Notizen", "Medien & Links". That set is longer than the activity dialog's "Was", "Wann & Wo", "Kosten", "Medien & Links", which already needed the per-tab padding cut to 6px to fit — and the `sx` was copied verbatim from it, tuned for the shorter strings. Separately, a 13px `WarningTriangleIcon` is appended to a tab when it gains an error, so the labels reflow while the user is looking at them.
evidence: Story 6.26 Task 7 named the label-fit check explicitly; the reflow-on-error observation was new.
resolution: **Label fit measured and fixed 2026-08-04.** The check failed: at 390px each tab is 62.5px wide, leaving ~50px inside the padding, and `Basisdaten` is ~68px as a single unbreakable word — `truncated: true` on both sampled stays, while the other three labels passed *only* because they contain spaces and may wrap. Fixed with a soft hyphen (U+00AD) after `Basis` in the German dictionary, giving the word the same ability to break; re-measured `truncated: false` on all four, `allOnOneRow: true`. Smaller type and reduced padding were both rejected as insufficient (the word is ~18px too wide for either) and because both would have diverged the tab chrome from the sibling dialog, which AC7 forbids.
**Still open: the reflow-on-error half.** When a tab gains its error marker, a 13px `WarningTriangleIcon` plus a 4px gap is appended, leaving roughly 33px for text inside a 62.5px tab. `Basis` alone is ~34px at `fontSize: 12` / `fontWeight: 800`, so the label may truncate again *in the error state specifically* — which is exactly the state AC3 makes appear mid-session. Not measured, because it needs a validation error raised at 390px rather than the clean dialog the pass sampled. Applies to both dialogs.
status: open (label fit resolved; error-state reflow outstanding)

### DW-176: the activity dialog's selected errored tab still loses the warning colour, so the two dialogs' tab chrome now differs by one rule

source_spec: `_bmad-output/implementation-artifacts/6-26-accommodation-dialog-in-tabs.md`
origin: code review of story 6-26, 2026-08-04
location: `travelplan/src/components/features/trips/TripDayPlanDialog.tsx:1703`
severity: medium
summary: `sx={hasError ? { color: warning.main } : undefined}` puts the marker colour on the tab root at one class of specificity, while MUI's own `textColor="primary"` variant emits `&.Mui-selected { color: palette.primary.main }` at two. The *selected* errored tab therefore renders `primary.main` green instead of `warning.main`, and the warning triangle goes green with it through `currentColor`. Because the error reveal auto-selects the tab that owns the error, the colour channel is missing in precisely the state the user is placed into — leaving the glyph and the accessible name to carry the "not colour alone" requirement by themselves.
evidence: Introduced by Story 6.22 and copied verbatim into Story 6.26, where this review measured it (selected errored tab computed `rgb(75, 99, 88)` = `#4B6358` `primary.main`; an unselected one correctly computed `rgb(138, 90, 43)` = `warning.main`). Story 6.26 AC7 requires "the two dialogs' tab chrome is the same control", so fixing one half and not the other would itself have been a drift.
resolution: **Applied 2026-08-04, same session as the review**, on Tommy's call after the stay half was patched. Both dialogs now carry `{ color: warning.main, "&.Mui-selected": { color: warning.main } }`, so the chrome is identical again and AC7 holds. Pinned in both suites, with the two assertions doing deliberately different jobs: `tripAccommodationDialog.test.tsx` renders real MUI and asserts the **computed** colour — verified to fail with `expected 'rgb(75, 99, 88)' to be 'rgb(138, 90, 43)'` against the single-class version, which is the defect reproduced exactly — while `tripDayPlanDialog.test.tsx` stubs `@mui/material` and re-exposes `sx` as `data-sx`, so it can only assert the override is *present* and says so in its own comment. A computed-colour assertion was attempted there first and returned `rgb(0, 0, 0)` for every element, which is worth knowing before anyone tries again: that suite has no cascade to measure.
status: done — resolved

### DW-177: every auth form falls back to a native GET submit if JS has not hydrated, putting the password in the URL

source_spec: found during the Story 6.26 Task 7 browser session, not attributable to any story
origin: observed live, 2026-08-04, on `http://…:3099/auth/login`
location: `travelplan/src/app/(auth)/auth/login/page.tsx:175-178`, and the same shape in `register/page.tsx`, `first-login-password/page.tsx`, `forgot-password/page.tsx`, `reset-password/page.tsx`
severity: medium
summary: The auth forms are `<Box component="form" onSubmit={handleSubmit(onSubmit)}>` with **no `method` and no `action`**. `handleSubmit` calls `preventDefault`, so the POST-to-JSON path is entirely dependent on React having hydrated. When it has not, the browser performs its default submission — a **GET to the same URL with every field as a query parameter** — so the password travels in the query string. Observed verbatim in a dev server log: `GET /auth/login?email=…&password=…`, twice.
evidence: Reproduced by accident rather than by construction, which is the interesting part. The trigger in this session was Next 16 refusing to serve dev resources cross-origin — the server advertised `localhost` and the browser used `127.0.0.1`, so the bundle was blocked ("Blocked cross-origin request to Next.js dev resource /_next/webpack-hmr"), nothing hydrated, and the form degraded. That specific trigger is dev-only. **The degradation is not:** any failed or slow bundle load in production, with the user pressing Enter before hydration, produces the same GET. The consequences of a password in a URL are the ones that outlive the request — browser history, server and proxy access logs, and the `Referer` header on whatever the page loads next. In this session it landed in a scratch dev log (since redacted) and the operator's browser history; the affected password was reported to Tommy immediately and should be treated as exposed.
suggested fix: `method="post"` on each of the five forms, so the unhydrated fallback is a POST with the fields in a body rather than a URL. The API route would reject it as a non-JSON request, which is a clean failure instead of a silent credential leak. Worth considering alongside it: a `<noscript>` notice, or moving the submit to a server action so the no-JS path is real rather than merely non-damaging. Not fixed here because it is an auth-surface change with its own test surface, unrelated to Story 6.26.
status: open

### DW-178: the rich-text editor registers its `link` extension twice

source_spec: observed during the Story 6.26 Task 7 browser session
origin: observed live, 2026-08-04, on every day-view load
location: the tiptap editor configuration reached from `travelplan/src/components/features/trips/TripDayView.tsx:3223` (`TripDayPlanDialog`'s description editor)
severity: low
summary: Every day-view load logs `[tiptap warn]: Duplicate extension names found: ['link']. This can lead to issues.` The link extension is registered twice — almost certainly once via a `StarterKit`-style bundle that already includes it and once explicitly, to configure it.
evidence: Reproduced on every single page load during the browser pass, on two different days, with a full stack through `resolveExtensions` → `ExtensionManager` → `createEditor`. tiptap's own wording ("can lead to issues") is the reason to record it rather than ignore it: with two registrations the effective configuration is whichever wins, so a deliberate link option can be silently overridden by the bundle's default. Nothing misbehaved visibly during the pass. Unrelated to Story 6.26 — it is the activity dialog's description editor, and the warning predates this story. Fix is to drop the duplicate registration, keeping the configured one, and to check that whatever options were intended are actually in effect afterwards.
status: open

### DW-179: the role select snaps back to the old role while the request is in flight

source_spec: `_bmad-output/implementation-artifacts/5-11-administration-row-rearranged.md`
origin: code review of story 5-11, 2026-08-04
location: `travelplan/src/components/features/admin/AdminUsersList.tsx:891` (`value={membership.role}`), with the mutation at `:430-450`
severity: medium
summary: The select is controlled by server state, and that state only advances when `load()` returns. So picking "Contributor" makes the control show "Viewer" again for the whole round trip, then flip to "Contributor" when the reload lands. On a surface where every action is privileged and irreversible, a control that visibly reverts what was just chosen reads as a rejection rather than as latency.
evidence: Raised independently by two review layers. It is a direct consequence of the re-read-after-mutate strategy Story 5.10 established, which 5.11's Dev Notes explicitly place out of scope ("What is still Story 5.10's, untouched"). Deferred rather than patched for that reason and one more: the fix is optimistic local state per membership, and AC8 says nothing about behaviour changes beyond AC4's guard and AC5's confirmation — adding an optimistic layer is a behaviour change with its own failure mode (what the control shows when the request then fails). Worth doing deliberately, with the rollback path decided, rather than inside a review. The same pattern applies to the grant/revoke toggle, which has no visible value to revert and so shows the problem less.
status: open
decision: 2026-08-09 Add optimistic local state per membership with an explicit rollback-to-previous-value + error surface on failure — Introduce local optimistic role state keyed by membership id, set it immediately on selection, reconcile with `load()`'s result on success, and revert it plus show actionError on failure -- applied to the role select first, with the grant/revoke toggle considered as a smaller follow-on since it has no visible value to revert.

### DW-180: every other `MenuItem` in the app sits at 32.3px, because a single-class `minHeight: 44` loses to MUI's `sm` reset

source_spec: measured during the Story 5.11 Task 7 browser pass
origin: measured live, 2026-08-05, at 747x925
location: `travelplan/src/components/features/trips/TripDayView.tsx:505` (`DAY_MENU_ITEM_SX`), and `travelplan/src/components/HeaderMenu.tsx` (its four rows carry no height rule at all)
severity: medium
summary: MUI's `MenuItem` sets `minHeight: 48` and then resets it to `auto` inside a `theme.breakpoints.up('sm')` block. A plain `sx={{ minHeight: 44 }}` is the same one class of specificity as that media rule, so above 600px the later rule in the emotion sheet wins and the item collapses. **Measured: 44px at 390x844 and 32.3px at 747x925 for the identical constant.** The app's 44px target floor is therefore absent from every overflow and header menu on every desktop width.
evidence: Found because Story 5.11's review patch had the bug too — `ROW_MENU_ITEM_SX = { minHeight: 44 }` was written from `DAY_MENU_ITEM_SX` as the precedent, passed at 390px, and was caught only when the browser pass ran the same measurement at 747px. That one is now `{ "&&": { minHeight: 44 } }`, where the doubled selector reaches (0,2,0) and the ordering question disappears. `DAY_MENU_ITEM_SX` is the byte-identical single-class version and predates this story, so it is recorded rather than changed here. `HeaderMenu`'s rows are worse: they set no height at all, so they inherit MUI's base 48 below the breakpoint and its `auto` above it. Measured in the same pass, on the same menu: **48px at 390x844 and 32.3px at 747x925** — including the row Story 5.10 added ("Nutzerverwaltung" / "User administration"), a privileged navigation target that holds the floor on a phone and loses it on every desktop. That pair of numbers is the clearest statement of the mechanism: the bug is invisible at the width most people would think to check. Fix is the `&&` form in both places, plus a measurement above 600px rather than below it, because below the breakpoint the bug is invisible.
  **Half resolved by Story 9.2 (`spec-9-2-documents-in-print-and-an-offline-packet`), 2026-08-06.** `DAY_MENU_ITEM_SX` in `TripDayView.tsx` is now `{ "&&": { minHeight: 44 } }`, which fixes the day hero overflow's whole list in one edit — back-to-trip, the day-image edit, move, swap, print and the packet item this story added — because all six read the one constant. Story 9.2 added a `MenuItem` to that menu and could not copy the broken form into it, so fixing the constant was the smaller change as well as the right one. **`HeaderMenu.tsx` is untouched and this entry stays open for it:** its four rows still carry no height rule at all, so they inherit MUI's base 48 below `sm` and its `auto` above it, and the fix there is to add the `&&` form rather than to correct one. The measurement above 600px is still owed — 9.2's own browser pass measures the day menu, not the header's.
status: done 2026-08-10
resolution: resolved by sweep bundle dw-dw-header-menu-a11y-and-navigation

### DW-181: `grep` reports zero matches in `tripRepo.ts`, the repo's largest consumer of `uploadPaths.ts`

source_spec: 8-3-uploaded-media-behind-the-login
origin: dev session, 2026-08-05
location: `travelplan/src/lib/repositories/tripRepo.ts`
severity: low
summary: The file contains **a single raw NUL byte at offset 46830, `tripRepo.ts:1435`**, used as a composite map-key separator — `` `${sortOrder}<NUL>${imageUrl}` `` — written as a literal NUL rather than the `\0` escape. `grep` therefore applies its binary heuristic, prints `Binary file ... matches` at best and **silently reports nothing** when piped or used with `-l`/`-c`. Every ripgrep-style sweep of the codebase misses the single largest consumer of `uploadPaths.ts` — 3 call sites of the two renamed exports, plus the three-layer containment check every path-safety story is told to mirror.
evidence: Found while taking Story 8.3's call-site inventory: a plain `grep -rn "resolvePublicFilePath" src/` returned four hits across three files and omitted `tripRepo.ts` entirely, which would have shipped a half-completed rename that `tsc` happens to catch — but a *prose* or comment sweep, which `tsc` does not check, would have shipped silently wrong. `grep -a` finds them.
  **Diagnosis corrected by Story 8.3's code review, 2026-08-05.** This entry originally guessed the cause was "a mangled character inside a comment or a German string" and recommended locating it with `grep -an '[^\x00-\x7F]'` or `iconv -f utf-8 -t utf-8`. All three were wrong: the character class `[^\x00-\x7F]` **excludes** `\x00` and so cannot match the cause; `iconv` passes cleanly because a NUL *is* valid UTF-8; and the file holds only 6 non-ASCII bytes, none of them the problem. What finds it is a byte scan for `\x00` (`python3 -c "print(open(f,'rb').read().find(b'\x00'))"`), which reports offset 46830.
  Fix is **one character** — escape the separator as `\0` — and is behaviour-preserving, since the runtime value of the key is identical either way. Pre-existing at `3a42ec7`; a source edit was outside Story 8.3's scope, so it is carried here rather than applied.
status: open

### DW-182: Gallery and document writes are owner-only, which contradicts Story 5.4's "contributor full edit"

origin: Story 9.1 (`9-1-documents-on-stays-and-activities`), 2026-08-05
location: `travelplan/src/app/api/trips/[id]/accommodations/images/route.ts`, `.../day-plan-items/images/route.ts`, the two matching `documents` routes, and the `findScopedAccommodation` / `findScopedDayPlanItem` helpers in `accommodationRepo.ts` / `dayPlanItemRepo.ts`
reason: Reads on all four media routes admit any trip participant (`findScoped…ForTripParticipant`, `OR: [{ userId }, { members: { some: { userId } } }]`), but writes are owner-only — both the route's `hasTripOwnerAccess` and the repository's `trip: { userId }` scope. A contributor can therefore see a stay's photos and documents and edit every other field of that stay, but cannot add or remove one. That sits oddly beside Story 5.4, whose whole subject is contributor full edit permissions, and it is *not* how `findTripDayForTripWriter` in the same file gates other writes (it admits `role: "CONTRIBUTOR"`). Pre-existing on the photo galleries since Story 2.16; Story 9.1 mirrored it deliberately rather than diverging, because documents and photos guarding differently on the same dialog tab would be worse than either rule applied consistently. Fix is one decision — is media a co-editable part of a trip or an owner-only one? — applied to all four routes and both repositories at once, with the two `findScoped…` helpers gaining the members clause or not. Confirmed as intentional-for-now by Tommy on 2026-08-05.
status: done 2026-08-07 — **closed 2026-08-07** - fixed by Story 5.13, which withdrew that confirmation against a production report and applied one rule - content is contributor-writable, the trip as a possession is not - to **both** enforcement layers at once. Route layer: the four media routes, `days/[dayId]/image`, `bucket-list-items` and `export` now call `refuseUnlessTripWriter` (new, in `tripAccess.ts`), which answers `403 forbidden` to a participant refused for her role and keeps `404 not_found` for a non-participant; the three previously ungated write handlers (both reorder `PATCH`es and `bucket-list-items` `DELETE`) gained the gate so their refusals do not arrive from the repository as a 404. Repository layer: **five** scopes were widened to the canonical writer clause `OR: [{ userId }, { members: { some: { userId, role: "CONTRIBUTOR" } } }]`, not the two this entry named - `findScopedAccommodation`, `findScopedDayPlanItem`, `updateTripDayImageForUser`'s day lookup, `getTripExportForUser`'s root query, and `bucketListRepo`'s `findTripForUser` (renamed `findTripForTripWriter`) plus both `findBucketListItemForTrip…` spellings. `members`, `hero-image` and trip deletion stay owner-only by decision, each now carrying a comment saying so. Pinned by contributor/viewer/non-participant cases in `test/tripAccommodationImagesRoute.test.ts`, `tripDayPlanItemImagesRoute.test.ts`, `tripAccommodationDocumentsRoute.test.ts`, `tripDayPlanItemDocumentsRoute.test.ts`, `tripDayImageRoute.test.ts`, `bucketListRoute.test.ts`, `tripExportRoute.test.ts` and the convert case in `tripDayPlanItemsRoute.test.ts`, and by the three AC3 negatives in `tripMembersRoute.test.ts`, `tripHeroImageRoute.test.ts` and `tripDetailRoute.test.ts`.

### DW-183: `npm audit --omit=dev` is no longer zero — `fast-uri` arrives through Prisma's own dependency tree

origin: Story 9.1 (`9-1-documents-on-stays-and-activities`), 2026-08-05
location: `travelplan/package-lock.json` — `prisma@7.9.1 → @prisma/dev → @prisma/streams-local → ajv@8.20.0 → fast-uri@3.1.4`
reason: GHSA-7p8r-x3mc-p8w7 (high, host confusion via a backslash authority introducer). This is a **production** dependency path, so unlike `DW-4` it is not excluded by `--omit=dev`, and it makes `npm run audit:check` exit non-zero for the first time since the zero-vuln gate was established. It is entirely pre-existing with respect to Story 9.1: `package.json` and `package-lock.json` are byte-identical to that story's baseline commit `7d9f661`, so the advisory was simply published between the baseline and the run. `npm audit fix` claims a fix is available, but it moves a transitive under `prisma` and belongs in its own change with the full suite as evidence, not inside a feature story that added no dependency. Note that `DW-4`'s reason still asserts "`npm audit --omit=dev` is 0 and this is the sole remaining finding" — that sentence is now stale and should be corrected when either entry is actioned.
status: done 2026-08-08
resolution: resolved by sweep bundle dw-deps-security-audit-gate

### DW-184: Four components each declare their own copy of the gallery row type, and now a fifth thing to keep in step

origin: Story 9.1 (`9-1-documents-on-stays-and-activities`), 2026-08-05
location: `TripDayView.tsx` (`GalleryImage`, `GalleryDocument`), `TripAccommodationDialog.tsx`, `TripDayPlanDialog.tsx`, `TripDayMapFullPage.tsx`
reason: `GalleryImage` is declared locally in four components rather than shared, and Story 9.1 followed that convention for its document row type instead of introducing a shared type and refactoring four files — a story is allowed to mirror a convention it is not scoped to change. The cost is now visible: the four copies of the image row have to agree with each other *and* the document rows have to agree across the three components that carry them, with nothing but review catching a drift. The extraction is a real candidate, but it belongs to a story permitted to touch all four files at once, ideally alongside the response shapes the four `GET` routes return so the type is derived from the contract rather than restated beside it.
status: open

### DW-185: The day view's media loader has no cancellation flag, so a fast day navigation can paint one stay's media on another stay's card

origin: Story 9.1 review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/components/features/trips/TripDayView.tsx` — the `loadImages` effect, deps `[day, planItems, previousDay, tripId]`, no cleanup returned
reason: The effect awaits its requests in series and calls its setters progressively with no `active` guard, so a run started for day 2 can still be resolving when a run for day 3 begins; whichever finishes last wins each setter. On "next day" pressed quickly, the day-3 stay card can render day 2's photos and documents — the wrong hotel's booking confirmation presented as this day's — while the per-item document map, keyed by day-2 item ids, makes the activity chips vanish instead. Pre-existing: the baseline effect (`git show 7d9f661:…/TripDayView.tsx`) had no flag either. Story 9.1 widened the window from three awaits to six and its new comment now asserts a consistency guarantee ("the card's two halves are always the same read of the same day") that holds only *within* one run. Both dialogs' loaders carry the flag (`TripAccommodationDialog.tsx`, `TripDayPlanDialog.tsx`) and fire their two requests concurrently, so the pattern to copy already exists in this codebase. The same restructure fixes the second half of this: six serialised round trips, none of which depends on a value computed by an earlier one, so a card's media row waits on six end-to-end latencies instead of one batch. Not attempted in the review pass because it is a rewrite of a 180-line effect in the file `DW-3` already flags as needing its own scoped story.
status: open

### DW-186: A document opens inline with no `filename`, so the one thing the `fileName` column exists for is lost the moment it is saved or forwarded

origin: Story 9.1 review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/app/uploads/[...path]/route.ts` — `headers.set("content-disposition", "inline")`
reason: `schema.prisma` and `tripRepo.ts` both record that the `file_name` column exists because the on-disk name (`doc-<ts>-<rand>.<ext>`) carries no trace of what the user called the file, and the epic's goal is the "legible, forwardable original". The header carries no `filename` / `filename*` parameter, so opening `Ticket Rom.pdf` from a chip and pressing Save in the viewer writes `doc-1754392011234-ab12cd34.pdf` — and forwarding that to a travel companion, the stated use case, delivers a document named after a timestamp. Not a one-line fix: the serve route resolves purely from the URL and never reads a row, so it has no access to the name. Closing it means either a database read in the serve path (which the route deliberately avoids today) or encoding the display name into the URL, and both are design decisions with their own consequences. Story 9.2 will print the same column onto PDF pages, so it is worth settling before then.
  **Story 9.2 landed, 2026-08-06, and this entry stays open.** The packet's label pages do carry the display name: each document in a day packet is preceded by an A4 page naming its entry and its `fileName` (sanitised to WinAnsi so an unencodable name cannot throw out of `drawText`), so inside the packet a ticket is identifiable by what the user called it. That is a *second* surface reading the column, not a fix for the first: the inline serve path still sets a bare `content-disposition: inline`, so opening one document from a chip and saving it still writes `doc-<ts>-<rand>.pdf`. The two are worth keeping apart — the packet knows the row because the route builds it from the day payload, while the serve route resolves purely from the URL and reads no row, which is exactly why closing this needs the design decision the entry describes.
status: open
decision: 2026-08-08 Read the row and emit RFC 5987 filename* — Look the stored `file_name` up for the resolved URL in the serve path and emit it as an RFC 5987 `filename*` parameter alongside `inline`, so a saved document keeps its uploaded name. Adds one indexed read to media serving, which already performs an access check.

### DW-187: Deleting a stay or an activity orphans its media files on disk, and nothing walks the tree

origin: Story 9.1 review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/lib/trips/uploadPaths.ts` (the entry media directories), `accommodationRepo.ts` / `dayPlanItemRepo.ts` (the entity deletes), `prisma/schema.prisma` (`ON DELETE CASCADE` on all four media tables)
reason: The row cascade is declared and tested, but no delete path touches the filesystem: the only unlink for a document is the documents route's own `DELETE`, and the only unlink for a gallery image is the images route's. Delete the stay instead of the document and the file stays under `…/accommodations/<stay>/documents/` for good — invisible to export (no row references it), invisible to the serve route's authorisation model (no row, no read path), and invisible to any cleanup pass, because there is none. Pre-existing for photos since the galleries shipped; documents make it heavier rather than new, at up to 10 MB per file. `uploadPaths.ts`'s own docblock advertises the `documents/` subdirectory as what makes "a document … removed, counted or archived without first consulting the database" possible — the separation is in place and the walker that would use it was never written. `DW-181`'s production audit already found six image rows pointing at absent files; this is the same accounting problem in the other direction.
  **Story 11.1, 2026-10-10: the activity half is now load-bearing.** Undoing an activity delete (`POST /api/trips/{id}/day-plan-changes/undo`, `dayPlanChangeRepo.ts`) recreates the deleted `DayPlanItemImage` and `DayPlanItemDocument` rows with their original URLs, and those rows only work because the item delete never unlinked the files. So the fix this entry asks for must not simply add an unlink to `deleteDayPlanItemForTripDay`: either the unlink waits until the undo window has closed (it is client-side and unbounded, so a server-side grace period or a walker run against rows rather than against the delete), or undo of a delete must refuse when a restored row's file is gone. The same will hold for any future undo of a stay delete.
status: open

### DW-188: The gallery and document creates read the count and the last `sortOrder` outside a transaction, so two concurrent uploads collide on the unique index

origin: Story 9.1 review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/lib/repositories/accommodationRepo.ts` (`createAccommodationDocument`, `createAccommodationImage`), `dayPlanItemRepo.ts` (the two matching creates)
reason: Each create does `count` / `findFirst` and then `create` as three separate statements, so two uploads to the same entry — two tabs, or a double-tapped Upload button — both compute `sortOrder = n + 1`. `@@unique([accommodationId, sortOrder])` then refuses the second with P2002, which nothing catches: the route answers 500 and the file it wrote moments earlier at `fs.writeFile` is orphaned, because the rollback only runs for the `not_found` and `limit_reached` outcomes the repository returns deliberately. The document half has a second consequence the image half does not: the 10-per-entry cap is read in the same non-atomic window, so two racing uploads at ten rows can both pass it. Pre-existing in shape on the image galleries; documents inherited it by mirroring them, as the spec required. The fix is one `prisma.$transaction` per create plus a P2002 branch in the four routes that removes the file, and it should be applied to all four at once rather than to documents alone.
status: open

### DW-189: The upload routes trust the client's declared MIME type while the import sniffs bytes, so a trip's own export can become unimportable

origin: Story 9.1 review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/app/api/trips/[id]/accommodations/documents/route.ts` and `.../day-plan-items/documents/route.ts` (`resolveUploadExtension`, no byte check) against `travelplan/src/lib/trips/importPackage.ts` (`sniffDocumentContentType`, whose docblock states "the bytes are the authority, never the manifest's `contentType`")
reason: One column, two trust models. Upload accepts whatever the browser declares (or what the file name says), so arbitrary bytes sent as `application/pdf` are stored as `doc-….pdf` and later handed to every trip participant as `application/pdf` with `content-disposition: inline`. `nosniff` prevents HTML interpretation, so this is not XSS — but the same bytes coming back through a backup are refused by `validatePackageMedia`, which means the trip's own export cannot be re-imported: the whole package fails with "Invalid backup media" and nothing is restored. Narrow in practice (bytes matching *any* allow-listed signature round-trip fine, so only a genuinely mislabelled or corrupt file reaches it) but it fails a whole-package operation for one bad member, and it applies to the four image routes just as much as to the two document ones. Not patched in the review pass because adding a byte sniff to the upload path is a behaviour change no acceptance criterion in Story 9.1 asks for, and doing it for documents alone would make the asymmetry worse rather than better.
status: open
decision: 2026-08-09 Add byte-sniffing validation (reusing/adapting sniffDocumentContentType-style signature checks) to all six upload routes, rejecting genuinely mismatched/corrupt files at upload time — Introduce a shared sniff-and-validate step in the upload routes (4 image + 2 document) called after the file is read, before persisting, using the same signature allow-list philosophy as importPackage.ts, so upload-time and import-time trust models converge.

### DW-190: A refused or slow media upload can produce no visible change at all, because the only error surface is above the tab bar

origin: Story 9.1 review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` and `TripDayPlanDialog.tsx` — the `FormNotice` at the top of the scrolling dialog body, against the photo and document fields at the bottom of the media panel
reason: `serverError` renders in a notice at the top of the body while both upload fields sit at the bottom of what Story 9.1's own comment calls "the tallest of the four panels", and nothing scrolls the notice into view. At 390×844, staging an eleventh document and pressing Upload sets "Up to 10 documents per entry." several hundred pixels above the viewport; the only on-screen change is the button briefly disabling, so the user sees nothing happen and presses it again. The same silence covers an upload in flight — neither Upload button renders a `CircularProgress`, unlike Save — and a document may be 10 MB, twice the photo ceiling. Pre-existing pattern (the photo field has behaved this way since the galleries shipped) and it belongs to whichever story owns the dialogs' error surfacing: either scroll the notice into view on change, or put the message beside the control that produced it.
status: open
decision: 2026-08-09 Move/duplicate the error message next to the photo/document upload controls themselves rather than relying on the top notice — Render a local inline error beside PhotoUploadField/DocumentUploadField driven by the same serverError state, in addition to adding CircularProgress busy indicators to both Upload buttons, in both dialogs.

### DW-191: `validatePackagePhotos` and `validatePackageDocuments` are test-only wrappers, so their suites cannot catch a regression in what the import route actually validates

origin: Story 9.1 review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/lib/trips/importPackage.ts` — both exported functions; the production caller is `validatePackageMedia`, called from `src/app/api/trips/import/route.ts`
reason: The byte budget spans both pools, so the route calls the combined `validatePackageMedia` and neither single-pool wrapper is reachable from production code. Roughly a dozen cases across `tripImportPackage.test.ts` exercise the wrappers, and they do prove what the combined function does with a single-pool package — but a change that tightened or loosened validation *for the route* could leave every one of them green. Pre-existing for the photo half, which Story 8.x left behind when it merged the two budgets; Story 9.1 mirrored the shape for documents as its spec required. Worth resolving in one of two directions rather than leaving ambiguous: delete the wrappers and point their suites at `validatePackageMedia` with an empty second pool, or keep them and add a route-level case that would fail if the combined function's rules drifted. The misdirecting comment in `importPhotos.ts` that named `validatePackageDocuments` as the guard was corrected in the 2026-08-06 review pass.
status: open
decision: 2026-08-09 Delete the wrappers; repoint their test cases at validatePackageMedia with an empty second pool — Remove validatePackagePhotos/validatePackageDocuments from importPackage.ts, update tripImportPackage.test.ts's ~dozen cases to call validatePackageMedia directly (passing an empty documents/photos array for the untested pool), and fix the now-stale comment references in importPhotos.ts/zipReader.ts/importLimits.ts/tripImportSchemas.ts that still name the wrappers.

### DW-192: Both media fields assert "nothing is attached" while the list is still loading, and after the read has failed

origin: Story 9.1 review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/components/forms/PhotoUploadField.tsx` and `DocumentUploadField.tsx` (`emptyLabel` rendered whenever the list is empty, with no loading or error state), fed by the tolerant loaders in `TripAccommodationDialog.tsx` / `TripDayPlanDialog.tsx`
reason: Both loaders set the list to `[]` on any non-`ok` answer, any error envelope and any throw — a deliberate choice, recorded in the effect's docblock as "what is lost is the view of what is attached, not the ability to attach more" — and both fields then render `trips.gallery.empty` / `trips.documents.empty` for an empty list. So when the GET 500s or the user is offline, the media tab states "No documents yet." above an enabled upload zone for an entry that has a ticket attached, and the natural response is to attach it again: a duplicate row, and two chips with the same name on one card. The same sentence is shown during the load itself. Pre-existing: `PhotoUploadField` carried `emptyLabel` at Story 9.1's baseline and the photo half behaves identically; Story 9.1 mirrored it. The fix is a third state (unread) distinct from "read, and empty" in both fields, plus a decision about what a failed read should say — which is why it was not patched as part of a review pass.
status: open
decision: 2026-08-09 Add a loading state (skeleton/spinner) and a distinct error state with an explicit 'couldn't load, try again' message and retry action — Extend PhotoUploadField/DocumentUploadField with loading/error props, have TripAccommodationDialog.tsx/TripDayPlanDialog.tsx's loaders track and pass a tri-state (loading/loaded/error) instead of collapsing failures to [], and add a retry affordance that re-runs the fetch.

### DW-193: A short `doc-chip` group is right-aligned as a box but its chips are left-packed inside it, so one chip ends ~146px short of the card's right edge

source_spec: `_bmad-output/implementation-artifacts/spec-9-1-documents-on-stays-and-activities.md`
origin: Story 9.1 follow-up review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/components/features/trips/TripDayView.tsx` — `renderMediaRow`'s outer `justifyContent: "space-between"` against the chip group's `minWidth: DOC_ROW_MIN_WIDTH` (210) and `flex: "0 1 auto"`
severity: low
summary: DESIGN.md `:160` asks for `align: 'right (beside photo-strip) / left (wrapped row)'`. A flex item's used main size is clamped **up** by `min-width`, so a group whose chips are narrower than 210px is laid out as a 210px box: `space-between` flushes that box to the line's end and the chips are then left-packed inside it. Measured chip widths from the constant's own table give the size of it — a single `Drei.pdf` chip is 63.81px, so at 1280px (619.33px card content, 433.33px beside the strip) the chip ends roughly 146px short of the card's right edge, reading as floating in the middle of the row rather than trailing the photos.
evidence: Confirmed against the CSS flexbox rules (the hypothetical main size is content width clamped by `min-width`, and there is free space on the line so no shrinking occurs) and against the measurement table in `DOC_ROW_MIN_WIDTH`'s docblock, which records *whether* the group wraps at eleven widths and never records where the chips sit inside it — the browser pass measured the wrap decision, not the alignment. AC4 is still met (the chips do "trail on the same row as the strip" at desktop width), which is why this is low rather than a failed criterion.
  **Why it was not fixed in the review pass, and why the obvious fix is worse.** The two requirements are in genuine conflict: the `min-width` that decides *whether* the group wraps is the same thing that stops it shrink-wrapping once it has not, and CSS cannot distinguish a group sharing a line with the strip from one that has wrapped to its own. `justifyContent: "flex-end"` on the group trades one deviation for a larger one — the wrapped group at 390px (290px card content) would be indented ~134px from the left, breaking the half of the token that works today. `margin-left: auto` has the same defect. The route that closes it is a container query on the card (`@container (min-width: …)`) switching the group between shrink-wrapped-and-right-aligned and full-width-and-left-aligned, which is a new layout mechanism and needs its own browser measurement pass at the eleven widths the constant already covers. `ResizeObserver` is explicitly rejected in the story's Design Notes and should stay rejected. The behaviour and this reasoning are now recorded in the declaration's own comment, so the next reader does not re-derive it or "fix" it into the worse form.
status: done 2026-08-10
resolution: closed by human decision: Deviation accepted as documented: AC4 is met, and the only remaining fix is a container-query rework whose cost exceeds a low-severity alignment difference.
decision: 2026-08-10 Accept the documented deviation — Deviation accepted as documented: AC4 is met, and the only remaining fix is a container-query rework whose cost exceeds a low-severity alignment difference.

### DW-194: Removing a day image deletes every gallery photo and every document on that day, rows intact

source_spec: `_bmad-output/implementation-artifacts/spec-9-1-documents-on-stays-and-activities.md`
origin: Story 9.1 follow-up review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/image/route.ts:219-221` (`fs.rm(getTripDayUploadDir(tripId, dayId), { recursive: true, force: true })`), reached from `TripDayView.tsx`'s `handleRemoveDayImage`
severity: high
summary: `PATCH { imageUrl: null }` on the day-image route recursively removes the **entire** day upload directory to clean up one file. Every entry's media lives inside that directory: `getAccommodationImageUploadDir` / `getDayPlanItemImageUploadDir` are `path.join(getTripDayUploadDir(...), …)`, and Story 9.1's document dirs are composed from those in turn. So pressing "remove day image" unlinks every `days/<dayId>/{accommodations,day-plan-items}/*/[documents/]*` file on that day while touching no row: the strips and chips still render, and every one of them 404s. The bytes are unrecoverable — an export can only emit `Skipped document whose file is missing on disk`.
evidence: Read directly at HEAD; the `rm` is unconditional apart from the `nextImageUrl` check, and the day upload dir is the parent of all four media trees by construction (`uploadPaths.ts:93-119`). Pre-existing: it already destroyed gallery images before Story 9.1 existed, and `DW-181`'s production audit found six image rows pointing at absent files, which is what this looks like afterwards. Story 9.1 did not cause it and did not widen the trigger, but it did put up-to-10 MB ticket PDFs behind the same one-click path, so the cost per occurrence is now much higher. The fix is to remove only the day image's own file rather than the tree — the route already knows the previous `imageUrl` — and it belongs to whichever story owns the day-image route, not to documents.
status: done 2026-08-11
resolution: resolved by Story 8.4 (commit 9a99dda). `travelplan/src/app/api/trips/[id]/days/[dayId]/image/route.ts` no longer removes the day directory: `updateTripDayImageForUser` now returns `previousImageUrl` (this entry's claim that the route already knew it was FALSE - the lookup selected `{ id }` and re-read the *new* row), and the route unlinks that one file through the new `travelplan/src/lib/trips/mediaCleanup.ts`. Cleanup is gated on `path.dirname(resolved) === path.resolve(allowedDir)` against an id-derived directory, not a URL prefix - review established that a prefix test admits both `../` out of the media root and a nested stay photo, i.e. it re-enters this very defect one file at a time. Both trigger arms are covered (removal and replacement with an out-of-directory URL), and `POST`'s rollback was fixed with it. Regression test: `test/tripDayImageRoute.test.ts` seeds a day image plus a stay photo and a stay document, `PATCH { imageUrl: null }`, and asserts both siblings byte-identical - observed failing at baseline.

### DW-195: A failed unlink answers "removal failed" for media whose row is already gone

source_spec: `_bmad-output/implementation-artifacts/spec-9-1-documents-on-stays-and-activities.md`
origin: Story 9.1 follow-up review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/app/api/trips/[id]/accommodations/documents/route.ts` and `.../day-plan-items/documents/route.ts` (`removeManagedFile`, awaited after the repository delete), and identically `.../accommodations/images/route.ts:243` and its day-plan-item twin
severity: medium
summary: `removeManagedFile` swallows `ENOENT` and rethrows every other errno. It runs **after** the row delete has committed, so an `EACCES`, `EIO`, `EPERM` or `EBUSY` on the upload volume turns a completed deletion into an unhandled throw: the client sees 500 and renders `trips.documents.deleteError` ("Document removal failed. Please try again."), leaves the chip in place, and a retry answers 404 `Document not found`. The row is gone, the file is orphaned forever, and the one message the user was shown was the opposite of what happened.
evidence: The read-before-delete ordering is deliberate and its comment reasons carefully about the orphaned-bytes direction — the row is the only record of where the file is — but not about this one, where the row is already committed and the failure is the filesystem's. Pre-existing in shape: the two image routes carry the byte-identical `removeManagedFile` and the same post-commit await, and Story 9.1's spec required the route order be copied from them. The fix is to log rather than rethrow once the row is committed, applied to all four media routes at once, and it pairs naturally with `DW-188`'s transaction work and `DW-187`'s missing orphan sweep.
status: done 2026-08-11
resolution: resolved by Story 8.4 (commit 9a99dda). The four byte-identical `removeManagedFile` copies are deleted (`grep -rn removeManagedFile travelplan/src` is empty), replaced by one `removeManagedMediaFile` in `travelplan/src/lib/trips/mediaCleanup.ts` that never throws: `ENOENT` returns quietly and every other errno is logged with the error object, so a post-commit unlink failure reports the deletion that actually happened. Applied to all four media routes and the day-image route at once, each asserted by its own `EACCES` case.

### DW-196: The upload routes create the entry's media directories before the repository confirms the entry exists

source_spec: `_bmad-output/implementation-artifacts/spec-9-1-documents-on-stays-and-activities.md`
origin: Story 9.1 follow-up review (`spec-9-1-documents-on-stays-and-activities`), 2026-08-06
location: `travelplan/src/app/api/trips/[id]/accommodations/documents/route.ts` (`fs.mkdir(uploadDir, { recursive: true })` ahead of `createAccommodationDocument`), its day-plan-item twin, and identically `.../accommodations/images/route.ts:161` ahead of `:166`
severity: low
summary: `POST` validates both ids as safe single path segments, then `mkdir -p`s the entry's directory and writes the file, and only then asks the repository whether the entry exists. On `not_found` the file is removed but the directory tree is not, so a trip owner posting well-formed ids for entries that are not theirs (or no longer exist) leaves up to three nested empty directories behind per request, with nothing to clean them: no row references them, the export walks rows rather than the tree, and the sweep `DW-187` describes does not exist. Bounded to the poster's own trip directory by `hasTripOwnerAccess`, so this is inode growth by an authenticated owner, not a cross-tenant write — the traversal half was closed in the 2026-08-06 review pass.
evidence: Read at HEAD in both document routes and confirmed byte-identical in ordering to `accommodations/images/route.ts`, which Story 9.1's spec required the routes be copied from. The clean fix is to resolve the entry before touching the filesystem — the repository call needs no file — which also removes the `not_found` rollback branch entirely; it should be done for all four media routes together rather than for documents alone.
status: open

### DW-197: A non-Latin file name reaches the packet's label pages as a row of question marks, so the page that exists to name a failed ticket does not name it

source_spec: `_bmad-output/implementation-artifacts/spec-9-2-documents-in-print-and-an-offline-packet.md`
origin: Story 9.2 browser and PDF verification pass, measured live, 2026-08-06
location: `travelplan/src/lib/trips/packetPdf.ts` — `toWinAnsiText`, applied to every string drawn onto a label page
severity: medium
summary: The packet's label pages are drawn with `StandardFonts.Helvetica`, which can encode only WinAnsi and **throws at draw time** on anything else, so every string is first reduced to the guaranteed-encodable subset with `?` standing in for the rest. That keeps the packet from dying on one badly-named file, which is the right trade, but it means a Greek, Cyrillic, Hebrew or CJK file name arrives as `?????????` — and AC5's whole purpose is a page that tells the traveller *which* ticket could not be included. A page reading "DOCUMENT NOT INCLUDED / ????????? ? ????.pdf" is not actionable. It also hits ordinary Latin text: the seeded activity "Frecciarossa Roma → Napoli" prints as "Frecciarossa Roma ? Napoli", because U+2192 is outside WinAnsi, and a typographic dash or curly quote in a hotel name does the same.
evidence: Measured in Chrome's own PDF viewer on packet page 7, produced from a real `/Encrypt`-carrying PDF named `Εισιτήριο — Ρώμη.pdf` attached to an activity titled `Frecciarossa Roma → Napoli`. Both the entry label and the file name rendered with every non-WinAnsi character replaced. The degradation itself worked exactly as specified — the packet still contained the other six documents and answered 200 — so this is the label's legibility, not the merge. Two fixes exist and both were out of Story 9.2's scope, which forbade a second dependency: register `@pdf-lib/fontkit` and embed a font with real Unicode coverage (correct, and the only one that fixes CJK), or transliterate the common Latin-adjacent characters first (`→` to `->`, `—` to `-`, curly quotes to straight) and keep `?` only for the genuinely unrepresentable. The second is small and would fix the case this codebase's own data produces, but it is a decision about which mappings, and it belongs with the fontkit question rather than ahead of it.
status: open
decision: 2026-08-08 Transliteration table, no new dependency — Extend the existing ellipsis exception into a small transliteration table covering the characters that actually appear in practice — arrows, en and em dashes, curly quotes and apostrophes — and keep `?` for genuinely unrepresentable scripts. Update the pinned test expectations, and record that non-Latin file names remain unrepresentable by design.

### DW-198: Every printed day sheet ends with a blank page, and has since before Story 9.2

source_spec: `_bmad-output/implementation-artifacts/spec-9-2-documents-in-print-and-an-offline-packet.md`
origin: Story 9.2 browser and PDF verification pass, measured live against both HEAD and baseline `7e78c3e`, 2026-08-06
location: `travelplan/src/components/features/trips/TripDayPrintDocument.tsx` — the root wrapper's `padding: "24px 0"` and the footer, against the `@page` box at `:84-87`
severity: low
summary: A day whose documents are absent prints as **two** pages with the second one empty. The itinerary and footer overflow the A4 printable box by a small amount, the browser opens a second sheet for the remainder, and nothing lands on it. On a real printer that is a wasted sheet on every day plan printed today.
evidence: Not Story 9.2's, and proven rather than argued: a documents-free day was printed through `Page.printToPDF` with `preferCSSPageSize` on two production builds served side by side — HEAD and a worktree at baseline `7e78c3e` — against the same database. Both produced **2 pages, both 61,420 bytes, with identical body text and an empty page 2**, so the printed output for a documents-free day is byte-identical across the change and AC3 holds literally. Worth recording because Story 9.2's AC1 forbids a trailing blank page after its own document pages and that half *is* clean: a day with four image documents printed 5 pages with content on the last, so the pre-existing blank page is the only one left and it belongs to the base layout. The likely fix is trimming the wrapper's vertical padding or giving the footer `page-break-before: avoid`, verified by measuring page count rather than by reading the CSS — the same method that found this.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-print-day-sheet-fixes

### DW-199: Two stories identified the empty-dashboard-for-collaborators gap and neither opened a ledger entry, so a real user found it instead

source_spec: `_bmad-output/implementation-artifacts/spec-5-12-shared-trips-on-the-collaborators-dashboard.md`
origin: Story 5.12 implementation, 2026-08-06. Recorded against Stories 7.4 and 7.5, which both saw the gap first
location: `travelplan/src/lib/repositories/tripRepo.ts` — `listTripsForUser`'s `where`, which read `{ userId }` from its introduction until this story
severity: medium
summary: Both stories that touched this surface named the defect precisely and both sent it to "the backlog", which is not a place. `7-4-trips-list-redesign.md:171` describes it in full under "Two things not to 'fix' while you are in this function" and says "If it bothers you, note it for the backlog in Dev Agent Record"; `:282` duly notes it in the Dev Agent Record — a story-local file nothing sweeps. `7-5-share-dialog-redesign.md:202` lists it under out-of-scope as "a real product gap, recorded by 7.4 for the backlog, and firmly not this story", inheriting a record that was never made. This ledger existed at the time and neither story wrote to it, so the gap was invisible to every later planning pass and surfaced on 2026-08-06 as a production report: an invited collaborator signed in, the only surface offered after sign-in was empty, and the invitation looked broken although the trip opened fine by direct URL.
evidence: The scope decisions themselves were correct — 7.4 was a visual redesign and widening the query changes what data leaves the API, 7.5 was the share dialog — so the failure is entirely one of recording. Confirmed by reading both story files at HEAD and by grepping this ledger: no entry mentioned `listTripsForUser` before this one. Worth preserving because the deferral reasoning is reusable and the routing is not: "note it in Dev Agent Record" and "recorded by an earlier story" both terminate in files that only that story's own reader opens. A deferral is only deferred if it lands here.
status: done 2026-08-06 — **closed 2026-08-06** - fixed by Story 5.12, which widened the `where` to `{ OR: [{ userId }, { members: { some: { userId } } }] }`, carried an `accessRole` per entry through `TripSummary`, the GET field map and the dashboard's local type, and marks a shared row with a role pill. Pinned by the payload key-set assertion and the owner/viewer/contributor/duplication cases in `test/tripsListRoute.test.ts` and the "shared trips" block in `test/tripsDashboard.test.tsx`. Closed in the same edit it was opened: the defect ships fixed here, so what this entry preserves is the process failure, not open work.

### DW-200: A participant refused for her role still gets `404 not_found` on most trip write routes, and `403 unauthorized` - the wrong code entirely - on two

source_spec: `_bmad-output/implementation-artifacts/spec-5-13-what-a-contributor-may-do-made-consistent.md`
origin: Story 5.13 implementation, 2026-08-07
location: **Straight migrations** — `travelplan/src/app/api/trips/[id]/`: `accommodations/route.ts` (`:49`, `:114`, `:183`), `accommodations/copy/route.ts:45`, `day-plan-items/route.ts` (`:101`, `:196`), `travel-segments/route.ts` (`:102`, `:185`), `route.ts:132` (`PATCH`). **Wrong-code outliers, a one-word fix each** — `day-plan-items/move/route.ts:58` and `day-activity-transfer/route.ts:46`. **Not a migration, a separate product judgement** — `members/route.ts` (`:38`, `:72`, `:146`) and `hero-image/route.ts:71`: Story 5.13 considered these two, decided to keep them owner-only *and* to keep their 404, and annotated both routes saying so. Do not read them as oversights; see the closing note in `evidence` for the question that would have to be answered first.
severity: medium
summary: Story 5.13 made a role refusal say so - `403 forbidden` instead of `404 not_found` - on the seven route files it widened, and deliberately stopped there. Every other trip write route still collapses "you may not" into "it is not there" for a caller who is looking at the trip on her screen, which is precisely the reading that made DW-182 arrive as "it always throws errors" rather than as a permission rule. Two routes are worse than the rest rather than merely inconsistent: `day-plan-items/move` and `day-activity-transfer` already answer `403`, but under the code `unauthorized`, which every client `resolveApiError` maps to `errors.unauthorized` — "Authentication required. Please sign in." A signed-in viewer who tries to move an activity is told to sign in.
evidence: `LC_ALL=C grep -rn 'hasTripOwnerOrContributorAccess' src/` lists eleven call sites outside `tripAccess.ts` after Story 5.13, all returning a bare `boolean` that cannot separate "no such trip" from "wrong role"; the helper that can, `getTripAccessForUser`, is exported but is still called only from inside `tripAccess.ts` itself — by the three `has…Access` wrappers that discard the distinction and by `refuseUnlessTripWriter`, which is the first and so far only consumer to keep it. The migration is mechanical - `const refusal = await refuseUnlessTripWriter(userId, tripId, "<noun>"); if (refusal) return refusal;` replaces each block one for one, which is what Story 5.13 did seven times - but each of those routes has its own suite pinning the current 404 (`tripAccommodationRoute.test.ts`, `tripDayPlanItemsRoute.test.ts`, `travelSegmentRoute.test.ts`, `tripDetailRoute.test.ts`, `tripMembersRoute.test.ts`), so the diff is small and the assertion churn is not. Deferred rather than done inside 5.13 because it would have put that story's diff across most of the trip API on surfaces whose gates it deliberately did not move. Note that `members` and `hero-image` are a separate judgement inside this entry, not a straight migration: their 404 currently also hides *the trip's existence* from a contributor, which a 403 would stop doing.
status: open

### DW-201: Nothing enforces the correspondence between a route's gate and the conditional that renders its control, which is the defect class behind DW-182

source_spec: `_bmad-output/implementation-artifacts/spec-5-13-what-a-contributor-may-do-made-consistent.md`
origin: Story 5.13 implementation, 2026-08-07
location: `travelplan/src/components/features/trips/` — the `isOwner` / `canEditPlanning` conditionals in `TripTimeline.tsx`, `TripDayView.tsx`, `TripDayPlanDialog.tsx`, `TripAccommodationDialog.tsx`, against the gates in `travelplan/src/app/api/trips/[id]/**/route.ts`
severity: medium
summary: A control's visibility and its route's gate are two independent expressions in two files, related only by a comment where anyone thought to write one. When they disagree the user gets one of two failures: a control that always errors (DW-182, and the hero-image field Story 5.13 found still on screen for a contributor), or a capability that exists at the route and is unreachable from the UI (the export button and the bucket-list panel, both of which Story 5.13 had to move by hand *after* moving their routes). Nothing catches either direction. The comments that do exist are load-bearing and go stale silently: `TripTimeline.tsx:465` asserted "the route gates on `hasTripOwnerAccess` and answers 404" for two stories after that stopped being the interesting question, and `TripDayView.tsx`'s `dayMenuItemsVisible` record states in prose that "each field mirrors the gate on the item it names", which is a convention with no enforcement.
evidence: Story 5.13 changed five UI conditionals purely to keep them level with routes it had just widened (`TripTimeline` export button and bucket-list mount, `TripDayView` day-image menu item, bucket-list fetch short-circuit and bucket-list panel) and added a `canEditHeroImage` prop to `TripEditDialog`, which had no role conditional at all despite being opened by a `canEditPlanning`-gated button and containing an owner-only upload. Every one of those was found by reading, not by a failing test - the suites were green with the mismatch in place, because a render test asserts what renders and a route test asserts what the route answers, and no test spans the two. Candidate fixes are all bigger than a patch: a single exported predicate per capability that both layers import; or a test that walks the routes' gates and the components' conditionals and compares them; or, most cheaply, a convention that a route's gate change is not complete until its `grep` for the matching conditional comes back empty. Worth recording because this is the *class* DW-182 belongs to, and closing DW-182 does not close it.

### DW-202: Follow-up review still recommended for 6-28-coordinates-by-hand-and-a-choice-of-places after the damping cap was spent
origin: review-budget-followup
location: n/a
source_spec: `spec-6-28-coordinates-by-hand-and-a-choice-of-places.md`
severity: low
reason: The follow-up-review damping cap (limits.max_followup_reviews = 1) was spent with the story finalized (status: done, verify green) while the review pass still recommended an independent follow-up. The work was committed by bmad-loop run 20260807-065558-0b87; this entry preserves the lingering recommendation for a deliberate later review.
status: done 2026-08-08
resolution: closed by human decision: Accepted: story 6-28 shipped with a green verify pass, no specific defect was named, and any real problem in that work will surface through the surfaces it touched rather than through a speculative retrospective pass.
decision: 2026-08-08 Close as accepted; verify was green — Accepted: story 6-28 shipped with a green verify pass, no specific defect was named, and any real problem in that work will surface through the surfaces it touched rather than through a speculative retrospective pass.

### DW-203: The accommodation link on the import path is now looser than the write schema, while the travel-segment column beside it already made the opposite choice
origin: 6-29-the-stays-link-on-the-day-page, 2026-08-07
location: `travelplan/src/lib/validation/tripImportSchemas.ts` — `link: urlOrNull` on the accommodation import row (~`:365`), against `externalLinkOrNull` on the travel-segment row in the same file
source_spec: `spec-6-29-the-stays-link-on-the-day-page.md`
severity: low
reason: Story 6.29 gave `accommodationSchemas.ts`'s `linkSchema` the `isSafeExternalUrl` scheme check, so `POST/PATCH /api/trips/[id]/accommodations` now rejects `javascript:`, `data:` and `ftp:`. The import path still validates that column with `urlOrNull`, which is `.url()` alone and accepts all three — so import is the one remaining writer that can put an unsafe scheme into `Accommodation.link`, which is the exact situation `externalLinkOrNull`'s own docblock describes ("a column with one trusted writer and one untrusted one is a column with an untrusted writer") and which the travel-segment row in the same file already closed. Deliberately left for a decision rather than patched: tightening it makes a whole archive fail on one bad row, which is a product call about backup compatibility, not a link-safety fix, and every such row is already unrenderable after 6.29's render guard reached all three surfaces. The choices are (a) reject the archive, (b) coerce the offending link to `null` and add an import warning, or (c) accept the asymmetry explicitly and say so at `urlOrNull`.
status: open
decision: 2026-08-09 Coerce to null with an import warning — Keep the archive importable but null out any accommodation link failing the scheme check, surfacing a warning in the import summary.

### DW-204: `DayPlanItem.linkUrl` has the same import/mutation asymmetry as DW-203, three lines from a row that already closed it

origin: 6-29-the-stays-link-on-the-day-page review, 2026-08-07
location: `travelplan/src/lib/validation/tripImportSchemas.ts` — `linkUrl: urlOrNull` on the day-plan-item import row (~`:404`), against `linkUrl: externalLinkOrNull` on the travel-segment row (~`:296`) in the same file
source_spec: `spec-6-29-the-stays-link-on-the-day-page.md`
severity: low
summary: The activity link column is gated on the mutation side (`dayPlanItemSchemas.ts`) and ungated on the import side, exactly like the accommodation column in DW-203 — and unlike the travel-segment column a few lines above it, which is gated on both.
evidence: `dayPlanItemSchemas.ts`'s `linkSchema` has paired `.url()` with the scheme check since before Story 6.29, so `POST/PATCH /api/trips/[id]/day-plan-items` rejects `javascript:alert(1)`, `data:text/html,<h1>x` and `ftp://x.example/a`; `urlOrNull` at `:404` accepts all three into the same column. Pre-existing — Story 6.29 neither created nor widened it — but the story edited this exact file to consolidate `isSafeExternalUrl` and walked past it, and DW-203 records only the accommodation half. Decide both rows together: whichever of DW-203's three options is chosen should apply here too, or the file ends up with three columns and three different answers.
status: open
decision: 2026-08-09 Coerce to null with an import warning — Null out unsafe-scheme linkUrl values on import and warn, mirroring DW-203 option (b).

### DW-205: Copy-previous-night is a writer that bypasses the accommodation link's scheme gate

origin: 6-29-the-stays-link-on-the-day-page review, 2026-08-07
location: `travelplan/src/lib/repositories/accommodationRepo.ts` — the copy path (~`:453`), reached from `travelplan/src/app/api/trips/[id]/accommodations/copy/route.ts`
source_spec: `spec-6-29-the-stays-link-on-the-day-page.md`
severity: medium
summary: Story 6.29 made `accommodationMutationSchema` reject non-`http(s)` link schemes, but the copy-previous-night route validates with `accommodationCopySchema` and copies the source row's `link` column straight through, so a legacy unsafe value keeps being propagated into new rows after the gate was tightened.
evidence: `accommodationCopySchema` carries no link field — the value is read from the previous night's row inside the repository and written verbatim. A trip holding a `javascript:` link stored before 6.29 therefore grows one more such row on every copy, and the tightened gate never sees it. Consequence is bounded, not nil: all three render surfaces guard the scheme, so nothing renders it as an anchor, and the value can no longer be *introduced* by a user — but "can no longer be stored" is not literally true while this path exists, and each copy widens the set of rows a future migration would have to clean. Deferred rather than patched because Story 6.29's spec put a repository change behind an explicit Block If, and the right fix is a decision about the copy path in general (drop the link, or validate and refuse) rather than a one-line guard bolted on from a rendering story.
status: open
decision: 2026-08-09 Validate and refuse — Run the copied link through isSafeExternalUrl before writing it; drop to null (or fail the copy) if it fails, closing the propagation path while preserving safe links.

### DW-206: The three external-link controls in the day timeline are ~22px tall, under DESIGN.md's 44px floor

origin: 6-29-the-stays-link-on-the-day-page review, 2026-08-07
location: `travelplan/src/components/features/trips/TripDayView.tsx` — the activity link (~`:3463`) and the two stay links Story 6.29 added (~`:3312`, ~`:3632`), all three `size="small"` text `Button`s with `sx={{ p: 0, minWidth: "auto", alignSelf: "flex-start" }}`
source_spec: `spec-6-29-the-stays-link-on-the-day-page.md`
severity: medium
summary: `p: 0` on a small text button yields roughly a 22px tap target, against DESIGN.md's 44px minimum for interactive elements, which explicitly names a "bare, unpadded text link" as the pattern it supersedes.
evidence: Story 6.29 copied the activity link's `sx` verbatim to both stay cards, as its spec instructed, so the deviation now exists at three sites rather than one. It is not a regression the story introduced — the activity link shipped this way — but it is now the dominant instance of the pattern and the epic's accessibility floor is explicit about the number. Fix it at all three at once (a `minHeight: 44` with negative inline margins, or a shared `stayAndPlanLinkSx`), because raising only the two new ones makes the stay cards inconsistent with the activity cards directly between them. Note the same fix pass should settle the accessible-name question in DW-207, since both land on the same three elements.
status: done 2026-08-07 — **closed 2026-08-07 — not reproducible; the premise is wrong.** Measured by Tommy during Story 6.29's operator pass, in Chrome at a 390px viewport against a production-shaped build: the control is **71.12 × 44**, exactly on DESIGN.md's floor rather than half of it. The reasoning failed one step short of the theme: `sx={{ p: 0 }}` removes the *padding*, and `src/theme.ts:355-358` sets `MuiButton.styleOverrides.root.minHeight = 44` for every button in the app, which `p: 0` does not touch. All three sites are MUI `Button`s and inherit that root rule, so the floor holds structurally and not by accident at one of them. Worth preserving rather than deleting: the entry is a clean example of a finding derived from a component's own `sx` without resolving it against the theme cascade, which is exactly the class of claim that only a measurement can settle. No work is owed.

### DW-207: Every external-link control on a day page is named "Open link", with nothing saying which entry it belongs to

origin: 6-29-the-stays-link-on-the-day-page review, 2026-08-07
location: `travelplan/src/components/features/trips/TripDayView.tsx` — `trips.stay.linkOpen` at ~`:3314` and ~`:3634`, `trips.plan.linkOpen` at ~`:3465`; both strings are "Open link" / "Link öffnen"
source_spec: `spec-6-29-the-stays-link-on-the-day-page.md`
severity: low
summary: A day with two stays and three linked activities presents five links whose accessible names are identical, and none announces that it opens a new tab.
evidence: Link purpose is recoverable from the surrounding card visually and by WCAG 2.4.4's "in context" allowance, so this is a quality gap rather than a violation — but the same file argues the opposite case 150 lines away for photo buttons ("nine buttons sharing three names … a name that says which photo it opens"), and a screen-reader user listing links on the page gets five undifferentiated entries. Deferred rather than patched because the fix needs a new interpolated key (`trips.stay.linkOpenAria` / `trips.plan.linkOpenAria`, "Open the booking link for {name}") and Story 6.29's AC7 forbade adding any i18n key. ~~Bundle with DW-206: same three elements, one pass.~~ **The bundling partner is gone** — DW-206 was closed on 2026-08-07 as not reproducible, so this now stands on its own. It remains valid: it is about the accessible *name*, which no measurement touches.
status: open

### DW-208: `isSafeLink`, a render-time security predicate used across features, lives inside a `"use client"` feature component

origin: 6-29-the-stays-link-on-the-day-page review, 2026-08-07
location: `travelplan/src/components/features/trips/TripDayPlanItemContent.tsx:22` — imported by `TripDayView.tsx`, now also by `TripTimeline.tsx:27`, and by the rich-text image guard in the same file
source_spec: `spec-6-29-the-stays-link-on-the-day-page.md`
severity: low
summary: The write-side rule got its own `src/lib/validation/` module in Story 6.29 while the render-side rule stays in a client component, so no server surface can reuse it and a feature component is the canonical home of a security predicate.
evidence: That file's own docblock at `:26-32` documents both the problem and the remedy: `parsePlanText` was moved to `@/lib/trips/planText` and re-exported from here precisely because Story 9.2's packet route could not reach into a client module. `isSafeLink` is the same shape and has the same need the moment any print/packet surface renders a stored link — today none does, which is why this is low and not medium. The move is mechanical (`src/lib/trips/safeLink.ts` plus a re-export line, exactly as `parsePlanText` did) and Story 6.29's spec deliberately kept it out of scope.
status: open

### DW-209: The stay dialog's client-side link rule checks the scheme but not the 2000-character cap

origin: 6-29-the-stays-link-on-the-day-page review, 2026-08-07
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` — `linkRules.validate` (~`:844`), against `linkSchema`'s `.max(2000)` in `travelplan/src/lib/validation/accommodationSchemas.ts`
source_spec: `spec-6-29-the-stays-link-on-the-day-page.md`
severity: low
summary: A well-formed `https://` link longer than 2000 characters passes the dialog, is rejected by the route, and surfaces as the generic "Stay update failed" banner with no field marked — the same failure shape Story 6.29 fixed for the scheme half and left in place for the length half.
evidence: Story 6.29 changed this function to add the scheme check and its Design Notes name the generic-banner outcome as "technically AC5, visibly a bug", so the reasoning covers the length case identically; it was left because a correct message needs a new key ("Link is too long", there is no `trips.stay.linkTooLong`) and AC7 forbade adding one — reusing `linkInvalid` ("Enter a valid http(s) link") would describe the wrong problem. Rare in practice: a 2000-character booking URL is unusual. Worth doing with the next key-adding story that touches this dialog.
status: open

### DW-210: The travel-segment distance field still never clears its error on change, and the one-decimal cap makes that state routine

origin: 6-30-one-decimal-for-a-distance-a-comma-in-the-box review, 2026-08-07
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx` — the distance `TextField`'s `onChange` (~`:748`), against the duration boxes' `onChange` in the same file
source_spec: `spec-6-30-one-decimal-for-a-distance-a-comma-in-the-box.md`
severity: medium
summary: Correcting a refused distance leaves the red error line standing under a now-valid field until the next *OK* press, and Story 6.30 turned that from a rare state into the normal one.
evidence: This is DW-124 restated with a new reachability argument, not a new defect — both duration boxes call `setFieldErrors((e) => ({ ...e, durationMinutes: undefined }))` in their `onChange` and the distance field's `onChange` is `setDistanceKm(event.target.value)` and nothing else, which 6.18's review already recorded. What changed is the traffic: before this story the stale-error state needed `abc`, `0` or `-3`, all typos. Now every two-decimal entry reaches it — `10.25`, `12,555`, `1,000` — so the ordinary correction loop is "type a legal value, watch the error stay red". Story 6.30's spec put DW-124 explicitly out of scope, which was right for the story, but the cap is what makes the two-line fix worth doing: the pattern is already in the same file, on the boxes directly above.
status: open

### DW-211: Two dialog open effects now suppress exhaustive-deps for their whole dependency array rather than for `language`

origin: 6-30-one-decimal-for-a-distance-a-comma-in-the-box review, 2026-08-07
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` (~`:651`) and `travelplan/src/components/features/trips/TripDayPlanDialog.tsx` (~`:919`)
source_spec: `spec-6-30-one-decimal-for-a-distance-a-comma-in-the-box.md`
severity: low
summary: Both seed effects read `language` and answer the resulting exhaustive-deps warning with a blanket `eslint-disable-next-line`, which switches the rule off for every other reactive value those effects read as well.
evidence: The suppression is correct today and argued at length in place — adding `language` to the deps is the spec's own Block If, because `reset()` / re-taking `openFingerprint.current` mid-dialog would discard the user's edits — and a review confirmed every other dependency is stable across a language switch (`day`/`item`/`prefill` are `useState` values in `TripDayView.tsx`, `defaultDueDate` memoises on `day?.date`, `applyPlanFormValues` on `editor`). The cost is future: these effects are ~35 and ~100 lines and read `day`/`item`/`mode`/`prefill`/`defaultDueDate`/`applyPlanFormValues` besides, so the next story that adds a reactive value to either seed and forgets the dep gets no warning, seeds from a stale value, and drifts the guard baseline from what is on screen — the silent "✕ discards typing without asking" failure these dialogs' comments exist to prevent. The narrower shape is a ref holding the language captured at open, which needs no suppression and leaves the rule live for everything else; it was not done under a review because render-phase ref mutation in two large dialogs deserves its own change rather than a patch.
status: done 2026-08-08
resolution: resolved by sweep bundle dw-react-hooks-effect-hygiene

### DW-212: A language switch with a cost dialog already open leaves the value dot-decimal beside a comma placeholder

origin: 6-30-one-decimal-for-a-distance-a-comma-in-the-box review, 2026-08-07
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` (placeholder ~`:1980`, seed ~`:621`) and `travelplan/src/components/features/trips/TripDayPlanDialog.tsx` (~`:2388`, ~`:854`)
source_spec: `spec-6-30-one-decimal-for-a-distance-a-comma-in-the-box.md`
severity: low
summary: The cost placeholder is language-reactive but the seeded value is not, so switching to German with a dialog open reproduces exactly the `120.50`-beside-`0,00` contradiction Story 6.30 Part 2 exists to remove.
evidence: Story 6.30 AC7 required that such a switch report nothing dirty, and the chosen answer — seed with the language at open time and never re-seed — delivers that, but leaves the two halves of the field disagreeing for as long as the dialog stays open. Two new tests assert `toHaveValue("120.50")` after the switch, which pins the guard rather than endorsing the value; both now carry a comment saying so and pointing here. Barely reachable: the language switcher lives in the header menu, and MUI puts an open dialog in a portal with the rest of the document `aria-hidden` and focus-trapped, so nothing in the app takes a user through this path. Not fixed because the obvious fix — re-seed on a language change — is the spec's Block If. The middle path the spec did not consider is to re-format only those fields still byte-identical to their seed, which is information both guards already hold (`isDirty` per field; the fingerprint terms), and which would leave an edited field alone while correcting an untouched one.
status: done 2026-08-08
resolution: closed by human decision: Accepted as unreachable: the language switcher lives in the header menu, which a focus-trapped modal covers, so no user can change language with a cost dialog open; the two tests pinning `120.50` document the invariant rather than a defect.
decision: 2026-08-08 Close as unreachable through the UI — Accepted as unreachable: the language switcher lives in the header menu, which a focus-trapped modal covers, so no user can change language with a cost dialog open; the two tests pinning `120.50` document the invariant rather than a defect.

### DW-213: The distance box seeds dot-decimal under German while the cost box beside it now seeds with a comma

origin: 6-30-one-decimal-for-a-distance-a-comma-in-the-box review, 2026-08-07
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx` — `openedValues` (~`:288`), `distance: String(segment.distanceKm)`
source_spec: `spec-6-30-one-decimal-for-a-distance-a-comma-in-the-box.md`
severity: low
summary: After Story 6.30 a German user reads `120,50` in a stay's cost field and `60.5` in the same day's distance field, because Part 2 localised the amount formatter and nothing localises the distance seed.
evidence: `openedValues` seeds `String(segment.distanceKm)` with no locale step, which was consistent while every numeric field was dot-decimal and is not any more — and the distance field's own error copy offers `12,5` first under German, so the box contradicts its own helper. Both spellings parse, so nothing is at risk; this is the same cosmetic class as the entry Part 2 was written to close, one field over. Story 6.30 scoped Part 2 to amounts and covered the distance field only for Part 1's cap, so the seed was never in scope. It is not a one-line change either: the untouched-value exemption at `parseDistanceInput` compares byte-identically against this exact string, so localising the seed means deciding what "untouched" means first — which makes it a story rather than a patch.
status: open
decision: 2026-08-09 Localize the seed and redefine 'untouched' by parsed-value equality — Seed the distance box with a locale-formatted string (comma under German) and change the untouched-value exemption in parseDistanceInput to compare parsed numeric values rather than the raw string, so localizing the seed doesn't break the exemption.

### DW-214: A route shorter than 50 m prefills a distance of 0, and the refusal now blames decimals

origin: 6-30-one-decimal-for-a-distance-a-comma-in-the-box review, 2026-08-07
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx` — `formatDistanceKmInput` (~`:116`), against `validate()`'s `<= 0` branches
source_spec: `spec-6-30-one-decimal-for-a-distance-a-comma-in-the-box.md`
severity: low
summary: `Math.round((distanceMeters / 1000) * 10) / 10` rounds anything under 50 m to `0`, which the app writes into the field itself and then refuses on save with a message about decimals.
evidence: Pre-existing on both halves — the rounding and the `<= 0` rejection both predate Story 6.30 — and reachable on the everyday case DW-116 already describes: two points pinned metres apart, a hotel and the restaurant inside it. Story 6.30 only made the message worse, because the reworded string leads with the decimal rule and a `0` has no decimals to fix, so the user is told to correct something they did not do to a value they did not type. Same family as DW-116 (a zero-length route reported as an import failure) and best decided with it: either clamp a non-zero route to `0.1`, or refuse to prefill a sub-50 m route and say why, rather than writing a value the next gate rejects.
status: open
decision: 2026-08-08 Clamp a non-zero route to 0.1 km — Clamp any non-zero imported distance up to the smallest representable value, 0.1 km, so the prefill is always savable, and split the `<= 0` message so a zero distance reads differently from a decimals violation. Do it with DW-116, which touches the same branch.

### DW-219: The hardcoded-colour test guard is copy-pasted into four test files, and the two older copies carry a weaker regex than the two Story 7.13 wrote

source_spec: `_bmad-output/implementation-artifacts/7-13-cost-overview-redesign.md`
origin: migrated from legacy ledger ("Note: story 6.20 partially reduces DW-126 (2026-08-02)"), 2026-08-08
location: `travelplan/test/tripOverviewMapFullPage.test.tsx:36-37` and `travelplan/test/tripDayMapFullPage.test.tsx:46-47`, against Story 7.13's two copies
reason: `HARDCODED_COLOUR` + `stripComments` are byte-identical in the two older files, while Story 7.13's copies additionally match named colours, `oklch()`/`lab()`/`color-mix()` and use `resolve(__dirname, "..")` instead of the cwd-dependent `resolve(process.cwd(), ...)`. The four should be one exported test helper so a guard improvement reaches every screen instead of only the newest two. Sanctioned at the time by Story 7.13's Task 7 ("matching the one Stories 7.9 and 7.11 use"), which is why it was recorded rather than fixed.
status: done 2026-08-08
resolution: resolved by sweep bundle dw-lint-typecheck-and-test-helpers

### DW-220: A non-404 failure of the cost overview's fetch renders the card's label, divider and two working tabs above nothing at all

source_spec: `_bmad-output/implementation-artifacts/7-13-cost-overview-redesign.md`
origin: migrated from legacy ledger ("Note: story 6.20 partially reduces DW-126 (2026-08-02)"), 2026-08-08
location: `travelplan/src/components/features/trips/TripCostOverview.tsx` — the error branch, where every content block is gated on `detail`
reason: Pre-existing and untouched by Story 7.13 (its AC9 makes the story visual-only), but newly pinned by the error-branch test that story added: `detail` stays null on error, so the tabs remain clickable and switch between two empty views while the only error surface is the alert above the card. Fix is either an in-card error body with a retry, or collapsing the card to the alert alone.
status: open
decision: 2026-08-10 Render an in-card error body with a retry — When the load fails and detail is null, render an error body inside the card - message plus a retry action that re-runs the fetch - instead of empty tabs, with the copy in both dictionaries and a test covering the failed-load rendering.

### DW-221: The per-month view's totals need not sum to the trip total printed directly beneath them

source_spec: `_bmad-output/implementation-artifacts/7-13-cost-overview-redesign.md`
origin: migrated from legacy ledger ("Note: story 6.20 partially reduces DW-126 (2026-08-02)"), 2026-08-08
location: `travelplan/src/components/features/trips/TripCostOverview.tsx` — `buildMonthlyGroups`
reason: `buildMonthlyGroups` filters on `entry.amountCents > 0 && entry.date.length >= 10` while the trip total comes from the API's `plannedCostTotal`, which counts everything. A trip with an undated or zero-amount cost therefore shows month rows that visibly do not add up to the figure below them, with nothing naming the residual. Pre-existing; Story 7.13 was forbidden from touching the grouping logic. Fix is a residual row ("not yet scheduled: X") rather than a filter change.
status: open

### DW-222: `formatCost` constructs a fresh `Intl.NumberFormat` on every call, and the cost overview is now the hot path

source_spec: `_bmad-output/implementation-artifacts/7-13-cost-overview-redesign.md`
origin: migrated from legacy ledger ("Note: story 6.20 partially reduces DW-126 (2026-08-02)"), 2026-08-08
location: `travelplan/src/lib/trips/formatCost.ts:17`, against the local copies in `TripTimeline.tsx` and `TripDayView.tsx`
reason: The formatter is built inside the exported function, and the two surviving local copies memoize only the enclosing closure rather than the formatter. Converging the cost overview onto the shared helper made that screen format once per entry, per day row, per month row and per total, on every render and every tab toggle — a 30-day trip pays for all of it. Pre-existing and not a regression, but a module-level `Map` keyed by language is two lines and the natural companion to whichever story folds the last two copies in.
status: open

### DW-223: The cost overview's trip total renders at the same rank as each month group's heading, so the screen's headline number is its least prominent element

source_spec: `_bmad-output/implementation-artifacts/7-13-cost-overview-redesign.md`
origin: migrated from legacy ledger ("Note: story 6.20 partially reduces DW-126 (2026-08-02)"), 2026-08-08
location: `travelplan/src/components/features/trips/TripCostOverview.tsx` — the trip-total row, against `TripTimeline.tsx:956` and the accented cost figure at `TripTimeline.tsx:665`
reason: The total renders as `cardTitle` (14.5px/700) while the trip overview figure the user clicked to get there is `metricLg` (30px/900). Rank is unchanged from before the redesign (it was `subtitle1`), so this is pre-existing rather than caused by Story 7.13, and no AC or mockup covers it — which is why it was not changed on a visual-only story's own judgement. Worth a deliberate decision, and it is on Story 7.13's operator checklist to look at in a browser.
status: open
decision: 2026-08-08 Promote the total to a metric variant — Render the trip total in an existing metric typography variant so it outranks the month headings and echoes the figure the user clicked from, introducing no new token. Verify in a browser at two widths and update the assertion on its variant.

### DW-224: `APP_BASE_URL` silently defaults to `http://localhost:3000`, so an unset variable makes every password-reset email unusable

origin: migrated from legacy ledger ("Deferred from: code review of 8-3-uploaded-media-behind-the-login (2026-08-05)"), 2026-08-08
location: `travelplan/src/app/api/auth/password-reset/request/route.ts:53`
reason: The route reads the variable with `?? "http://localhost:3000"`, so on a production host where it is unset every password-reset email links to localhost and the flow is unusable — with no error anywhere, because the fallback is a valid URL. Surfaced by Story 8.3's review while auditing the new deployment docs, which claimed a closed set of three production variables while the tree reads five (`DATABASE_URL`, `JWT_SECRET`, `MEDIA_STORAGE_ROOT`, `APP_BASE_URL`, `OSRM_BASE_URL` — the last has a sane public default and is genuinely optional). Pre-existing, not caused by Story 8.3. The fix is a decision, not a patch: either fail fast in production the way `MEDIA_STORAGE_ROOT` now does, or derive the origin from the request. Wants its own story alongside Story 8.1's deployment discovery.
status: open
decision: 2026-08-10 Fail fast at boot in production, mirroring mediaRootBoot — Validate APP_BASE_URL once per server process the way mediaRootBoot.ts validates the media root - refusing an unset or non-absolute value on the same NODE_ENV allow-list, exempt during next build - and delete the silent localhost fallback so the reset route can no longer mint a localhost link. Pin the refusal and the removed fallback in the route's suite.

### DW-225: The `/uploads` serve route derives its ETag and `Content-Length` from a `stat` taken before the read stream is opened

origin: migrated from legacy ledger ("Deferred from: code review of 8-3-uploaded-media-behind-the-login (2026-08-05)"), 2026-08-08
location: `travelplan/src/app/uploads/[...path]/route.ts:191-199`, `:257`, `:316`
reason: A file replaced or removed between the `stat` and the end of the read yields a truncated 200 with a `Content-Length` that lies, surfacing to the client as a protocol-level truncation rather than a clean status. Reachable without an attacker: trip import's `stashTripUploadDir` renames an entire trip directory aside while a day view is loading twenty images out of it, and trip delete `fs.rm`s it. The cheap guards (a `stream.on("error")` handler and an `if (request.signal.aborted)` check for the already-aborted case) were patched in Story 8.3's review; closing the race properly means restructuring to `fs.open` → `fstat` → stream from the same descriptor so every derived value comes from one open file, which is more than 8.3 should carry.
status: open

### DW-226: Story 9.1 prerequisite: verify the reverse proxy does not bypass `/uploads/` before ticket documents exist

origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `docs/deployment-configuration.md`, against the nginx configuration on the deployment host
reason: On the 2026-08-05 rollout nginx carried `location ^~ /uploads/ { alias …/public/uploads/; try_files $uri =404; expires 7d; add_header Cache-Control "public"; }` and served every trip photo off disk with no session check, a 7-day `public` cache and no access log, so Story 8.3's route handler never received those requests. Fixed by deleting the block and written up as a hard requirement in `docs/deployment-configuration.md` with the check `curl -s -o /dev/null -w '%{http_code}\n' https://<host>/uploads/trips/x/y.png`, which must answer `401`, not `404`, and must be run through the public hostname — a check against `127.0.0.1:3001` bypasses the proxy and passes while the public URL is open. Still open because Story 9.1 puts ticket PDFs carrying names, addresses and booking codes behind the same `/uploads/trips/<tripId>/…` scheme, so the rule has to hold at that point too, on this host and on any environment added later; 9.1 should assert it in its own browser pass rather than assume it.
status: open
decision: 2026-08-10 Reword the doc as a standing operator checklist item — Rewrite docs/deployment-configuration.md:169 so the rule reads as a standing post-deploy operator check (run the documented curl against the public hostname and expect 401) rather than a pre-9.1 gate, since 9.1 and 9.2 have shipped. Leave the check itself to the operator and say so explicitly.

### DW-227: The production SQLite database lives inside the application tree

origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: deployment host: `DATABASE_URL=file:/home/app/apps/TravelPlan/travelplan/prisma/prod.db`
reason: This is the same construction fault Story 8.3 fixed for media, with worse consequences: a deploy that replaces the directory rather than updating it in place takes the database with it. Not acute today — the host deploys with `git pull --ff-only`, so the tree is updated in place — but two ordinary events break it: a `git clean -fdx` during troubleshooting, or a switch to a deploy that checks out a fresh directory. The only backup found is `/home/app/backups/travelplan/2026-08-01T101441/prod.db`, a point-in-time copy rather than a verified schedule. Belongs with Story 8.1's deployment work: move it beside the media root (`/var/lib/travelplan/`), point `DATABASE_URL` at the new path, and record a backup schedule.
status: open
Related trap found at the same time and already removed: a zero-byte `prisma/dev.db` sat next to it, which any Prisma command run without an explicit `DATABASE_URL` would have targeted — `prisma migrate` would have silently created and migrated it while appearing to work on production.

### DW-228: Six image rows on the production database point at files that no longer exist

origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: production database: three `accommodation_images` under `trips/cmlzhtbni0038gsu8che5t89c/days/cmlzhtbnq003jgsu8t38a5kxu/accommodations/cmm0ylham000dthu8f6i2w156/` and three `day_plan_item_images` under `trips/cmlzhtbni0038gsu8che5t89c/days/cmlzhtbnp003fgsu84okrusnd/day-plan-items/cmmtn7f6n0002y0u86d9f3gr4/`
reason: The filename timestamps are February and March 2026, so they predate the media migration by months — and that migration moved 214 files and delivered 214, so it neither caused nor can heal them. They render as broken images in exactly one accommodation and one activity. This is the data-quality half of DW-88, whose disclosure half Story 8.3 closed. Found by cross-checking every stored URL against the filesystem; the same check reported zero misses for all 32 day heroes, both trip heroes and the remaining 210 gallery images. Fix is a product decision — drop the rows, or surface a placeholder — not a technical one.
status: open
decision: 2026-08-08 Render a placeholder for missing media — Make the image surfaces degrade gracefully when the file is gone — a placeholder tile rather than a broken image — so any orphaned row, these six or a future one, stops looking like a rendering bug. Fixable in the repository and verifiable by test, and it leaves production data untouched.

### DW-229: WebP is a first-class document upload format that can never enter the offline packet

source_spec: `_bmad-output/implementation-artifacts/spec-9-2-documents-in-print-and-an-offline-packet.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/lib/trips/documentUploads.ts` (`DOCUMENT_UPLOAD_ACCEPT`) against `travelplan/src/lib/trips/packetPdf.ts`
reason: `documentUploads.ts` offers `image/webp` and both upload routes map it to a stored `.webp`, while `pdf-lib` has only `embedJpg` and `embedPng` — so `packetPdf.ts` refuses the extension outright and Story 9.2's AC5 degradation path becomes the normal path for a supported format. A traveller who attaches an Android screenshot gets a "could not be included" page for a file the app accepted without complaint. Confirmed end to end in the 2026-08-06 browser pass: a real WebP document printed correctly as an image page on the HTML sheet and produced a label page in the packet. Story 9.2 chose this deliberately (its spec forbids a second dependency and forbids `sharp`, which is only an `overrides` pin), so it is not a deviation — but the resolution needs a decision the story could not make: drop WebP from Story 9.1's accept list, convert it server-side, or warn at upload time that a WebP will not be packageable.
status: open
decision: 2026-08-08 Drop WebP from the document accept list — Remove `image/webp` from the document accept list and from both document routes' MIME and extension allow-lists, so the app only accepts documents it can package. Existing stored WebP documents keep working as downloads and still degrade in the packet, which the label page already states.

### DW-230: The packet PDF is entirely English even for a user on the German dictionary, who reaches it through a fully localised menu item

source_spec: `_bmad-output/implementation-artifacts/spec-9-2-documents-in-print-and-an-offline-packet.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/lib/trips/packetPdf.ts` and `travelplan/src/components/features/trips/TripDayPrintDocument.tsx`
reason: `trips.documents.packetAction` and its siblings exist in both dictionaries, but every string inside the artefact those keys produce is a hardcoded literal: "DOCUMENT", "DOCUMENT NOT INCLUDED" and "This document could not be included in this packet. Open it from the app to view it.", plus the print sheet's appendix heading and sentence. The print-sheet half is a pre-existing gap the story explicitly refused to half-close (it is 100% English literals including `Intl.DateTimeFormat("en-US")`), but the packet is a brand-new artefact and the route has the request in hand, so nothing blocked plumbing a locale through. Deferred rather than patched because doing the packet alone would leave the two offline artefacts in different languages, and doing both is the localisation pass the story's own boundaries rule out.
status: done 2026-08-09
resolution: resolved by sweep bundle dw-packet-and-print-localization

### DW-231: Nothing limits how many expensive in-memory binary builds the app will run at once

source_spec: `_bmad-output/implementation-artifacts/spec-9-2-documents-in-print-and-an-offline-packet.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/documents/packet/route.ts` and `travelplan/src/app/api/trips/[id]/export/route.ts`
reason: The packet route holds its sources, `pdf-lib`'s document and the saved `Uint8Array` in memory and hands the whole thing to `new Response`; Story 9.2's own budgets (`MAX_PACKET_DOCUMENTS`, `MAX_PACKET_INPUT_BYTES`, `MAX_PACKET_DECODED_PIXELS`) bound one request and are all that stands between the process and an OOM, so two members of one trip clicking "download" together can peak at several times what either request's own budget allows. The shape is pre-existing rather than new: the trip export route builds a whole archive — photos included — in memory the same way and pre-dates this story, and there is no rate limiting, queue or admission control anywhere in the app for either. A single trip has one owner and any number of members, so concurrent requests are ordinary rather than adversarial. The fix is one mechanism serving both routes (a semaphore that queues rather than rejects, or streaming the response so peak is bounded by chunk size instead of by total), which is why it does not belong to either story alone.
status: open
decision: 2026-08-10 Stream the packet response, drop the semaphore idea — Build the offline packet as a stream the way the export already does, so the route no longer holds a whole PDF in memory per request, and correct the entry's premise where it claims the export route buffers. No admission-control mechanism is introduced.

### DW-232: The dashboard list has no `take` and no pagination, and its size is now decided by other accounts rather than by the signed-in one

source_spec: `_bmad-output/implementation-artifacts/spec-5-12-shared-trips-on-the-collaborators-dashboard.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/lib/repositories/tripRepo.ts` — `listTripsForUser`
reason: `listTripsForUser` loads every day, accommodation and plan item of every returned trip in order to compute the row aggregates. That was bounded by what the account created; the widened `OR: [{ userId }, { members: { some: { userId } } }]` makes it bounded by how many trips anyone else chooses to add the account to, with no cap anywhere in the chain. The unbounded shape is pre-existing — the query never had a `take` — but the population is now externally driven, which is the part that is new. A `take` alone would silently hide trips, so the fix is pagination or a documented cap with a "showing N of M" line, which is a story rather than a patch.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-trips-list-query-performance
decision: 2026-08-08 Documented cap with a 'showing N of M' line — Apply a generous take to the query, return the total count, and render a 'showing N of M' line when the cap bites, so the landing screen has a bounded cost without a pager to build or test. Keep the aggregates accurate across the whole set by computing them in SQL rather than from the fetched page.

### DW-233: `Costs so far (all trips)` and `Active trips` now sum money and count trips the account neither owns nor pays for

source_spec: `_bmad-output/implementation-artifacts/spec-5-12-shared-trips-on-the-collaborators-dashboard.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: the dashboard stat strip, `trips.dashboard.costSoFar` and `trips.dashboard.statActiveTrips` in both dictionaries
reason: Story 5.12's AC6 deliberately requires the strip to describe the list as rendered, and it does — the figures reduce over `trips`, so widening the query moved them for free and a count that excluded visible rows would be worse. But the labels were written for a list that only ever held the account's own trips, and a collaborator on three expensive trips now reads a headline total that is mostly somebody else's spend, with no way to separate their own. Not a defect in the arithmetic; a question about what the strip is for once the list is mixed. Resolving it means either splitting the figures by ownership or renaming them, both of which need a product decision.
status: open
decision: 2026-08-08 Rename the labels to describe a mixed list — Keep the arithmetic AC6 prescribes and make the labels honest about what they cover — all trips visible to you, own and shared — in both languages. Cheapest correct answer, and it leaves the shared-trip feature's framing intact.

### DW-234: A shared trip in `gap` state repaints the whole row warn and counts in `Open items`, nagging a VIEWER about accommodation their role forbids them to add

source_spec: `_bmad-output/implementation-artifacts/spec-5-12-shared-trips-on-the-collaborators-dashboard.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/lib/trips/deriveTripStatus` and the dashboard row treatment
reason: The spec reasoned that scoping `openItems` to `gap` trips "keeps a shared trip from turning the cell warn-orange merely for existing", which holds for `upcoming` shared trips and not for `gap` ones: `deriveTripStatus` is ownership-blind, so a shared trip missing accommodation swaps the row's border, background and status pill to the warn treatment and adds its open days to the strip. For a CONTRIBUTOR that is correct and actionable; for a VIEWER it is an open-item prompt for the one thing their role rules out, on the surface DESIGN.md reserves warn for actionable gaps specifically. The fix is a role-aware gap treatment, which needs a decision about whether a viewer sees the gap state at all.
status: open
decision: 2026-08-08 Neutral row for viewers, excluded from Open items — Make the gap treatment role-aware: pass the access role into the status derivation (or gate the warn treatment and the open-items sum on the existing write-capability predicate) so a viewer sees a neutral row and their own 'Open items' figure counts only work they can do.

### DW-235: `listTripsForUser`'s `orderBy: { startDate: "asc" }` has no tiebreaker, and merging two accounts' trips makes same-day ties common

source_spec: `_bmad-output/implementation-artifacts/spec-5-12-shared-trips-on-the-collaborators-dashboard.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/lib/repositories/tripRepo.ts` — `listTripsForUser`'s `orderBy`, and the client-side `buildTripComparator`
reason: Pre-existing — the single-key sort predates Story 5.12 and that story's boundaries explicitly forbade touching it — but the consequence changed: with only the account's own trips a same-day tie was rare, and `test/tripsListRoute.test.ts`'s "returns an owned trip and a shared one as two separately labelled entries" now has to match its two fixtures by name rather than by position, which documents the non-determinism in the suite itself. Row order can differ between refetches for tied trips. A secondary key (`id`, or `name`) is a one-line fix, and `buildTripComparator`'s client-side pass would need the same tiebreaker to stay in agreement.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-trips-list-query-performance

### DW-236: There is no way for a collaborator to leave a trip, so a shared row is permanent on the one surface the account is offered after sign-in

source_spec: `_bmad-output/implementation-artifacts/spec-5-12-shared-trips-on-the-collaborators-dashboard.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/app/api/trips/[id]/members/route.ts:139` — the `DELETE` handler's `hasTripOwnerAccess` gate
reason: Only the owner can remove a membership, and there is no acceptance step on the invite side either — Story 5.1 provisions access directly. Before Story 5.12 that was invisible, because a membership the collaborator did not want simply never appeared anywhere; now it is a row on their dashboard that only the other party can remove. The fix is a self-service branch on the DELETE (a member removing their own row) plus a per-row leave control, which is a story of its own — note that this surface currently has no per-row controls at all, by design.
status: open
decision: 2026-08-09 Build a self-service leave action now — Add a branch to the members DELETE handler letting a member remove their own membership (not just the owner), plus a minimal per-row 'leave' control on the dashboard row for shared trips. Keep it deliberately minimal — no notification to the owner, no undo — consistent with how membership was granted (Story 5.1 provisions directly, no acceptance step).

### DW-237: Both copies of `mapTripMemberRole` map anything that is not `VIEWER` to `contributor`, so a third role would be reported as the more privileged one

source_spec: `_bmad-output/implementation-artifacts/spec-5-12-shared-trips-on-the-collaborators-dashboard.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/lib/repositories/tripRepo.ts:570` and the module-private copy in `travelplan/src/lib/trips/tripAccess.ts:18`
reason: Both are `role === "VIEWER" ? "viewer" : "contributor"`. The parameter type is the closed `"VIEWER" | "CONTRIBUTOR"` union, so today this is unreachable and TypeScript would flag a widened enum at the call site — but `schema.prisma:50` records that `TripMemberRole` is additive and existing rows keep their values, so a third role is anticipated. Inverting the test (`role === "CONTRIBUTOR" ? "contributor" : "viewer"`) makes the default the least-privileged reading, matching the rule `TripShareDialog.tsx:399-401` states and the one Story 5.12 applied to the dashboard's own fallback. Pre-existing in both copies and touched by neither Story 5.12 nor its predecessors; worth doing to both at once.
status: done 2026-08-11
resolution: resolved by sweep bundle dw-dw-access-role-fail-closed

### DW-238: `i18nDictionaries.test.ts` holds the two dictionaries in agreement on key sets and non-emptiness only, never on placeholders

source_spec: `_bmad-output/implementation-artifacts/spec-5-12-shared-trips-on-the-collaborators-dashboard.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/test/i18nDictionaries.test.ts`
reason: The suite compares `Object.keys(en).sort()` against `Object.keys(de).sort()` and asserts each value is a non-empty string; nothing extracts `{...}` tokens or compares the two sides' sets of them, so any German value can silently lose a `{slot}` and stay green. Story 5.12's AC7 leans on this test by name for `trips.dashboard.openSharedTripAria`, whose German value carries `{trip}` and `{role}` — edit it to "Reise {trip} öffnen, freigegeben" and every suite passes while German screen-reader users stop being told the role, which is the whole reason the string exists. That story pinned its own key with a rendered German aria-label case, but the gap is generic and covers roughly 750 entries. The fix is a few lines in the parity test (extract `/\{(\w+)\}/g` from both sides and compare the sets per key), which would also retro-check every existing entry — a small change with an unknown-sized first run, so it does not belong inside another story's diff.
status: open

### DW-239: `getTripWithDaysForUser` still downgrades the revoked-membership race to `viewer` and serves the whole trip, which the list read now drops

source_spec: `_bmad-output/implementation-artifacts/spec-5-12-shared-trips-on-the-collaborators-dashboard.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/lib/repositories/tripRepo.ts:836-852` and `:922-923`, against the list-side guard at `:682-688`
reason: Both functions have the identical non-atomic shape: an outer `OR: [{ userId }, { members: { some: { userId } } }]` compiled to an `EXISTS`, then a to-many `members` include Prisma issues as its own statement. If the owner deletes the membership between the two, the row matches and `members` comes back `[]`. Story 5.12 added `trips.filter((trip) => trip.userId === userId || trip.members.length > 0)` so the list drops that row; the detail read still evaluates `mapTripMemberRole(trip.members[0]?.role ?? "VIEWER")` against it and returns the full `TripWithDays` — every day, accommodation, plan item, payment, note and travel segment of somebody else's trip — to an account `getTripAccessForUser` answers `null` for. Pre-existing and untouched by that story, which is why it was not fixed there; the list-side fix is what makes the divergence visible. The two derivations are deliberately byte-identical expressions (`tripRepo.ts:704-708` says so), so the guard belongs on both or that invariant is only half true. Not patchable inside a story's diff: the detail read has no equivalent of the list's "drop the row" — it would have to return `null`, a behaviour change on a route with its own 404 semantics and its own suites.
status: done 2026-08-11
resolution: resolved by sweep bundle dw-dw-access-role-fail-closed

### DW-240: `GET /api/trips/[id]` sets no `Cache-Control` although it returns strictly more of the third-party data that just earned the list route a `no-store`

source_spec: `_bmad-output/implementation-artifacts/spec-5-12-shared-trips-on-the-collaborators-dashboard.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/app/api/trips/[id]/route.ts:42`
reason: Story 5.12 added `no-store` to the list because the body became other people's trip names, routes, date ranges and cost totals. The per-trip GET returns all of that plus every day, accommodation, plan item, payment, note and travel segment, and sets no cache directive — `grep -rn "Cache-Control" src/app/api` lists only `users`, `admin/users`, `auth/csrf`, `trips/route.ts` and the day-print route. A shared trip's detail response is now reachable by an account that is not its owner, so a shared proxy that stores it can serve it onward. Pre-existing rather than introduced there — the route has always been able to serve a member's trip — but the list route's new header makes the omission next door inconsistent as well as wrong. Deferred rather than patched because the honest fix is a policy applied across the authenticated GETs at once (there are several unheadered ones) rather than a second one-off, and each has its own suite to extend.
status: open

### DW-241: Widening the backup export to contributors lets one keep a permanently owned copy of somebody else's trip that survives revocation

source_spec: `_bmad-output/implementation-artifacts/spec-5-13-what-a-contributor-may-do-made-consistent.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/app/api/trips/[id]/export/route.ts` against `travelplan/src/app/api/trips/import/route.ts:297`
reason: Story 5.13 moved the export to owner-or-contributor on the reasoning — stated in the story, the spec and `tripRepo.ts` — that "a contributor can already read every byte this archive contains, so the archive changes the container, not the exposure". That is true and it is not the whole consequence: the import route is gated on session alone, so a contributor can pull the archive — every photo and document on disk included — and import it as a trip she owns. Revoking her membership then removes her access to the original and nothing else; the copy is hers. Every other boundary the story defends is about the trip as a possession (`members`, deletion, the hero image), and this is the one route by which a contributor acquires one. Not a defect in the widening — the ability to save a copy of something you can already read in full is arguably the point of an export — but the decision was made against the exposure argument and this consequence was never put. Resolving it is a product call (accept it; gate import against archives whose manifest names a trip the caller never owned; or record export provenance), not a patch.
status: done 2026-08-08
resolution: closed by human decision: Accepted: a contributor already has full read and write access to the trip's content, so they can reproduce it by hand regardless; the backup format is a convenience, not a confidentiality boundary. Recorded so the export gate is not mistaken for one.
decision: 2026-08-08 Accept and document it — Accepted: a contributor already has full read and write access to the trip's content, so they can reproduce it by hand regardless; the backup format is a convenience, not a confidentiality boundary. Recorded so the export gate is not mistaken for one.

### DW-242: A multi-file gallery upload in `TripAccommodationDialog` that fails partway discards the photos already stored on the server

source_spec: `_bmad-output/implementation-artifacts/spec-5-13-what-a-contributor-may-do-made-consistent.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` — `uploadGalleryImages`
reason: The function `return`s from inside the per-file loop on a non-ok response, so `setGalleryImages` — which appends the `uploaded[]` accumulated so far — never runs. The files already written to disk and to the database stay there, invisible to the dialog until it is reopened, and pressing upload again sends the whole selection a second time as duplicates. `TripDayPlanDialog`'s equivalent handles this correctly with a `failedAtIndex` marker, a `break`, and a slice of the remaining files, so the correct shape already exists one file over. Pre-existing since Story 2.16 and untouched by Story 5.13, which only changed which message the failure renders — but the change made it materially easier to hit: before, a contributor could not upload at all, and now she can upload several files at once on a route whose refusal is per-request.
status: open

### DW-243: `isOwner` and `canEditPlanning` fail open when `accessRole` is absent, so a contributor is briefly offered owner-only controls

source_spec: `_bmad-output/implementation-artifacts/spec-5-13-what-a-contributor-may-do-made-consistent.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/components/features/trips/TripTimeline.tsx:144-145` and the same expression in `TripDayView.tsx`
reason: Both read `detail?.trip.accessRole ? … : true`, a deliberate accommodation from the era before the field existed so a cached older payload kept working for the trip's own owner. Story 5.12 already established the opposite rule for the dashboard, quoting `TripShareDialog.tsx:399-401`: "an unrecognised role must not be presented as the more privileged one." Story 5.13 built three new gates on top of the fail-open expression (`canEditHeroImage={isOwner}`, the export button, the day-image menu item), so the blast radius of a deploy skew or an unresolved detail request grew from "a viewer sees an edit button that 404s" to "a contributor sees the exact control this story exists to take away from her". The same fallback also lets `TripDayView`'s bucket-list fetch fire once for a viewer before `detail` resolves, which now returns 403 and can flash a permission error on a surface she is not meant to see at all. Inverting the default is one character per site but changes what an owner sees on a stale payload, so it needs its own story and its own regression pass across every `accessRole` consumer.
status: done 2026-08-11
resolution: resolved by sweep bundle dw-dw-access-role-fail-closed
decision: 2026-08-09 Invert to fail-closed everywhere — Change both sites to `detail?.trip.accessRole === "owner"` / `!== "viewer"` with no fallback to true, accepting that an owner on a stale cached payload briefly sees a reduced (contributor-like) UI until accessRole resolves, in exchange for a contributor never seeing an owner-only control. Requires a regression pass across every accessRole consumer per the entry's own caution.

### DW-244: Both gallery reorder `PATCH` handlers are unreachable from the UI for every role

source_spec: `_bmad-output/implementation-artifacts/spec-5-13-what-a-contributor-may-do-made-consistent.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/app/api/trips/[id]/accommodations/images/route.ts` and `.../day-plan-items/images/route.ts` — the `PATCH` handlers
reason: `grep -rn 'method: "PATCH"' travelplan/src/` returns exactly four hits — `HeaderMenu.tsx:107`, `TripDayView.tsx:2345` and `:2390` (both day-image), `TripEditDialog.tsx:232` (trip PATCH). Nothing in `src/` issues a reorder request to either media route, so the "reorders a photo" half of Story 5.13's AC1 is satisfied at the route and by tests but by no user. Both handlers were ungated until 5.13 added `refuseUnlessTripWriter`, and both now carry route tests asserting a contributor may reorder and a viewer may not — for a verb no screen offers. Pre-existing: the handlers and the missing affordance both predate 5.13, which only gated them. Worth recording because that story's own boundary says "a route a role may use is reachable from the UI", and because it is a concrete instance of DW-201's class caught by the diff rather than by a user. Resolving it is a product call — either build the reorder affordance the handlers were written for, or delete two handlers, two gates and four test blocks.
status: open
decision: 2026-08-08 Ship the reorder control in both dialogs — Add a reorder affordance to the stay and activity photo galleries that issues the existing PATCH — the server side, its authorisation and its tests already exist, so this is the smaller half of the work. Photo order is user-visible in the strip and the fullscreen viewer, which is why the endpoint was built.

### DW-245: `POST /api/trips/[id]/days/[dayId]/image` deletes the day's existing image file before the repository confirms the write

source_spec: `_bmad-output/implementation-artifacts/spec-5-13-what-a-contributor-may-do-made-consistent.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/image/route.ts` — `removeExistingDayImageFiles(uploadDir)` ahead of `updateTripDayImageForUser`
reason: The route removes the old files and writes the new one, and only afterwards asks the repository to update the row. On `!updated` it answers 404 and runs `fs.rm(uploadDir, { recursive: true, force: true })` — which removes the new file and the directory the old one lived in, while `trip_days.image_url` still holds the old URL, so a write that loses its race arrives as a day whose image points at a file that is gone. Reaching it needs the day or the caller's membership to disappear between the route gate (which passed) and the update (which returns `null`), so the window is narrow. Pre-existing — Story 5.13 changed neither the ordering nor the rollback, only which callers get through the gate — but the widening enlarges the window from "ownership changed mid-request", which effectively never happens, to "membership revoked mid-request", which is a thing an owner does deliberately. Same family as DW-196 and DW-194, and best fixed the same way: stage to a temp name and swap only after the repository returns non-null.
status: open

### DW-246: Epic 5 says a viewer sees the whole plan, but the bucket list and the backup export have always required write-level role

source_spec: `_bmad-output/implementation-artifacts/spec-5-13-what-a-contributor-may-do-made-consistent.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `_bmad-output/planning-artifacts/epic-5-context.md`, against `GET /api/trips/[id]/bucket-list-items` and `GET /api/trips/[id]/export`
reason: Story 5.3 is titled "Viewer read-only access" and the epic context described a viewer as seeing everything and changing nothing. The code has never matched: both routes were gated `hasTripOwnerAccess` before Story 5.13, and 5.13 widened them to owner-or-contributor — a deliberate scope it argued on write-role grounds, never on whether a viewer should read them. So a viewer still reaches neither, and the epic requirement stating otherwise was silently corrected to match the code during 5.13's review rather than raised. Both are reads, and the read case is not obviously the same as the write case: the bucket list is trip content a viewer arguably ought to see beside the days it feeds, while the export is the possession question DW-241 raises. Recorded as a product decision, with a note left at the corrected sentence in `epic-5-context.md` pointing at this ledger so a later story does not read that wording as a ruling that was never made.
status: open
decision: 2026-08-08 Viewers may read the bucket list and export — Relax both GET gates to the role-agnostic membership read scope and drop the edit-capability short-circuit on the day view's bucket-list fetch, so a viewer sees the plan Epic 5 promises and can take a copy for offline use. Write the ruling into epic-5-context.md and add viewer cases to both route suites.

### DW-247: `parseDecimal` resolves a lone three-digit group as a decimal, so `1,000` km saves as a 1 km segment silently

source_spec: `_bmad-output/implementation-artifacts/spec-6-27-a-comma-is-a-decimal-point.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/lib/trips/parseAmount.ts:109` — `parseDecimal`, against `parseAmountToCents` in the same file
reason: Verified at runtime: `parseDecimal("1,000") === 1` and `parseDecimal("1.234") === 1.234`. The money path escapes it because `^\d+(\.\d{1,2})?$` rejects a three-digit tail, so `parseAmountToCents("1,000")` returns `null` and the user sees an error; `parseDecimal`'s `^\d+(\.\d+)?$` accepts it. Newly reachable: while the distance field was `type="number"` a comma arrived as `""` and produced `distanceRequired`. The value is at least visible on the segment card afterwards, and a day-scoped segment of 1000+ km is unusual, which is why this was not patched blind. `1,000` (thousands) and `12,555` (decimal) are the same shape — integer part, comma, exactly three digits — so distinguishing them needs the decision Story 6.27's own open question 3 left unanswered: cap `distanceKm` at one decimal, which makes both rejectable, or keep it uncapped and accept the guess.
status: done 2026-08-08
resolution: already resolved: Story 6.30 added the opt-in decimal cap this entry's open question needed: travelplan/src/lib/trips/parseAmount.ts:109-127 (`maxDecimals`) with the distance call site passing it at TripDayTravelSegmentDialog.tsx:321, pinned by test/parseAmount.test.ts:125-126 where `parseDecimal("1,000", {maxDecimals:1})` is null instead of 1.

### DW-248: The two cost fields show a locale-aware placeholder but seed and re-render their value as dot-decimal

source_spec: `_bmad-output/implementation-artifacts/spec-6-27-a-comma-is-a-decimal-point.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/lib/trips/parseAmount.ts` — `formatCentsAsAmount`, which seeds `costCents` and every payment row in both dialogs
reason: `formatCentsAsAmount` is unconditionally `(value / 100).toFixed(2)`, so a German user saves `12,50`, reopens the stay, and reads `12.50` in a box whose placeholder promised a comma. Story 6.27's AC5a asked for the placeholder and got it; the round-tripped value was never in scope. Not data loss — both forms parse — but the two halves of one field disagree about which separator the app prefers, and the value is the one users imitate. Fixing it means a language argument on `formatCentsAsAmount` plus a decision about whether an unedited round trip should change what the box says, which touches the cost→payment mirror in both dialogs and the assertions that pin `"50.00"`.
status: done 2026-08-08
resolution: already resolved: travelplan/src/lib/trips/parseAmount.ts:167-170 — `formatCentsAsAmount(value, language)` now returns a comma under `de` and every call site passes `language` (TripAccommodationDialog.tsx:359/364/454/624, TripDayPlanDialog.tsx:557/562/857), pinned by test/parseAmount.test.ts:222.

### DW-249: Neither the activity cost field nor any payment row has an upper bound, so cent values can pass a 32-bit `Int`

source_spec: `_bmad-output/implementation-artifacts/spec-6-27-a-comma-is-a-decimal-point.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/lib/validation/dayPlanItemSchemas.ts:101` and `accommodationSchemas.ts:52`, against `maxCostCents` in `TripAccommodationDialog`
reason: The stay cost is capped at `maxCostCents = 100000000`; `TripDayPlanDialog`'s cost has no ceiling, neither dialog bounds a payment row, and both schemas are `z.number().int().nonnegative()` with no maximum. Verified: `parseAmountToCents("999999999999,99")` returns `99999999999999`, well past `Int`, so the user meets an opaque server error instead of a field message. Pre-existing — the activity cost field has been `type="text"` with this parser since before Story 6.27, which explicitly put "adding a maximum to the activity cost field" out of scope — but that story rewrote every one of these validation blocks and harmonised the empty-versus-invalid split across them while leaving the bound asymmetric. Fix is a shared ceiling constant plus the matching `costTooHigh` key for the plan surface, which does not exist today.
status: open

### DW-250: `TripAccommodationDialog`'s submit-time cost re-parse is unreachable, so the dialog carries a third gate for a state RHF has already refused

source_spec: `_bmad-output/implementation-artifacts/spec-6-27-a-comma-is-a-decimal-point.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` — the `costValue && parsedCostCents === null` branch in `onSubmit`
reason: `useForm` is created with no `mode`, so it defaults to `onSubmit` and runs `costRules` through `register` before `handleSubmit` calls the body; `collectRuleFailures` then runs `costRules.validate` a second time for unmounted tabs and returns early on failure. By the time the third branch runs, the value has passed the same parser twice. Pre-existing — the branch predates Story 6.27, which only swapped what it calls — and harmless, but it is dead code sitting directly under a docblock that argues there should be one gate.
status: open

### DW-251: A split payment row with both an unusable amount and a missing due date reports only the amount on the stay dialog

source_spec: `_bmad-output/implementation-artifacts/spec-6-27-a-comma-is-a-decimal-point.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` — the per-row validation loop, against `TripDayPlanDialog.tsx`'s `nextError` pass
reason: The stay dialog does `setError(...amount); hasError = true; return;` before the `dueDate` branch, so the user fixes the amount, saves again, and only then learns the date is missing; the day-plan dialog builds a `nextError` object and sets both keys in one pass, so the same row answers differently on the two surfaces. Pre-existing control flow that Story 6.27 did not introduce, but that story's own premise is that these two dialogs are one control on two surfaces, and this is a case where they are not.
status: open

### DW-252: The five copies of `handleLookupLocation` each grew a candidate list and a selection handler, so one defect had to be fixed five times

source_spec: `_bmad-output/implementation-artifacts/spec-6-28-coordinates-by-hand-and-a-choice-of-places.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `TripDayPlanDialog.tsx`, `TripAccommodationDialog.tsx`, `TripBucketListPanel.tsx` and `TripCreateForm.tsx` (five lookup sites) under `travelplan/src/components/features/trips/`
reason: Story 6.28's Dev Notes ruled the five-into-one refactor out of scope ("a larger change than the problem warrants" that "would collide with four in-flight dialog stories"), and that call was right for the story. But the review pass then found three defects — the list surviving a dialog reopen, the list surviving an edit of the query text, and the list needing clearing on select/Clear/Find — each of which had to be patched separately at every site, and two of the five had missed the open-effect reset `TripBucketListPanel` already had. `locationCandidates` + `selectLocationCandidate` + the drift invalidation now sit five times over four files, alongside the pre-existing five copies of the fetch handler. The dialog stories that blocked the refactor (6.22, 6.24, 6.26) have all landed, so the collision argument has expired: one `<LocationSearchField>` owning query, resolved pin, candidates and their invalidation would make the next defect a one-place fix. `TripBucketListPanel` is the awkward member — its field is RHF-registered and doubles as a saved note column — so the extraction needs a props shape that tolerates both, not a copy-paste.
status: open

### DW-253: None of the five geocode lookups sequences its in-flight request, so a late response still pins or re-populates a stale candidate list

source_spec: `_bmad-output/implementation-artifacts/spec-6-28-coordinates-by-hand-and-a-choice-of-places.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: the five `handleLookupLocation` sites under `travelplan/src/components/features/trips/` (both dialogs, `TripBucketListPanel.tsx`, `TripCreateForm.tsx`)
reason: Every copy awaits `fetch("/api/geocode?…")` and then writes `setResolvedLocation` / `setLocationCandidates` unconditionally; nothing captures the query it asked about and compares it against the field's current value, and there is no `AbortController` or request counter at any of the five sites. The `resolvedLocation` half is pre-existing — the pre-6.28 code did the same thing with `body[0]`. What Story 6.28 adds is a second observable symptom: the review pass fixed "a candidate list must not outlive an edit of its query" with an `onChange` reset at four sites and a drift effect on the bucket list, and an in-flight response landing after that edit walks straight through both, so the list the user was told would disappear comes back describing the old text. `TripBucketListPanel` self-heals on the next render; the two dialogs and `TripCreateForm` do not. Narrow window — the user has to type between Find and the response — but it is exactly the window a slow mobile connection widens. Fix is one shared pattern, not five: a per-site request nonce compared on arrival, which the extraction in DW-252 would make a one-place change.
status: open

### DW-254: `/api/geocode` proxies Nominatim with no rate limiting of its own and no contact parameter

source_spec: `_bmad-output/implementation-artifacts/spec-6-28-coordinates-by-hand-and-a-choice-of-places.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/app/api/geocode/route.ts`, against `travelplan/src/lib/security/rateLimit.ts`
reason: The route checks the session, caps the query at 200 characters and sets a `User-Agent`, but never calls into the rate-limit facility that `auth/login`, `auth/register`, `auth/first-login-password` and both `auth/password-reset` routes already use. Any signed-in account can therefore drive one upstream request per Find with no ceiling, and `TripCreateForm` has two independent Find buttons that can fire in the same instant. Nominatim's usage policy also asks for a contact address (`email=`), which is absent, while the route's own comments lean on that policy to justify what it does. Pre-existing: the route has looked like this since it was added, and Story 6.28 explicitly froze its guard set ("Every guard in `api/geocode/route.ts` survives unchanged") and did not raise the per-Find count. Worth a decision rather than a blind patch, because the sensible ceiling is a product question (per user? per trip? per minute?) and adding an `email=` value means choosing an address the project is willing to publish in outbound requests.
status: open
decision: 2026-08-10 Rate-limit now; read the contact address from an env var — Wrap the geocode handler in the existing rate-limit facility keyed on the session user with a modest per-minute budget declared as a named constant, and append email= to the outbound Nominatim URL only when an operator-supplied environment variable is set, omitting it otherwise. Invent no address and document the variable in the deployment configuration doc.
decision: 2026-08-08 Rate-limit per session user and publish a contact — Wrap the handler in the existing rate-limit facility keyed on the session user with a modest per-minute budget — place lookup is a typing-speed action, not a bulk one — and append the operator-supplied contact address to the outbound Nominatim query as its policy asks. The address must come from the operator; do not invent one.

### DW-255: `TripAccommodationDialog.onSubmit` issues its CSRF request before the cost, payment and location checks

source_spec: `_bmad-output/implementation-artifacts/spec-6-28-coordinates-by-hand-and-a-choice-of-places.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` — `onSubmit`, the imperative validation block around `ensureCsrfToken()`
reason: The docblock directly above that fetch states the rule and its history ("The re-run happens before the CSRF fetch (review of Story 6.26). It used to sit after it, which meant a Save pressed with an empty name issued a network request first — and if that request failed the user was told `errors.csrfMissing` instead of being shown the field that was actually wrong"), but only `collectRuleFailures` is ahead of `ensureCsrfToken()`. The cost parse, the payment-mode rules, the per-row amount/date checks and Story 6.28's new `selectRequired` candidate-list guard all sit after it, so a save that was never going to proceed makes a network call first and can answer `errors.csrfMissing` instead of naming the field that is wrong. `TripDayPlanDialog` has its location guard ahead of its own handshake, so the two dialogs differ. Mostly pre-existing — 6.28 added one more validation to a block already on the wrong side of the fetch — and the window is narrow because the dialog also fetches CSRF in its open effect. Not patched in that pass because moving only the location guard across the fetch would demote the cost and payment errors below it in the combined-failure case; the correct fix is to move the whole imperative validation block ahead of `ensureCsrfToken`, which touches the 6.26 and 6.27 assertions and deserves its own change.
status: open

### DW-256: The geocode route caps a candidate label with `.slice(0, 200)`, which splits surrogate pairs and can store a lone surrogate

source_spec: `_bmad-output/implementation-artifacts/spec-6-28-coordinates-by-hand-and-a-choice-of-places.md`
origin: migrated from legacy ledger ("Deferred from: 8-3 production rollout (2026-08-05)"), 2026-08-08
location: `travelplan/src/app/api/geocode/route.ts` — `label: (row.display_name?.trim() || q).slice(0, 200)`, against the 200-cap in `travelplan/src/lib/validation/locationSchemas.ts`
reason: `String.prototype.slice` counts UTF-16 code units, so a `display_name` with an astral character straddling that boundary yields a label ending in a lone surrogate — not valid UTF-8, surviving `JSON.stringify` as `\udXXX` and rejected on the write, so the user meets a `validation_error` about a place name they picked from a list and never typed. The schema also caps `label` at 200, so the slice cannot simply be dropped. Pre-existing — the same slice guarded the old singular `result` — but Story 6.28 now applies it to as many as five rows per response instead of one, so the exposure is five times what it was. Fix is a code-point-aware truncation (`[...value].slice(0, 200).join("")`) applied wherever the 200-cap is enforced, which is worth doing once across the label paths rather than only here.
status: open

### DW-257: Story 6.16's routing decision, and the standing fair-use hazard on the shared OSRM backend

origin: migrated from legacy ledger ("Note: story 6.16 review decision (2026-08-02)"), 2026-08-08
location: `travelplan/src/lib/routing/dayRouteService.ts` and the `OSRM_BASE_URL` environment variable
reason: The one `decision-needed` finding from the 6.16 code review — walking and cycling route import returning car numbers — was resolved in the same session and was never deferred: the public `router.project-osrm.org` demo host serves a single car graph and ignores the `{profile}` path segment, so each mode now has its own FOSSGIS endpoint (`routed-car` / `routed-bike` / `routed-foot`), overridable via `OSRM_BASE_URL`. Verified live at 29.6 / 9.9 / 4.5 km/h over the same 2.9 km; full detail in the story file under "Decision resolved". Migrated as a closed record so the standing hazard below is not lost with the note that carried it.
status: done 2026-08-02
resolution: Resolved inside the Story 6.16 review session — per-mode FOSSGIS endpoints behind `OSRM_BASE_URL`, verified live.
Standing hazard worth carrying forward: the routing backend is a community service under fair use. It is fine at one request per explicit user action. Anything that routes automatically or in bulk — a background prefill, a per-day batch, a map that re-routes on pan — needs a self-hosted OSRM behind `OSRM_BASE_URL` first.

### DW-258: Story 6.20 partially reduces DW-126: the day error screen now has one in-app route out, but not to its parent trip

origin: migrated from legacy ledger ("Note: story 6.20 partially reduces DW-126 (2026-08-02)"), 2026-08-08
location: `travelplan/src/components/HeaderMenu.tsx` and `travelplan/src/lib/navigation/authMenu.ts`, against DW-126's evidence
reason: DW-126 argues that a non-404 failure on the day screen leaves no in-app route out, and cites `getAuthMenuItems` returning only `logout` for an authenticated user as part of its evidence. That clause stopped being true with story 6.20: the global header menu now carries an "All trips" row on every page, so the day error screen does have one route out. DW-126's substance stands — its target is back to the parent trip (`/trips/{id}`), which the global menu still does not and should not offer — but its severity is lower than when it was written, and story 6.20 applied the analogous fix to `TripTimeline`'s own error branch, which is the model DW-126 asks for.
status: done 2026-08-02
resolution: Recorded as an annotation on DW-126 rather than as work of its own; the open half stays with DW-126.

### DW-259: Nothing in-repo requires `audit-allowlist.json` to be reviewed, and no floor on what a justification has to say

source_spec: `_bmad-output/implementation-artifacts/spec-deps-security-audit-gate.md`
origin: deferred from spec-deps-security-audit-gate review, 2026-08-08
location: `travelplan/audit-allowlist.json` and the absent `.github/CODEOWNERS` (`.github/` currently holds only `workflows/`)
reason: The whole security value of the new audit gate's escape hatch rests on an entry being argued by somebody and read by somebody else, and neither is enforced anywhere. `parseAllowlist` accepts `"justification": "x"` with zero errors — it only checks the field is a non-empty string — and with no CODEOWNERS entry the file can be added to under whatever review the repo's branch protection happens to require, which for a solo repo may be none. The script cannot fix this alone: a minimum length is trivially defeated by lorem ipsum, so the real control is a review requirement on that one path. Worth deciding as a pair: a CODEOWNERS rule (or a required-reviewer branch rule) covering `travelplan/audit-allowlist.json`, plus a decision on whether justifications must carry a tracking reference (`DW-\d+` would fit this repo's ledger convention) that `parseAllowlist` can then check for. Not done in the audit-gate change because CODEOWNERS and branch protection are repo-settings work outside that spec's boundaries, and a length floor alone would be security theatre.
status: open
decision: 2026-08-10 Require a DW reference in every justification — Extend parseAllowlist in scripts/audit-check.mjs to require a /DW-\d+/ reference in every justification, document the requirement in the allowlist's $comment, and cover both the accepting and refusing cases in auditCheckScript.test.ts. Reviewer gating stays with the operator.
decision: 2026-08-09 Add CODEOWNERS entry for audit-allowlist.json plus a required-reviewer branch rule, and require justifications to carry a DW-\d+ tracking reference — Add a .github/CODEOWNERS file with a rule covering travelplan/audit-allowlist.json, enable a required-reviewer branch protection rule for that path, and extend parseAllowlist in scripts/audit-check.mjs to require a DW-\d+ reference somewhere in the justification string.

### DW-260: `npm audit signatures` is a blocking live-network step with no retry, which is the pressure that gets gates weakened

source_spec: `_bmad-output/implementation-artifacts/spec-deps-security-audit-gate.md`
origin: deferred from spec-deps-security-audit-gate review, 2026-08-08
location: `.github/workflows/security-audit.yml` — the `Verify package provenance` step
reason: The provenance step is a live call to the npm registry plus a TUF metadata fetch, and a transient failure of either fails the step and therefore the job, with no retry and nothing distinguishing "the registry was unreachable" from "a tarball does not match what was published". The workflow already reasons about this hazard one step later — the `if: ${{ !cancelled() && ... }}` on the audit step exists precisely so a flaky provenance run cannot skip the vulnerability gate — but nothing reduces the flakiness itself, and a check that reds the build for reasons unrelated to the repo is the kind that eventually gets deleted or made non-blocking by whoever is unblocking a release at the time. Options worth weighing: a bounded retry around the step, or `continue-on-error: true` plus surfacing provenance as its own non-required status check so a supply-chain failure stays visible without gating merges. Left alone in the audit-gate change because that spec deliberately made the step blocking and verified it green (766/766 packages), so changing its failure policy is a judgement call for a human rather than a review fix.
status: open
decision: 2026-08-09 Add a bounded retry around the provenance step — Wrap 'npm audit signatures' in a small retry loop (e.g. 2-3 attempts with backoff) inside the workflow step, keeping it blocking.

### DW-261: CI workflows pin third-party actions to mutable tags, in a repo whose gate is a supply-chain argument

source_spec: `_bmad-output/implementation-artifacts/spec-deps-security-audit-gate.md`
origin: deferred from spec-deps-security-audit-gate follow-up review, 2026-08-08
location: `.github/workflows/security-audit.yml` (`actions/checkout@v5`, `actions/setup-node@v5`) and `.github/workflows/migration-guard.yml` (the same two)
reason: `scripts/audit-check.mjs` takes zero npm dependencies on the explicit reasoning that "a gate that exists to be trustworthy in CI must not be able to fail because of its own supply chain" — and then the runner it executes on is assembled by two third-party actions resolved through mutable refs. `v5` is a tag, not a commit: whoever controls it controls what runs before `npm ci`, and a compromised `setup-node` could put an `npm` shim earlier on `PATH` that prints a clean report, producing a green gate with a plausible-looking log. This is not caused by the audit-gate change — both tags predate it and the same pattern is in `migration-guard.yml` — but the change is what makes the inconsistency matter. Fix is mechanical (pin each `uses:` to a full commit SHA with the tag in a trailing comment) and is worth doing across all workflows at once rather than in the one file this review happened to read. Left out of the audit-gate change because its spec scoped workflow edits to the trigger block and the provenance step.
status: open

### DW-262: `test/auditCheckScript.test.ts` contributes ~20 errors to an already-red `tsc --noEmit`, because it imports an untyped `.mjs`

source_spec: `_bmad-output/implementation-artifacts/spec-deps-security-audit-gate.md`
origin: deferred from spec-deps-security-audit-gate follow-up review, 2026-08-08
location: `travelplan/test/auditCheckScript.test.ts` against `travelplan/scripts/audit-check.mjs`
reason: `npx tsc --noEmit` exits 1 with ~155 errors across 21 files — a pre-existing repo condition, and nothing in CI runs it, so nothing goes red. About 20 of those errors are in the new test file: the exports come from an untyped `.mjs`, so TypeScript infers `evaluate(...)`'s parameter as `{blocking?: never[]; …}` and every `evaluate(...)` → `formatReport(...)` hand-off and `result.suppressed[0].entry.justification` access is a `TS2345`/`TS2339`. The practical consequence is narrow but pointed: the assertions guarding the security gate are among the ones the type system is not checking, so a shape drift between script and test would only ever be caught at runtime. A small `scripts/audit-check.d.mts` declaring the seven exports would clear all of them. Deferred rather than patched because the tsc baseline is broken repo-wide and unenforced, so fixing one file's share of it is a decision about whether the repo intends to get `tsc` green at all — which is the larger question this entry really raises.
status: done 2026-08-09
resolution: already resolved: travelplan/scripts/audit-check.d.mts (added in commit bbdd224, its docblock lines 12-18 explicitly say 'recorded as DW-262, which proposes exactly this fix'); running `npx tsc --noEmit` in travelplan/ now exits with 0 errors repo-wide (previously ~155 errors across 21 files per the entry, including ~20 in test/auditCheckScript.test.ts).

### DW-263: Follow-up review still recommended for dw-deps-security-audit-gate after the damping cap was spent
origin: review-budget-followup
location: n/a
source_spec: `spec-deps-security-audit-gate.md`
severity: low
reason: The follow-up-review damping cap (limits.max_followup_reviews = 1) was spent with the story finalized (status: done, verify green) while the review pass still recommended an independent follow-up. The work was committed by bmad-loop run 20260808-140849-451b; this entry preserves the lingering recommendation for a deliberate later review.
status: done 2026-08-10
resolution: closed by human decision: Subsumed: the review this entry recommends would surface findings already tracked as DW-259, DW-260 and DW-261, and the gate's code is unchanged since d30735b.
decision: 2026-08-10 Close as subsumed by DW-259, DW-260 and DW-261 — Subsumed: the review this entry recommends would surface findings already tracked as DW-259, DW-260 and DW-261, and the gate's code is unchanged since d30735b.

### DW-264: Switching the UI language while a day dialog is open destroys the dialog and everything typed into it

source_spec: `_bmad-output/implementation-artifacts/spec-react-hooks-effect-hygiene.md`
origin: deferred from spec-react-hooks-effect-hygiene follow-up review, 2026-08-08
severity: medium
location: `travelplan/src/components/features/trips/TripDayView.tsx` — `loadDay` (`:788`, deps `[dayId, resolveApiError, t, tripId]`), the effect that calls it (`:1258`), and the `if (loading) return <Skeleton/>` early return (`:2681`)
reason: `I18nProvider` rebuilds its context value on every language change (`src/i18n/provider.tsx:23-36`), so `t` is a new function, so `loadDay` is a new callback, so the effect that depends on it re-fires and calls `setLoading(true)`. The early return then replaces the entire screen with the cold-load skeleton — and all four dialogs are rendered *below* it, inside `{detail && day && (…)}`. A user who toggles the language with the activity dialog open loses the dialog, the text they had typed, their staged photos and documents, with no discard prompt: the exact silent-loss failure the `✕` guard exists to prevent, reached by a control that is not a dismissal. Pre-existing and not caused by the keying change — the reset-cluster version of these dialogs was unmounted by the same early return. It is recorded now because this story's I/O matrix has a "language switch mid-edit" row and both dialogs carry ~15 lines of comment plus a `languageAtOpen` ref defending it: that machinery is correct at the component level and is what the Story 6.30 AC7 suites exercise (they render the dialogs standalone), but nothing downstream of this early return can ever observe it. Fix is to stop `loadDay` from depending on `t` (the only use is the error sentence — read it through a ref, or resolve the message at render), or to keep the previous tree up during a refresh instead of dropping to the skeleton; the second also fixes DW-265 and the anchor-detach in DW-125.
status: open

### DW-265: `TripAccommodationDialog` seeds its form once per mount, but measures dirtiness against the live `day` prop

source_spec: `_bmad-output/implementation-artifacts/spec-react-hooks-effect-hygiene.md`
origin: deferred from spec-react-hooks-effect-hygiene follow-up review, 2026-08-08
severity: low
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` — `useForm({ defaultValues })` (`:437`), the `locationQuery`/`resolvedLocation` lazy initializers (`:410-422`), `openLocationKey` and `stayGuard` (`:1711-1720`)
reason: The seed effect this story deleted listed `day` in its dependencies and re-`reset()` the form whenever the stay data changed underneath an open dialog. Its replacements — `useForm`'s `defaultValues` and two lazy `useState` initializers — run once per mount and never again, while `openLocationKey` still derives the discard guard's baseline from the live `day` prop on every render. A `day` that changes while the dialog is open therefore moves the baseline without moving the form: an untouched form reads dirty and asks to discard on the way out, and a save writes the pre-refresh values back over the newer ones. Not reachable today, and for a reason worth stating rather than assuming: `TripDayView` only replaces `day` through `loadDay()`, which re-enters the loading skeleton and unmounts the dialog outright (DW-264). So this is latent behind that, and fixing DW-264 by keeping the tree up during a refresh would make it live. The comment at `:400-409` was narrowed in this review to say so rather than claim the two cannot drift. Restoring the old effect is not the fix — it reintroduces the mid-edit stomping this story removed; the shape is either to re-key the instance on the stay's identity when it is genuinely a different stay, or to leave the open dialog on its own snapshot and reconcile at save time. That is a product decision about what a refresh should do to an open form, which is why it is here.
status: open
decision: 2026-08-09 Defer -- keep tracked as latent behind DW-264 until that fix actually ships

### DW-266: `TripImportDialog` still carries the reset-on-open cluster the four trip dialogs shed, and is rendered unkeyed

source_spec: `_bmad-output/implementation-artifacts/spec-react-hooks-effect-hygiene.md`
origin: deferred from spec-react-hooks-effect-hygiene follow-up review, 2026-08-08
severity: low
location: `travelplan/src/components/features/trips/TripImportDialog.tsx:117-127` (seven setters in an `if (!open)` branch), mounted at `travelplan/src/components/features/trips/TripsDashboard.tsx:768`
reason: The last instance of the pattern in the codebase. Seven states — `serverError`, `serverIssues`, `conflicts`, `conflictTargetTripId`, `file`, `fileName`, `result` — are cleared by hand in the `!open` branch of the CSRF effect, which is the same hand-maintained list that produced three shipped leaks in the dialogs this story converted, and it is one `useOpenInstanceKey` call plus a `key` away from not existing. It is named in `eslint.config.mjs`'s inventory ("the same anti-pattern the four trip dialogs just shed, and the same fix would apply") but was left untracked, so the note had nowhere to point and nothing would ever close it. Out of scope for this story by its own Never list, which forbade touching the other eight files in the eslint block. The conversion is mechanical and its risk is the reverse of the others': this dialog stages a `File` that can be 100 MB, so a remount per open is the desirable direction, and the one thing to check is that the two-request conflict protocol (DW-91) does not depend on state surviving a close.
status: open

### DW-267: Neither `TripDayTravelSegmentDialog` nor `TripShareDialog` has a close-and-reopen test of its own

source_spec: `_bmad-output/implementation-artifacts/spec-react-hooks-effect-hygiene.md`
origin: deferred from spec-react-hooks-effect-hygiene follow-up review, 2026-08-08
severity: low
location: `travelplan/test/travelSegmentDialog.test.tsx`, `travelplan/test/tripShareDialog.test.tsx`
reason: Both dialogs had their reset-on-open branch deleted outright in this story, so a fresh mount is now the only thing that clears them — and neither suite contains a single `rerender`, an `open={false}`, or a second open. What *is* asserted, as of this review, is that each parent asks for a fresh mount (`tripDayViewLayout.test.tsx` for the segment dialog, `tripTimelineShareInstanceKey.test.tsx` for the share dialog, both proven load-bearing by deleting the key and watching exactly that test fail). What is still unasserted is the other half: that a fresh mount actually produces a clean dialog. For the four dialogs that had shipped leaks the dialog-level halves exist (`tripDayPlanDialog.test.tsx`, `tripAccommodationDialog.test.tsx`); these two never had one because their reset effects were never the subject of a defect. Cheap to add — drive the same `key`-changing rerender those two suites already use, and assert the nine segment field states and the share dialog's collaborator list, banners and invite draft come back empty.
status: open

### DW-268: `prefillRouteOnOpen` has no caller anywhere in the repo, tests included

source_spec: `_bmad-output/implementation-artifacts/spec-react-hooks-effect-hygiene.md`
origin: deferred from spec-react-hooks-effect-hygiene follow-up review, 2026-08-08
severity: low
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:90` (prop), `:246` (default `false`), `:530-537` (the auto-prefill effect it gates)
reason: A `grep` across `src/` and `test/` finds the prop only at its own declaration, its default and the effect that reads it — no production call site, no test. So the auto-import-the-route-on-open effect and the `autoPrefillTriggeredRef` guard beside it are unreachable code with a live dependency on `handleGoogleMapsRoute` and `routeLoading`, and they are dead weight in exactly the file where the reader is trying to work out what runs per open. Pre-existing; surfaced while rewriting the comments above that effect for the mount-per-open change. Deciding between "delete it" and "wire it up" needs whoever knows whether the feature was intended — `TripDayView` never passes it, so if it was meant to fire from the map's route affordance, that wiring was never done.
status: open
decision: 2026-08-09 Delete the prop, its default, the effect, and the ref guard — Remove prefillRouteOnOpen and the auto-prefill effect/ref entirely from TripDayTravelSegmentDialog.tsx as dead code with no known caller.

### DW-269: The new `typecheck` script has no ratchet behind it, so the 164 → 0 result can regrow with every automated check green

source_spec: `_bmad-output/implementation-artifacts/spec-lint-typecheck-and-test-helpers.md`
origin: deferred from spec-lint-typecheck-and-test-helpers follow-up review, 2026-08-08
severity: medium
location: `travelplan/package.json:10` (`"typecheck": "tsc --noEmit"`), `.github/workflows/` (`migration-guard.yml`, `security-audit.yml`)
reason: `npm run typecheck` now exits 0 on a clean tree, but nothing runs it. `grep -rn "npm run" .github/workflows/` yields only `audit:check` and `check:migrations`; there is no lint or typecheck job, and `lint` has never had one either. The stated problem DW-95 and DW-134 both describe is about *enforcement* — "unmeasured and free to grow", "a genuine new type error is indistinguishable from the baseline" — and a script a developer has to remember to run measures nothing the day they forget. The zero is therefore a snapshot, not a floor: the next 20 test files can reintroduce the same 164 errors with every automated check still green, and the person who then wires up the gate faces the same undifferentiated pile this sweep just cleared. Explicitly out of scope for the sweep by its own Never list ("do not add a lint/typecheck GitHub workflow"), which is why it is recorded rather than fixed. The work is one job running `npm run lint && npm run typecheck` on pull requests, and the decision it needs is whether the 79 surviving lint *warnings* stay non-blocking (they should — DW-95's sibling concern) so the job fails only on errors.
status: open

### DW-270: `npm run typecheck` is not hermetic — `tsconfig.json` pulls in `.next` generated types, so the gate checks a different file set depending on whether `next build` has run

source_spec: `_bmad-output/implementation-artifacts/spec-lint-typecheck-and-test-helpers.md`
origin: deferred from spec-lint-typecheck-and-test-helpers follow-up review, 2026-08-08
severity: medium
location: `travelplan/tsconfig.json:26-31` (`include` lists `.next/types/**/*.ts` and `.next/dev/types/**/*.ts`), against `travelplan/package.json:10`
reason: `.next/types/validator.ts` exists in a built tree and not in a fresh clone, so `tsc --noEmit` compiles a strictly larger program after `next build` than before it. That was harmless while nothing invoked `tsc`; now that the gate exists it means the answer depends on the machine's build state in both directions — a Next-generated route-type mismatch can fail the gate on a diff that contains no such change, and a real error inside generated types is invisible on a clean checkout. It also makes the new acceptance criterion ("given a clean tree, `npm run typecheck` exits 0") a claim about one machine rather than about the repository, and it is the kind of difference that shows up first as "green locally, red in CI" once DW-269 is done. Pre-existing: the `include` entries are Next's own scaffolding and were there before this sweep. The fix is a decision, not a patch — either exclude the generated directories from the checked program and let `next build` own them, or make the gate depend on a build so the file set is defined; whoever wires up the CI job should settle it then, because that is where the divergence first costs something.
status: open
decision: 2026-08-09 Exclude .next/types and .next/dev/types from tsconfig's include, let next build own those type errors separately — Edit travelplan/tsconfig.json to drop the two .next include globs so `npm run typecheck` is hermetic on a fresh clone.

### DW-271: `stubFetch`'s generic accepts any `Mock` at all, so a stub whose signature is narrower than `fetch`'s installs without complaint

source_spec: `_bmad-output/implementation-artifacts/spec-lint-typecheck-and-test-helpers.md`
origin: deferred from spec-lint-typecheck-and-test-helpers follow-up review, 2026-08-08
severity: low
location: `travelplan/test/helpers/mockFetch.ts` (`stubFetch = <T extends Mock>(mock: T): T`), against the ~160 install sites it now serves
reason: `T extends Mock` constrains nothing about arguments or return type: `stubFetch(vi.fn(() => 42))` compiles and installs a non-fetch as the global. The concrete gap this leaves open is argument width — `test/tripDayPlanDialog.test.tsx` types 18 stubs as `(input: RequestInfo, init?: RequestInit)`, narrower than the real `RequestInfo | URL`, and the compiler has nothing to say when the boundary widens under them. `<T extends Mock<Parameters<typeof fetch>, Promise<Response>>>` is the constraint that would notice, and it is deferred rather than applied for a concrete reason: it would immediately error at every install site whose stub is typed narrowly or returns the partial `mockFetchResponse` shape, i.e. it fails the zero-error gate this sweep just established, and the fix is to normalise those ~160 signatures first. Latent today, not live: nothing under `src/` hands a `URL` to `fetch` in a path any of those suites drive (`requestUrl` now covers the `Request` member for the suites that branch on the URL — see DW-272).
status: open

### DW-272: ~50 route-aware `fetch` stubs across 18 suites resolve their URL with `String(input)`, which mis-reads a `Request` argument

source_spec: `_bmad-output/implementation-artifacts/spec-lint-typecheck-and-test-helpers.md`
origin: deferred from spec-lint-typecheck-and-test-helpers follow-up review, 2026-08-08
severity: low
location: `travelplan/test/{tripDayViewLayout,tripAccommodationDialog,tripDayPlanDialog,tripTimelineSharing,tripsDashboard,travelSegmentDialog,tripHeroImage,tripShareDialog,tripCreateForm,tripBucketListPanel,dialogCloseAffordance,tripTimelineRoles,tripTimelineShareInstanceKey,authScreens,tripDayMapFullPage,dayRouteService}.test.*` — every `const url = String(input)` outside the four sites this sweep converted
reason: `String(new Request(url))` is `"[object Request]"`, so a stub that branches on `url.includes("/api/…")` falls through to its catch-all and the suite asserts the wrong response with nothing naming the cause. This sweep added `requestUrl` (`test/helpers/mockFetch.ts`) — `input instanceof Request ? input.url : String(input)`, pinned by `test/mockFetch.test.ts` — and applied it at the four sites it touched, but `String(input)` is a pre-existing idiom with ~50 further instances, 33 of them in `tripDayViewLayout.test.tsx` alone. Not reachable today: `grep -rn "new Request(" src/` is empty, so no component under test constructs one. It is worth recording because the day one does — a retry wrapper, a middleware-shaped helper, anything that reshapes a call into a `Request` before dispatch — the whole class of suites goes quietly wrong at once rather than failing at the boundary. The sweep is mechanical: replace `String(input)` with `requestUrl(input)` and add the import.
status: open

### DW-273: `hardcodedColour.test.ts`'s passing case is pinned to a live page shell, so the guard's own unit test can fail for reasons that have nothing to do with the guard

source_spec: `_bmad-output/implementation-artifacts/spec-lint-typecheck-and-test-helpers.md`
origin: deferred from spec-lint-typecheck-and-test-helpers follow-up review, 2026-08-08
severity: low
location: `travelplan/test/hardcodedColour.test.ts` (the `expectNoHardcodedColour` passing case), against `travelplan/test/tripOverviewMapFullPage.test.tsx`
reason: The case asserting that `expectNoHardcodedColour` passes on a clean file reads `src/app/(routes)/trips/[id]/map/page.tsx` — the same file, and the same assertion, that `tripOverviewMapFullPage.test.tsx` already makes. If that shell ever legitimately gains a colour (an inline SVG, a gradient, a themed background written as a literal on purpose), two suites fail, and one of them is nominally testing a regex, so the failure points at the wrong thing. The negative case does not share the problem and should be left alone: it is pinned to `src/theme.ts`, which cannot become colour-free. The fix is a fixture the test writes itself, and it is not a one-liner because `expectNoHardcodedColour` takes a package-relative path by design (the `__dirname` resolution DW-219 introduced), so a `mkdtemp` outside the package is unaddressable — the helper would need to accept an absolute path, or the fixture would have to be written inside the package tree and cleaned up. Both are small; which one is right depends on whether the path being package-relative is a constraint worth keeping, which is why it is recorded rather than guessed.
status: open
decision: 2026-08-09 Keep it package-relative; add a small dedicated colour-free fixture file inside the package tree — Add a fixture file under test/ (not a real page) that the passing case points at instead of the live map page.

### DW-274: `RouteContext` is declared privately in 22 route handlers and exported by none, so the test helper is a 23rd copy the compiler cannot tie to any of them

source_spec: `_bmad-output/implementation-artifacts/spec-lint-typecheck-and-test-helpers.md`
origin: deferred from spec-lint-typecheck-and-test-helpers third review pass, 2026-08-09
severity: medium
location: `travelplan/src/app/api/**/route.ts` — `grep -rn "type RouteContext" src/app/api/` returns 22 hits, `grep -rn "export type RouteContext"` returns 0; against `travelplan/test/helpers/routeContext.ts`
reason: Every handler that takes a dynamic segment re-declares the same `{ params: Promise<{ … }> }` shape locally, and none exports it, so a test can only ever assert a *structurally* compatible hand-written copy — which is what `test/helpers/routeContext.ts` now is. The consequence is already documented inside that helper as a warning it cannot enforce: because the segment keys are optional, `Promise<{ id?: string }>` is assignable to `Promise<{ id?: string; dayId?: string }>`, so handing a trip-level context to one of the four `days/[dayId]/` handlers type-checks and then fails the handler's params schema at runtime, answering 400 from the wrong branch. The helper's docblock tells the reader not to rely on the compiler here; the reason it has to is this duplication. The copies are not even one shape — the two `admin/users/[userId]` handlers carry `userId`, so a "share the type" sweep has to decide per handler rather than mechanically. Pre-existing and out of scope for the sweep, which was constrained to types-only/test-only changes with `src/theme.ts` as the single exception. The work is to export each handler's `RouteContext` (or derive one shared generic over the segment names) and have the test builders take their type from the handler they serve, at which point the mismatch becomes a compile error instead of a documented hazard.
status: open

### DW-275: `scripts/audit-check.d.mts` shadows the implementation for type resolution, so a *signature* change in `audit-check.mjs` cannot be detected

source_spec: `_bmad-output/implementation-artifacts/spec-lint-typecheck-and-test-helpers.md`
origin: deferred from spec-lint-typecheck-and-test-helpers third review pass, 2026-08-09
severity: low
location: `travelplan/scripts/audit-check.d.mts` (all 7 declared exports), against `travelplan/scripts/audit-check.mjs` and `travelplan/tsconfig.json` (`checkJs` off)
reason: The declaration file wins module resolution over the `.mjs`, and `checkJs` is off, so nothing compares the two. Be precise about the size of the hole, because the obvious framing overstates it: a *renamed or deleted* export is caught, because `auditCheckScript.test.ts` imports these names from the `.mjs` at runtime and ESM throws `SyntaxError: The requested module does not provide an export named …`, failing the suite. What is not caught is signature drift — an option renamed inside a bag, a return field's type changed, an argument becoming required. The declaration keeps asserting the old shape, fixtures keep compiling against it, and the tests keep passing while type-checking a contract the script no longer has. This matters more here than it would elsewhere because the file it describes is the security gate whose stated design goal is that it "must not be able to fail because of its own supply chain", and the declaration was added precisely so the gate's runtime code could stay untouched. Not urgent: the script is stable and its tests exercise the real functions, so drift shows up as a behavioural failure eventually. The cheap mitigation is a runtime check in `auditCheckScript.test.ts` asserting arity and the shape of one returned finding against the declared types, which would turn silent drift into a named failure without importing the declaration into the runtime path.
status: open

### DW-276: The site navigation header prints on page 1 of every day sheet, and it is also what caused DW-198's trailing blank page

source_spec: `_bmad-output/implementation-artifacts/spec-print-day-sheet-fixes.md`
origin: deferred from spec-print-day-sheet-fixes second review pass, 2026-08-09
severity: medium
location: `travelplan/src/app/(routes)/layout.tsx:7` and `travelplan/src/components/AppHeader.tsx:53-73`, against `travelplan/src/components/features/trips/TripDayPrintDocument.tsx:176`
reason: The print route has no layout of its own — `find src/app/(routes)/trips -name layout.tsx` returns nothing — so it inherits `RoutesLayout`, which renders `AppHeader` unconditionally. `AppHeader` carries no `print-hide` class and no `@media print` rule; the sheet's own `.print-hide { display: none !important }` is applied only to the back/print buttons in `TripDayPrintPage.tsx:55`. Every printed day sheet therefore opens with the brand bar and the header menu above the itinerary. The same element is the mechanism behind DW-198: `position="static"` puts its 72px Toolbar (`minHeight: 72` plus a 1px border) in normal flow above a Box whose `min-height: 100vh` resolves to one whole page in paginated media, so one page + 73px overflowed onto a blank second sheet. DW-198 was closed by neutralising the Box (`@media print { minHeight: auto }`), which is correct and measured, but it treats the symptom: hiding the header for print would remove the nav furniture *and* the height that caused the overflow. Pre-existing on both counts and out of scope for that spec, which was scoped to the print document and the print route shell. The work is a `print-hide` class (or an `@media print` display rule) on `AppHeader`, verified the same way DW-198 was — by measuring produced page count with `Page.printToPDF({ preferCSSPageSize: true })`, not by reading the CSS — because removing 73px of flow interacts with the `min-height: auto` fix that is now in place.
status: open

### DW-277: The Google Maps route silently drops *placed* stops above the 9-stop cap, so the new missing-location note can print a number smaller than the real omission

source_spec: `_bmad-output/implementation-artifacts/spec-print-day-sheet-fixes.md`
origin: deferred from spec-print-day-sheet-fixes second review pass, 2026-08-09
severity: medium
location: `travelplan/src/components/features/trips/TripDayPrintDocument.tsx` — `buildGoogleMapsUrl` (`GOOGLE_MAPS_MAX_STOPS`, the `step = Math.ceil(mid.length / (MAX - 2))` sampling), against the `print-map-missing` note
reason: `buildGoogleMapsUrl` samples intermediate waypoints away once the ordered points exceed `GOOGLE_MAPS_MAX_STOPS` (9), dropping stops that *do* have coordinates. DW-1's note counts only `map.missingLocations`, so a day with 12 located stops and 2 unplaced ones prints "Route omits 2 stops with no saved location" while the drawn route actually omits roughly five. That is a definite factual claim on paper, wrong in exactly the situation the note exists to protect against, and the reader has nothing to click to find out. Compounding it, the sampling step overshoots: `Math.ceil(mid.length / (MAX - 2))` on 10 intermediate points yields 6 kept stops rather than the 9 the cap allows, so the route is thinned more than the cap requires. Both behaviours pre-date the DW-1 note, and DW-1's ledger text scoped the note to `missingLocations` explicitly, which is why the note was not widened to cover them — folding two unlike omissions behind one count would have made the number less meaningful, not more. The work is to decide what the sheet should say when the route is abbreviated (a second clause, or a widened count with different wording) and to fix the step arithmetic so the cap is used fully.
status: open
decision: 2026-08-09 Add a distinct second clause for route-sampling omissions, leave the missingLocations count as-is, and fix the step arithmetic — Add a separate sentence/testid triggered when ordered.length exceeds GOOGLE_MAPS_MAX_STOPS naming how many stops the drawn route additionally omits, and correct the step formula to use the full 9-stop cap.

### DW-278: A day carrying image documents still emits a trailing blank sheet, and the one-line fix is measured and in hand

source_spec: `_bmad-output/implementation-artifacts/spec-print-day-sheet-fixes.md`
origin: deferred from spec-print-day-sheet-fixes second review pass, 2026-08-09
severity: medium
location: `travelplan/src/components/features/trips/TripDayPrintDocument.tsx` — the sheet wrapper's `padding: "24px 0"` and `.print-document-page`'s measured `height: 245mm`
reason: Measured, not argued: a fixture with 3 image documents printed 5 pages with page 5 carrying zero text and zero drawing operators, identically before and after the DW-198 change — candidate 3 (`min-height: auto` on the print route shell) does not move it. Dropping the sheet wrapper's `padding: "24px 0"` takes the same fixture 5 → 4. It was left unapplied because DW-198's gate was "do not fix more than one candidate unless each removal independently changes the page count", and the padding moves a *different* fixture than the one DW-198 was about; applying both in one pass would have made neither measurement attributable. This is Story 9.2 AC1's territory (no trailing blank page after the document pages) and it interacts with the measured `245mm` constant, whose comment accounts for the container's own 6.3mm bottom padding but not the print shell's `py: 3` — 245 + 11.6 + 12.6 = 269.2mm against a 265mm printable box. Fixing it needs its own measurement pass across document counts and image aspect ratios rather than a padding edit taken on the arithmetic alone, which is why it is recorded rather than folded in.
status: open

### DW-279: An untitled plan item with body text names itself on its card but reads as `—` on the adjacent route line

source_spec: `_bmad-output/implementation-artifacts/spec-print-day-sheet-fixes.md`
origin: deferred from spec-print-day-sheet-fixes second review pass, 2026-08-09
severity: low
location: `travelplan/src/components/features/trips/TripDayPrintDocument.tsx` — `getEntryDisplayName`, against `getPrintEntryLabel` in `travelplan/src/lib/trips/printDocuments.ts:59-66`
reason: `getEntryDisplayName` reads the plan item's *title* only (`entry.item.title?.trim() || null`), while `getPrintEntryLabel` falls through the title to the parsed body text and only then to the positional `Plan item N`. For an item with `title: null` and `contentJson` holding "Visit the market", the card prints "Visit the market" and the travel-segment line one row away prints `— → Hotel` — the sheet names the stop and then claims not to know it, a few millimetres apart. DW-2's new test pins the *empty*-content case, where both labellers legitimately have nothing and dropping the route line is right; the divergence-without-cause case is the one left unexercised. Pre-existing and not touched by that spec, which was explicitly the print surface for DW-1/DW-109/DW-198 plus the one missing test. The work is to decide whether the route line should fall back to body text like the card does (probably yes, truncated) or stay title-only, and to pin whichever is chosen — the three live combinations of `fromName`/`toName` currently have one asserted.
status: open
decision: 2026-08-09 Fall back to truncated body text in getEntryDisplayName, matching the card — Extend getEntryDisplayName to fall through to the parsed body text (truncated) before returning null, mirroring getPrintEntryLabel, and pin the three live fromName/toName combinations that are currently unexercised.

### DW-280: Day view and printed sheet still disagree about a zero-valued `distanceKm`

source_spec: `_bmad-output/implementation-artifacts/spec-print-day-sheet-fixes.md`
origin: deferred from spec-print-day-sheet-fixes second review pass, 2026-08-09
severity: low
location: `travelplan/src/components/features/trips/TripDayView.tsx:1718` against `travelplan/src/components/features/trips/TripDayPrintDocument.tsx` (the travel-segment distance gate)
reason: DW-109 made the two surfaces agree about *which transport modes* may carry a distance, by putting both behind `transportTypeAllowsDistance`. It did not touch the value axis, where they still differ: the day view gates on `typeof distanceKm === "number"` with no magnitude check and would render "0 km", while the sheet keeps `!= null && > 0` and renders nothing. The same stored row therefore reads differently on screen and on paper for a zero-distance car leg. Not reachable through either writer today — `travelSegmentSchemas.ts:32` and `tripImportSchemas.ts:295` both require `.positive()` — so this is legacy rows or direct database writes only, which is why the severity is low. It was out of scope for the DW-109 pass twice over: that spec forbade touching the day view, and the sheet's `> 0` behaviour is pinned by the pre-existing test "does not render '0 km' for zero-distance car segments". The work is to pick one rule (almost certainly the sheet's) and move the day view onto it, updating whatever pins the day view's current behaviour.
status: open

### DW-281: Ten hand-rolled `de-DE`/`en-US` ternaries survive `INTL_LOCALES`, so a third locale would format every date and cost in English

source_spec: `_bmad-output/implementation-artifacts/spec-packet-and-print-localization.md`
origin: deferred from spec-packet-and-print-localization follow-up review pass, 2026-08-09
severity: low
location: `travelplan/src/components/features/trips/TripsDashboard.tsx:149`, `TripTimeline.tsx:164,178,188`, `TripDayView.tsx:718,730`, `TripAccommodationDialog.tsx:1612`, `TripCostOverview.tsx:249,260`, and `travelplan/src/lib/trips/formatCost.ts:17` — against `travelplan/src/i18n/index.ts` `INTL_LOCALES`
reason: DW-230 introduced `INTL_LOCALES` as *the* `Language` → BCP-47 map and then used it at exactly one of eleven sites; the other ten still spell the same rule inline as `language === "de" ? "de-DE" : "en-US"` (verified by grep, seven `Intl.DateTimeFormat` and three `Intl.NumberFormat`). Nothing is wrong on screen today, because the ternary and the map agree for the two languages that exist. The cost is the next locale: adding `fr` to `dictionaries` makes the day print sheet format its date correctly while every trip date, every day date, every accommodation date and every currency amount in the app silently falls back to `en-US`, in ten places no test names — and the ternary is a conditional, so nothing fails to compile or to run. It was correctly out of scope for DW-230, whose boundaries forbade touching formatting it did not own ("Do not reformat `distanceKm`, times, or costs"). The work is to replace the ten ternaries with `INTL_LOCALES[language]` and to add a guard that fails when a `Language` has no entry, so the map is one rule rather than the eleventh spelling of it.
status: open

### DW-282: The same travel segment prints `1 Std. 30 Min.` and displays `1h 30m`, because the day view's German duration keys were never translated

source_spec: `_bmad-output/implementation-artifacts/spec-packet-and-print-localization.md`
origin: deferred from spec-packet-and-print-localization follow-up review pass, 2026-08-09
severity: low
location: `travelplan/src/i18n/de.ts:288-290` (`trips.dayView.ganttHoursMinutes`, `ganttHours`, `ganttMinutes`), consumed at `travelplan/src/components/features/trips/TripDayView.tsx:1646-1651` and `TripTimeline.tsx:264-269`
reason: All three German values are byte-identical to their English twins — `{hours}h {minutes}m`, `{hours}h`, `{minutes}m` — so a German user reading a 90-minute flight sees `1h 30m` in the day view and on the trip timeline. DW-230 translated the printed sheet's equivalent pair to `{hours} Std.` / `{minutes} Min.` and deliberately did not reuse these keys, on the stated ground that a screen bar chart and a printed segment can differ in register (`en.ts:347-349`). That reasoning holds for the two keys *being separate*; it does not describe the current state, which is that one surface is localised and the other is not, and DW-230 leaves the divergence visible on the same day's data. Recorded in that spec's Dev Notes as found-and-not-fixed. This is the same defect class as DW-230 itself, one screen over. The work is to translate the three `trips.dayView.gantt*` values and pin them, deciding at the same time whether the printed and on-screen registers are genuinely meant to differ or whether both should read `Std.`/`Min.`; note `i18nDictionaries.test.ts` has an `it.each` block for keys that are deliberately identical in both languages, so whichever way it goes should land there.
status: open
decision: 2026-08-15 Ratify the split: pin the gantt keys as deliberately identical — Move trips.dayView.ganttHoursMinutes, ganttHours and ganttMinutes into the it.each block in i18nDictionaries.test.ts that lists keys deliberately identical in both languages, so the byte-for-byte match is asserted rather than looking like an untranslated string. Extend the comments at de.ts:288-292 and the English twins to say explicitly that the compact h/m register is the intended German reading for the bar chart, cross-referencing the existing rationale at en.ts:348-350 and de.ts:332-335. Done means a reader of either dictionary can tell the identity is a decision, and the dictionary test fails if someone silently translates them.

### DW-283: `formatDistanceKmInput`'s one-decimal-km rounding silently turns any nonzero `distanceMeters` under ~50m into the display string `"0"`, bypassing the dialog's exact-zero (`=== 0`) no-route guard and showing a prefill-success message with an unsavable value in the field

source_spec: `_bmad-output/implementation-artifacts/spec-routing-zero-distance-detection.md`
origin: migrated from legacy ledger (review-defer bullet, spec-routing-zero-distance-detection.md third review pass), 2026-08-09
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:116-119,512`
reason: `formatDistanceKmInput(distanceMeters) = Math.round((distanceMeters/1000)*10)/10` at `TripDayTravelSegmentDialog.tsx:116-119` — for `distanceMeters: 40`, this evaluates to `"0"`, but the new lone-zero guard at `:512` only checks the raw meters value (`distanceMeters === 0`), which is `false` for 40. The value then reaches `setDistanceKm(formatDistanceKmInput(40))`, writing `"0"` under a `googleMapsPrefillSuccess` message; `validate()`'s `distanceValue <= 0` check catches it only at Save time. Confirmed pre-existing and unrelated to `spec-routing-zero-distance-detection.md`'s changes: under the pre-fix `> 0` guard, `distanceMeters: 40` also satisfied `40 > 0` and reached the identical `setDistanceKm(formatDistanceKmInput(40))` call, so this diff neither introduced nor worsened it. Surfaced incidentally by two independent review passes (Blind Hunter, Edge Case Hunter) during that spec's third review pass, 2026-08-09.
status: open

### DW-284: The N-point `days/[dayId]/route/route.ts` day-route endpoint shares `getDayRouteFromOsrm`/`allPointsNearFirst` with the 2-point travel-segment dialog but has none of the dialog's extra lone-zero mitigation, and `allPointsNearFirst` only anchors proximity to `points[0]` rather than checking all points pairwise

source_spec: `_bmad-output/implementation-artifacts/spec-routing-zero-distance-detection.md`
origin: migrated from legacy ledger (review-defer bullet, spec-routing-zero-distance-detection.md third review pass), 2026-08-09
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/route/route.ts`, `travelplan/src/lib/routing/dayRouteService.ts:184-192,187-189`
reason: `getDayRouteFromOsrm`'s zero-route throw (`dayRouteService.ts:184-192`) only fires when **both** `route.distance` and `route.duration` are exactly `0`; a lone-zero response (e.g. `distance: 0, duration: 45`) between genuinely distant points passes through unflagged. The 2-point dialog has its own separate OR-based guard (`TripDayTravelSegmentDialog.tsx:512`) that catches this for its call site, but `route/route.ts` — the other consumer of the same service function, called with N (2+) waypoints — has no equivalent client-side or server-side mitigation, and `test/tripDayRoute.test.ts` only mocks `getDayRouteFromOsrm` directly rather than exercising a real zero/lone-zero OSRM payload through the endpoint. Separately, `allPointsNearFirst` (`dayRouteService.ts:187-189`) anchors every point to `points[0]` only; for a 3+ waypoint day arranged as e.g. `[Hotel, NearStop1, NearStop2]` where NearStop1 and NearStop2 are each independently within the 50m threshold of Hotel but up to ~100m apart from each other, pairwise proximity is never validated. Both gaps are pre-existing in the shared function and explicitly out of scope for `spec-routing-zero-distance-detection.md`, whose Code Map and Boundaries scoped it to the 2-point dialog path — already flagged as `defer` in that spec's own Review Triage Log (pass 1 and pass 2) but not previously recorded as a ledger entry. Surfaced again, independently, by two review passes (Blind Hunter's coverage-gap and known-but-unmitigated-gap findings; Edge Case Hunter's asymmetric-zero and multi-waypoint findings) during that spec's third review pass, 2026-08-09.
status: open

### DW-285: Editing an existing Ship/Flight segment whose neighbour has since lost its location still renders no standing helper, so the disabled "Plan" button has no on-screen explanation — the same failure mode DW-115 fixed, but only for routable transports

source_spec: `_bmad-output/implementation-artifacts/spec-travel-segment-static-helper-routability.md`
origin: migrated from legacy ledger (review-defer bullet, spec-travel-segment-static-helper-routability.md first review pass), 2026-08-09
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:610-622,465,832`
reason: `staticRouteHelper`'s non-routable arm (`TripDayTravelSegmentDialog.tsx:610-622`) reads `isEditing ? null : googleMapsManualModeHelper`, unconditional on `mapsLink` — byte-identical to the pre-DW-114/DW-115 behaviour, where `isEditing` always short-circuited to `null` regardless of transport type. "Plan" is disabled by `!mapsLink` alone (`:832`) regardless of transport, and `handleGoogleMapsRoute`'s edit-mode `routeHelper` Alert for non-routable transports (`:465`) can only fire from a "Plan" click, so when `mapsLink` is absent the Alert can never fire either — nothing on screen explains the disabled button for this transport slice. Confirmed pre-existing and unchanged by `spec-travel-segment-static-helper-routability.md`: that spec's diff does not touch this branch's condition, only reorders the sibling routable branch. Out of scope for DW-114 (add-mode only) and DW-115 (whose "cheapest correct shape" was scoped to exposing `googleMapsUnavailableHelper`, not `googleMapsManualModeHelper`, in edit mode). Surfaced independently by two review passes (Blind Hunter, Edge Case Hunter) during that spec's first review pass, 2026-08-09. The work is to decide what an edit-mode, non-routable, no-`mapsLink` state should show — likely `googleMapsManualModeHelper`, since "add a location" cannot help a non-routable transport in this state either — and add a test pinning it.
status: open

### DW-286: `googleMapsUnavailableHelper` ("Add a location to both adjacent items") is shown whenever `mapsLink` is falsy, which also covers the case where only one of the two neighbours is missing a location — telling the user to fix an already-correct neighbour

source_spec: `_bmad-output/implementation-artifacts/spec-travel-segment-static-helper-routability.md`
origin: migrated from legacy ledger (review-defer bullet, spec-travel-segment-static-helper-routability.md first review pass), 2026-08-09
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:254,614-616`
reason: `mapsLink` is built from both `fromItem`/`toItem` and is falsy if either is missing a location (`buildGoogleMapsLink`, consumed at `:254`); `staticRouteHelper`'s routable arm (`:614-616`) renders the "both adjacent items" copy for any falsy `mapsLink`, without distinguishing one-missing from both-missing. Pre-existing in add mode since the string was introduced (predates DW-114/DW-115); `spec-travel-segment-static-helper-routability.md` makes the same copy newly reachable in edit mode (that is its intended fix, DW-115) but does not change the copy itself, and its Boundaries explicitly forbid introducing new translation keys/strings, so this was out of scope for that bundle. Surfaced by Blind Hunter during that spec's first review pass, 2026-08-09. The work is to decide whether the string should name which neighbour is missing (would need a new key, or a parameterized one) or stay generic, and update both `en.ts`/`de.ts` and the dialog accordingly if it changes.
status: open
decision: 2026-08-10 Add one-missing and both-missing variants — Add one-missing and both-missing variants of the unavailable-route helper in both dictionaries, selected from which of fromItem and toItem lacks a location, so the sentence names the item the user has to fix. Pin all three states in the travel-segment dialog suite and keep the key-length budget in i18nDictionaries.test.ts satisfied.

### DW-287: The header menu's row list can collapse from four rows to two *while the menu is open*, with no announcement and no pointer or focus management

source_spec: `_bmad-output/implementation-artifacts/spec-dw-header-menu-a11y-and-navigation.md`
origin: incidental to the follow-up review of spec-dw-header-menu-a11y-and-navigation, 2026-08-10
location: `travelplan/src/components/HeaderMenu.tsx` — `handleOpen` sets the anchor and then probes; `fetchCsrfToken`'s `setAuthState(false)` branch
severity: medium
summary: DW-128's revalidation fires *after* the anchor is set, so the menu is already visible when the probe's answer arrives. A signed-in menu (language, All trips, User administration, Sign out) can become a signed-out one (language, Login, Register) under an open popup: a pointer already travelling toward "Sign out" can land on "Register", and a screen-reader user is told nothing at all — the row list simply differs from the one that was announced.
evidence: Reproduced in jsdom during the follow-up review (`headerMenuAccessibility.test.tsx` covers the collapse itself and passes, which is how the timing is known): open on a `probeReporting(false)` stub and the rows swap in place with the menu still mounted and `aria-expanded="true"`. Practically narrow, because the probe normally settles inside MUI's opening transition. Deliberately deferred rather than patched twice now, because every available fix trades against DW-128's own guarantee: closing the menu on collapse contradicts AC4 of `spec-dw-header-menu-a11y-and-navigation` ("the menu offers Login and Register instead of All trips" — the collapsed rows are required to be *visible*), waiting until close restores exactly the dead "All trips" row DW-128 calls "worse than none", and an inline `aria-live` announcement needs new copy in both `en.ts` and `de.ts`, which is a product decision. The keyboard half of this — focus stranded on `<body>` when the focused row was the one unmounted — **was** fixed in that bundle's follow-up review (`variant="menu"` on the `Menu`, pinned by "keeps keyboard focus inside the menu when the rows collapse under it"); what remains is the announcement and the pointer-target swap.
status: open
decision: 2026-08-15 Announce the collapse in-place with an aria-live status, rows stay visible — Add a visually-present aria-live="polite" status element inside the open Menu in HeaderMenu.tsx that renders only when setAuthState(false) fired while the menu was open, carrying a new key in both en.ts and de.ts along the lines of "Your session ended — the menu now offers Login and Register". Keep the collapsed rows visible so AC4 still holds and DW-128's no-dead-row rule is untouched. Pin the announcement in headerMenuAccessibility.test.tsx next to the existing collapse coverage, asserting the live region appears on collapse-under-open and not on a menu that opens already signed out. Done means the row swap is spoken and readable without any guarantee being reversed.

### DW-288: `aria-controls` on every menu trigger in the app points at MUI's Popover root, a `role="presentation"` wrapper, rather than at the `role="menu"` list

source_spec: `_bmad-output/implementation-artifacts/spec-dw-header-menu-a11y-and-navigation.md`
origin: incidental to the follow-up review of spec-dw-header-menu-a11y-and-navigation, 2026-08-10
location: `travelplan/src/components/HeaderMenu.tsx:258`, `travelplan/src/components/LanguageSwitcherMenuItem.tsx:116`, `travelplan/src/components/features/trips/TripDayView.tsx:2102,2853`, `travelplan/src/components/features/admin/AdminUsersList.tsx:816`
severity: low
summary: MUI puts a `Menu`'s `id` on the modal/Popover root, so `aria-controls="header-menu"` resolves to a `<div role="presentation">`, and the `<ul role="menu">` that actually holds the rows carries no `id` at all. Every one of the app's five menu triggers has the same defect; the attribute is inert rather than wrong-pointing, since assistive tech following it finds a presentational container.
evidence: Measured in jsdom during the follow-up review: `document.getElementById("header-menu")` returns `DIV` with `role="presentation"`, `class="MuiPopover-root MuiMenu-root MuiModal-root …"`, while `getByRole("menu")` returns a `UL` whose `id` is `null`. The correct target is a list id supplied through `slotProps.list` — a two-line change per site. Deferred twice rather than patched, for the same reason both times: `spec-dw-header-menu-a11y-and-navigation`'s Boundaries forbid touching `TripDayView.tsx` and `AdminUsersList.tsx`, and fixing only the header menu re-creates precisely the divergence DW-97 and DW-140 were filed about. It wants one change across all five triggers. Note what *is* already correct and should not be re-litigated: `aria-haspopup="menu"` and `aria-expanded` carry the announcement DW-97/DW-140 asked for, and each list now has an accessible name via `slotProps.list: { "aria-labelledby": … }`, so the popup is named even while `aria-controls` is inert.
status: open

### DW-289: A header menu collapsed by the auth probe stays collapsed across every soft navigation inside the `(routes)` group

source_spec: `_bmad-output/implementation-artifacts/spec-dw-header-menu-a11y-and-navigation.md`
origin: incidental to the follow-up review of spec-dw-header-menu-a11y-and-navigation, 2026-08-10
location: `travelplan/src/components/HeaderMenu.tsx` — the `useEffect` re-syncing `authState` from the `isAuthenticated` prop, against `AppHeader` in the `(routes)` layout
severity: low
summary: `authState` is restored from the `isAuthenticated` prop by an effect keyed on that prop. `AppHeader` is a server component in the `(routes)` layout, which App Router keeps mounted across a soft navigation inside the group, so the prop never changes and the effect never re-fires. Once the probe has flipped the menu to Login/Register it stays that way until a document load or leaving the route group.
severity_note: Correct in the case DW-128 targets — the session really is gone, and the collapse is the point. The residual window is a session restored in another tab, where this tab keeps offering Login until the next full load.
evidence: Established by reading the layout/mount structure during the bundle's first review pass and re-confirmed in the follow-up: the one-direction rule (`false` only, never back to `true`) is a stated Boundary of `spec-dw-header-menu-a11y-and-navigation`, so nothing in that bundle could close this. The code comment at the `setAuthState(false)` site names the recovery paths accurately. Fixing it would mean either a cross-tab signal (`BroadcastChannel`/`storage` event) or letting the probe promote as well as demote — the latter explicitly forbidden by that spec, and a design decision either way.
status: done 2026-08-15
resolution: closed by human decision: Low severity, narrow to a second-tab sign-in, recovers on the next full load, and the behaviour is already documented at the setAuthState(false) site.
decision: 2026-08-15 Accept the documented recovery paths and close — Low severity, narrow to a second-tab sign-in, recovers on the next full load, and the behaviour is already documented at the setAuthState(false) site.

### DW-290: The `{ "&&": { minHeight: 44 } }` row floor overrides MUI's unconditional `minHeight: 48`, so menu rows are 4px *shorter* on phones than before the fix

source_spec: `_bmad-output/implementation-artifacts/spec-dw-header-menu-a11y-and-navigation.md`
origin: incidental to the follow-up review of spec-dw-header-menu-a11y-and-navigation, 2026-08-10
location: `travelplan/src/components/HeaderMenu.tsx` (`HEADER_MENU_ITEM_SX`), `travelplan/src/components/LanguageSwitcherMenuItem.tsx` (`LANGUAGE_MENU_ITEM_SX`), `travelplan/src/components/features/trips/TripDayView.tsx` (`DAY_MENU_ITEM_SX`), `travelplan/src/components/features/admin/AdminUsersList.tsx` (`ROW_MENU_ITEM_SX`)
severity: low
summary: `node_modules/@mui/material/MenuItem/MenuItem.js` sets `minHeight: 48` *unconditionally* and resets it to `auto` only inside `breakpoints.up('sm')`. The doubled selector sits at (0,2,0) and therefore beats **both** — which is the intended win above `sm` (DW-180) but also an unintended override below it. Every menu row that adopts the pattern goes from 48px to exactly 44px on phone widths. 44px still clears the app's stated target floor, so nothing is non-compliant; the point is that the constant behaves as a fixed height rather than as a floor, in the direction of smaller.
evidence: Measured in jsdom during the follow-up review — `getComputedStyle(row).minHeight` is `44px` with no media queries evaluated, i.e. the sub-`sm` cascade. DW-180's own text records the pre-change header rows as "**48px at 390x844** and 32.3px at 747x925", so the 390px reading was already above target and the fix reduces it. Not patched in `spec-dw-header-menu-a11y-and-navigation`: the `{ "&&": { minHeight: 44 } }` form is mandated verbatim by that spec's Boundaries, `DAY_MENU_ITEM_SX` and `ROW_MENU_ITEM_SX` are explicitly out of its scope, and diverging in one of the four sites is worse than the 4px. The work is one decision for all four: scope the rule to `breakpoints.up('sm')` so MUI's 48 survives below it, or declare 48 and let the doubled selector carry that number instead — either gives floor semantics rather than fixed-height semantics.
status: open

### DW-291: DW-180's owed above-600px browser measurement is still owed for the header and language menus

source_spec: `_bmad-output/implementation-artifacts/spec-dw-header-menu-a11y-and-navigation.md`
origin: incidental to the follow-up review of spec-dw-header-menu-a11y-and-navigation, 2026-08-10
location: `travelplan/test/headerMenuAccessibility.test.tsx` (the DW-180 describe block) — the measurement targets are the header menu and the language submenu at ≥747px
severity: low
summary: DW-180 asks for "the `&&` form in both places, **plus a measurement above 600px** rather than below it, because below the breakpoint the bug is invisible". The `&&` form shipped and is pinned, but the measurement did not: jsdom evaluates no media queries and performs no layout, so the suite proves the floor is *declared* above the specificity of MUI's `sm` reset — the mechanism — and cannot produce a box height at 747px.
evidence: The suite's own docstring states the limit ("The 32.3px measurement above 600px that the ledger records as owed is still owed; it cannot be discharged from here"), and its describe block was deliberately renamed from "hold the 44px floor above sm" to "declare … at a specificity that survives sm" during the bundle's first review pass for exactly this reason. Recorded as its own entry because DW-180 is now closed and this half of its stated fix would otherwise disappear with it — the original bug shipped twice precisely because it was verified only below the breakpoint. The work is a browser pass at ≥747px on the header menu and the language submenu, reading computed row heights. Note the interaction with DW-290: if that decision changes the constant, this measurement should be taken against whatever it becomes.
status: open

### DW-292: Nothing guards the two surviving per-site focus rings against drifting from the theme's

source_spec: `_bmad-output/implementation-artifacts/spec-dw-icon-button-focus-ring.md`
origin: incidental to the follow-up review of spec-dw-icon-button-focus-ring, 2026-08-10
location: `travelplan/src/components/features/admin/AdminUsersList.tsx` (`ROW_ICON_BUTTON_SX`, 3 buttons), `travelplan/src/components/features/trips/TripBucketListPanel.tsx` (`rowActionButtonSx`, 2 buttons)
severity: medium
summary: DW-65 / DW-154 moved the icon-button focus ring into `theme.ts`, which makes both of DW-50's per-site rings exact duplicates of it — stated through two *different* selectors (`.Mui-focusVisible` vs `:focus-visible`) and both spelled as literals rather than derived from the theme. Because `sx` outranks `styleOverrides`, editing the ring's colour, width or offset in `theme.ts` silently leaves these five rows on the old value instead of moving them, and no test anywhere fails.
evidence: `theme.test.tsx`'s new drift test compares `MuiIconButton` to `MuiButton` and never looks at either `sx` constant; `iconButtonFocusRing.test.tsx` renders neither component; `tripBucketListPanel.test.tsx:206` asserts the row outline against a hardcoded literal, so it stays green when the theme moves. The sweep left both constants deliberately — removing DW-50's row treatment is its own decision and was out of that bundle's stated intent — and added comments at both sites warning about exactly this, but a comment is not a guard. The work is one decision for both: delete the redundant ring halves and let the theme supply them, or derive each `sx` value from `theme.components.MuiIconButton.styleOverrides.root` so an edit cannot diverge. Note `rowActionButtonSx`'s `:focus-visible` form is also a different predicate from MUI's `Mui-focusVisible` class, so the two are not guaranteed to fire under identical conditions.
status: open

### DW-293: `Radio` has no visible focus indicator at all — DW-65's defect, one component over

source_spec: `_bmad-output/implementation-artifacts/spec-dw-icon-button-focus-ring.md`
origin: incidental to the follow-up review of spec-dw-icon-button-focus-ring, 2026-08-10
location: `travelplan/src/components/features/trips/TripDayPlanDialog.tsx:2451` and `travelplan/src/components/features/trips/TripAccommodationDialog.tsx:2009` — the payment-mode radios; the fix belongs in `travelplan/src/theme.ts`
severity: medium
summary: `Radio` extends `SwitchBase` extends `ButtonBase`, so MUI's `outline: 0` stands, and it is not an `IconButton`, so DW-65's new `MuiIconButton` override does not reach it. Measured under this app's theme, a `Radio` with `Mui-focusVisible` applied changes nothing: no outline, no background, no box-shadow. That is the same unconditional-visible-focus violation against EXPERIENCE.md:107 that DW-65 was filed for, on live production controls, and it is recorded nowhere.
evidence: Probed in jsdom during the follow-up review against the real theme — `.MuiRadio-root` reads `{outline: "0px", backgroundColor: "rgba(0, 0, 0, 0)", boxShadow: ""}` both before and after the class is applied. `grep -in "MuiRadio" _bmad-output/implementation-artifacts/deferred-work.md` returns nothing and `grep -n "^    Mui" travelplan/src/theme.ts` shows no `MuiRadio` block. The same probe found `Checkbox` and `Tab` equally inert (`MuiMenuItem` is fine — it takes MUI's default `rgba(0,0,0,0.12)` focus background), so the honest scope is "the `ButtonBase` descendants the icon-button sweep deliberately did not touch", with `Radio` the one that is live on two dialogs today. Out of DW-65's bundle by its stated Boundaries, which scoped the override to `MuiIconButton` precisely to avoid restyling these four families as a side effect — so this is the follow-up that decision implies, not a regression from it.
status: open

### DW-294: The new focus ring draws a 48px outline around a 24px disc on both bucket-list add controls

source_spec: `_bmad-output/implementation-artifacts/spec-dw-icon-button-focus-ring.md`
origin: incidental to the follow-up review of spec-dw-icon-button-focus-ring, 2026-08-10
location: `travelplan/src/components/features/trips/TripBucketListPanel.tsx:690` and `travelplan/src/components/features/trips/TripDayBucketListPanel.tsx:103-127`
severity: medium
summary: Both controls declare a 44×44 `IconButton` whose only visible affordance is a 24×24 `.bucket-add-circle`. The theme ring resolves at the 44px box plus its 2px offset, so a keyboard user now sees a 48px outline floating roughly 12px clear of the disc it belongs to. Correct as a hit-area indicator and defensible, but it is an unreviewed visual decision on two controls that previously showed nothing at all, and the alternative — ringing the inner disc — is a design call DW-65's bundle had no mandate to make.
evidence: The two components size the button and the glyph independently; every control `iconButtonFocusRing.test.tsx` asserts on has glyph ≈ box, so the ratio is untested and was not seen during the sweep. DESIGN.md:272 specifies `icon-button` as a 44×44 square, which these satisfy as a target but not as a visible shape. The work is a design decision for both sites at once — accept the hit-area ring as the app's convention and say so in DESIGN.md, or give these two a `borderRadius`/inner-element ring — and it wants the browser pass DW-296 tracks, since the judgement is "does this read as sloppy", which jsdom cannot answer.
status: open
decision: 2026-08-15 Bless the hit-area ring as the convention and write it into DESIGN.md — Add a sentence to the icon-button entry in DESIGN.md stating that the focus ring always resolves on the 44x44 target, including where the visible glyph or disc is smaller, because the ring's job is to show what is clickable rather than to trace the artwork. Leave both bucket-list components' code unchanged. Add a case to iconButtonFocusRing.test.tsx covering one small-glyph control so the convention is pinned rather than incidental, and reference the DESIGN.md line in that test's comment. Done means the two controls are compliant by rule instead of by accident, and the next small-glyph icon button has an answer to follow.

### DW-295: `TripDayPlanDialog` cannot be mounted under real MUI, so the app's one destructive icon-only control has no rendered focus guard

source_spec: `_bmad-output/implementation-artifacts/spec-dw-icon-button-focus-ring.md`
origin: incidental to the follow-up review of spec-dw-icon-button-focus-ring, 2026-08-10
location: `travelplan/src/components/features/trips/TripDayPlanDialog.tsx` (the `plan-delete-action` trash glyph, ~`:2020`); harness side, `travelplan/test/tripDayPlanDialog.test.tsx`
severity: low
summary: DW-65 deleted this button's per-site `&.Mui-focusVisible` block on the strength of the theme now supplying it, and nothing renders the button to prove that. The blocker is the harness, which is the more general gap: `tripDayPlanDialog.test.tsx` mocks `@mui/material` wholesale, so any computed style measured there is the mock's, and mounting the real dialog elsewhere hangs indefinitely because it pulls Leaflet in through a dynamic import that every existing harness stubs the whole dialog out to avoid.
evidence: Attempted during the bundle's first review pass and withdrawn — the render never settles, and a hanging test is worse than the gap, so the finding was reclassified rather than left as a silent patch. Consequence today is bounded: the ring arrives from the theme and `theme.test.tsx` plus `iconButtonFocusRing.test.tsx` pin the theme rule itself, so what is unguarded is specifically a future local `sx` on this button silently removing its ring — on the one destructive icon-only control in the app. The work is the harness, not the assertion: make the dialog mountable under real MUI (stub the Leaflet dynamic import at the module boundary rather than stubbing the dialog), after which this and any other computed-style claim about it becomes a two-line test.
status: open

### DW-296: The browser pass DW-65's fix owes is owed and is filed nowhere

source_spec: `_bmad-output/implementation-artifacts/spec-dw-icon-button-focus-ring.md`
origin: incidental to the follow-up review of spec-dw-icon-button-focus-ring, 2026-08-10
location: `travelplan/test/iconButtonFocusRing.test.tsx` (the suite docstring states the limit) — the measurement targets are the header hamburger, one day-hero chevron and one bucket-list add control
severity: low
summary: Every assertion closing DW-65 and DW-154 substitutes the `Mui-focusVisible` class by hand, because jsdom implements no `:focus-visible`. So the suite proves the *cascade* resolves correctly given the class — which is where the bug lived — and cannot prove the browser applies the class at the right moment, nor that the resulting ring is legible on the near-white app bar and on a hero photo. The spec records the pass as owed and the suite says so twice; no ledger entry, task or skip marker carries it, so it disappears with the closed entries.
evidence: `iconButtonFocusRing.test.tsx`'s docstring: "**jsdom cannot match `:focus-visible`**, so nothing here tabs", and again that a manual pass "is owed regardless". Note DW-65's own original evidence was gathered empirically in a browser against a real DB on an isolated port, and the closure is jsdom-only. There is a second, sharper reason the pass is owed: the on-photo white ring wins by emotion's *insertion order* of two separate `<style>` elements carrying the identical selector (measured against MUI 7.3.11 during this review), and the tests run under `renderWithProviders`'s bare `ThemeProvider` while production also wraps `AppRouterCacheProvider` and `CssBaseline` — so a cache option in `src/app/theme-registry.tsx` could invert the ring on six on-photo controls in the browser while every assertion stays green. The work is one tabbing pass over the three targets, ideally taken together with DW-294's ratio judgement.
status: open

### DW-297: The header hamburger is a 32×32 hit area, below the 44px floor DESIGN.md gives `icon-button`

source_spec: `_bmad-output/implementation-artifacts/spec-dw-icon-button-focus-ring.md`
origin: incidental to the follow-up review of spec-dw-icon-button-focus-ring, 2026-08-10
location: `travelplan/src/components/HeaderMenu.tsx:270-278` — the `aria-label="Open menu"` trigger
severity: low
summary: The trigger sets `width: 32, height: 32, padding: 0` in its own `sx`, overriding its `size="large"`. EXPERIENCE.md:109 states "Touch targets ≥ 44×44px (epics.md Additional Requirements)" and DESIGN.md:272 specifies `icon-button` as a 44×44 square, so the app's global navigation affordance is the one control that misses the floor by the widest margin. Pre-existing and untracked: DW-97 and DW-140 both cover this button but are ARIA-only, and no entry covers its geometry.
evidence: Named explicitly as out of scope by the DW-65 bundle's Boundaries ("Do not fix the unrelated defects visible in the same files — the header hamburger's 32×32 hit area is below the 44px floor and is not this bundle's"), which is correct scoping but leaves the defect recorded only in a spec that is now closed. Surfaced again by this change, which put a focus ring on the control and had its dimensions in hand — `iconButtonFocusRing.test.tsx`'s docstring notes "a 32px box" as a neutral aside. `grep -in "hamburger" deferred-work.md` returns only DW-140. The work is small and localised but is a visual change to the app bar, so it wants a deliberate decision on how the 44px box is absorbed (padding vs. a larger visible glyph) rather than a bare number swap.
status: open

### DW-298: `toTripMemberRole` keeps the fail-open default arm its sibling just had reversed, on the grant path

source_spec: `_bmad-output/implementation-artifacts/spec-dw-access-role-fail-closed.md`
origin: incidental to the follow-up review of spec-dw-access-role-fail-closed, 2026-08-11
location: `travelplan/src/lib/repositories/tripRepo.ts:576`, called at `:3009` and `:3065`
severity: low
summary: `const toTripMemberRole = (role: "viewer" | "contributor") => (role === "viewer" ? "VIEWER" : "CONTRIBUTOR")` — anything the function does not recognise becomes the *more* privileged database role. It is the exact mirror image of `mapTripMemberRole`, which this change moved to `tripAccessRole.ts` and flipped to `role === "CONTRIBUTOR" ? "contributor" : "viewer"` precisely so least privilege sits in the default arm. The sibling three lines below was left untouched and unmentioned, and it sits on the *write* side: both call sites grant or change a membership.
evidence: The change's own docstring at `tripAccessRole.ts:42-50` argues the default arm is load-bearing "for a row holding a value outside the union", and `tripAccessRole.test.ts` pins that arm with a cast. `toTripMemberRole` is unreachable with an out-of-union value today because the members route validates with zod — but that is the same "only reachable by a cast" standard the change rejected when it rewrote `canTripAccessRoleRead`. Not this story's problem: the function is pre-existing, was not modified, and the spec's Never explicitly fenced `mapTripMemberRole`'s signature without mentioning its inverse. The work is one arm flip plus a unit test alongside the existing `mapTripMemberRole` cases; the pairing is what makes it worth doing, since two adjacent functions now disagree about which direction is safe.
status: open

### DW-299: The trip write rule is spelled out ~26 times as a Prisma filter that `deriveTripAccessRole` cannot reach

source_spec: `_bmad-output/implementation-artifacts/spec-dw-access-role-fail-closed.md`
origin: incidental to the follow-up review of spec-dw-access-role-fail-closed, 2026-08-11
location: `travelplan/src/lib/repositories/` — `accommodationRepo.ts` (5), `dayPlanItemRepo.ts` (5), `bucketListRepo.ts` (4), `tripRepo.ts` (8), `travelSegmentRepo.ts` (3)
severity: medium
summary: `OR: [{ userId }, { members: { some: { userId, role: "CONTRIBUTOR" } } }]` and its read-side variant appear ~26 times across five repositories. These filters are what actually enforce the mutations — they decide, in SQL, whether a row is writable — and none of them route through `canTripAccessRoleWrite` or `deriveTripAccessRole`. Adding a fourth role means finding and editing all 26 by hand with no compiler signal, which is the same class of defect DW-239/DW-243 were opened for, one layer down.
evidence: `grep -rna "members: { some: { userId" src/` returns 26 hits. This change consolidated the three in-memory derivations that were easy to reach (`listTripsForUser`, `getTripWithDaysForUser`, `getTripAccessForUser`) and its comments describe the class of defect as closed — `tripAccessRole.ts:32-40` calls `deriveTripAccessRole` "the one derivation of 'what may this user do with this trip?'", which is true only of the three reads it names. Correctly out of this story's scope: the spec's Code Map covers two repository functions and three components, and rewriting 26 query filters is a different change with a different risk profile. The work wants shared `Prisma.TripWhereInput` builders (`tripReadableBy(userId)` / `tripWritableBy(userId)`) so the rule has one spelling, and it is worth sizing before starting — several of the 26 are nested at different depths.
status: open

### DW-300: `TripEditDialog`'s `as TripDetail` cast lets a structurally incomplete trip reach `TripTimeline`'s state

source_spec: `_bmad-output/implementation-artifacts/spec-dw-access-role-fail-closed.md`
origin: incidental to the follow-up review of spec-dw-access-role-fail-closed, 2026-08-11
location: `travelplan/src/components/features/trips/TripEditDialog.tsx:27-59` (its own `TripDetail`), consumed at `travelplan/src/components/features/trips/TripTimeline.tsx:420` (`handleUpdated`)
severity: medium
summary: The dialog exports a `TripDetail` whose `TripSummary` has no `accessRole` and whose `TripDay` has no `dayPlanItems`, `travelSegments`, `imageUrl` or `note`. `handleUpdated` casts it to the timeline's far wider `TripDetail` and hands it to `setDetail`, so every field the dialog's type omits is asserted into existence. This change discovered the hole through `accessRole` — an absent role now means "no access", so the cast would have stripped an owner's Edit/Delete/Share/Export the instant her own save succeeded — and patched that one field by carrying it across. The cast, and every other field it covers, survives.
evidence: `TripTimeline.tsx:410-421` documents the cast as the known cause and then works around it in the same comment. The dialog is safe in practice only because the PATCH response happens to carry more than its type promises; nothing checks that, and the next field to become load-bearing reproduces DW-243 identically and just as silently. Not this story's problem — the cast predates it and the spec scoped the client work to the two role flags. The work is to widen the dialog's exported types to the shape the PATCH route actually returns (or have it emit a narrow "trip fields changed" event instead of a whole `TripDetail`) and delete both the cast and the carry-over it forced.
status: open

### DW-301: `TripShareDialog` re-declares the full access-role union now that one importable definition exists

source_spec: `_bmad-output/implementation-artifacts/spec-dw-access-role-fail-closed.md`
origin: incidental to the follow-up review of spec-dw-access-role-fail-closed, 2026-08-11
location: `travelplan/src/components/features/trips/TripShareDialog.tsx:48` (`RoleBadgeVariant`), and `:32`/`:44` (`role: "viewer" | "contributor"`)
severity: low
summary: `type RoleBadgeVariant = "owner" | "viewer" | "contributor"` is `TripAccessRole` written out verbatim, and two member-role fields restate `Exclude<TripAccessRole, "owner">`. This change created `@/lib/auth/tripAccessRole` specifically so a client component could name the union without dragging `prisma` into the bundle, and moved `TripTimeline`, `TripDayView` and `TripsDashboard` onto it — `TripShareDialog` is the fourth trip component and was not in the Code Map, so it still holds its own copy.
evidence: `grep -na '"owner"\|"viewer"\|"contributor"' src/components/features/trips/TripShareDialog.tsx` shows the three declarations plus a `role === "contributor" ? … : "viewer"` narrowing at `:411`. Genuinely arguable rather than clear-cut, which is why it is deferred rather than patched: `RoleBadgeVariant` is a *display* type that happens to share its members, and collapsing it onto `TripAccessRole` couples a badge palette to an authorization union — a fourth role would then be required to have a badge. The decision is which of the two it is; if it is the union, the change is an import and a delete, and it should take `:32`/`:44` with it.
status: open

### DW-302: A third trip's upload URL survives an overwrite import uncounted and unwarned

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/lib/repositories/tripRepo.ts` — the overwrite branch's `dropForeignUploadUrls: false`, and `dropReplacedUploadUrl`
severity: medium
summary: Story 8.4 closed DW-88 on the create-new path only, because DW-88's recorded decision is scoped to create-new. `dropReplacedUploadUrl` nulls only URLs naming the **target** trip, so an overwrite import of a backup whose day `imageUrl` or `heroImageUrl` names some *third* trip restores it verbatim, with `droppedImageCount: 0` and no warning. The harm is the same one DW-88 describes — a row pointing into a directory this trip does not own, which breaks the moment that trip is deleted or overwrite-imported — reached through the other strategy.
evidence: Read at HEAD after Story 8.4. The story's own I/O matrix specifies "Overwrite import, foreign v1 URL → Unchanged", so this is a knowingly partial fix rather than a defect introduced by it; deferred because widening the rule to overwrite is the product call DW-88's decision deliberately did not make, and `test/tripRepo.test.ts:2333` currently pins the verbatim behaviour on that path.
status: open
decision: 2026-08-15 Extend the foreign-URL rule to the overwrite path — Set dropForeignUploadUrls: true on the overwrite branch at tripRepo.ts:2878 so isForeignTripUploadUrl runs there as it does for create-new, and extend the droppedImageCount and warning accounting to that path with the same not-counted-when-replaced-by-real-bytes rule used at :2322-2329. Rewrite the overwrite pin at test/tripRepo.test.ts:2333 to assert the URL is nulled and counted, and add a case for a hero image URL naming a third trip. Amend spec-8-4's I/O matrix row at line 54 and AC7, and Story 2.32's AC2, so the frozen contract states the new rule rather than being contradicted by the code. Done means neither strategy can restore a row pointing into a directory the trip does not own, and every spec that pinned the old behaviour names the reversal.

### DW-303: An overwrite import deletes a day image and reports nothing, while create-new reports the same loss

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/lib/repositories/tripRepo.ts` — `dropReplacedUploadUrl` and the `droppedImageCount` accounting
severity: low
summary: On overwrite, a v1 day `imageUrl` naming the target trip is nulled by `dropReplacedUploadUrl` **and** its file is genuinely deleted by the stash-then-discard phase. That is an image the user loses, and it produces neither a count nor a warning, because `droppedImageCount` increments only under the create-new rule. The same user restoring the same file as a new trip is told "Dropped N images…". Same loss, two reporting behaviours.
evidence: Pre-existing since DW-85's resolution narrowed the nulling to overwrite; Story 8.4 did not change it, but made the asymmetry visible by giving create-new a count and a warning. Fixing it means counting the overwrite nulls too, which is a one-line accounting change but needs a decision about whether "dropped" should cover an image the import legitimately replaced.
status: open
decision: 2026-08-15 Report replaced-and-deleted images under their own named counter — Add a second counter alongside droppedImageCount in tripRepo.ts — incremented where dropReplacedUploadUrl nulls a day imageUrl (:2322) and a heroImageUrl (:2843) on the overwrite path — leaving droppedImageCount's meaning and AC6 untouched. Surface it in the import result and give it its own warning string in en.ts and de.ts that is true for an image the import replaced and whose file it deleted, rather than reusing the refused-to-restore wording. Update the overwrite tests in test/tripRepo.test.ts to assert the new count and that droppedImageCount stays 0 there. Done means both import strategies tell the user about the same loss without either count changing what it already meant.

### DW-304: A killed test run leaves a migration lock that fails a whole worker's suite with a misleading timeout

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the implementation of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/test/setup.ts:57-73` (`acquireMigrationLock`, `prisma/test-migrate-<workerId>.lock`)
severity: medium
summary: The per-worker migration lock file has no staleness check. A `npm test` run killed by a signal leaves `prisma/test-migrate-<n>.lock` behind, and every subsequent run stalls 15 s on that worker and then fails its entire test file with `Timed out waiting for Prisma migration lock` — reported as a genuine test failure, with nothing pointing at a stale file as the cause.
evidence: Hit during this story's verification: a SIGTERM'd run left `test-migrate-34.lock`, which failed `tripDayMapPanel.test.tsx` on three consecutive runs until the file was removed by hand. The fix is the same mtime staleness check Story 8.4 added to `acquireTripImportLock` in `importPhotos.ts`, which is now a working in-repo precedent.
status: open

### DW-305: The hero-image route's rollback deletes every photo and document in the whole trip

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/app/api/trips/[id]/hero-image/route.ts:122` (`fs.rm(uploadDir, { recursive: true, force: true })`, where `uploadDir = getTripUploadDir(tripId)` at `:109`)
severity: high
summary: This is DW-194 one level broader. When `updateTripHeroImageForUser` returns `null`, the `POST` handler rolls back by recursively removing `getTripUploadDir(tripId)` — the **entire trip** upload tree: every day image, every stay and activity photo, and every Story 9.1 document, across every day of the trip. No row is touched, so every chip and strip keeps rendering and every one of them 404s, and an export can only emit "Skipped document whose file is missing on disk". The blast radius is strictly larger than the day-image defect Story 8.4 was written to close.
evidence: Read at HEAD. Story 8.4 generalised exactly this fix into `travelplan/src/lib/trips/mediaCleanup.ts` ("one file, never a tree") and applied it to five routes, but its spec excluded this sixth one on the stated grounds that it "owns a flat file, not a tree" — which is wrong, as `:109` shows. The fix is mechanical and already has its instrument: call `removeManagedMediaFile({ storedUrl: heroImageUrl, allowedDir: uploadDir, context: "hero image upload rollback" })` in place of the `fs.rm`, exactly as the day-image `POST` rollback now does. Reachable only through the narrow window where the trip row stops satisfying the writer clause between the route gate and the update, i.e. the same window DW-245 records for the day route — rare, but the cost per occurrence is the trip's entire media library.
status: done 2026-08-12
resolution: resolved by story 8-6-the-sixth-route-story-8-4-left-out — the `fs.rm(uploadDir, { recursive: true, force: true })` at `hero-image/route.ts` is now `removeManagedMediaFile({ storedUrl: heroImageUrl, allowedDir: uploadDir, context: "hero image upload rollback" })`, the sixth call site of Story 8.4's helper, pinned by `travelplan/test/tripHeroImageRollback.test.ts` (sibling survival byte-identical, `ENOENT` silent, `EACCES` logged), all three cases observed failing against the recursive removal first. Story 8.4's spec was corrected where it recorded the false "owns a flat file, not a tree" premise.

### DW-306: A trip import is not serialised against deletion of the trip it is writing

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/app/api/trips/[id]/route.ts` (`DELETE`, `fs.rm(getTripUploadDir(tripId), { recursive: true, force: true })`) against `travelplan/src/lib/trips/importPhotos.ts` (`acquireTripImportLock`) and `tripRepo.ts`'s post-commit disk phase
severity: medium
summary: Story 8.4 closed DW-86 by serialising imports against each other, but the other writer over a trip's upload directory — trip deletion — never consults the sentinel. An owner who starts an overwrite import of a large backup and then deletes the trip has the rows and the directory removed while `writeImportedPhotos` is still running; the import then finishes writing files into a recreated directory that no row references. The result is permanent orphans, invisible to the export (which walks rows) and to the serve route.
evidence: DW-86's stated cause is "nothing serializes imports against a trip id"; the lock addressed the import-vs-import case only, which is what its recorded decision asked for. Read at HEAD after Story 8.4: the `DELETE` handler takes no lock and makes no check. The fix is either to acquire the same sentinel in the delete path or to have the disk phase re-verify the trip row before writing; both are design choices beyond the recorded decision, which is why this is deferred rather than folded in.
status: open

### DW-307: Nothing collects a reclaimed import lock's renamed remains

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/lib/trips/importPhotos.ts` — `acquireTripImportLock`'s stale-lock reclaim (`fs.rename` to `<lockDir>.stale-<uuid>`, then `fs.rm(...).catch(() => undefined)`)
severity: low
summary: Reclaiming a stale lock renames it aside and then removes it, but the removal is deliberately failure-tolerant — a failure there must not fail the import. So an `EACCES` or a held handle leaves a `<tripDir>.import-lock.stale-<uuid>` directory under the trips upload root with nothing to collect it. Harmless in itself (it is not a sentinel, nothing reads it, and its name cannot be mistaken for one) but it is unbounded growth on a path that already has no sweeper.
evidence: Read at HEAD after Story 8.4. Pairs with DW-187, the missing orphan sweep — a sweeper over the trips root would need to know about `.import-lock`, `.import-lock.stale-*` and `.import-<ts>-<rand>` siblings, so the three are worth resolving together rather than one at a time.
status: open

### DW-308: A persistently failing lock heartbeat lets a live import's lock be reclaimed

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/lib/trips/importPhotos.ts` — the `fs.utimes` heartbeat inside `startImportLockHeartbeat`
severity: low
summary: The heartbeat ignores its own failures, on the reasoning that a missed refresh only brings the lock closer to reclaimable and there is no caller to report to. If `fs.utimes` fails for the whole staleness window (`EACCES`/`EROFS` on the lock directory, e.g. a read-only remount mid-import), a genuinely live import's lock goes stale and a second overwrite import reclaims it — reintroducing the DW-86 interleaving through the mechanism meant to prevent it.
evidence: Read at HEAD after Story 8.4. Requires a filesystem that accepts the import's own writes while refusing `utimes` on a directory, so it is remote rather than synthetic. Closing it means counting consecutive failures and aborting the import, which is a policy decision (fail an in-flight import to protect a lock) rather than a patch.
status: open

### DW-309: The day-image POST's pre-write cleanup can throw out of a handler with no try/catch

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/image/route.ts` — `removeExistingDayImageFiles` called from `POST` before the write (`:142`-ish), and the helper's own rethrow of every non-`ENOENT` errno
severity: low
summary: `removeExistingDayImageFiles` swallows `ENOENT` and rethrows everything else, and `POST` has no `try/catch` anywhere. An `EACCES`/`EPERM`/`EIO` on the upload volume therefore escapes the handler, so the client receives the framework's HTML error page instead of the `{ data, error }` envelope every other failure on this route produces — and a client that calls `response.json()` on it fails a second time, on parsing.
evidence: Read at HEAD after Story 8.4. Distinct from DW-195: this call runs **before** any row is written, so a 5xx is the honest answer — the defect is only that it is not the *shaped* one. Story 8.4 fixed the post-commit rollback in the same handler by routing it through `removeManagedMediaFile`, which never throws; this pre-write call was deliberately left alone because failing before a commit is legitimate. The fix is to wrap `POST` in the same `try/catch` `PATCH` already has.
status: open

### DW-310: A respelled stored media URL is accepted on write, then dropped by the export

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/lib/validation/dayImageSchemas.ts` (`imageUrlSchema` accepts any string beginning `/uploads/`), against the export's own prefix test in `travelplan/src/lib/repositories/tripRepo.ts` (the pooling pass that emits `Skipped image outside this trip's upload directory`)
severity: low
summary: A trip writer can `PATCH` a day image URL spelled `/uploads//trips/<tripId>/days/<dayId>/day.webp` — a doubled inner slash, or a `/./` segment, or a capitalised `/Uploads/` — and it is stored verbatim, because the schema only checks the `/uploads/` prefix. Story 8.4's cleanup handles every such spelling (it decides on the resolved path), but the **export** still classifies with a raw string prefix, so it refuses to pool the file and emits `Skipped image outside this trip's upload directory`. The user's own day image is silently missing from their own backup.
evidence: Pre-existing, not caused by Story 8.4: the same URL was storable before it (`imageUrlSchema` is unchanged) and the export's prefix test predates it. Story 8.4 made the *cleanup* side spelling-proof via `looksLikeStoredMediaUrl` plus resolved-path comparison, which is what exposed the asymmetry. The clean fix is to canonicalise on write — one `canonicalStoredMediaUrl` helper applied in the day-image `PATCH` — so the column only ever holds the canonical form and every reader agrees. It must **not** be applied on the import restore path: Story 2.32's AC2 requires a v1 URL back exactly as written, which Story 8.4's AC7 re-pins.
status: open

### DW-311: A stale client's day-image `PATCH` now deletes the day's current photo, and only the client stops it

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/image/route.ts` — the `PATCH` cleanup trigger (`updated.previousImageUrl && !storedMediaUrlsNameSameFile(...)`), against `travelplan/src/lib/validation/dayImageSchemas.ts`'s `dayImageUpdateSchema`
severity: medium
summary: The day-image `PATCH` has no optimistic-concurrency precondition, and Story 8.4 raised the price of losing that race from "a reverted column" to "a deleted file". Any caller holding a stale `imageUrl` — a browser tab loaded before the deploy, a cached bundle, a second tab, or a non-browser API consumer — that sends `{ imageUrl: "<stale>", note }` while the row has advanced to another filename sets the row back **and** unlinks the file the day was displaying. Nothing recovers it: no other row names it.
evidence: Confirmed by execution during review pass 5 (`PATCH` with a stale `day.webp` against a row and file at `day.png` answered `200`, reverted the column and removed `day.png`). Story 8.4 fixed the one reachable in-app path — iteration 3 stopped `TripDayView`'s day-meta save from resending `imageUrl` at all, and iteration 5 added the case-fold that stops two spellings of one file reading as two — so the destructive combination is not reachable from the current client. It is a **client-side** fix to a server-side capability, which is why it is worth carrying: the route still accepts the request, and the mechanism is the pre-existing lost update, not the cleanup. Closing it means a real precondition (an `updatedAt`/If-Match the repository checks in the same statement as the `UPDATE`, answering `409` on mismatch) rather than another guard on the cleanup — the cleanup is behaving correctly given that the write happened. That is new API surface and a product decision about what a losing save should see, and it wants DW-188's transaction work underneath it.
status: open
decision: 2026-08-15 Add an updatedAt precondition answering 409 with the server's current row — Add an optional updatedAt (or If-Match header) precondition to dayImageUpdateSchema and have updateTripDayImageForUser fold it into the same UPDATE's where clause, so a mismatched precondition writes nothing atomically without waiting on DW-188. When no row matches, answer 409 with the current day row in the envelope so a client can show what the server holds; leave route.ts:259's cleanup trigger untouched, since it is correct given that the write happened. Make TripDayView send the precondition it loaded with, and render the 409 as a non-destructive "this day changed elsewhere — reload" message using a new en.ts/de.ts string rather than silently overwriting. Done means a stale PATCH can no longer revert the row or unlink the live file, with route tests covering match, mismatch and the absent-precondition legacy path.

### DW-312: Removing a day image reverts a note another writer changed

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/components/features/trips/TripDayView.tsx` — `handleRemoveDayImage`'s request body (`{ imageUrl: null, note: dayNoteDraft… }`)
severity: low
summary: The remove-image handler sends `note` out of the local `dayNoteDraft` alongside `imageUrl: null`, so removing the day photo also writes whatever note the client happened to be holding. If another tab or another writer saved a note after this view loaded, that note is silently replaced by the stale draft — a lost update on a field the user was not editing.
evidence: Read at HEAD after Story 8.4. The mirror image of the defect iteration 3 fixed twenty lines above it: the day-meta save was made to send `{ note }` only, on the reasoning that "sending only the field being edited removes the lost update itself". That reasoning applies here with the fields swapped, and the fix is the same one-line omission — `note` became optional in `dayImageUpdateSchema` in the same story, so `{ imageUrl: null }` is now a legal body. Not patched in review pass 5 because the story's comment explicitly rules the sibling handler in scope-as-is ("`handleRemoveDayImage` below is a different intent and still sends `imageUrl: null` on purpose"), and that comment defends the `imageUrl` half without addressing `note`; changing it wants the intent stated rather than inferred. Consequence is bounded — one note, overwritten by a value the user could see on screen — where DW-311's is an unrecoverable file.
status: open

### DW-313: A crashed import's stash keeps a full copy of a deleted trip's media forever

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/app/api/trips/[id]/route.ts` — `removeTripUploads`, against `stashTripUploadDir`'s `<tripDir>.import-<ts>-<rand>` sibling in `travelplan/src/lib/trips/importPhotos.ts`
severity: medium
summary: An overwrite import stashes the trip's upload directory by renaming it to a sibling `<tripDir>.import-<ts>-<rand>`, and restores or discards it on the way out. If the process dies in between, or `discardStashedTripUploadDir` fails, or `restoreStashedTripUploadDir` fails after its own `fs.rm`, the stash survives — a byte-for-byte copy of the trip's entire media tree, including the ticket PDFs whose module header describes them as carrying names, addresses and booking codes. Trip deletion does not reach it: `removeTripUploads` removes the trip directory and the `.import-lock` sentinel, both by exact path, and the stash's name is neither. So a user who deletes a trip to remove their data leaves a complete copy of it on disk with nothing that will ever collect it.
evidence: Read at HEAD after Story 8.4. Story 8.4 added the `.import-lock` removal to `removeTripUploads` with a comment reasoning that a sibling directory "would outlive the trip forever" — the identical argument applies to the stash and to `.import-lock.stale-*` (DW-307), and only the sentinel was handled, because only the sentinel was in that story's scope. Pairs with DW-187 (the missing orphan sweep) and DW-307: a sweeper over the trips root would need to know about all three sibling shapes, so they are worth resolving together. The deletion-time fix is narrow (remove the trip's own `.import-*` siblings by prefix, not by exact path); the crashed-import case in general needs the sweeper.
status: open

### DW-314: A media upload racing an overwrite import is swept into the stash and lost

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/lib/trips/importPhotos.ts` — `stashTripUploadDir`'s rename of the whole trip directory, against the five media upload routes under `travelplan/src/app/api/trips/[id]/`
severity: medium
summary: An overwrite import renames the trip's entire upload directory aside and later discards it. The media upload routes take no import lock, so a photo or document uploaded while an import is in flight can be written into the directory that is then renamed away and deleted — while its database row, written in a separate transaction, survives. The result is DW-194's symptom reached from the other side: a chip that renders and 404s, for a file the user watched upload successfully.
evidence: Read at HEAD after Story 8.4. Story 8.4 introduced `acquireTripImportLock`/`releaseTripImportLock` and applied it to import-versus-import only, which is what DW-86 asked for; import-versus-upload is a wider exclusion that the story deliberately did not take on. The mechanism is now in place, so the fix is to wrap the upload routes' write in the same lock — but that turns a 409 into a user-visible failure mode on a common action, so it wants a product decision about what an upload during an import should see (refuse, or queue) rather than a patch. Related: DW-306 (import versus trip deletion) is the same class of unguarded concurrent access to the trip directory.
status: open
decision: 2026-08-15 Refuse: uploads during an import answer 409 import_in_progress — Wrap the mkdir-and-write section of each of the five media upload routes under src/app/api/trips/[id]/ in acquireTripImportLock / releaseTripImportLock, failing fast when the lock is held and answering 409 with an import_in_progress code. Add the matching en.ts and de.ts strings and render them in the upload dialogs and drop targets so the user sees "an import is running for this trip — try again in a moment" rather than a generic error. Release the lock in a finally so a failed write cannot strand it. Done means no upload can land in a directory about to be stashed, with a test that holds the lock and asserts each route answers 409 and writes nothing.

### DW-315: The day-image POST deletes the previous image before it knows the new one will land

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/image/route.ts` — `POST`, the `removeExistingDayImageFiles(uploadDir)` call that precedes `fs.writeFile` and `updateTripDayImageForUser`
severity: low
summary: `POST` unlinks every `day.{jpg,jpeg,png,webp}` in the day's directory, then writes the new file, then updates the row. If the write throws, or the repository returns `null` (the caller lost write access between the route's own check and the update), the previous cover image is already gone and the row still names it. The user sees a broken image for a request that failed, and nothing can restore it: the bytes are unlinked before anything is durable.
evidence: Read at HEAD after Story 8.4. Pre-existing ordering — the unlink-then-write sequence predates the story, which changed only the rollback. Not fixed by the narrowed rollback and arguably surfaced by it: the new rollback removes precisely the `day.<ext>` this request wrote, which is correct for the file it created and silent about the one deleted three lines earlier. The old recursive `fs.rm` did not restore it either, so this is neither caused nor worsened by Story 8.4. The fix is to write the new file under a temporary name, update the row, and only then remove the superseded candidates — i.e. make the unlink the last step rather than the first.
status: open

### DW-316: A third containment implementation sits sixty lines from the shared comparators

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/lib/repositories/tripRepo.ts` — `resolveOwnedMediaPath`, against `mediaPathIsInside` in `travelplan/src/lib/trips/uploadPaths.ts`
severity: low
summary: `resolveOwnedMediaPath` hand-rolls its containment check as two case-sensitive `startsWith(root + path.sep)` tests, while `uploadPaths.ts` now exports `mediaPathIsInside` for exactly that question, case-folded in one place. The two answer differently for a path whose case differs from the root's on a case-insensitive filesystem, which is the same disagreement Story 8.4's review pass 4 introduced the fold to end. Not currently exploitable — this helper is fed export-side paths that the pooling pass has already classified — but it is the drift the shared comparators exist to prevent, in the same file as the rules that use them.
evidence: Read at HEAD after Story 8.4. The story's own comment on `resolvesInsideTripUploadDir` states the goal as "the one containment primitive behind both import URL rules, so the two cannot drift apart"; `resolveOwnedMediaPath` is a third and was out of scope because no AC touched the export path. The fix is to route it through `mediaPathIsInside` and delete the local tests, which is mechanical but changes behaviour on case-insensitive filesystems and so wants its own test rather than being folded into an unrelated story.
status: open

### DW-317: An imported hero image URL may carry any scheme, and nothing validates it

source_spec: `_bmad-output/implementation-artifacts/spec-8-4-media-deletion-that-deletes-only-its-own-file.md`
origin: incidental to the review of spec-8-4-media-deletion-that-deletes-only-its-own-file, 2026-08-11
location: `travelplan/src/lib/validation/tripImportSchemas.ts` — `heroImageUrl: z.union([z.string().trim(), z.null()])`, and `dayImageUrlOrNull`'s `z.string().url()` fallback
severity: low
summary: The import schema puts no format constraint on `heroImageUrl` at all, and the day-image variant accepts anything `z.string().url()` parses. So a hand-edited backup can restore a trip whose hero is `data:…`, `file:///…`, `javascript:…` or `http://tracker.example/pixel.gif`, and the dashboard and timeline render it directly as an `<img src>`. The concrete harm is narrow — `<img>` executes neither `javascript:` nor script inside an SVG data URL — but an `http(s)` value is a third-party request made from the user's browser every time the trip list renders, i.e. a tracking pixel embedded by whoever authored the backup.
evidence: Read at HEAD after Story 8.4. Pre-existing and unchanged by the story: `looksLikeStoredMediaUrl` returned `false` for these values and `isExternalMediaUrl` returns `true`, so both the old and the new rule take the same "not ours to judge, keep verbatim" branch, and the create-new nulling rule is deliberately about ownership rather than scheme. Surfaced because the story's new docblock claims the rule "fails closed" — corrected in review pass 7 to say it fails closed for every *path-shaped* value and that what a stored URL may be is the schema's question. The fix belongs in the schema: constrain both fields to `/uploads/…` or an `http(s)` absolute URL, matching what `dayImageUrlOrNull` half-does already. It interacts with Story 2.32's AC2 and Story 8.4's AC7, which require v1 URLs restored exactly as written, so a rejected value must be nulled-and-counted rather than failing the import.
status: done 2026-08-15
resolution: resolved by sweep bundle dw-import-url-scheme-validation

### DW-318: Shrinking a trip's date range deletes stays without sweeping the next day's travel segments

source_spec: `_bmad-output/implementation-artifacts/spec-8-5-travel-segments-that-match-their-day.md`
origin: review of spec-8-5-travel-segments-that-match-their-day, 2026-08-11
location: `travelplan/src/lib/repositories/tripRepo.ts` — `updateTripWithDays`, the stale `tripDay` delete
severity: medium
summary: Story 8.5 closed the stay-delete path (`deleteAccommodationForTripDay` now sweeps the trip's segments in the same transaction), but editing a trip's dates so a day falls out of range deletes that `TripDay` — and with it, by cascade, its `Accommodation` and its own segments — while leaving the **following** day's segments pointing at the now-deleted stay. The row survives as an orphan for the life of the trip.
evidence: Reproduced by execution during the review: 3-day trip with a stay on day 1 and an `ACCOMMODATION(stay) → DAY_PLAN_ITEM(arrival)` leg on day 2; moving the range forward by one day left `accommodations: 0, segments: 1`. Pre-existing and outside Story 8.5's acceptance criteria, which name the accommodation delete path only. The fix is mechanical now that the helper exists: call `removeTravelSegmentsReferencingItemInTransaction` for each accommodation on a day about to be deleted, inside the same transaction, before the day rows go.
status: open

### DW-319: The day-level activity transfer deletes every travel segment on both days

source_spec: `_bmad-output/implementation-artifacts/spec-8-5-travel-segments-that-match-their-day.md`
origin: review of spec-8-5-travel-segments-that-match-their-day, 2026-08-11
location: `travelplan/src/lib/repositories/dayPlanItemRepo.ts` — `moveDayPlanItemsBetweenTripDays`, `tx.travelSegment.deleteMany({ where: { tripDayId: { in: [sourceTripDayId, targetTripDayId] } } })`
severity: medium
summary: Moving or swapping a whole day's activities wipes both days' travel segments outright, including stay-to-stay legs that reference nothing being moved. Story 8.5 canonised the opposite rule — mode, duration and distance are the user's measurements, so a leg whose endpoints still exist is surfaced rather than destroyed — and this bulk delete is the one path that still contradicts it.
evidence: Read during the review of Story 8.5, which refactored the single-activity sweep into a shared type-agnostic helper and left this call untouched because no acceptance criterion reached it. The single-activity paths (`deleteDayPlanItemForTripDay`, `moveDayPlanItemToTripDay`) delete only the rows that reference the item; the day-level transfer predates that precision. The fix is to sweep per moved item through the shared helper, which also makes `removedTravelSegmentIds` reportable for this path as it already is for the others.
status: open

### DW-320: The printed day sheet silently omits legs the day still holds

source_spec: `_bmad-output/implementation-artifacts/spec-8-5-travel-segments-that-match-their-day.md`
origin: review of spec-8-5-travel-segments-that-match-their-day, 2026-08-11
location: `travelplan/src/lib/repositories/tripRepo.ts` — the print payload's `orderedStops` / segment lookup; `travelplan/src/lib/trips/printDocuments.ts`
severity: low
summary: The print payload builds its own ordered stop list and drops any segment whose pair is not consecutive. After Story 8.5 the screen names those rows as orphaned legs and reports their minutes as uncounted; the sheet the user takes on the trip shows neither the leg nor any note that something was left out, so paper and screen disagree about what the day contains.
evidence: Read during the review of Story 8.5. Pre-existing: the omission predates the story, which only made the same rows visible and nameable on screen. It is also the fourth independent implementation of "which pairs are adjacent" (`buildSegmentTimeline`, the day view, the print payload, and `dayPlanItemRepo`'s comparator copy) — see DW-216. The fix is to reuse the shared ordering rule and either print the orphaned legs in a trailing block or state that they exist.
status: open

### DW-321: Travel-segment API errors reach the user as untranslated English

source_spec: `_bmad-output/implementation-artifacts/spec-8-5-travel-segments-that-match-their-day.md`
origin: review of spec-8-5-travel-segments-that-match-their-day, 2026-08-11
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx` — the `setServerError(body.error?.message ?? …)` fallback, against `travelplan/src/app/api/trips/[id]/travel-segments/route.ts:146` (`not_adjacent`) and its siblings
severity: medium
summary: Every travel-segment failure except the `409` conflict is shown to the user as the server's raw English sentence — "Travel segment must connect adjacent items", "Trip day not found" — under a German UI. Story 8.5 translated the one message a production report named and left the rest relaying English, with a test now pinning that relay as the expected behaviour.
evidence: Read during the review of Story 8.5, whose AC7 covered `travel_segment_exists` only. `not_adjacent` is the most reachable of the remainder: it is the answer to any attempt to record a leg between two points the day does not put next to each other. The fix is a `resolveApiError`-style code→key map for this dialog, mirroring what `TripImportDialog` and `TripDayView` already do, and is small enough to ride with the next story touching this dialog. See also DW-152 on the untranslated import warnings channel.
status: open

### DW-322: A travel leg the timeline draws still cannot be deleted, only edited

source_spec: `_bmad-output/implementation-artifacts/spec-8-5-travel-segments-that-match-their-day.md`
origin: review of spec-8-5-travel-segments-that-match-their-day, 2026-08-11
location: `travelplan/src/components/features/trips/TripDayView.tsx` (`renderTravelSegment`'s edit-only control), `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx` (no delete action)
severity: low
summary: Story 8.5 gave orphaned legs a removal control and left drawn legs with an edit action only. A user who recorded a leg by mistake can change its mode, duration and distance but cannot remove it — the only route to deletion is to make the leg undrawable first, which is the opposite of what the story is for.
evidence: Read during the review of Story 8.5. The route has supported `DELETE { tripDayId, segmentId }` since the feature shipped and the story wired the first caller for it, so the missing piece is one action in the segment dialog plus its confirmation copy. Scoped out because AC6 asks only that an orphaned leg be removable; recorded because "delete is only reachable through a defect state" is a poor resting place for the feature.
status: open

### DW-323: A failed stay delete tells the user her CSRF token is missing

source_spec: `_bmad-output/implementation-artifacts/spec-8-5-travel-segments-that-match-their-day.md`
origin: review of spec-8-5-travel-segments-that-match-their-day, 2026-08-12
location: `travelplan/src/app/api/trips/[id]/accommodations/route.ts` — `DELETE`, the unguarded `await deleteAccommodationForTripDay(...)`; `travelplan/src/components/features/trips/TripAccommodationDialog.tsx` — the delete handler's blanket `catch { setServerError(t("errors.csrfMissing")) }`
severity: low
summary: The `DELETE` handler calls the repository with no `try`/`catch`, so any rejection escapes as a Next.js 500 whose body is an error page rather than the API envelope. The dialog's `await response.json()` throws on that body, its `catch` fires, and the user is told `errors.csrfMissing` — that her security token is missing — for a stay that failed to delete for an unrelated reason. Nothing was deleted and the message names the wrong cause, so the only remedy it suggests (reload and sign in again) cannot help.
evidence: Read at HEAD after Story 8.5. Both halves confirmed by reading: the route has no `try` around the repository call (its only `try` is `parseJson`'s), and the dialog maps every thrown error in the delete path to `errors.csrfMissing`, a shape its own docblock at the save handler already records as a hazard. Pre-existing in kind — the bare `prisma.accommodation.delete` could always throw, and a `findUnique`-then-`delete` race still answers Prisma `P2025` — but Story 8.5 added a second way in: the delete now runs a segment sweep in the same transaction and rejects deliberately when it fails, which is the atomicity `test/accommodationDeleteRollback.test.ts` pins. The fix is two-part and neither part is this story: give the route the `try`/`catch` → `500 internal_error` envelope its siblings have, and narrow the dialog's `catch` so a body that will not parse is not reported as a CSRF failure. See also the ledger entry on `TripAccommodationDialog`'s validation sitting behind `ensureCsrfToken`, which is the same mis-attribution from the other direction.
status: open

### DW-324: Every drawn travel leg's edit button has the same accessible name

source_spec: `_bmad-output/implementation-artifacts/spec-8-5-travel-segments-that-match-their-day.md`
origin: review of spec-8-5-travel-segments-that-match-their-day, 2026-08-12
location: `travelplan/src/components/features/trips/TripDayView.tsx` — `renderTravelSegment`'s edit control, `aria-label={t("trips.travelSegment.editAction")}`
severity: low
summary: A day with three drawn legs presents a screen-reader user three buttons all named "Edit travel", with nothing in the name to say which leg each one edits. Story 8.5 diagnosed exactly this for the orphaned-legs list and fixed it there with a four-placeholder template carrying the row's endpoints and its mode, duration and distance — the drawn legs one section up the same panel kept the constant string.
evidence: Read during the review of Story 8.5. Pre-existing: the edit control and its label predate the story, which added no drawn-leg markup. The remedy is already written and translated — `trips.travelSegment.orphanRemoveAction`'s shape, applied to the edit action with the endpoints `timelineEndpoints` already resolves for the row being rendered. Recorded rather than patched because it is outside every acceptance criterion of a story about undrawable legs, and because the same constant-label pattern is worth sweeping across this file's other repeated row controls in one pass rather than one button at a time.
status: open

### DW-325: A failed hero upload destroys the previous hero image it deleted before writing

source_spec: `_bmad-output/implementation-artifacts/spec-8-6-the-sixth-route-story-8-4-left-out.md`
origin: review of spec-8-6-the-sixth-route-story-8-4-left-out, 2026-08-12
location: `travelplan/src/app/api/trips/[id]/hero-image/route.ts` — `removeExistingHeroFiles(uploadDir)` at `:111`, ahead of `fs.writeFile` at `:117` and `updateTripHeroImageForUser` at `:120`
severity: medium
summary: The handler unlinks all four `hero.{jpg,jpeg,png,webp}` candidates *before* it writes the new file and *before* it knows the row can be updated. If the update then returns `null` — the branch Story 8.6 just narrowed — the rollback correctly removes the file this request wrote, but the trip's previous hero image is already gone and unrecoverable while `Trip.heroImageUrl` still names it. The user's failed upload therefore costs them the image they already had, and the card renders a 404.
evidence: Read at HEAD after Story 8.6. This is the hero-image analogue of `DW-315`, which records the identical ordering on `days/[dayId]/image/route.ts` and whose `location:` names only that route. Confirmed reachable: `removeExistingHeroFiles` deletes by name, so it destroys the old hero even when the new extension differs, and Story 8.6's rollback has nothing to restore from. Deliberately out of scope there — that story's intent contract forbade touching `removeExistingHeroFiles`, whose non-`ENOENT` `throw` is correct in its own right because it runs pre-commit. The fix is the same one `DW-315` needs: write to a temporary name, promote it only once the row is committed, and only then remove the superseded file — decided once and applied to both routes rather than twice separately.
status: open

### DW-326: A hero-image update that throws instead of returning null leaves the file with no rollback at all

source_spec: `_bmad-output/implementation-artifacts/spec-8-6-the-sixth-route-story-8-4-left-out.md`
origin: review of spec-8-6-the-sixth-route-story-8-4-left-out, 2026-08-12
location: `travelplan/src/app/api/trips/[id]/hero-image/route.ts:120` — `const updated = await updateTripHeroImageForUser(...)`, unguarded
severity: medium
summary: The rollback hangs off `if (!updated)`. A rejection rather than a `null` — a Prisma pool timeout (`P2024`), an interactive-transaction expiry (`P2028`), or `P2025` on a row deleted mid-flight — skips the rollback entirely, escapes the handler with no `try`/`catch`, and reaches the client as a Next.js 500 error page instead of the API envelope. The newly written `hero.<ext>` is left orphaned on disk, and by `DW-325` the previous hero is already gone too.
evidence: Read at HEAD after Story 8.6. Pre-existing in kind — the call has never been guarded and the old recursive `fs.rm` was equally unreachable on the throw path, so Story 8.6 neither introduced nor widened this. Recorded because that story's review is the first read of this branch by anything, and because the two failure modes now differ visibly: `null` produces a clean 404 with a narrow cleanup, a throw produces an error page and an orphan. The fix is the `try`/`catch` → `500 internal_error` envelope this route's siblings already have, with the same `removeManagedMediaFile` call in the catch. See also `DW-323`, the same missing-guard shape on the accommodation delete route.
status: open

### DW-327: A rolled-back hero upload can leave an empty trip upload directory behind forever

source_spec: `_bmad-output/implementation-artifacts/spec-8-6-the-sixth-route-story-8-4-left-out.md`
origin: review of spec-8-6-the-sixth-route-story-8-4-left-out, 2026-08-12
location: `travelplan/src/app/api/trips/[id]/hero-image/route.ts` — `fs.mkdir(uploadDir, { recursive: true })` at `:110` against the narrowed rollback at `:122`
severity: low
summary: In the race that actually produces `updated === null` — the trip concurrently deleted, its `DELETE` handler having already removed the whole tree — `fs.mkdir` recreates `<mediaRoot>/uploads/trips/<deletedTripId>/`, the rollback now removes only `hero.<ext>`, and the empty directory survives with no owning row and nothing to ever remove it. The previous recursive `fs.rm` took the directory with it.
evidence: Read at HEAD after Story 8.6. This is a real, if minor, regression introduced by narrowing the blast radius, and it is the correct trade rather than a defect to reverse: that story's intent contract forbids "remove the directory if it is empty afterwards" precisely because emptiness is a race and the directory is legitimately non-empty whenever the trip holds any other medium. No orphan sweeper exists to collect it (`DW-187`). The honest fix belongs with `DW-187`: one sweep that reconciles `uploads/trips/*` against the trip table, which collects this case and every other stranded directory at once, instead of an emptiness test at one call site.
status: open

### DW-328: The production SQLite database lives inside the application tree, with nothing validating it

source_spec: `_bmad-output/implementation-artifacts/8-1-node-24-runtime-upgrade.md`
origin: Story 8.1 Task 3/4 deployment discovery, 2026-08-12
location: production `TravelPlan.service` — `DATABASE_URL=file:/home/app/apps/TravelPlan/travelplan/prisma/prod.db`; the absent counterpart to `travelplan/src/instrumentation.ts`
severity: low
severity_note: filed high on 2026-08-12 and lowered to low on 2026-08-15, when the deploy script was read. The severity rested entirely on not knowing how deploys reached the server; they use `git pull --ff-only` in place and never replace the directory, so the trigger does not exist. Kept open as a latent hazard rather than closed, because nothing prevents it — a switch to fresh-checkout-and-swap, or a second clone alongside, reintroduces it silently.
summary: `docs/deployment-configuration.md` devotes several paragraphs to why `MEDIA_STORAGE_ROOT` must be an absolute path *outside* the application tree — "a deploy replaces the application directory. Media inside it disappears the first time one runs, silently, with nothing in any log to trace it back to." The production database sits exactly there, `prisma/prod.db` inside the deployed tree, and unlike the media root **nothing validates it**: `instrumentation.ts` checks the media root at startup and has no equivalent for `DATABASE_URL`. A deploy that replaces the tree rather than updating it in place destroys all production data with no warning and no log line.
evidence: Read off the running unit during Story 8.1's discovery pass. Whether this is currently harmful depends entirely on how deploys reach the server, which is the one fact Story 8.1 could not establish — a `git pull` or in-place `rsync` is safe, a fresh-checkout-and-swap is not. That uncertainty is the reason this is filed at high rather than medium: the failure is total and unrecoverable, and nobody currently knows whether the trigger is present. Two candidate fixes, in order of preference: move the database under `/var/lib/travelplan/` alongside the media root and update `DATABASE_URL`, which makes the tree genuinely disposable; or extend the `instrumentation.ts` startup check to refuse a `DATABASE_URL` resolving inside the application directory, which converts a silent data-loss event into a loud startup refusal. The first is the real fix; the second is the guard that should exist regardless.
status: open

### DW-329: The npm audit gate audits `--omit=dev` while the server installs dev dependencies

source_spec: `_bmad-output/implementation-artifacts/8-1-node-24-runtime-upgrade.md`
origin: Story 8.1 Task 3/4 deployment discovery, 2026-08-12
location: `travelplan/scripts/audit-check.mjs` and `travelplan/package.json` — the `audit:check` script, against the production install
severity: medium
summary: `npm run audit:check` runs `npm audit --omit=dev`, and the whole "0 vulnerabilities in the production dependency tree" claim rests on `--omit=dev` describing what is deployed. It does not: `node_modules/vitest` is present in **both** application trees on the server, so the deployed tree includes every devDependency. The gate is therefore green about a tree that does not exist anywhere, while the tree that actually runs in production is unaudited.
evidence: Confirmed on the server during Story 8.1 — `ls node_modules/vitest` succeeds in both `/home/app/apps/TravelPlan/travelplan` and `/home/app/apps/TravelBlogs/travelblogs`. This was predicted before the box was opened: the story's Dev Notes noted a `glob@10.5.0` deprecation warning in a production install log, and `glob` reaches the tree only via `@vitest/coverage-v8 → test-exclude`, a devDependency. Two ways to close it, and they are not equivalent: install with `npm ci --omit=dev` on the server so the deployed tree matches the audited one — which also removes `@vitest/coverage-v8`, `eslint` and their subtrees from the production attack surface — or drop `--omit=dev` from the gate and accept that `DW-4`'s unfixable `brace-expansion` finding then blocks `main`. The first is correct; note it interacts with `prisma` being declared in `dependencies` rather than `devDependencies`, which the story records as deliberate because `postinstall` needs the CLI.
status: open

### DW-330: TravelBlogs still runs end-of-life Node 20 on the same host, as the same user

source_spec: `_bmad-output/implementation-artifacts/8-1-node-24-runtime-upgrade.md`
origin: Story 8.1 Task 3/4 deployment discovery, 2026-08-12
location: production `TravelBlogs.service` — `ExecStart=/usr/bin/npm run start`, resolving `/usr/bin/node` v20.19.6 (ABI 115), NodeSource apt package `nodejs 20.19.6-1nodesource1`
severity: medium
summary: Story 8.1 moved TravelPlan to Node 24 and deliberately left TravelBlogs on Node 20, which is past end of life and no longer receives security patches. The exposure TravelPlan just shed is still fully present on the same host — and because both services run as the same `app` user, the two applications are separated *only* by their unit files. The `npm audit` gate is structurally unable to see this, which is the same blind spot that motivated Story 8.1 in the first place: it scans packages, not the runtime beneath them.
evidence: Read off the running unit during Story 8.1. Explicitly out of scope for that story — AC5 required TravelBlogs to keep running on Node 20 precisely so the change stayed contained — but out of scope is not the same as untrue. The path is now well-trodden and cheap to repeat: `/opt/node-24` already exists on the box, so TravelBlogs needs only a `PATH` line and an `ExecStart` repoint in its own unit plus a `node_modules` reinstall, with the same ordering constraint (the reinstall makes the tree ABI-137 and unusable by Node 20 until the unit is switched). Two cautions specific to that repo: it has no `engines` pin, so nothing there will warn on a wrong-runtime install the way `travelplan@0.1.0` now does; and `TravelBlogs/MIGRATION.md` hedges between npm, PM2 and systemd rather than recording that the host uses systemd, so its own deployment documentation needs the same treatment this story gave TravelPlan's. Alternatively, once nothing on the host needs Node 20, `/usr/bin/node` could be moved to 24 via NodeSource and both units simplified — but not before, because that apt package replaces `/usr/bin/node` and would migrate both applications at once.
status: done 2026-08-15
resolution: resolved by the maintainer on 2026-08-15, going one step beyond the recorded decision: TravelBlogs was migrated to Node 24 in its own unit as decided, and the NodeSource `nodejs` package was then **removed**, so `/usr/bin/node` no longer exists. The decision said "leaving /usr/bin/node alone"; removing it is a larger change and is safe only because nothing on the host needs Node 20 any more — but it does mean there is no rollback target on the box, and `docs/deployment-guide.md` says so where it describes rollback. The EOL exposure this entry records is closed: no end-of-life runtime remains installed. Two consequences were folded back into the documentation in the same pass — the server table now reads "both applications, Node 24" with Node 20 marked removed, and the per-unit pinning mechanism is documented as the thing to reuse for the next major rather than as a live arrangement.
decision: 2026-08-15 Migrate TravelBlogs to /opt/node-24 in its own unit, leaving /usr/bin/node alone — Add a PATH line and repoint ExecStart in TravelBlogs.service at /opt/node-24/bin, and in the same sitting reinstall that application's node_modules under Node 24, in that order or with the service stopped, because the reinstall makes the tree ABI-137 and unusable by Node 20 in between. Add an engines pin to the travelblogs package.json so a wrong-runtime install warns the way travelplan@0.1.0 now does, and rewrite TravelBlogs/MIGRATION.md to state plainly that the host runs systemd rather than hedging between npm, PM2 and systemd. Update docs/deployment-configuration.md:205-207, which currently says the Node 20 shape must stay, and amend Story 8.1's AC5 note to record that its containment was temporary. Done means both units run Node 24, /usr/bin/node is untouched, and both repos' deployment docs describe the host as it is.

### DW-331: `JWT_SECRET` is an inline systemd `Environment=` value and readable by any local user

source_spec: `_bmad-output/implementation-artifacts/8-1-node-24-runtime-upgrade.md`
origin: Story 8.1 Task 3/4 deployment discovery, 2026-08-12
location: production `/etc/systemd/system/TravelPlan.service` — `Environment="JWT_SECRET=…"`
severity: medium
summary: The production session-signing key is stored as an inline `Environment=` line in the unit file. `systemctl show -p Environment TravelPlan` returns it to **any unprivileged local account**, because systemd serves that property from the manager over D-Bus rather than reading the file — so tightening the unit's file permissions does not close it. Unit files are additionally mode `644` by default, so `systemctl cat` exposes it too. Anyone who can read it can forge a session cookie for any user.
evidence: Demonstrated during Story 8.1: `systemctl cat TravelPlan.service` run as an unprivileged login user returned the secret in full. The value was rotated on 2026-08-12 after that exposure, but rotation does not change the storage shape, so the next secret is exposed identically. The fix is `EnvironmentFile=` pointing outside the application tree, `root:root` mode `600` — systemd reads it as PID 1 before dropping to `User=app`, so the service user never needs read access to the secret at all, which is stronger than the in-tree `.env` that `TravelBlogs.service` uses. Two traps to avoid when doing it: `travelplan/.gitignore` covers `.env` and `.env.local` but **not** `.env.production`, so an env file inside the tree under that name is one `git add -A` from being committed; and Next.js auto-loads `.env.production` when `NODE_ENV=production`, which would make the same file two config sources. The maintainer chose to keep the inline form for now, so this is a recorded, accepted risk rather than an oversight — revisit if the host ever gains accounts beyond `app` and the maintainer's own.
status: done 2026-08-15
resolution: closed per the 2026-08-15 decision, both halves. The **no-regret half is done**: `travelplan/.gitignore` now covers `.env.production` alongside `.env` and `.env.local`, with a comment recording why that specific name matters — Next.js auto-loads it when `NODE_ENV=production`, so an in-tree file under that name would be both a commit hazard and a silent second config source. The **accepted half is now documented as a decision rather than an open recommendation**: `docs/deployment-configuration.md` states that the inline `Environment=` shape is accepted against a two-account host, and names the revisit trigger — the host gaining accounts beyond `app` and the maintainer's own. No rotation and no production unit change were required or made. The exposure itself is unchanged and deliberately so: `systemctl show -p Environment TravelPlan` still returns `JWT_SECRET` to any local account, because systemd serves that property over D-Bus and no file permission affects it. The secret in place was rotated on 2026-08-12 after being exposed during Story 8.1's discovery pass.
decision: 2026-08-15 Keep the accepted risk but close the gitignore hazard now — Add .env.production to travelplan/.gitignore beside the existing .env and .env.local entries, so no in-tree env file can be committed and no future one silently becomes a second Next.js config source, and leave the unit's inline Environment= values as they are. Update docs/deployment-configuration.md:211-218 to state plainly that the inline shape is an accepted risk with a named revisit trigger — the host gaining accounts beyond app and the maintainer's own — rather than reading as an open recommendation. Done means the no-regret half is done, the accepted decision is documented as a decision, and no rotation or production unit change is required.

### DW-332: The deploy script backs up `dev.db` while production runs `prod.db`, so no production backup exists

source_spec: `_bmad-output/implementation-artifacts/8-1-node-24-runtime-upgrade.md`
origin: review of the production deploy script, 2026-08-15
location: server-side `deploy.sh` (not in this repository) — `cp "$APP_DIR/prisma/dev.db" "$BACKUP"` and the `ls -1t "$BACKUP_DIR"/dev.db.*` rotation, against `TravelPlan.service`'s `DATABASE_URL=file:/home/app/apps/TravelPlan/travelplan/prisma/prod.db`
severity: high
summary: The deploy script stops the service, copies `prisma/dev.db` to `/home/app/backups/`, and rotates the newest ten. The service reads `prisma/prod.db`. Every deploy has therefore been backing up, rotating and retaining ten generations of a database the application never opens, while **the production database has never been backed up at all**. The safety net is well built, correctly sequenced behind the service stop, and attached to the wrong file — which is worse than having none, because it looks like coverage.
evidence: Read from the script on 2026-08-15 against the unit's `Environment=` line read from the running service on 2026-08-12. The inference that `dev.db` exists is strong but was **not directly confirmed**: the script runs under `set -euo pipefail`, so a missing `dev.db` would fail the `cp`, fire the `ERR` trap and abort every deploy visibly — since deploys succeed, the file is there. One command settles it and should be run before anything else: `ls -la /home/app/apps/TravelPlan/travelplan/prisma/*.db`. Two things to establish in the same pass, because they may share a root cause: whether a `.env` in the application directory names `dev.db` (nothing in the script exports `DATABASE_URL`, yet `npx prisma migrate deploy` needs one and succeeds, so something supplies it — and if that something says `dev.db`, then **migrations have been applied to the wrong database** and production's schema has been drifting from the migration history); and whether `_prisma_migrations` differs between the two files. The fix for the backup itself is one line, but it should derive the path from the service's own `DATABASE_URL` rather than hardcoding `prod.db`, so the two cannot drift apart again.
status: done 2026-08-15
resolution: confirmed then fixed on 2026-08-15. **Confirmed, and worse than the entry assumed**: `prisma/dev.db` existed as a **zero-byte** file dated 2026-08-02, which is precisely why the defect was silent — `cp` of an empty file succeeds, so `set -euo pipefail` never fired and every deploy reported a successful backup while writing nothing. A missing file would have aborted the first deploy loudly. **The feared second failure did not happen**: `travelplan/.env` names `prod.db`, so `npx prisma migrate deploy` had been targeting the correct database all along — `prod.db` holds 27 migrations, latest `20260805120000_add_item_document_galleries`, matching the 27 in `prisma/migrations` exactly. No schema drift. **Fixed by the maintainer**: the script now copies `$APP_DIR/prisma/prod.db` and rotates on `prod.db.*`; the empty `dev.db` and the worthless `dev.db.*` backups were removed. **A real backup now exists and was verified rather than assumed** — `prod.db.20260815-121644`, 643072 bytes, `pragma integrity_check` returns `ok` and `_prisma_migrations` reads 27, so it is restorable and not a torn copy. Two improvements were offered and not taken, deliberately: the path is still hardcoded rather than derived from the unit's `DATABASE_URL`, which is the same shape that produced this defect, and no assertion compares the two — recorded here so the next reader knows it was a choice. `DW-334` carries the script's remaining defects.
note: the entry's original evidence paragraph claimed ten retained generations of empty backups. `/home/app/backups/` held none at inspection time because the maintainer had already deleted them; they had existed. The claim was right, the artefact was simply gone before it could be photographed.

### DW-333: The production deploy script is not under version control

source_spec: `_bmad-output/implementation-artifacts/8-1-node-24-runtime-upgrade.md`
origin: review of the production deploy script, 2026-08-15
location: server-side `deploy.sh` on host `Travelblog`; absent from this repository
severity: medium
summary: The only thing that deploys this application lives solely on the server. It cannot be reviewed in a pull request, diffed against a previous version, restored if the host is lost, or reasoned about by anyone who has not been given a copy — and `DW-332`, a defect that silently disabled production backups, is exactly the kind of thing a review would have caught.
evidence: Established on 2026-08-15 when the script was shared into a working session rather than read from the repository; a repo-wide search finds no deploy script of any kind. Its behaviour is now summarised in `docs/deployment-guide.md`, which is a mitigation and not a fix — a prose summary drifts from the script the moment either changes. Committing it under `scripts/` would also let the two documented defects (`DW-332`, and the implicit-runtime issue in `DW-334`) be fixed as reviewable changes. Note the same argument applies to the two systemd unit files, which are equally load-bearing, equally undiffable and equally absent — with the caveat that `TravelPlan.service` currently holds `JWT_SECRET` inline (`DW-331`), so it cannot be committed as-is.
status: done 2026-08-15
resolution: the deploy script is now in the repository at `deploy/deploy-travelplan.sh`, with `deploy/README.md` recording where it runs (`/usr/local/bin/deploy-travelplan.sh`), why it is committed, and the defects still open against it. Committed **verbatim as it executes**, not as it ought to be — a repository copy that differs from what runs is worse than none, so `DW-334`'s fixes were left out rather than silently applied. `docs/deployment-guide.md` points at both. Nothing synchronises the two copies and no mechanism could without a deploy hook, so both the README and the guide state the rule plainly and give the `sha256sum` comparison; the committed copy hashes to `9e04b50ea7464099d911736b22ef37509fa58fc1df8d43b55f608bcfd78f6c79`. The systemd units, which this entry noted as the same problem, are **not** covered and are now tracked separately as `DW-353`.

### DW-334: The deploy script selects its runtime implicitly and verifies with `systemctl is-active`

source_spec: `_bmad-output/implementation-artifacts/8-1-node-24-runtime-upgrade.md`
origin: review of the production deploy script, 2026-08-15
location: server-side `deploy.sh` (not in this repository) — the `npm ci` / `npm run build` steps, and the `sleep 5` + `systemctl is-active` tail
severity: low
summary: Two implicit assumptions, each of which has already caused a real failure on this host in a different context. **Runtime**: `npm ci` and `npm run build` run in the invoking shell, so they use whatever `node` that shell resolves. The unit's `Environment=PATH` reaches only the process systemd spawns and never the script, so the build runtime and the run runtime are independent and nothing checks that they agree. **Verification**: `systemctl is-active` is true for a process that is up and answering `500` to every request, which is precisely the `MEDIA_STORAGE_ROOT` failure mode `src/instrumentation.ts` produces by design.
evidence: Read from the script on 2026-08-15. The runtime half was materially dangerous while Node 20 and 24 coexisted — a deploy that changed `package-lock.json` would have built `better-sqlite3` at ABI 115 for a service starting at ABI 137 — and it is much less so now that Node 24 is the only runtime installed, which is why this is filed low rather than high. It is still worth closing: `export PATH=/opt/node-24/bin:$PATH` behind a `test -x` guard, plus an `echo "$(node -v)"` so every deploy log records which runtime built it, converts a silent class of failure into a stated fact. The verification half is unconditional and independent of Node versions: replace `is-active` with the CSRF + login POST documented in `docs/deployment-guide.md`, where `invalid_credentials` + `401` proves a real SQLite read and `500` proves the data layer is dead. Both failures this session — a build against the wrong runtime, and a restart that came back on the old interpreter looking perfectly healthy — were of exactly these two shapes.
status: open

### DW-335: The day-image PATCH route still accepts `javascript:`, `data:` and `file:` URLs

source_spec: `_bmad-output/implementation-artifacts/spec-import-url-scheme-validation.md`
origin: follow-up review of the import URL scheme validation change, 2026-08-15
location: `travelplan/src/lib/validation/dayImageSchemas.ts:3-13` — `imageUrlSchema`, used by `dayImageUpdateSchema` on `PATCH /api/trips/[id]/days/[dayId]/image`
severity: medium
summary: `TripDay.imageUrl` has two untrusted writers, and this change hardened only one. The import boundary now nulls and counts any stored image URL that is neither `/uploads/…` nor `http(s)`, but the live day-image PATCH route still validates with the same `value.startsWith("/uploads/") || z.string().url()` fallback the import path just discarded — and `z.string().url()` accepts `javascript:alert(1)`, `data:image/svg+xml,<svg/>` and `file:///etc/passwd`. Any trip writer, including a CONTRIBUTOR member, can therefore still put those strings into the column that `TripDayView` and `TripTimeline` render straight into an `<img src>`.
evidence: Confirmed by reading `dayImageSchemas.ts` at 2026-08-15 — its `imageUrlSchema` is byte-for-byte the predicate `dayImageUrlOrNull` used before this change removed it — and the route is gated by `refuseUnlessTripWriter`, not by ownership. This was knowingly excluded rather than missed: the spec's Never list forbids widening scope to `dayImageSchemas.ts`, DW-8's recorded decision scopes the work to the import boundary, and `tripDayImageRoute.test.ts` pins the current behaviour, so closing it means editing pinned assertions and is a story of its own. The fix is now cheap and was made cheap deliberately: `isSafeStoredImageUrl` (`src/lib/validation/safeStoredImageUrl.ts`) is a standalone predicate with no import-payload knowledge, so `imageUrlSchema` becomes `z.string().trim().refine(isSafeStoredImageUrl, …)` and the `.max(2000)` folds into it. Two consequences to settle when doing it, neither of which the import boundary had to face: a PATCH is a single field, so a `400` there is the proportionate answer rather than the nulled-and-counted treatment AC2 forces on a whole archive; and any row already carrying such a value predates the fix and will keep rendering until it is rewritten, so consider whether a data audit is wanted alongside. Note also the secondary effect while this stays open — a day image stored through the PATCH route as `data:…` now exports verbatim and is nulled on re-import, so the app can produce a backup that does not round-trip through itself.
status: open

### DW-336: `tripRepo.ts` contains two NUL bytes, so `grep` silently finds nothing in it

source_spec: `_bmad-output/implementation-artifacts/spec-import-url-scheme-validation.md`
origin: follow-up review of the import URL scheme validation change, 2026-08-15
location: `travelplan/src/lib/repositories/tripRepo.ts` — byte offsets 61322 and 61899
severity: medium
summary: The file holds two `0x00` bytes, which makes `file` report it as `data` and makes `grep` treat it as binary. A plain `grep -n "isForeignTripUploadUrl" src/lib/repositories/tripRepo.ts` therefore returns **nothing and exits 0** for a symbol defined in that file. It does not report "binary file matches" when piped, so the failure is silent: the search looks like it ran and found no hits. At 137 KB this is the largest and most-searched file in the codebase, and every agent or developer who greps it gets a false negative.
evidence: Found during this review, which is the strongest evidence available for it: two separate `grep` calls against `tripRepo.ts` returned empty, and the same symbols were then read out of the file with `sed` and confirmed present at lines 2260 and 2296. `python3` confirms exactly two NUL bytes at the offsets above and that the file is otherwise valid UTF-8, so nothing is corrupted — the compiler, TypeScript and every test are indifferent. It is pre-existing and not this story's doing: `git show eb3db32:travelplan/src/lib/repositories/tripRepo.ts | file -` also reports `data`, so the bytes predate the baseline. Worth tracing how far back with `git log -p` before deleting them, because whatever wrote them may still be in use. The fix is a one-line strip (`tr -d '\000'`) plus, ideally, a guard so it cannot recur silently — the two offsets fall inside comment prose, so the strip is behaviour-neutral and should be verified by a full `npm test` rather than reasoned about.
status: open

### DW-337: The day-card grid pin asserts which breakpoint a declaration sits under, never what it declares

source_spec: `_bmad-output/implementation-artifacts/spec-dw-14-timeline-layout-source-of-truth.md`
origin: follow-up review of the DW-14 timeline layout change, 2026-08-15
location: `travelplan/test/tripTimelineRoles.test.tsx` — `"declares the day card's own column split under the same \`sm\` condition \`data-layout\` is keyed to"` (:755), and the sibling overview-grid case at :724
severity: low
summary: `emotionPropertyConditions` answers *at which breakpoint* a property is declared, so the pin fails when a key moves to another breakpoint and passes for any values under those keys. Swapping the two column values — `{ xs: "72px 1fr 190px", sm: "56px 1fr" }`, i.e. three columns on phones under a two-column area template and two on desktop under a three-column one — leaves the case green. That is the same auto-placement overflow the comment directly above the templates warns about, so the guard passes through the defect it sits next to.
evidence: Confirmed by mutation during this review: the swapped-values variant passes `tripTimelineRoles.test.tsx` and `tripTimelinePlan.test.tsx` in full. This is a scope boundary rather than an oversight — the spec deliberately scoped the pin to conditions, reasoning that jsdom answers `""` from `getPropertyValue` for both grid shorthands, which is true and is why `emotionPropertyConditions` exists at all (`test/helpers/emotionStyles.ts:142`). The opening left unexplored is that the emitted rule's `cssText` still carries the declaration text even where `getPropertyValue` does not, so a value assertion may be reachable without leaving jsdom; that needs verifying against the actual CSSOM before being promised. Worth weighing against the alternative already recorded as DW-14's own follow-up — a browser-level Playwright check, which would measure real layout instead of re-reading declarations — since one may make the other unnecessary. Applies equally to the overview-grid case at :724, which has the same shape.
status: open

### DW-338: `data-layout` and `isNarrowLayout` now exist solely to be read by one jsdom test

source_spec: `_bmad-output/implementation-artifacts/spec-dw-14-timeline-layout-source-of-truth.md`
origin: follow-up review of the DW-14 timeline layout change, 2026-08-15
location: `travelplan/src/components/features/trips/TripTimeline.tsx:195` (`isNarrowLayout`) and `:935` (`data-layout`)
severity: low
summary: No CSS rule, no component and no end-to-end spec anywhere in the repository selects on `[data-layout]` — its only readers are the two assertions in `tripTimelinePlan.test.tsx` and the boundary case beside them. Now that `tripTimelineRoles.test.tsx` pins the card's real emitted breakpoint conditions for all three of its `sm`-keyed decisions, the attribute is a second, weaker statement of something already covered, and it is not free: `useMediaQuery` keeps a live `matchMedia` subscription and re-renders the whole timeline on every `sm` crossing, for a value that drives no styling. The change's own comment concedes it falls outside DW-106's sanction (which covers only a breakpoint deciding which subtree mounts).
evidence: Verified during this review by searching the repository for `[data-layout]` selectors and for any non-test reader: there are none. Not a defect in the change, which complied with its spec — the 2026-08-08 DW-14 decision explicitly retained the attribute as a declared jsdom shim, and the spec's Never list forbids removing it or rewriting the two assertions, so removal was out of scope by construction. What has changed is the premise: that decision was taken when nothing executable pinned the templates, and one now does. Closing this means deleting `isNarrowLayout`, the attribute and the three cases that read it, then confirming the roles pin still fails under each of the five mutations recorded in this spec's Verification section — if it does, nothing was lost. Sequence it after DW-337 and after DW-14's deferred Playwright follow-up, since both bear on whether the remaining coverage is strong enough to stand alone.
status: open

### DW-339: `emotionPropertyConditions`'s docblock states a jsdom limitation that does not exist

source_spec: `_bmad-output/implementation-artifacts/spec-dw-14-timeline-layout-source-of-truth.md`
origin: follow-up review of the DW-14 timeline layout change, 2026-08-15
location: `travelplan/test/helpers/emotionStyles.ts:129-141` — the docblock above `emotionPropertyConditions`
severity: low
summary: The docblock justifies the whole helper with "jsdom's CSSOM parses some shorthands into the rule's property list but implements no getter for them - `grid-template-columns` is one: it shows up in `Array.from(rule.style)` while `getPropertyValue` returns `""`, so `emotionDeclarations` reports nothing for it." In this repo's jsdom that is false: `getPropertyValue` returns the real declared value for both `grid-template-columns` and `grid-template-areas`. The helper still has a legitimate narrower use — asking *whether* a property is declared without committing to its text — but its stated reason for existing is wrong, and being wrong it has already propagated: the claim was copied into this spec's Code Map, into the day-card pin's comment (corrected in this pass), and into DW-337's evidence, which records the value assertion as an unverified possibility when it is in fact available today.
evidence: Measured directly during this review with a throwaway jsdom case rendering the day card's exact `sx` through the repo's own helpers. `emotionDeclarations(el, "grid-template-columns").media` returned `{"(min-width:0px)": ["56px 1fr"], "(min-width:600px)": ["72px 1fr 190px"]}` and `grid-template-areas` likewise returned both full area strings — not `""`. The day-card pin has since been rewritten onto `emotionDeclarations` and now catches value drift that was previously green (two mutations verified). What remains open is the docblock itself and the one caller still resting on it: the Story 6.14 overview-grid case (`tripTimelineRoles.test.tsx:724`), which asserts conditions only and would pass with the two column values swapped. Closing this means correcting the docblock to describe what the helper is *for* rather than what jsdom supposedly cannot do, and lifting that case onto `emotionDeclarations` the same way. Kept separate from this change because `emotionStyles.ts` is shared by several suites and the spec scoped this bundle to the day card.
status: open

### DW-340: The overview grid still hardcodes `md` twice — the DW-14 duplication, in the pair DW-106 called consequential

source_spec: `_bmad-output/implementation-artifacts/spec-dw-14-timeline-layout-source-of-truth.md`
origin: follow-up review of the DW-14 timeline layout change, 2026-08-15
location: `travelplan/src/components/features/trips/TripTimeline.tsx:209` (`isTwoColumnLayout` = `useMediaQuery(theme.breakpoints.up("md"))`) and `:795` (`gridTemplateColumns: { xs: "1fr", md: "1.7fr 1fr" }`, with `gap: { xs: 2, md: 0 }` on the next line)
severity: low
summary: DW-14 was filed against one breakpoint written twice for one decision, and this change resolved it for the day card by putting both sites behind `TIMELINE_CARD_LAYOUT_BREAKPOINT`. The overview grid one level up has the identical shape and did not get the treatment: `up("md")` and the literal `md:` keys are two independently written references to one layout switch, so moving the grid to another breakpoint leaves `isTwoColumnLayout` answering for the old one. It matters more here than it did on the card, because by DW-106's own finding this is the breakpoint that decides *which subtree the trip-controls card mounts in* — a mismatch reorders the page rather than restyling a row. The comment at `:198` also restates the `sx` line as prose, giving the same value a third copy that can rot on its own.
evidence: Read directly from `TripTimeline.tsx` at 2026-08-15; the two sites carry no shared token. Deliberately out of scope rather than missed — the spec's Never list forbids touching `isTwoColumnLayout` or its DW-106/DW-107 comment block, and the day card was the reported instance. The mechanism to reuse is now in the same file and proven, so closing this is mostly mechanical: a second module-level `Exclude<Breakpoint, "xs">` constant read by the `useMediaQuery` call and by both responsive objects. One thing to settle first that the day card did not face — `tripTimelineRoles.test.tsx:724` and the `SINGLE_COLUMN_WIDTHS` cases pin the `md` condition by hand from `MD_MEDIA_CONDITION`, and `tripTimelineControlsFocus.test.tsx` derives its mocked width from `breakpoints.values.md`, so three harnesses would need to move with the constant.
status: open

### DW-341: `tripTimelinePlan.test.tsx`'s `setMatchMedia` answers `true` to every query that carries no width bound

source_spec: `_bmad-output/implementation-artifacts/spec-dw-14-timeline-layout-source-of-truth.md`
origin: follow-up review of the DW-14 timeline layout change, 2026-08-15
location: `travelplan/test/tripTimelinePlan.test.tsx:43-66` — the `setMatchMedia` helper
severity: low
summary: The helper parses `min-width` / `max-width` out of the query and defaults the bounds it does not find to `0` and `Infinity`. A query with neither — `(prefers-reduced-motion: reduce)`, `(hover: none)`, `print`, `(prefers-color-scheme: dark)` — therefore falls through as `0 <= width <= Infinity` and matches. The two sibling harnesses answer `false` for exactly that case and say so in a comment: `setViewportWidth` in `tripTimelineRoles.test.tsx:85-90`, and the `useMediaQuery` mock in `tripTimelineControlsFocus.test.tsx` (rewritten this pass to the same rule). So the three cases in this file that install a viewport render in a different mode from the rest of the suite, and any future component or MUI internal that asks a non-width question gets the opposite answer here.
evidence: Read from the helper at 2026-08-15; the `!maxWidthMatch && !minWidthMatch` early return its two siblings both carry is absent. Inert today — nothing under `TripTimeline` asks a non-width media question, so no assertion currently depends on it either way — which is why it is a latent trap rather than a live bug: the day it stops being inert, it fails as a rendering-mode difference between two neighbouring files, not as anything that names `matchMedia`. Explicitly not fixed here: the spec's Never list forbids modifying the `matchMedia` stubs in this file, and the three-line early return is the whole fix, so it wants doing under a story that can also re-run the file's 16 cases against it.
status: open

### DW-342: A DW-107 case in `tripTimelineControlsFocus.test.tsx` passes whether or not the card moves

source_spec: `_bmad-output/implementation-artifacts/spec-dw-14-timeline-layout-source-of-truth.md`
origin: follow-up review of the DW-14 timeline layout change, 2026-08-15
location: `travelplan/test/tripTimelineControlsFocus.test.tsx` — the `toBeNull()` assertion on the main column's controls card (~:242)
severity: low
summary: The case establishes the single-column layout and then asserts the controls card is *absent* from the main column. A negative assertion of that shape also holds when the layout never changed, when the mock went inert, or when the card failed to render at all — so it cannot distinguish "the card moved to the sidebar" from "nothing happened". It is the one case in the file with no positive counterpart pinning where the card actually ended up.
evidence: Surfaced by the edge-case pass and consistent with the file's structure: the sibling cases assert presence in the slot they expect, this one only asserts absence from the slot it does not. The mock rewrite in this pass makes an inert-mock failure less likely — a wrong `md` value now fails the positive cases outright instead of silently answering `true` — but it does not make this assertion falsifiable, which is a property of the assertion. Closing it is one added line: query the sidebar container and assert the card is there, so the pair states a move rather than an absence. Left out of this change because the case belongs to DW-107 and this bundle's only business in the file was the `useMediaQuery` mock.
status: open

### DW-343: Follow-up review still recommended for dw-timeline-layout-source-of-truth after the damping cap was spent
origin: review-budget-followup
location: n/a
source_spec: `spec-dw-14-timeline-layout-source-of-truth.md`
severity: low
reason: The follow-up-review damping cap (limits.max_followup_reviews = 1) was spent with the story finalized (status: done, verify green) while the review pass still recommended an independent follow-up. The work was committed by bmad-loop run 20260815-121825-9e9e; this entry preserves the lingering recommendation for a deliberate later review.
status: open

### DW-344: The full-page maps' fixed-offset height cannot absorb the chrome that varies, so the fit breaks in ordinary states

source_spec: `_bmad-output/implementation-artifacts/spec-dw-map-panels-and-full-page.md`
origin: follow-up review of the DW-15/56/57/59 map change, 2026-08-15
location: `travelplan/src/components/features/trips/TripDayMapFullPage.tsx` (`FULL_PAGE_MAP_HEIGHT`, the `missingLocations` list and the `routingUnavailable` warning below the map) and `TripOverviewMapFullPage.tsx` (same constant, the same missing-locations list, and the trip-name subline above the map)
severity: medium
summary: `FULL_PAGE_MAP_HEIGHT` subtracts one constant measured on a card that shows no missing-locations list, no routing warning and a trip name short enough not to wrap. All three of those are ordinary states, not corner cases — the missing-locations list exists precisely because plan items and stays without coordinates are common, and `routingUnavailable` is set by the routine failure path of `/api/trips/{id}/days/{id}/route`. Whenever one of them renders, the document exceeds the viewport by that block's height and the screen scrolls: the same symptom DW-59 was filed about, now reachable through a different door. A wrapped trip name is the cheapest trigger — one extra 17px line.
evidence: Confirmed independently by both review passes against the source at 2026-08-15. The blocks are siblings of the map inside the same `gap={2}` column, so nothing subtracts them from the map's own height, and no test covers a full-page map in any of the three states. Deliberately not fixed in this change: the spec's Never list forbids replacing the fixed-offset approach with a measured or observer-driven layout, and every honest fix here is exactly that — either the map flex-grows inside a `100vh` flex column, or the constant gains terms for the optional blocks. Worth taking with the sibling entry on viewport units, since both want the same rewrite.
status: open

### DW-345: The full-page map constants are calibrated for desktop `md` only — `100vh` overshoots on mobile and the container band is wrong below `md`

source_spec: `_bmad-output/implementation-artifacts/spec-dw-map-panels-and-full-page.md`
origin: follow-up review of the DW-15/56/57/59 map change, 2026-08-15
location: `travelplan/src/components/features/trips/TripOverviewMapFullPage.tsx` and `TripDayMapFullPage.tsx` (`FULL_PAGE_MAP_HEIGHT`), against `src/app/(routes)/trips/[id]/map/page.tsx` and `.../days/[dayId]/map/page.tsx` (`Container sx={{ py: { xs: 4, md: 6 } }}`)
severity: medium
summary: Two separate things go wrong below `md`. First, `100vh` on iOS Safari and other mobile browsers resolves to the *largest* viewport — URL bar retracted — so `calc(100vh - 331px)` exceeds the visible area and the page scrolls by the URL-bar height on every phone, which is the defect DW-59 exists to prevent. `100dvh` is the unit for this and the repo already uses it for the same reason in `AuthScreenShell.tsx`. Second, the 331px band table counts 96px for `Container py={6}`, but below `md` the padding is `py={4}` — 64px — so the subtraction is 32px too large and the map leaves an unused strip. The first costs a scrollbar, the second costs space.
evidence: Read from the two page shells and the two constants at 2026-08-15; both flagged independently by the two review passes, and the `dvh` precedent verified in `AuthScreenShell.tsx`. Out of scope for this change: DW-59's acceptance measured 1440x1080 and 1280x620 only, so no mobile viewport was ever in the contract, and switching the unit without a mobile measurement would trade a known-good desktop fit for an unverified one. Closing it means one responsive constant (`{ xs: calc(100dvh - 299px), md: calc(100dvh - 331px) }`) and a measurement pass on a real handset or an emulated one with a retracting URL bar.
status: open

### DW-346: The two map preview panels no longer look alike — only the overview one gained a frame

source_spec: `_bmad-output/implementation-artifacts/spec-dw-map-panels-and-full-page.md`
origin: follow-up review of the DW-15/56/57/59 map change, 2026-08-15
location: `travelplan/src/components/features/trips/TripDayMapPanel.tsx` (the populated map wrapper, `height: DAY_MAP_PANEL_HEIGHT` with no border) against `TripOverviewMapPanel.tsx` (the same wrapper, now `border: 1px solid tokens.border` on `background.default` with the map sized to the content box)
severity: low
summary: DW-15 was filed against the overview panel and fixed there: its populated preview now carries the same 1px frame the dashed empty state always had. `TripDayMapPanel` renders the visually identical card at the same 150px height and did not get the treatment, so the route preview on `/trips/{id}` is framed and the day preview on `/trips/{id}/days/{dayId}` is not. DW-15's own stated reason for the frame — "without it the tiles bleed straight into the card with no edge of their own" — applies verbatim to the untouched panel.
evidence: Read from both components at 2026-08-15. Correctly out of scope rather than missed: the spec named `TripOverviewMapPanel` as DW-15's subject and the day panel as the *reference* implementation, so widening it would have been scope the story did not carry. Closing it is the same three `sx` lines plus the content-box subtraction the overview panel now documents (`MAP_PREVIEW_HEIGHT - 2 * MAP_PREVIEW_BORDER`, needed because `globals.css` puts everything in `border-box`) — and the day panel's existing "the map must be told its height" comment is the one that warns about precisely the clipping this would otherwise reintroduce.
status: open

### DW-347: All four map surfaces load Leaflet with no `loading` fallback, so the map area collapses between skeleton and chunk

source_spec: `_bmad-output/implementation-artifacts/spec-dw-map-panels-and-full-page.md`
origin: follow-up review of the DW-15/56/57/59 map change, 2026-08-15
location: `travelplan/src/components/features/trips/TripDayMapFullPage.tsx:23`, `TripOverviewMapFullPage.tsx:13`, `TripDayMapPanel.tsx:18`, `TripOverviewMapPanel.tsx:10` — each `dynamic(() => import("./…LeafletMap"), { ssr: false })`
severity: low
summary: None of the four passes `loading`, and the wrapper Box around each map takes its height from the child rather than setting one. So on first paint the sequence is: data resolves, the `Skeleton height={FULL_PAGE_MAP_HEIGHT}` unmounts, and until the Leaflet chunk arrives the card collapses to its padding — then jumps back to full height. On the two full-page screens that is a viewport-sized reflow of the page's primary content; on the previews it is 150px.
evidence: All four call sites read at 2026-08-15 and confirmed identical. Pre-existing on three of them since their Leaflet children were first split out; the fourth joined the pattern in this change, where matching its siblings was the correct call and adding a loading state to one of four would have been the inconsistent one. The fix is uniform and small — `loading: () => <Skeleton variant="rectangular" height={…} sx={{ borderRadius: "6px" }} />` on each, reusing the height each surface already has — but it wants doing to all four together, which is a story rather than a patch.
status: open

### DW-348: Nothing pins the 331px band table, so the primary DW-59 defect has no automated guard

source_spec: `_bmad-output/implementation-artifacts/spec-dw-map-panels-and-full-page.md`
origin: second follow-up review of the DW-15/56/57/59 map change, 2026-08-15
location: `travelplan/src/components/features/trips/TripOverviewMapFullPage.tsx` and `TripDayMapFullPage.tsx` (`FULL_PAGE_MAP_HEIGHT` and its band table), against `src/components/AppHeader.tsx` (`Toolbar sx={{ minHeight: 72 }}`) and `src/theme.ts` (`MuiButton.root` minHeight)
severity: medium
summary: DW-59's scroll had two causes and only the secondary one is now guarded. The `100vh` floor on the page shells is pinned by `fullViewportFloor.ts` and its own suite; the constant itself — the part that was actually wrong, under-measuring the chrome by 7px — is a hand-derived sum of seven bands read out of theme values that no assertion touches. Change `Toolbar minHeight`, `MuiButton.root.minHeight`, the card's 18px padding or the `labelCaps` font size and the scrollbar returns with every test green. The header band is the softest of the seven twice over: `minHeight: 72` is a *minimum*, so the header can also grow on its own (a wrapped nav label, a taller avatar) without anything in `theme.ts` changing at all.
evidence: Both reviewers reached this independently and it is visible in the source at 2026-08-15: the docblock's own enforcement mechanism is the sentence "Re-derive every band from source before changing anything above the map", which is a request, not a check. Precedent for closing it exists in this same change — `fullViewportFloor.test.ts` shows the shape of a guard for an untestable-by-rendering property. The cheap version is a unit test that recomputes the sum from the theme (`theme.components.MuiButton.styleOverrides.root.minHeight`, the Toolbar minHeight, the card padding) and asserts it equals the number in the constant, so a theme edit fails here rather than in a browser nobody opens. The thorough version is the browser measurement the acceptance criterion actually names, which no session has been able to run — see the residual risk recorded on the spec.
status: open

### DW-349: The full-viewport-floor guard is a two-file literal-path source scan, so the floor can return through any door it does not name

source_spec: `_bmad-output/implementation-artifacts/spec-dw-map-panels-and-full-page.md`
origin: second follow-up review of the DW-15/56/57/59 map change, 2026-08-15
location: `travelplan/test/helpers/fullViewportFloor.ts` (`expectNoFullViewportFloor`), called from `test/tripOverviewMapFullPage.test.tsx` and `test/tripDayMapFullPage.test.tsx`
severity: low
summary: The property the guard protects is a rendered document height; the thing it checks is two files' source text. A `minHeight: "100vh"` introduced in `(routes)/layout.tsx`, in a shared wrapper component, or through indirection in the shell itself (`const FULL = "100vh"; sx={{ minHeight: FULL }}`) reproduces DW-59 exactly while both assertions stay green — the guard only ever sees the two page files, and only ever recognises a literal.
evidence: Read from the helper at 2026-08-15 and raised by both reviewers. The two-file scoping is deliberate and documented — five other pages carry the floor legitimately, one of them (the print sheet, DW-198) as the correct answer — so widening the call sites is a decision about those pages, not a tidy-up, and that part is correctly out of scope here. The indirection blind spot is the part that is simply unrecorded: the docblock lists `stripComments`'s two inherited limits but not this one. Closing it is either an added assignment branch (`= ["'\`]100[dsl]?vh["'\`]` in the scanned file) plus a documented note that cross-module indirection remains out of reach, or the real answer — the browser measurement, which is what the docblock already calls the real check.
status: open

### DW-350: The SSR guard hardcodes the four map surfaces, so a fifth ships the same 500 unguarded

source_spec: `_bmad-output/implementation-artifacts/spec-dw-map-panels-and-full-page.md`
origin: second follow-up review of the DW-15/56/57/59 map change, 2026-08-15
location: `travelplan/test/tripMapServerRender.test.ts` — the two `it.each` component-name lists
severity: low
summary: The suite exists because `TripDayMapFullPage` statically imported its Leaflet child and `/trips/{id}/days/{dayId}/map` answered 500 in dev and in production alike, and its own docblock's summary of why is "Nothing caught it". It now names four components by hand. A fifth map surface — added by a story that has no reason to know this file exists — reaches production with the identical defect and the identical silence.
evidence: Read at 2026-08-15. The four names are the complete set today, verified against `src/components/features/trips/`, so this is a latent gap rather than a live one. Closing it means deriving the list instead of writing it: enumerate the files under `src/components/features/trips/` whose source imports a `*Leaflet*` module and assert the property over that set, which also makes the suite fail loudly when a surface is *renamed* rather than silently checking three of four. Left out of this pass because it changes what the suite iterates rather than what it asserts, and the assertion half had its own defects to fix first.
status: open

### DW-351: The coupled preview height/border arithmetic that fixed the clipped route has no test

source_spec: `_bmad-output/implementation-artifacts/spec-dw-map-panels-and-full-page.md`
origin: second follow-up review of the DW-15/56/57/59 map change, 2026-08-15
location: `travelplan/src/components/features/trips/TripOverviewMapPanel.tsx` (`MAP_PREVIEW_HEIGHT`, `MAP_PREVIEW_BORDER`, and the `MAP_PREVIEW_HEIGHT - 2 * MAP_PREVIEW_BORDER` height passed to the map) against `test/tripOverviewMapPanel.test.tsx`
severity: low
summary: DW-15's frame clipped the bottom of the route the first time it shipped: `globals.css` puts everything in `border-box`, so a bordered 150px wrapper has a 148px content box while the map was still told 150. The fix introduced the two constants and the subtraction, and carries a comment warning that two independent spellings of the border width would let a thicker frame clip the route again. Nothing asserts any of it — the four tests added to that suite cover only the caption. `MAP_PREVIEW_BORDER` could be deleted, or the outer height passed to the map, and the suite stays green.
evidence: Read from the component and its suite at 2026-08-15. The regression is cosmetic and small — two clipped pixels at the bottom of a 150px preview — which is why it is low rather than medium, but it is also a regression that already happened once and was caught by a human looking at a browser rather than by anything repeatable. Closing it is one assertion on the mocked Leaflet child's `height` prop, which the suite's existing mock already receives; worth taking together with DW-346, since that entry brings the same border to `TripDayMapPanel` and would want the same assertion on the same day.
status: open

### DW-352: The dashboard header sub-line and stat strip quote the capped page as though it were the whole account

source_spec: `_bmad-output/implementation-artifacts/spec-trips-list-query-performance.md`
origin: follow-up review of the trips-list-query-performance change, 2026-08-15
location: `travelplan/src/components/features/trips/TripsDashboard.tsx` — `subline` (~line 279), `totalCost` / `activeTrips` / `openItems` (~lines 261-274) and the `stat-total-cost` cell; labels `trips.dashboard.statTotalCost` (`src/i18n/en.ts`, `de.ts`)
severity: medium
summary: `listTripsForUser` now returns at most `TRIPS_LIST_LIMIT` (200) rows, and every aggregate on the surface is still computed from the rows on screen. On an over-cap account the header sub-line reads "200 trips" directly under the page title while the new advisory line, further down and in smaller grey type, reads "Showing 200 of 240 trips" — two different counts for one account on one screen, with the more prominent one wrong. `statTotalCost` is worse than merely truncated: it is labelled "Costs so far (all trips)" / "Kosten bisher (alle Reisen)", a claim the code no longer honours. `statActiveTrips` and `statOpenItems` under-report the same way without an explicit "all" in the label.
evidence: Read from the component at 2026-08-15; both reviewers raised it independently. Before this change the list was uncapped, so "all trips" was accurate — the truncation that makes the label false is new here, which is why this is deferred rather than dropped. It was consciously left out of the change: this spec's **Never** forbids altering the stat strip's populations, and the sub-line is the sibling expression of the same decision, so touching either is a scope call rather than a fix. It is also unreachable below 200 trips, which no current account approaches. Closing it is a labelling and wording decision, not a query change: either the aggregates move server-side so they can honestly cover the account, or the labels stop claiming "all" whenever `totalCount > trips.length` (a `statTotalCostPage` variant selected on the same condition that draws the advisory line), and the sub-line quotes `totalCount` rather than `trips.length`. Whichever is chosen should be applied to all four figures at once, so the surface does not end up half-corrected.
status: open

### DW-353: The two systemd units are not under version control

source_spec: `_bmad-output/implementation-artifacts/8-1-node-24-runtime-upgrade.md`
origin: split out of `DW-333` when the deploy script was committed, 2026-08-15
location: server-side `/etc/systemd/system/TravelPlan.service` and `/etc/systemd/system/TravelBlogs.service`; absent from this repository
severity: medium
summary: `DW-333` closed by committing the deploy script to `deploy/`. The units are the other half of the same argument and are still only on the server: they carry the Node 24 pinning that makes the application run at all (`Environment=PATH` plus an absolute `ExecStart`), every environment variable the service reads, the `Restart=on-failure` policy, and the `User=app` under which both applications run. None of it can be reviewed, diffed or restored, and a host loss takes the knowledge with it.
evidence: Established on 2026-08-12 by reading the units off the running services, and unchanged since apart from the Node 24 pinning and the `APP_BASE_URL` addition. Their content is described in `docs/deployment-configuration.md` under "The systemd unit", which is a mitigation rather than a fix — prose drifts from the artefact the moment either changes, exactly as `deploy/README.md` says about the deploy script. **`TravelPlan.service` cannot be committed as it stands**: it holds `JWT_SECRET` as an inline `Environment=` value, and `DW-331` records the decision to leave it there. The way in is a redacted template — `JWT_SECRET=CHANGE_ME` with a comment naming the real value's location — committed as `deploy/TravelPlan.service.template` beside the script, plus the same `sha256sum` drift warning the deploy README already carries for its own copy. `TravelBlogs.service` has no such obstacle: it uses `EnvironmentFile=` and could be committed verbatim today, which is worth noting as evidence that the `EnvironmentFile` shape is the better one independently of the security argument.
status: open

### DW-354: The day-view comment claims the proxy 403s *every* `/api/trips/*` request, but the import route is excluded from the matcher

source_spec: `_bmad-output/implementation-artifacts/8-2-middleware-to-proxy.md`
origin: code review of 8-2-middleware-to-proxy, 2026-09-20
location: `travelplan/src/components/features/trips/TripDayView.tsx:2968`, mirrored in `travelplan/test/tripDayViewLayout.test.tsx`
severity: low
summary: The comment states that the proxy "answers every `/api/trips/*` request from a must-change-password session with a 403". It does not. `config.matcher` in `src/proxy.ts` carries `"/api/trips/:path((?!import/?$).*)"`, whose negative lookahead deliberately keeps `/api/trips/import` and `/api/trips/import/` out of the matcher — the exclusion Story 2.34 exists to preserve and which `proxy.ts`'s own matcher comment explains at length. `/api/trips/import` reaches its handler unguarded by the proxy and self-guards with `requireSession` instead, so a must-change-password session gets whatever that route decides, not a proxy 403.
evidence: Read at 2026-09-20 during the code review of Story 8.2. Pre-existing — the overstatement predates the rename and Story 8.2's sweep only changed the noun (`middleware` → `proxy`) on that line, which is why it is deferred rather than patched with the rest of the sweep's prose. Closing it is a few words ("every `/api/trips/*` request except `import`"), best taken together with any future pass over the Story 2.34 comment cluster, since the same exclusion is explained correctly in `proxy.ts`, `next.config.ts`, `bodyLimit.ts` and `importLimits.ts` and only this one site gets it wrong.
status: open

## Deferred from: code review of 10-1-a-price-in-another-currency (2026-09-20)

### DW-355: The server never checks that the stored euro figure follows from the stored rate

source_spec: `_bmad-output/implementation-artifacts/10-1-a-price-in-another-currency.md`
origin: code review of 10-1-a-price-in-another-currency, 2026-09-20
location: `travelplan/src/lib/validation/costCurrencySchemas.ts:76` (`refineCostCurrency`)
severity: medium
summary: `refineCostCurrency` validates completeness (all four or none), the EUR exclusion, rate positivity, the date shape, and that the payment originals sum to `costOriginalAmount` — but never that `Math.round(costOriginalAmount / costRate)` is anywhere near `costCents`. A payload claiming `costOriginalAmount: 10000, costRate: 1.146, costCents: 11460` is stored happily, which is the multiply-instead-of-divide error the story's own Dev Notes call "the one likely silent error".
evidence: Read at 2026-09-20 during the code review of Story 10.1. Not required by any AC — AC7 pins the direction with a hand-checked figure in `test/convertCost.test.ts`, which protects the one call site that already gets it right but nothing else. Closing it needs a tolerance policy (floats, and the residual sweep means the relation is exact only for the parent, not per payment row), which is why it is not a same-session patch.
status: open

### DW-356: `originalAmountSchema` has no upper bound while `costSchema` caps `costCents`

source_spec: `_bmad-output/implementation-artifacts/10-1-a-price-in-another-currency.md`
origin: code review of 10-1-a-price-in-another-currency, 2026-09-20
location: `travelplan/src/lib/validation/costCurrencySchemas.ts:41`
severity: low
summary: `originalAmountSchema` is `.int().min(0)` with no `.max(…)`, against `accommodationSchemas.ts`'s `costSchema.max(100000000)`. The activity cost field has no client or server ceiling at all, so a large typed amount in a weak currency produces a `cost_original_amount` far past anything the euro column would accept.
evidence: Read at 2026-09-20 during the code review of Story 10.1. This is the `DW-249` family ("an upper bound on the activity cost field or on payment rows"), which Story 10.1's Dev Notes list under "Explicitly out of scope" while noting that weak-currency hundredths reach large values quickly. Best closed together with `DW-249` rather than piecemeal, since the right bound for `costOriginalAmount` depends on what bound the activity field gets.
status: open

### DW-357: Live conversion captions round per box and disagree with the stored residual sweep

source_spec: `_bmad-output/implementation-artifacts/10-1-a-price-in-another-currency.md`
origin: code review of 10-1-a-price-in-another-currency, 2026-09-20
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx:658`, mirrored at `TripDayPlanDialog.tsx:929`
severity: low
summary: `convertedCaption` computes `Math.round(typed / rate)` independently for the cost box and for each payment row, while `convertEntryToCents` sweeps the leftover cent into the largest row before saving. The per-row captions can therefore sum to one cent away from the cost caption, and one row's stored figure can differ by a cent from the caption printed beside it.
evidence: Read at 2026-09-20 during the code review of Story 10.1. Cosmetic — the stored values reconcile exactly, which is the invariant that matters, and the discrepancy is at most one cent on the last row. Closing it means running the captions through `convertEntryToCents` rather than rounding independently, which couples read-only feedback to the submit path for a one-cent display gain.
status: open

### DW-358: `buildDefaultPayments` mixes currencies across rows when a foreign parent has a row with a null `amountOriginal`

source_spec: `_bmad-output/implementation-artifacts/10-1-a-price-in-another-currency.md`
origin: code review of 10-1-a-price-in-another-currency, 2026-09-20
location: `travelplan/src/components/features/trips/TripAccommodationDialog.tsx:389`, mirrored in `TripDayPlanDialog.tsx`
severity: low
summary: The seed is `isForeign && typeof payment.amountOriginal === "number" ? payment.amountOriginal : payment.amountCents`, per row. A foreign parent whose rows lack originals renders the typed foreign figure in one row and euro cents in its neighbour, in the same column, and an unchanged save writes that mixture back.
evidence: Read at 2026-09-20 during the code review of Story 10.1. Deferred rather than patched because the shape is unreachable through supported paths once the `copyAccommodationFromPreviousNight` defect found by the same review is fixed: `refineCostCurrency`'s "Every payment must carry its original amount" refuses it on every write path. Worth revisiting only if a path is found that produces it.
status: open

### DW-359: `convertEntryToCents` can throw straight through an unwrapped async submit handler

source_spec: `_bmad-output/implementation-artifacts/10-1-a-price-in-another-currency.md`
origin: code review of 10-1-a-price-in-another-currency, 2026-09-20
location: `travelplan/src/lib/trips/convertCost.ts:104`; callers at `TripAccommodationDialog.tsx:1259` and `TripDayPlanDialog.tsx:1436`
severity: low
summary: The reconciliation guard throws `"Converted payments do not reconcile with the converted cost"`, and neither dialog wraps the call in a `try`. If it were ever reached the result is an unhandled rejection inside `onSubmit`: a Save button that stops responding with no message anywhere.
evidence: Read at 2026-09-20 during the code review of Story 10.1. The function's own comment argues the state is unreachable by construction — the residual sweep makes the sum exact — and the review found no path to it, which is exactly why nobody has tested what the dialog does if it is reached. Closing it is a `try`/`catch` around the call that falls back to the euro path and sets the banner.
status: open

### DW-360: The activity dialog's currency tests drive a mocked `<select>` while the stay dialog's drive the real MUI menu

source_spec: `_bmad-output/implementation-artifacts/10-1-a-price-in-another-currency.md`
origin: code review of 10-1-a-price-in-another-currency, 2026-09-20
location: `travelplan/test/tripDayPlanDialog.test.tsx` (module mock replacing MUI `Select`/`MenuItem`)
severity: low
summary: Every currency assertion in the activity-dialog suite drives a native `<select>`/`<option>` substituted by a module mock, so the real control is never exercised there. The stay-dialog suite uses the real MUI menu with `mouseDown` plus a listbox query. A break in `MoneyField`'s labelling or in the `htmlFor` association would be caught by one suite and passed by the other.
evidence: Read at 2026-09-20 during the code review of Story 10.1. Not a defect — the mock exists because MUI's menu is awkward in jsdom, and the stay-dialog suite does cover the real control. Recorded so the asymmetry is a known choice rather than something a later reader mistakes for equal coverage.
status: open

### DW-361: `check:migrations` passes vacuously while a new migration is untracked

source_spec: `_bmad-output/implementation-artifacts/10-1-a-price-in-another-currency.md`
origin: code review of 10-1-a-price-in-another-currency, 2026-09-20
location: `travelplan/scripts/check-migration-immutability.sh`
severity: low
summary: Run against Story 10.1's working tree the script reports "Migration immutability check passed (no migration changes)" even though `prisma/migrations/20260920120000_add_cost_currency_metadata/` is a new, unstaged folder. The check compares tracked migration files, so an untracked migration is invisible to it and the green tick says nothing about the migration the story added.
evidence: Observed at 2026-09-20 during the code review of Story 10.1, where the story's completion notes cite the passing check as evidence for the migration. It resolves itself the moment the work is staged, so it is not a defect in the script's contract — but a developer reading a green tick before committing is being told less than they think. Closing it would mean having the script consider untracked files under `prisma/migrations/` too.
status: open

### DW-362: The offline PDF packet shows no costs, so it carries no conversion receipt

source_spec: `_bmad-output/implementation-artifacts/10-2-the-rate-that-was-used.md`
origin: story 10-2-the-rate-that-was-used, 2026-09-20
location: `travelplan/src/lib/trips/packetPdf.ts` (`buildDocumentPacket` `:665-848`, `drawLabelPage` `:412-461`, `toWinAnsiText` `:98-143`), `travelplan/src/lib/trips/printDocuments.ts`
severity: low
summary: Epic 10 names the offline PDF packet as a surface that should carry the conversion receipt. It cannot today, and Story 10.2 reduced its scope to exclude it. The packet is a document merger, not a rendering of the day plan: it emits a label page plus the attached document, per document, and the only text it ever draws is four strings in `drawLabelPage` — a heading, the entry label, the file name and a failure sentence. It has no itinerary, no entries and no cost figures, so there is no converted cost in it to annotate. The receipt remains reachable on the printed day sheet, which Story 10.2's AC5 does cover.
evidence: Verified against the working tree at `5c44eb0` while Story 10.2 was written, and re-confirmed during its implementation — `packetPdf.ts`, `printDocuments.ts` and the packet route are untouched by that story and their four suites pass unmodified. Three obstacles make this its own piece of work rather than a line of code: (1) `toWinAnsiText` replaces every character outside `0x20-0x7E` and `0xA0-0xFF` with `?`, so **both `€` and `≈` degrade to `?`** — deliberately, per the docblock at `:98-122`, because WinAnsi maps `\x80-\x9F` by different code points than Unicode and admitting them means carrying a transcoding table; money text in the packet needs that decision made first. (2) `drawLabelPage` has no `y = 0` floor check, so extra lines pushed onto a fixed-height label page are still drawn, below the paper, with no change to page count or size. (3) `printDocuments.ts` must stay free of any `"use client"` module below it because the Node route handler imports it, so threading per-entry costs through `PacketDocument` changes that contract. Closing this means deciding what the packet is for first: putting a price onto a label page whose job is to announce "this is the Hilton booking PDF" would be inventing a new content type, not satisfying an AC.
status: open

### DW-363: `formatExchangeRate`'s 2–5 digit window can truncate a rate, or print `0,00`

source_spec: `_bmad-output/implementation-artifacts/10-2-the-rate-that-was-used.md`
origin: code review of 10-2-the-rate-that-was-used, 2026-09-20
location: `travelplan/src/lib/trips/convertCost.ts:154-158`, reached from `formatCostOriginal` `:194`
severity: low
summary: `formatExchangeRate` pins `minimumFractionDigits: 2` and `maximumFractionDigits: 5`, but `rateSchema` (`costCurrencySchemas.ts:31-34`) accepts any positive finite number with no bound or precision constraint, and `tripImportSchemas` reuses it. A rate of `1.23456789` displays as `1,23457`, and a rate of `1e-7` displays as the string `0,00` — a receipt that reads as a division by zero beneath a very large euro figure. `formatCostOriginal` guards `rate <= 0` but not a rate that rounds away at display precision.
evidence: Both outputs confirmed by execution at review time (`Intl.NumberFormat` with the exact options the helper passes). Not reachable through the dialogs, which source rates from the ECB feed and land well inside the window; it needs an imported archive or a hand-edited row. Deferred rather than patched because the fix is a product decision rather than a correction — either widen the window, or return `null` for a rate that cannot be displayed at a precision that reproduces the figure, and the second changes what "a receipt exists" means.
status: open

### DW-364: A zero-exponent currency with a fractional hundredths amount misstates the original

source_spec: `_bmad-output/implementation-artifacts/10-2-the-rate-that-was-used.md`
origin: code review of 10-2-the-rate-that-was-used, 2026-09-20
location: `travelplan/src/lib/trips/convertCost.ts:126-137` (`formatForeignAmount`)
severity: low
summary: `originalAmountSchema` requires a non-negative integer in hundredths and places no per-currency restriction, so `¥5000.50` stores `costOriginalAmount: 500050`. `formatForeignAmount` divides by 100 and lets `Intl` apply the currency's own fraction digits, which for JPY, KRW and ISK is zero — so the receipt renders `5.001 ¥` while the euro figure beside it was derived from ¥5000.50. The storage asymmetry is deliberate and documented (`amountOriginal` is always hundredths); the display consequence for zero-exponent currencies is not.
evidence: Confirmed by execution at review time: `Intl.NumberFormat("de-DE", { style: "currency", currency: "JPY" }).format(5000.5)` returns `5.001 ¥`. Story 10.2's JPY test covers only a whole-yen value, so the rounding path is untested. Closing this means either refusing fractional entry for zero-exponent currencies at the dialog, or rendering the stored hundredths faithfully, which would contradict AC1's "the currency's own fraction digits" rule.
status: open

### DW-365: A long receipt breaks mid-number on the two cards and overflows in the breakdown list

source_spec: `_bmad-output/implementation-artifacts/10-2-the-rate-that-was-used.md`
origin: code review of 10-2-the-rate-that-was-used, 2026-09-20
location: `travelplan/src/components/features/trips/TripDayView.tsx:4052` and `:4243` (`overflowWrap: "anywhere"`) versus `:4342` (`flexShrink: 0`, `maxWidth: "65%"`, no wrap override)
severity: low
summary: The three day-view sites resolve the width problem in opposite directions, so a long receipt fails differently depending on where it lands. On the two `tl-card`s `overflow-wrap: anywhere` permits a break inside a number, so a reader can see `IDR 10.000.` / `000 zu 17.800,00` — a mangled figure on a line whose only purpose is to be checked digit by digit. In the breakdown list the column cannot shrink and the annotation has no wrap allowance, so the same string overflows the 65% cap instead.
evidence: `Intl` renders 10,000,000 IDR as `10.000.000 IDR` (no symbol, zero fraction digits) — confirmed by execution at review time; German makes both halves longer still. AC9 was measured in Chrome at 390px and held for the seeded values, and the breakdown-list geometry is itself the documented outcome of that pass, so this is an untested tail rather than a regression. jsdom measures nothing, so no assertion can pin it; closing it means a browser check at a large-denomination currency and probably `overflowWrap: "break-word"` on the cards so breaks land between tokens.
status: open

### DW-366: The cost overview's receipt fields are optional against a cast envelope, so a wire-shape change silently removes the annotation

source_spec: `_bmad-output/implementation-artifacts/10-2-the-rate-that-was-used.md`
origin: code review of 10-2-the-rate-that-was-used, 2026-09-20
location: `travelplan/src/components/features/trips/TripCostOverview.tsx:53-63` and `:77-87`; same pattern at `TripDayView.tsx:326-329`, `:344-347`, `:382-385`
severity: low
summary: The local `TripDay` mirror declares the four currency fields as optional, and the response is cast through `ApiEnvelope<TripDetail>` rather than validated. A rename or a drop in `api/trips/[id]/route.ts` therefore type-checks on both sides and yields `undefined`, which `formatCostOriginal` turns into `null` — the receipt disappears from the whole screen with no compile error, no test failure (the fixtures supply the fields by hand) and no runtime signal. `costRateDate` is declared on the local type and never read, which is the same drift already latent.
evidence: Read at 2026-09-20 during the code review of Story 10.2. Pre-existing pattern rather than something this story introduced — Story 10.2 was explicitly told no API or repository change was needed here, and widening the local type was the prescribed approach. The print path does not have the problem because it imports `TripDayPrintStay`/`TripDayPrintPlanItem` from the repository, which is why those four fields are non-optional; that is the shape to converge on.
status: open

### DW-367: The conversion receipt has no programmatic association with the amount it explains

source_spec: `_bmad-output/implementation-artifacts/10-2-the-rate-that-was-used.md`
origin: code review of 10-2-the-rate-that-was-used, 2026-09-20
location: `travelplan/src/components/features/trips/TripCostOverview.tsx:565-572`, `TripDayView.tsx:863-874`, `TripDayPrintDocument.tsx:133-136`
severity: low
summary: The annotation is an unlabelled `Typography` or `div` adjacent to the figure, with no `aria-describedby`, no `<dl>` pairing and no visually-hidden prefix. In the cost overview both land in the same `<td>`, so a screen reader announces "Hotel One €107.74 NZ$200.00 at 1.8563" as one undifferentiated run of numbers, with nothing saying the second explains the first. The whole purpose of the feature is to disambiguate a euro figure, and the non-visual rendering is where that disambiguation is weakest.
evidence: Read at 2026-09-20 during the code review of Story 10.2. Not a regression — the surfaces had no receipt at all before — and the visual treatment (`inkSoft`, 11px, beneath the figure) is what the story specified and what DESIGN.md describes. Closing it means choosing one association mechanism and applying it at all five sites, which is a design-system decision rather than a local fix, and it interacts with the 290px width budget AC9 was measured against.
status: open

### DW-368: AC3's "renders byte-identically" is unevidenced — the EUR-path wrappers are emitted unconditionally

source_spec: `_bmad-output/implementation-artifacts/10-2-the-rate-that-was-used.md`
origin: code review of 10-2-the-rate-that-was-used, 2026-09-20
location: `travelplan/src/components/features/trips/TripDayView.tsx:4036` and `:4342`
severity: low
summary: Three of the four screen render sites wrap the existing EUR figure in a new `Box` that is emitted whether or not a receipt exists, so a euro entry's DOM is not byte-identical to `5c44eb0` and the figure's flex/grid context changes: the activity card's trailing `auto` cell gains `minWidth: 0`, and the breakdown list's amount gains `flexShrink: 0` with a `maxWidth: "65%"` cap in place of a direct `space-between` child.
evidence: Read at 2026-09-20 during the code review of Story 10.2. Analytically the rendered result is unchanged for realistic amounts — the amount keeps `whiteSpace: "nowrap"`, whose min-content already blocked shrinking — and the story's AC9 pass measured the time pill at 96px/1 line and the card title at 290px/2 lines identically to its baseline. But that baseline was the new code with the four currency columns nulled, not the pre-story build, so nothing recorded actually compares the EUR path against `5c44eb0`. If AC3 is read strictly this needs a before/after DOM or screenshot comparison; if it is read as "no visible change", it holds.
status: open

### DW-369: AC9's 390px measurement predates the caption rewording it was meant to verify

source_spec: `_bmad-output/implementation-artifacts/10-2-the-rate-that-was-used.md`
origin: code review of 10-2-the-rate-that-was-used, 2026-09-20
location: `travelplan/src/i18n/en.ts` and `de.ts` (`trips.money.originalCaption`), rendered at `TripDayView.tsx:4052`, `:4243`, `:4361`, `TripCostOverview.tsx`, `TripDayPrintDocument.tsx:134`
severity: low
summary: Story 10.2's AC9 was verified in Chrome at 390px in German and recorded in a six-row measurement table, against the caption `{amount} at {rate}`. The code review then reworded it to `{amount} at {rate}/EUR` so the receipt names the rate's denominator, which adds roughly 24px to every annotation — while the table's longest entry measured at 290px, exactly the `tl-card` content width at that viewport. The recorded pass therefore no longer covers the string that ships, and nothing has confirmed the receipt still renders on one line.
evidence: Verified at 2026-09-20 during the code review of Story 10.2. jsdom lays nothing out, so none of the 2602 passing tests speaks to this — Task 8 made AC9 a browser step for exactly that reason, and `tripDayViewLayout.test.tsx:7727` explains why an assertion here would lie. Closing this means re-running the Task 8 pass: a real browser at 390px in German, on a day carrying a foreign stay and a long-titled foreign activity, checking that the cost stays on one line, the time pill is neither displaced nor shrunk, the card title is not squeezed and the page has no horizontal overflow; the cost overview's months tab needs the same check, since its entry grid collapses to one column at `xs`. If it does wrap, the fix is the annotation's wrapping, not the cost's. Deferred rather than done because Tommy accepted the risk when closing the review, in preference to spending the cycle re-measuring.
status: open

## Deferred from: code review of 11-1-travel-legs-that-leave-with-their-place-in-the-day (2026-10-10)

### DW-370: Undo staleness is keyed on millisecond `updatedAt` — same-millisecond writes are indistinguishable

source_spec: `_bmad-output/implementation-artifacts/11-1-travel-legs-that-leave-with-their-place-in-the-day.md`
origin: code review of 11-1-travel-legs-that-leave-with-their-place-in-the-day, 2026-10-10
location: `travelplan/src/lib/repositories/dayPlanChangeRepo.ts:149`, `:167`, `:199`
severity: low
summary: The undo's staleness check (and the conditional `updateMany` restore) compares the item's `updatedAt` by epoch milliseconds, as the story's Dev Notes prescribe. A later edit that lands in the same millisecond as the change it follows leaves the same stamp, so the undo cannot see it and overwrites it — breaking AC6's "an undo never overwrites a later edit" in that window. The test suite needs a 5 ms `tick()` before its later PATCH precisely because of this.
evidence: Read at 2026-10-10 during the code review of Story 11.1. Requires two writers on one item within 1 ms, so practically unreachable for this app's users; closing it needs a monotonic version column (a schema change, which the story ruled out). Revisit if Story 11.2's `movedItems` makes multi-row receipts common.
status: open

## Deferred from: code review of 11-2-the-rest-of-the-day-moves-back-with-it (2026-10-11)

### DW-371: The push walk stops at an unreadable start and treats an overnight pair as zero-length

source_spec: `_bmad-output/implementation-artifacts/11-2-the-rest-of-the-day-moves-back-with-it.md`
origin: code review of 11-2-the-rest-of-the-day-moves-back-with-it, 2026-10-11
location: `travelplan/src/lib/trips/dayPlanPush.ts:92-97`, `:150`
severity: low
summary: `planDayPush` breaks the walk when either side's time cannot be parsed, so later overlapping rows are not pushed. An overnight pair such as 22:00–01:00 counts as ending at its start, so the next row is pushed only onto that start and overlaps it. Neither case is named in AC1/AC2.
evidence: Read at 2026-10-11 during the code review of Story 11.2. Both shapes exist only in imported or pre-validation rows: `dayPlanItemMutationSchema` requires a readable `fromTime < toTime` on every API write. Stopping is the conservative choice. Closing this needs a ruling on how legacy shapes are walked (refuse, clamp to 23:59, or leave as is).
status: done 2026-10-17
resolution: Story 13.1. The walk is gone (`dayPlanPush.ts` deleted); `scheduleDay` (`src/lib/trips/daySchedule.ts`) makes one forward pass with no stop condition. Ruling by default (13.1 §5): a row is timed only when both times read and the end is after the start. The migration and `legacyScheduleFields` make every other shape FLEXIBLE/15, and `scheduleDay` schedules a FIXED row without two readable times as flexible (pinned in `test/daySchedule.test.ts`, `test/migrationDayPlanItemSchedule.test.ts`).

### DW-372: Undo of a push can restore a moved activity on top of one created after it

source_spec: `_bmad-output/implementation-artifacts/11-2-the-rest-of-the-day-moves-back-with-it.md`
origin: code review of 11-2-the-rest-of-the-day-moves-back-with-it, 2026-10-11
location: `travelplan/src/lib/repositories/dayPlanChangeRepo.ts` (phase 1 staleness, phase 2 restore)
severity: low
summary: Staleness covers only the rows the receipt lists. If B was pushed 10:00→11:00 and the user then creates C at 10:00–10:30, which fits without touching B, undo puts B back at 10:00–11:00. B overlaps C, and on equal starts B's older `createdAt` sorts it first. The phase-3 post-condition only protects drawn legs.
evidence: Read at 2026-10-11 during the code review of Story 11.2. Overlaps are allowed across the app (AC5, AC14), and undo is offered only while the notice is still showing, so the window is small. A fix would need undo to re-run the walk or to refuse when the day gained rows, and both are design decisions.
note (Story 13.1, 2026-10-17): Re-read after the move to a stored order. A row *inserted before* a moved one now renumbers it (`sortOrder` is dense), so that row's `updatedAt` changes and undo refuses as `undo_stale`. A row *appended after* it renumbers nothing it lists, so undo can still restore the moved row onto times the new row now uses; the next write recomputes the day. Still open, still a design decision.
status: open

### DW-373: A lost write race returns 500 rather than `409 day_plan_changed`

source_spec: `_bmad-output/implementation-artifacts/11-2-the-rest-of-the-day-moves-back-with-it.md`
origin: code review of 11-2-the-rest-of-the-day-moves-back-with-it, 2026-10-11
location: `travelplan/src/app/api/trips/[id]/day-plan-items/route.ts` (`withPushConflict`)
severity: low
summary: Only `DayPlanChangedError`, raised when a conditional move write hits count 0, maps to 409. A concurrent writer on SQLite would more likely surface as a Prisma transaction error (P2034/P2028) or SQLITE_BUSY, which goes to the generic 500. The conflict test simulates the race inside one transaction.
evidence: Read at 2026-10-11 during the code review of Story 11.2. The app runs single-process on synchronous better-sqlite3 (see `src/app/api/auth/register/route.ts`), so interactive transactions are serialised and the race is not reachable today. Revisit if the driver or deployment changes.
status: open

## Deferred from: code review of 11-3-one-place-earlier-one-place-later (2026-10-11)

### DW-374: A late write response can overwrite the receipt of a newer write

source_spec: `_bmad-output/implementation-artifacts/11-3-one-place-earlier-one-place-later.md`
origin: code review of 11-3-one-place-earlier-one-place-later, 2026-10-11
location: `travelplan/src/components/features/trips/TripDayView.tsx:1484` (`handleReorderPlan`), and the other write handlers
severity: low
summary: `reorderInFlightRef` blocks only a second reorder. While one is in flight, the edit dialog, delete and leg saves still work. If the reorder response lands after one of those, `takeDayChangeReceipt` replaces the newer receipt with the reorder's, and two `loadDay` calls race, so the older response can win.
evidence: Read at 2026-10-11 during the code review of Story 11.3. Reaching it needs a slow network and a second write inside the window. The other write handlers in the view have the same shape, so a fix (a write-generation counter on the receipt and on `loadDay`) belongs to the view, not to this story.
status: open

### DW-375: A refused write discards the earlier undo receipt

source_spec: `_bmad-output/implementation-artifacts/11-3-one-place-earlier-one-place-later.md`
origin: code review of 11-3-one-place-earlier-one-place-later, 2026-10-11
location: `travelplan/src/components/features/trips/TripDayView.tsx:1467`, and every handler that calls `setDayChange(null)` up front
severity: low
summary: The handlers clear the earlier receipt before sending (11.1 AC7). When the server refuses (409) or the request fails, nothing was written, yet the earlier change's undo, and any legs it would restore, is gone.
evidence: Read at 2026-10-11 during the code review of Story 11.3. This is the established contract across all write handlers, and the 11.3 spec repeats it. Changing it means restoring the receipt on every non-ok branch, which is a UX decision for Tommy.
status: open
note: 2026-10-18, Story 13.2 removed the `409 day_plan_past_midnight` refusal from every write, so that refusal no longer discards a receipt. `day_plan_changed`, `day_plan_not_reorderable` and network failures still do; the entry stays open for them.

### DW-376: The activity menu offers a move the server will always refuse

source_spec: `_bmad-output/implementation-artifacts/11-3-one-place-earlier-one-place-later.md`
origin: code review of 11-3-one-place-earlier-one-place-later, 2026-10-11
location: `travelplan/src/components/features/trips/TripDayView.tsx:4238` (`canMoveUp`/`canMoveDown`), `travelplan/src/lib/trips/dayPlanPush.ts` (`planDayReorder`)
severity: low
summary: The client offers a move whenever both rows have a `fromTime`. The server also refuses with `not_reorderable` for the predecessor-side tie, an unreadable start, or an overnight `toTime` that would go below 00:00. The user sees "The view has been refreshed" and the same offer again, every time.
evidence: Read at 2026-10-11 during the code review of Story 11.3. All three shapes need imported data or three rows with the same start in a specific `createdAt` order. A fix would hide the move on the client (duplicating the planner's checks) or use a distinct message for a refusal that won't change.
status: done 2026-10-18
resolution: moot since Story 13.1 §10 (`planDayReorder` and its tie, unreadable-start and overnight refusals are gone) and closed by Story 13.3 §2: the server refuses only a FIXED row or a missing neighbour, and the menu offers *Nach oben* / *Nach unten* exactly for a FLEXIBLE row with a neighbour; a FIXED row shows the fixed-order line instead.

## Deferred from: code review of 11-4-when-the-journey-takes-longer (2026-10-11)

### DW-377: On a cross-day receipt, the check-in warning does not name the pushed day

source_spec: `_bmad-output/implementation-artifacts/11-4-when-the-journey-takes-longer.md`
origin: code review of 11-4-when-the-journey-takes-longer, 2026-10-11
location: `travelplan/src/lib/trips/dayChangeReceipt.ts:313` (`checkInWarningText`), `travelplan/src/components/features/trips/TripDayView.tsx` (notice summary)
severity: low
summary: A later check-out on day N pushes day N+1, and the receipt may carry that day's `checkInWarning`. `otherDayIndex` reaches only the moved-count text. So when the notice is viewed on day N, "You will reach your stay after its {time} check-in." reads as if it were about day N's stay.
evidence: Read at 2026-10-11 during the code review of Story 11.4. In today's UI, check-out can be edited only from the pushed day (11.4 Read-this-first §1), so `tripDayId !== day.id` is reachable only through the API. Resolve this together with the open question of whether the current-stay dialog should get a check-out field.
status: done 2026-10-18
resolution: moot: Story 13.2 removed the check-in warning (no producer, no receipt field, no text).

### DW-378: A check-out that pushes another day past midnight does not name that day

source_spec: `_bmad-output/implementation-artifacts/11-4-when-the-journey-takes-longer.md`
origin: code review of 11-4-when-the-journey-takes-longer, 2026-10-11
location: `travelplan/src/lib/http/dayPlanPushResponses.ts` (`pastMidnightResponse`), `travelplan/src/components/features/trips/TripAccommodationDialog.tsx:1560`
severity: low
summary: `409 day_plan_past_midnight` carries only `itemId` and `itemTitle`. When the blocking activity is on the next day, the stay dialog names the activity but not the day.
evidence: Read at 2026-10-11 during the code review of Story 11.4. The cause is the same as DW-377: API-only today, because the check-out is edited from the pushed day itself. Deferred with the same UX question.
status: done 2026-10-18
resolution: moot: Story 13.2 removed `day_plan_past_midnight`; a check-out past which the next day no longer fits is saved, and that day's cards, hero and overview row carry the plan-conflict markers.

## Deferred from: code review of 6-31-train-and-bus-as-travel-modes (2026-10-16)

### DW-379: Rolling back past 6.31 breaks every trip that holds a train or bus leg

source_spec: `_bmad-output/implementation-artifacts/6-31-train-and-bus-as-travel-modes.md`
origin: code review of 6-31-train-and-bus-as-travel-modes, 2026-10-16
location: `travelplan/src/lib/repositories/travelSegmentRepo.ts:148` (`fromPrismaTransportType`), `travelplan/src/lib/repositories/tripRepo.ts:1781` (`toExportTransportType`), `travelplan/prisma/schema.prisma:47`
severity: low
summary: `transport_type` is plain TEXT, so a pre-6.31 build will start against a database that already holds TRAIN/BUS rows. Its exhaustive mappers then throw "Unhandled travel transport type", and that trip's day view and export answer 500 instead of degrading one leg. The schema comment's "purely additive" holds only going forward.
evidence: Read at 2026-10-16 during the code review of Story 6.31. This is the same one-way trade Story 6.16 made for WALKING/CYCLING. The deploy script has no automated rollback (see DW-333), so it matters only on a manual downgrade. A fix would be either a documented "no rollback once used" note, or a reverse script that rewrites the rows first.
status: open

### DW-380: Switching a leg to ship or flight silently drops a typed distance

source_spec: `_bmad-output/implementation-artifacts/6-31-train-and-bus-as-travel-modes.md`
origin: code review of 6-31-train-and-bus-as-travel-modes, 2026-10-16
location: `travelplan/src/components/features/trips/TripDayTravelSegmentDialog.tsx:345` (`handleTransportTypeChange`), and the save path that nulls a distance the mode does not allow
severity: low
summary: A user types a distance on a train, bus, walking or cycling leg (not one prefilled by route import), switches it to Ship or Flight, and saves. The distance field disappears and the stored kilometres are discarded on save with no notice.
evidence: Read at 2026-10-16 during the code review of Story 6.31. This has been the behaviour since Story 6.16 for walking/cycling; 6.31 adds two more modes from which it can be reached. A fix would show a helper ("the distance will be dropped") or keep the value until the user saves on a mode that cannot carry it.
status: open

## Deferred from: code review of 12-1-ask-claude-what-the-day-could-hold (2026-10-16)

### DW-381: Rate-limit store never prunes expired keys

source_spec: `_bmad-output/implementation-artifacts/12-1-ask-claude-what-the-day-could-hold.md`
origin: code review of 12-1-ask-claude-what-the-day-could-hold, 2026-10-16
location: `travelplan/src/lib/security/rateLimit.ts:16` (`checkRateLimit`), `travelplan/src/lib/ai/dailyLimit.ts:30`
severity: low
summary: `checkRateLimit` replaces an expired entry only when the same key comes back. The AI daily limit puts the date in the key, so yesterday's entry is never looked up again, and the process keeps one entry per user per day until it restarts.
evidence: Read at 2026-10-16 during the code review of Story 12.1. The store is pre-existing; 12.1 is its first caller with a key that never repeats. The growth is tiny for this user base. A fix would sweep entries with `resetAt <= now` on insert.
status: open

### DW-382: Suggestion verification accepts a city centroid as a match

source_spec: `_bmad-output/implementation-artifacts/12-1-ask-claude-what-the-day-could-hold.md`
origin: code review of 12-1-ask-claude-what-the-day-could-hold, 2026-10-16
location: `travelplan/src/lib/ai/verifySuggestions.ts:95` (`closestWithin`)
severity: low
summary: If Nominatim returns only a broad match (a city or district) within 2 km of the model's point, the suggestion is marked `verified` and its coordinates move to the centroid, which can move a pin that was correct.
evidence: Read at 2026-10-16 during the code review of Story 12.1. The 2 km rule follows the spec (D3). A fix would also require a specific result (`class`/`type`/`place_rank`) or a match on the label's first part.
status: open

### DW-383: Answer extraction under Shape B and repeated pause_turn

source_spec: `_bmad-output/implementation-artifacts/12-1-ask-claude-what-the-day-could-hold.md`
origin: code review of 12-1-ask-claude-what-the-day-could-hold, 2026-10-16
location: `travelplan/src/lib/ai/daySuggestionService.ts:62` (`SERVER_TOOL_BLOCK_TYPES`), `:144`, `:135`
severity: low
summary: Without `output_config.format` (Shape B), a ```json fence or a lead-in sentence makes `JSON.parse` fail a good answer, and server-tool block types outside the set (dynamic-filtering code execution) could leave non-answer text in the answer. A second `pause_turn` resume sends `[user, assistant, assistant]`, which has not been checked against the real API.
evidence: Read at 2026-10-16 during the code review of Story 12.1. Only relevant if the Task 1.2 spike shows the format is refused or pauses happen twice; settle it with that spike. **Update, same day:** the spike showed the format is accepted, so the Shape B half no longer applies. What remains is the second `pause_turn` resume, which the manual call did not hit.
status: open

### DW-384: `npm run audit:check` fails on 23 findings that predate Story 12.1

source_spec: `_bmad-output/implementation-artifacts/12-1-ask-claude-what-the-day-could-hold.md`
origin: code review of 12-1-ask-claude-what-the-day-could-hold, 2026-10-16 (Tommy waived AC10 for 12.1)
location: `travelplan/package.json`, the audit allowlist used by `npm run audit:check`
severity: medium
summary: The audit gate fails with 23 findings that are not suppressed (next, @tiptap, sharp and others). None come from `@anthropic-ai/sdk` or `server-only`, which 12.1 added. Every story whose gates include `audit:check` will stay red until this is fixed.
evidence: Reason for deferring: the findings came before this story, and dependency upkeep belongs in Epic 8 (Maintenance & Infrastructure). Story 12.1's Debug Log records the failing run.
status: open

## Deferred from: code review of 12-2-pictures-for-each-suggestion (2026-10-16)

### DW-385: Wikimedia User-Agent contact can leak an internal address or carry no contact

source_spec: `_bmad-output/implementation-artifacts/12-2-pictures-for-each-suggestion.md`
origin: code review of 12-2-pictures-for-each-suggestion, 2026-10-16
location: `travelplan/src/lib/ai/suggestionImages.ts:55-74` (`LOCAL_HOSTS`, `getWikimediaUserAgent`)
severity: low
summary: Only loopback and `0.0.0.0` are treated as non-public. An `APP_BASE_URL` such as `http://192.168.1.5:3000`, `*.local` or a single-label host is therefore sent to Wikimedia as the contact. The fallback `self-hosted; no public URL` contains no contact at all, and the production origin is a login-gated app rather than a contact page.
evidence: Production uses `https://plan.dreyer-travels.de`, so nothing leaks there today. Possible fix: treat RFC1918, link-local and `.local`/single-label hosts as non-public, or add an optional contact email.
status: open

### DW-386: SSRF guard for 12.4's server-side download does not cover redirects

source_spec: `_bmad-output/implementation-artifacts/12-2-pictures-for-each-suggestion.md`
origin: code review of 12-2-pictures-for-each-suggestion, 2026-10-16
location: `travelplan/src/lib/validation/daySuggestionSchemas.ts` (`isWikimediaUploadUrl`)
severity: medium
summary: The guard checks scheme, host, port and credentials only. When Story 12.4 downloads `originalUrl`, a default `fetch` follows redirects, which could leave `upload.wikimedia.org`. 12.4 must use `redirect: "manual"` (or re-check every hop), and must bound the response size and check its content type.
evidence: Raised in the 12.2 review. Nothing downloads yet, so this is a requirement for 12.4 rather than a live defect.
status: done 2026-10-16
resolution: Story 12.4. `suggestionImageDownload.ts` fetches with `redirect: "manual"` and treats any status but 200 (3xx included) as a failure, reads the body with a counting reader cancelled past 5 MB, and keeps only bytes that `sniffPhotoContentType` recognises (the extension comes from the bytes). Every candidate URL passes its guard before any request. Pinned in `test/suggestionImageDownload.test.ts`; removing `redirect: "manual"` turns a test red.

### DW-387: Hotlinked Wikimedia thumbnails expose members to a third party

source_spec: `_bmad-output/implementation-artifacts/12-2-pictures-for-each-suggestion.md`
origin: code review of 12-2-pictures-for-each-suggestion, 2026-10-16
location: `docs/deployment-configuration.md` (AI day suggestions section); Story 12.3 card rendering
severity: low
summary: From 12.3 the browser loads thumbnails straight from `thumb.wikimedia.org`, which sends each member's IP and possibly the Referer to Wikimedia. 12.3 should set `referrerPolicy="no-referrer"` on the `<img>`, add the host to any CSP `img-src`, and mention it in the docs next to the Anthropic privacy note.
evidence: Raised in the 12.2 review. Hotlinking was chosen under D4; this covers only the privacy hygiene that goes with it.
status: done 2026-10-16
resolution: Story 12.3. Every thumbnail `<img>` in `TripDaySuggestionsDialog.tsx` carries `referrerPolicy="no-referrer"` (pinned by `test/tripDaySuggestionsDialog.test.tsx`, mutation-checked), so Wikimedia sees the member's IP address but not the page they came from. The app sets no CSP anywhere (`next.config.ts`, `src/proxy.ts`, the nginx config in the docs), so there is no `img-src` to extend; `docs/deployment-configuration.md` says both.

### DW-388: 12.2 end-to-end timing with a real key not measured

source_spec: `_bmad-output/implementation-artifacts/12-2-pictures-for-each-suggestion.md`
origin: code review of 12-2-pictures-for-each-suggestion, 2026-10-16
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/suggestions/route.ts`
severity: low
summary: Task 7's manual call against the Neuseeland trip was not made; only the image step ran live (5/5 places got 3 pictures in 1.9 s). The 78 s total against the 90 s proxy timeout is therefore unmeasured.
evidence: Run it the next time the API key is available and record the timings in the story.
status: done 2026-10-16
resolution: Story 12.3 Task 7. Tommy ran one real search from the dialog on the dev server: about 15 s from *Suchen* to cards with text and pictures, far inside the 78 s budget and nginx's 90 s timeout. One run, timed by hand, not a distribution.

## Deferred from: code review of 12-4-take-them-over-in-visiting-order (2026-10-16)

### DW-389: No rate limit on the suggestion preview (OSRM) and apply (Wikimedia downloads)

source_spec: `_bmad-output/implementation-artifacts/12-4-take-them-over-in-visiting-order.md`
origin: code review of 12-4-take-them-over-in-visiting-order, 2026-10-16
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/suggestions/preview/route.ts:117`; `.../suggestions/apply/route.ts:85`
severity: medium
summary: The preview calls OSRM once per request and counts against no limit; an apply can trigger up to 24 pictures × 4 candidates = 96 server-side Wikimedia fetches under the app's User-Agent. A scripted writer could loop either without bound (FOSSGIS fair use, Wikimedia UA block).
evidence: Writers only, and the leg dialog's route preview has the same shape today. A per-user limit like the AI suggestions' daily counter would cover both.
status: open

### DW-390: Apply downloads pictures before the basis check

source_spec: `_bmad-output/implementation-artifacts/12-4-take-them-over-in-visiting-order.md`
origin: code review of 12-4-take-them-over-in-visiting-order, 2026-10-16
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/suggestions/apply/route.ts:84-89`
severity: low
summary: A stale apply (409) still spends up to 15 s and up to 8 × 3 × 5 MB of buffered downloads before the transaction refuses it. A cheap basis read before downloading would skip most of that; the in-transaction check stays the authority.
evidence: Raised by the 12.4 review; only costs time and memory, never writes.
status: open

### DW-391: The suggestion preview's OSRM call outlives an aborted request

source_spec: `_bmad-output/implementation-artifacts/12-4-take-them-over-in-visiting-order.md`
origin: code review of 12-4-take-them-over-in-visiting-order, 2026-10-16
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/suggestions/preview/route.ts:117-121`; `travelplan/src/lib/routing/dayRouteService.ts`
severity: low
summary: `getDayRouteFromOsrm` takes no external `AbortSignal`, so closing the dialog aborts only the browser fetch; the server holds the OSRM request for up to 8 s.
evidence: Pre-existing service shape; passing `request.signal` needs a service parameter.
status: open

## Deferred from: code review of 13-1-just-say-how-long (2026-10-17)

### DW-392: Undo of a delete after a later create duplicates `sortOrder`

source_spec: `_bmad-output/implementation-artifacts/13-1-just-say-how-long.md`
origin: code review of 13-1-just-say-how-long, 2026-10-17
location: `travelplan/src/lib/repositories/dayPlanChangeRepo.ts` (undo phase 1 staleness, phase 2 restore)
severity: low
summary: Day A(0) B(1) C(2). Delete C (no moved rows), create D (gets 2), undo the delete. The receipt passes staleness, and C is re-created with `sortOrder` 2 next to D. The order falls back to the start-time tiebreak, and C's restored flexible times overlap D's until the next write recomputes the day.
evidence: The same family as DW-372: staleness covers only the rows the receipt names. The story says not to widen DW-372 here.
status: open

### DW-393: Undo does not restore `scheduleMode` on a row normalised to FLEXIBLE

source_spec: `_bmad-output/implementation-artifacts/13-1-just-say-how-long.md`
origin: code review of 13-1-just-say-how-long, 2026-10-17
location: `travelplan/src/lib/repositories/dayScheduleTransaction.ts:373`; `travelplan/src/lib/trips/dayChangeReceipt.ts` (`MovedItemRow`)
severity: low
summary: `applyScheduleChangesInTransaction` writes `scheduleMode: FLEXIBLE` on a FIXED row without valid times (§5). `MovedItemRow` carries no previous mode, so undo leaves the row FLEXIBLE with its restored, invalid times. AC12's "restores the day exactly" does not hold for such a row.
evidence: The migration and the import never produce such a row, so only a seed can.
status: open

### DW-394: Adding, copying or deleting last night's stay does not recompute the next day

source_spec: `_bmad-output/implementation-artifacts/13-1-just-say-how-long.md`
origin: code review of 13-1-just-say-how-long, 2026-10-17
location: `travelplan/src/lib/repositories/accommodationRepo.ts:296,521,630` (only the update at :462 calls `planCheckOutScheduleInTransaction`)
severity: medium
summary: These writes change the next day's start (09:00 vs the check-out) and which stay leg counts. The next day's flexible times stay stale until an unrelated write moves them, and that write's receipt then shows those moves (or refuses with `past_midnight`).
evidence: Story 13.1 §9 scoped the recompute to check-out changes only.
status: open
note: 2026-10-18, since Story 13.2 a later write never refuses with `past_midnight`, so that half of the summary is gone. The stale times remain until the next write. The trip payload's `planConflicts` describe the recomputed schedule, so on such a day the markers can disagree with the stored time pills (13.2 §10). The entry stays open.

### DW-395: The edited row's write is unconditional; concurrent inserts are outside the read set

source_spec: `_bmad-output/implementation-artifacts/13-1-just-say-how-long.md`
origin: code review of 13-1-just-say-how-long, 2026-10-17
location: `travelplan/src/lib/repositories/dayScheduleTransaction.ts:366`; `travelplan/src/lib/repositories/dayPlanItemRepo.ts` (update path); `travelplan/src/lib/repositories/daySuggestionApplyRepo.ts:280`
severity: low
summary: Only the rows read in step 1 are written conditionally on `updatedAt`. Two concurrent creates or applies on one day can both take the same `sortOrder`. Whether this can happen depends on how SQLite serialises the interactive transactions, which has not been confirmed.
evidence: The same pattern the Epic 11 writes had.
status: open

## Deferred from: code review of 14-2-park-it-for-another-day (2026-10-18)

### DW-396: Undo of a park after a later create duplicates `sortOrder`

source_spec: `_bmad-output/implementation-artifacts/14-2-park-it-for-another-day.md`
origin: code review of 14-2-park-it-for-another-day, 2026-10-18
location: `travelplan/src/lib/repositories/dayPlanChangeRepo.ts:386` (phase 1), `:491` (phase 2)
severity: low
summary: Phase 1 checks only the parked row and `movedItems`. An activity created on the day (or scheduled onto it with "+") after the park takes the next free `sortOrder`. Undo then writes `previous.sortOrder` and the moved rows' old orders back without a renumber, so two rows can share a `sortOrder` and the restored times can overlap the new activity.
evidence: The same shape as DW-392 (undo of a delete after a later create). Story 14.2 point 6 prescribes "no renumber", and DW-372 is not to be widened here.
status: open

### DW-397: A park that removed a never-drawn referencing leg can never be undone

source_spec: `_bmad-output/implementation-artifacts/14-2-park-it-for-another-day.md`
origin: code review of 14-2-park-it-for-another-day, 2026-10-18
location: `travelplan/src/lib/repositories/dayPlanChangeRepo.ts:553` (phase 3 "restored leg would not be drawn")
severity: low
summary: `removeTravelSegmentsReferencingItemInTransaction` also removes a leg naming the activity that the timeline never drew (for example C→B against the order). The notice offers *Rückgängig*, but phase 3 refuses every undo as `undo_stale`, because the restored leg would not be drawn. AC4's "every removed leg" does not hold for such a leg.
evidence: Flagged in the 14.2 Dev Agent Record. Delete and its undo behave the same way.
status: open

### DW-398: Bucket-list reloads have no sequencing guard

source_spec: `_bmad-output/implementation-artifacts/14-2-park-it-for-another-day.md`
origin: code review of 14-2-park-it-for-another-day, 2026-10-18
location: `travelplan/src/components/features/trips/TripDayView.tsx` (`loadBucketListItems`)
severity: low
summary: `loadBucketListItems` has no request id or abort. 14.2 adds more callers (the park's `finally`, the undo of `parked`, the idea dialog's save and picture writes). When two loads overlap and the older answer arrives last, the panel shows an outdated list until the next reload.
evidence: The loader is from 14.1. `loadDay` uses `currentDayIdRef` for the day, but nothing comparable exists for the list.
status: open

## Deferred from: code review of 13-3-putting-the-day-in-order (2026-10-18)

### DW-399: The cross-day recompute's race path is untested

source_spec: `_bmad-output/implementation-artifacts/13-3-putting-the-day-in-order.md`
origin: code review of 13-3-putting-the-day-in-order, 2026-10-18
location: `travelplan/src/app/api/trips/[id]/day-activity-transfer/route.ts`, `travelplan/src/app/api/trips/[id]/day-plan-items/move/route.ts`
severity: low
summary: Story 13.3 §6 wraps the whole-day move/swap and the single move in `withPushConflict`, so a lost conditional write in `recomputeDayInTransaction` answers `409 day_plan_changed` and rolls back the re-point and renumber. Every new recompute test is a happy path; neither the route mapping nor the rollback is covered.
evidence: Hard to provoke without a mock (SQLite serialises writers, so the window is inside one transaction). The single move goes away with 14.4.
status: open

## Deferred from: code review of 14-3-park-the-suggestions-too (2026-10-19)

### DW-400: An all-parked apply cannot be undone once its launch day is gone

source_spec: `_bmad-output/implementation-artifacts/14-3-park-the-suggestions-too.md`
origin: code review of 14-3-park-the-suggestions-too, 2026-10-19
location: `travelplan/src/lib/repositories/daySuggestionApplyRepo.ts` (receipt built with `tripDayId`), `travelplan/src/lib/repositories/dayPlanChangeRepo.ts` (`undoDayPlanChangeForTrip` day lookups)
severity: low
summary: An all-parked `suggestionsApplied` receipt touches no day, but it still carries the `tripDayId` it was launched from, and the undo resolves that day first. If the day is deleted (trip dates shortened) or the user loses write access to it before the undo, the undo answers 400/404, although the parked bucket-list rows are intact and could be removed by `parkedDayPlanItemsWhere(tripId)`.
evidence: Receipts are per day by design, and the undo window is short. A guard would check trip access for an all-parked receipt and skip the day phases.
status: open

### DW-401: Undo of a suggestions apply leaves a normalised legacy row FLEXIBLE

source_spec: `_bmad-output/implementation-artifacts/14-3-park-the-suggestions-too.md`
origin: code review of 14-3-park-the-suggestions-too, 2026-10-19 (found while writing the AC4 mixed-undo test)
location: `travelplan/src/lib/repositories/dayPlanChangeRepo.ts` (`movedItems` restore), `travelplan/src/lib/validation/dayChangeReceiptSchemas.ts` (`movedItemSchema`)
severity: medium
summary: An apply of suggestions recomputes the day, and the recompute turns a legacy FIXED row without times FLEXIBLE (13.4 test "A seed without times sorts after Lunch"). The receipt lists it in `movedItems`, but a moved entry carries only times, sortOrder and stamps, so undo restores those and leaves `scheduleMode` FLEXIBLE (and any duration the recompute set). The database does not equal its state before the apply, contrary to the 13.4/14.3 undo promise.
evidence: Reproduced on 2026-10-19: a FIXED "Someday" seed with null times plus a mixed apply, then undo; the whole-DB `toEqual` differs only in `scheduleMode` FIXED → FLEXIBLE. Pre-existing since 13.4, not caused by parking. A fix adds `previousScheduleMode` (and `previousDurationMinutes`) to the moved entry, optional for older receipts.
status: open

## Deferred from: code review of 8-7-what-the-ai-searches-cost (2026-10-19)

### DW-402: dev.db checksum drift makes `prisma migrate dev` demand a reset

source_spec: `_bmad-output/implementation-artifacts/8-7-what-the-ai-searches-cost.md`
origin: code review of 8-7-what-the-ai-searches-cost, 2026-10-19
location: `travelplan/prisma/migrations/20260308120020_add_cost_payments/`, `travelplan/prisma/dev.db`
severity: low
summary: `20260308120020_add_cost_payments` no longer matches the checksum recorded in dev.db's `_prisma_migrations`, so `prisma migrate dev` (and `--create-only`) wants to reset dev.db. 8.7 worked around it with `prisma migrate diff` plus `migrate deploy`. A diff against dev.db also carries old, unrelated CHECK-constraint drift.
evidence: 8.7 Completion Notes (migration bullet). Pre-existing, not caused by 8.7. A fix re-baselines dev.db's checksum (`prisma migrate resolve`) or rebuilds dev.db from migrations, after a backup.
status: open

## Deferred from: code review of 8-8-password-reset-emails-that-arrive (2026-10-21)

### DW-403: Auth rate limits key on the client-supplied first `X-Forwarded-For` entry

source_spec: `_bmad-output/implementation-artifacts/8-8-password-reset-emails-that-arrive.md`
origin: code review of 8-8-password-reset-emails-that-arrive, 2026-10-21
location: `travelplan/src/app/api/auth/password-reset/request/route.ts` (`getClientIp`), the same helper in the other auth routes; nginx `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for` in `docs/deployment-configuration.md`
severity: medium
summary: `getClientIp` takes the first `X-Forwarded-For` entry, and nginx appends the real address to whatever the client sent, so a client picks its own rate-limit key and bypasses the 10-per-10-minutes limit. Before 8.8 the reset endpoint sent nothing in production; now each request to a known address sends a real mail from the Strato mailbox, so the bypass allows mail-bombing an account holder and burning the mailbox's sending reputation. There is no per-address throttle either.
evidence: Pre-existing in every auth route; 8.8 raised the blast radius. A fix keys on `X-Real-IP` (set by nginx from `$remote_addr`) or the last `X-Forwarded-For` entry, and adds a per-address limit (e.g. one reset mail per address per few minutes) to the reset request.
status: open

### DW-404: Malformed `APP_BASE_URL` answers 500 for known addresses only

source_spec: `_bmad-output/implementation-artifacts/8-8-password-reset-emails-that-arrive.md`
origin: code review of 8-8-password-reset-emails-that-arrive, 2026-10-21
location: `travelplan/src/app/api/auth/password-reset/request/route.ts` (`new URL("/auth/reset-password", baseUrl)`)
severity: low
summary: A set but malformed `APP_BASE_URL` makes `new URL` throw inside the outer try, so known addresses get 500 and unknown ones 200 — an enumeration signal, and the reset is broken without a startup error.
evidence: Pre-existing (the URL construction predates 8.8). A fix validates `APP_BASE_URL` at boot in production, alongside the SMTP check.
status: open

## Deferred from: code review of 8-9-security-updates-for-next-prisma-and-tiptap (2026-10-21)

### DW-405: A deploy that fails after `npm ci` restarts the old build against the new dependencies

source_spec: `_bmad-output/implementation-artifacts/8-9-security-updates-for-next-prisma-and-tiptap.md`
origin: code review of 8-9-security-updates-for-next-prisma-and-tiptap, 2026-10-21
location: `deploy/deploy-travelplan.sh:37` (ERR trap), `:58-61` (`npm ci`), `:69` (`prisma migrate deploy`); server copy `/usr/local/bin/deploy-travelplan.sh`
severity: medium
summary: Once `npm ci` has rewritten `node_modules`, any later failure (postinstall `prisma generate`, `migrate deploy`, the build) fires the ERR trap, which only runs `systemctl start`. The service comes back on the previous `.next` (built by the old Next) against the new or partial tree, so `is-active` can report green on a mismatched server. The script has no rollback path for `node_modules`.
evidence: Pre-existing in the script; 8.9 is the first deploy whose lockfile change crosses Next minors (16.2 → 16.4) and Prisma 7.9 → 7.10. A fix either keeps the service stopped when the failure happens after `npm ci` (print a loud message instead), or installs into a staging copy and swaps it in only after a successful build.
status: open

### DW-406: Deploy script cites stale `next-server.js` line numbers

source_spec: `_bmad-output/implementation-artifacts/8-9-security-updates-for-next-prisma-and-tiptap.md`
origin: code review of 8-9-security-updates-for-next-prisma-and-tiptap, 2026-10-21
location: `deploy/deploy-travelplan.sh:75` and the server copy
severity: low
summary: The comment justifying `rm -rf .next` cites `next-server.js:1065-1079`. On next 16.4.2 `loadNodeMiddleware()` is at line 1098 and the ENOENT/MODULE_NOT_FOUND swallow at 1108. The fail-open still exists, so the step stays; only the reference is stale.
evidence: `travelplan/node_modules/next/dist/server/next-server.js` on 16.4.2. Fix both copies together (the committed one is a verbatim copy), ideally citing the function name instead of line numbers.
status: open

### DW-407: `prisma migrate diff` (migrations vs schema) reports drift on `cost_payments` and `trip_members`

source_spec: `_bmad-output/implementation-artifacts/8-9-security-updates-for-next-prisma-and-tiptap.md`
origin: code review of 8-9-security-updates-for-next-prisma-and-tiptap, 2026-10-21
location: `travelplan/prisma/migrations/`, `travelplan/prisma/schema.prisma`
severity: low
summary: `prisma migrate diff --from-migrations … --to-schema … --exit-code` exits 2 with a 40-line script that redefines `cost_payments` and `trip_members`. The column sets match, so it looks like constraint history (see the CHECK-constraint drift noted in DW-402). `check:migrations` and `migrate status` are green.
evidence: 8.9 Debug Log: byte-identical output at baseline on Prisma 7.9.1, so it is not caused by 8.9. A fix decides whether the schema or the migrations are right and adds a migration (or a schema change) that brings them back in line.
status: open

### DW-408: Dev-only audit findings are installed on the production server

source_spec: `_bmad-output/implementation-artifacts/8-9-security-updates-for-next-prisma-and-tiptap.md`
origin: code review of 8-9-security-updates-for-next-prisma-and-tiptap, 2026-10-21
location: `travelplan/package.json` devDependencies (`vitest`, `eslint-config-next` chain)
severity: medium
summary: `npm audit` (with dev) has 13 findings, 2 critical (`vitest`/`tinypool`, fixed only in `vitest@5`), high on `vite`, `undici`, `js-yaml`, `brace-expansion`, and the `eslint-config-next` → `@next/eslint-plugin-next` → `fast-glob`/`micromatch`/`braces` chain (npm only offers a downgrade). The gate is `--omit=dev`, but the server installs dev dependencies (DW-329), so the code is on disk in production even though it never runs there.
evidence: 8.9 Completion Notes, follow-up (a). A fix is a story for the `vitest@5` major plus whatever upstream fix exists for the eslint chain; or, with DW-329, stop installing dev dependencies on the server.
status: open

### DW-409: `@types/node` and `undici-types` now count as production dependencies

source_spec: `_bmad-output/implementation-artifacts/8-9-security-updates-for-next-prisma-and-tiptap.md`
origin: code review of 8-9-security-updates-for-next-prisma-and-tiptap, 2026-10-21
location: `travelplan/package-lock.json` (`node_modules/@types/node`, `node_modules/undici-types` lost `"dev": true`)
severity: low
summary: `mysql2@3.24.4` (pulled in by `prisma@7.10.1`, unused on SQLite) declares a non-optional peer `@types/node >= 8`, so npm reclassifies both type packages as production. An advisory on either would turn the `--omit=dev` audit gate red with no runtime exposure.
evidence: Upstream, nothing to fix today. If it ever trips the gate, the honest answer is an allowlist entry with that reason, or a Prisma release that drops `mysql2` from its hard dependencies.
status: open

### DW-410: Turbopack "whole project traced" warnings grew from 1 to 11

source_spec: `_bmad-output/implementation-artifacts/8-9-security-updates-for-next-prisma-and-tiptap.md`
origin: code review of 8-9-security-updates-for-next-prisma-and-tiptap, 2026-10-21
location: `travelplan/next.config.ts`; `fs` call sites in `tripRepo.ts` (×2), `importPhotos.ts` (×6), `uploadPaths.ts` (×3)
severity: low
summary: Next 16.4.2 reports the existing whole-project NFT trace at each dynamic `fs` call site instead of once. No effect on the in-tree `next start` deploy, but the build log is noisier and a real new warning is easier to miss.
evidence: 8.9 Debug Log (baseline 1 warning, 16.4.2 11). A fix narrows the dynamic paths (e.g. `path.join` with a constant root plus `/* turbopackIgnore */` where appropriate) or sets `outputFileTracingExcludes`.
status: open

### DW-411: `/_next/image` is still served although the app never uses it

source_spec: `_bmad-output/implementation-artifacts/8-9-security-updates-for-next-prisma-and-tiptap.md`
origin: code review of 8-9-security-updates-for-next-prisma-and-tiptap, 2026-10-21
location: `travelplan/next.config.ts`
severity: low
summary: The app renders plain `<img>` and never imports `next/image`, yet Next serves the Image Optimization endpoint by default — the endpoint behind 8.9's critical and high advisories. `images: { unoptimized: true }` would remove that whole advisory class's attack surface.
evidence: 8.9 story, Questions §2 (open with Tommy). Hardening, not an update, so it was out of scope.
status: open


## Deferred from: code review of 9-3-the-day-in-my-inbox (2026-10-21)

### DW-412: The day-email route has no rate limit

source_spec: `_bmad-output/implementation-artifacts/9-3-the-day-in-my-inbox.md`
origin: code review of 9-3-the-day-in-my-inbox, 2026-10-21
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/email/route.ts`
severity: medium
summary: Any member (viewers included) can loop `POST …/email`. The recipient is always themselves, so it is not spam to others, but each call builds the packet, composes the MIME twice (up to ~20 MB) and sends over the one Strato account that password-reset mail also uses — a quota or throttle hit there stops resets for everyone.
evidence: Story 9.3 lists rate limiting as out of scope ("the recipient is always oneself"). `checkRateLimit` (`src/lib/security/rateLimit.ts`) already exists for login/register; a per-user key (e.g. a handful per 10 minutes) would close it.
status: open

### DW-413: `APP_BASE_URL` missing in production is not caught at boot

source_spec: `_bmad-output/implementation-artifacts/9-3-the-day-in-my-inbox.md`
origin: code review of 9-3-the-day-in-my-inbox, 2026-10-21
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/email/route.ts`; `travelplan/src/app/api/auth/password-reset/request/route.ts`; `travelplan/src/instrumentation.ts`
severity: low
summary: Both mail routes fall back to `http://localhost:3000` silently, so a production deploy without the variable sends dead links with no log line. `deploy/travelplan.env.example` sets it, so today's deploy is fine.
evidence: Fallback prescribed by AC8 to mirror the reset route. Adding `APP_BASE_URL` to the production boot fail-fast next to the SMTP variables would close both routes.
status: open

### DW-414: Awaited day mail can succeed after the client has given up

source_spec: `_bmad-output/implementation-artifacts/9-3-the-day-in-my-inbox.md`
origin: code review of 9-3-the-day-in-my-inbox, 2026-10-21
location: `travelplan/src/app/api/trips/[id]/days/[dayId]/email/route.ts`; `travelplan/src/components/features/trips/TripDayView.tsx` (`handleSendDayEmail`)
severity: low
summary: The SMTP timeouts are per phase, so a ~20 MB upload on a slow link has no overall bound. If the reverse proxy cuts the request first, the UI says "could not be sent" while the send completes; the user retries and receives duplicates.
evidence: Real round trip in 9.3 took ~0.9 s for 930 KB. Worth checking the proxy's read timeout against a near-cap mail before acting; options are a longer proxy timeout for this path or wording the failure as "may not have been sent".
status: open

### DW-415: Pending day-menu actions leak across a sibling-day navigation

source_spec: `_bmad-output/implementation-artifacts/9-3-the-day-in-my-inbox.md`
origin: code review of 9-3-the-day-in-my-inbox, 2026-10-21
location: `travelplan/src/components/features/trips/TripDayView.tsx` (`handleSendDayEmail`, `handleDownloadPacket`)
severity: low
summary: The day reset clears notices but not `emailPending`/`packetPending`, so on the new day the item stays disabled ("Sending…") until the old request ends, and `finally`'s `handleDayMenuClose()` closes a menu the user may have opened on the new day.
evidence: Messages are already gated on `onRequestedDay()`; gating the menu close the same way and keying the pending flag by day would close it for both handlers.
status: open

## Deferred from: code review of 15-1-add-travelplan-to-claude (2026-10-29)

### DW-416: Connector tokens survive password changes and a forced password change

source_spec: `_bmad-output/implementation-artifacts/15-1-add-travelplan-to-claude.md`
origin: code review of 15-1-add-travelplan-to-claude, 2026-10-29
location: `travelplan/src/lib/mcp/verifier.ts`, `travelplan/src/lib/repositories/oauthRepo.ts`
severity: medium
summary: Neither `findActiveAccessToken` nor `rotateRefreshToken` looks at the user. So after a password reset, a first-login password change, or an admin setting `mustChangePassword`, existing connector families keep working and rotating for up to 30 days. The consent page refuses flagged sessions; the bearer path does not.
evidence: The revocation half is planned for Story 15.3 ("Given I change my password, or my account is deleted → all my connector tokens are revoked"). That story should also refuse bearer calls while `mustChangePassword` is set, and revoke inside the reset-confirm transaction and the first-login route.
status: open

### DW-417: Rate-limit keys trust the first X-Forwarded-For entry

source_spec: `_bmad-output/implementation-artifacts/15-1-add-travelplan-to-claude.md`
origin: code review of 15-1-add-travelplan-to-claude, 2026-10-29
location: `travelplan/src/lib/http/clientIp.ts` (and the three inline copies in the login, first-login and reset routes)
severity: low
summary: If Nginx uses `$proxy_add_x_forwarded_for`, the first entry is whatever the client sent, so rotating it gives a fresh bucket per request on login, first-login, reset, token and revoke.
evidence: The Nginx config is not in the repo (DW-353). The fix is to take the entry Nginx appends last, or an `X-Real-IP` Nginx overwrites with `$remote_addr`, and to fold the three inline copies into `clientIp.ts`.
status: open

### DW-418: The forced first-login password change drops the connector's returnTo

source_spec: `_bmad-output/implementation-artifacts/15-1-add-travelplan-to-claude.md`
origin: code review of 15-1-add-travelplan-to-claude, 2026-10-29
location: `travelplan/src/app/(auth)/auth/login/page.tsx`, `travelplan/src/app/(auth)/auth/first-login-password/page.tsx`
severity: low
summary: A user who must change their password signs in from the authorize step, is sent to the first-login page, and lands on `/` afterwards. The connector flow has to be restarted from Claude.
evidence: Accepted as a documented limitation in AC 10. The fix is to carry the sanitised `returnTo` through `/auth/first-login-password` and honour it after the change.
status: open

### DW-419: Eight tests fail on a Windows checkout

source_spec: `_bmad-output/implementation-artifacts/15-1-add-travelplan-to-claude.md`
origin: code review of 15-1-add-travelplan-to-claude, 2026-10-29
location: `test/uploadsServeRoute.test.ts` (3), `test/tripRepo.test.ts` (2), `test/tripDayDocumentPacketRoute.test.ts`, `test/multipartToDisk.test.ts`, `test/auditCheckScript.test.ts`, `test/grantAdminScript.test.ts` (load errors), `test/suggestionImages.test.ts`
severity: low
summary: On Windows 11 with Node 22, `fs.symlink` without admin rights (EPERM), POSIX file modes and the shell-script suites fail. The `suggestionImages` "step itself breaks" case also fails. All fail identically on the baseline before Story 15.1.
evidence: Story 15.1's AC 24 gate needs a clean `npm test` on macOS/Linux with Node 24. The symlink tests could skip with a reason on win32, as the platform cannot run them.
Also seen once since test files run in parallel (commit c74abe6): `test/tripDayPlanDialog.test.tsx` "drops a tab's marker once the offending field is corrected" failed a `toHaveFocus()` assertion under load and passes alone. If it recurs, give the focus assertion a `waitFor`, or run with `TEST_MAX_FORKS=1`.
status: open

## Deferred from: code review of 15-2-claude-knows-the-trip (2026-10-29)

### DW-420: MCP calls refused by the input schema are not logged or rate-limited

source_spec: `_bmad-output/implementation-artifacts/15-2-claude-knows-the-trip.md`
origin: code review of 15-2-claude-knows-the-trip, 2026-10-29
location: `travelplan/src/lib/mcp/tools/tripRead.ts`, `travelplan/src/lib/mcp/toolRuntime.ts`
severity: low
summary: The SDK validates `inputSchema` before calling the handler, so a call with a malformed id or date never reaches `runTool`. It gets no log line and does not count against the 120/min per-user limit (AC 10's "one wrapper used by every tool").
evidence: `mcpReadTools.test.ts` shows the SDK error returned without `structuredContent`. This is harmless for the read tools. Revisit in 15.4: either accept loose schemas and validate inside `runTool`, or hook the SDK's validation error.
status: open

### DW-421: list_trips caps before it filters view-only trips

source_spec: `_bmad-output/implementation-artifacts/15-2-claude-knows-the-trip.md`
origin: code review of 15-2-claude-knows-the-trip, 2026-10-29
location: `travelplan/src/lib/mcp/tools/tripRead.ts` (`list_trips`), `travelplan/src/lib/repositories/tripRepo.ts` (`TRIPS_LIST_LIMIT = 200`)
severity: low
summary: `listTripsForUser` returns at most 200 rows, view-only trips included. The tool then drops the view-only ones and ignores `totalCount`, so an account over the cap silently loses writable trips, and Claude cannot tell the list was cut.
evidence: Not reachable at today's trip counts. The fix is a writer-only query arm, or a `truncated` flag in the tool output.
status: open

### DW-422: Session cookies survive a password reset or change

source_spec: `_bmad-output/implementation-artifacts/spec-15-3-connected-apps.md`
origin: code review of 15-3-connected-apps (bmad-dev-auto), 2026-10-29
location: `travelplan/src/lib/auth/jwt.ts`, `travelplan/src/app/api/auth/password-reset/confirm/route.ts`
severity: medium
summary: Sessions are stateless 7-day JWTs with no version claim, so a session stolen before a reset stays valid and can re-consent a new connector family right after 15.3 revoked the old ones.
evidence: `createSessionJwt` carries only sub/role/mustChangePassword. Nothing checks it against a password-change timestamp. 15.3 now revokes connector tokens and unused codes on a password write, but session invalidation was never in scope and was already missing before it.
status: open

### DW-423: Revocation can race a grace-window sibling refresh

source_spec: `_bmad-output/implementation-artifacts/spec-15-3-connected-apps.md`
origin: code review of 15-3-connected-apps (bmad-dev-auto), 2026-10-29
location: `travelplan/src/lib/repositories/oauthRepo.ts` (`rotateRefreshToken` sibling path vs `revokeFamily*`/`revokeConnectionForUser`)
severity: low
summary: In the 30 s grace path, `rotateRefreshToken` reads the family's revoked count before any write, so it holds no write lock at that point. A revoke committing between that read and `issueTokenPair` could leave a fresh unrevoked pair in a family the user just disconnected.
evidence: Pre-existing 15.1 design shared by RFC 7009 revoke. SQLite's single writer and WAL snapshot upgrade (SQLITE_BUSY_SNAPSHOT) probably prevent it, but no test proves that. A fix would write first (for example touch the family) before counting.
status: open

### DW-424: caption and isCover per image

source_spec: `_bmad-output/implementation-artifacts/15-8-signed-download-links.md`
origin: scope agreed with Tommy for 15-8-signed-download-links (bmad-dev-story), 2026-10-31
location: `travelplan/prisma/schema.prisma` (image tables), `travelplan/src/lib/mcp/plannerShapes.ts` (`toFiles`)
severity: low
summary: Tommy asked for a caption and a cover flag per image, so an AI client building a travel book knows what a photo shows and which one leads a day or a stay. Deferred from 15.8, which ships only the signed download links and the original pixel size.
evidence: The image tables carry no caption or cover column today; adding them needs a migration, app UI to set them, and two new fields in the connector's image shape.
status: open

## Deferred from: code review of 15-8-signed-download-links (2026-10-31)

### DW-425: Unbounded concurrent sharp renders on the `/f/` route

source_spec: `_bmad-output/implementation-artifacts/15-8-signed-download-links.md`
origin: bmad-code-review of 15-8, 2026-10-31
location: `travelplan/src/app/f/[fileId]/route.ts` (`renderImage`)
severity: low
summary: Every request decodes and re-encodes the image in memory, with no cap on concurrent renders and no render cache. Anyone holding one valid link can drive up to 300 full re-encodes per minute per IP until `exp`, on the same Node process that serves the app.
evidence: Needs a valid signature, so exposure is limited to link holders for the TTL; uploads are capped at 5 MB and sharp's default `limitInputPixels` applies. A small semaphore around `renderImage` would bound it.
status: open

### DW-426: PDF content-length taken from an earlier stat

source_spec: `_bmad-output/implementation-artifacts/15-8-signed-download-links.md`
origin: bmad-code-review of 15-8, 2026-10-31
location: `travelplan/src/app/f/[fileId]/route.ts` (PDF branch)
severity: low
summary: `content-length` comes from `fs.stat`, and the stream reopens the path afterwards. A file replaced or truncated in between gives a length that disagrees with the body, which breaks the download.
evidence: Files are never modified in place (replacement writes a new file and row), so the window is a delete race only. Opening one handle and using it for stat, sniff and stream would close it.
status: open

### DW-427: Signed file links land in Nginx access logs

source_spec: `_bmad-output/implementation-artifacts/15-8-signed-download-links.md`
origin: bmad-code-review of 15-8, 2026-10-31
location: `deploy/README.md` (Connector section), Nginx config for `/f/`
severity: low
summary: The default Nginx access log stores the full request URI, `sig` included, so anyone who can read the logs holds working links to tickets and passports until `exp`. The deploy docs say to pass `/f/` but not to log it without the query.
evidence: Exposure is bounded by the TTL (900 s default) and log access is root-only on the host. A `log_format` without `$args` for `location /f/` would remove it.
status: open

## Deferred from: code review of 15-9-the-days-own-note-and-picture (2026-10-31)

### DW-428: App's second-precision day stamp hides same-second saves from the connector

source_spec: `_bmad-output/implementation-artifacts/15-9-the-days-own-note-and-picture.md`
origin: bmad-code-review of 15-9, 2026-10-31
location: `travelplan/src/lib/repositories/tripRepo.ts` (raw day `UPDATE`), `travelplan/src/lib/repositories/connectorDayRepo.ts`
severity: medium
summary: The app's day route writes `trip_days.updated_at = CURRENT_TIMESTAMP`, which has second precision. Two app saves in the same second share one stamp, so a model that read between them passes `update_day`'s or the picture delete's stale check and overwrites the second save.
evidence: Story 15.9 D4 records this as a known property and puts changing the app's raw `UPDATE` out of scope. The new test suite backdates stamps to work around it. A millisecond stamp in the raw `UPDATE` (or a Prisma update) would close it.
status: open

### DW-429: App's raw read of `trip_days.updated_at` is off by the UTC offset

source_spec: `_bmad-output/implementation-artifacts/15-9-the-days-own-note-and-picture.md`
origin: bmad-code-review of 15-9, 2026-10-31
location: `travelplan/src/lib/repositories/tripRepo.ts` (`getTripWithDaysForUser`)
severity: low
summary: The raw `$queryRawUnsafe` read parses the app's second-precision `CURRENT_TIMESTAMP` text as local time, an hour off on a CET machine. Prisma's typed read gets it right.
evidence: The 15.9 dev probe found it. It is harmless today because the app uses the value only to cache-bust the picture URL, but any comparison against it would be wrong.
status: open

### DW-430: Day-picture "still used" checks compare URLs exactly

source_spec: `_bmad-output/implementation-artifacts/15-9-the-days-own-note-and-picture.md`
origin: bmad-code-review of 15-9, 2026-10-31
location: `travelplan/src/lib/repositories/aiChangeRepo.ts` (`mediaRowNamesUrl`), `travelplan/src/lib/repositories/dayPlanChangeRepo.ts` (undo `removedFiles`), `travelplan/src/app/api/trips/[id]/days/[dayId]/image/route.ts` (POST previous-file cleanup)
severity: low
summary: Before unlinking a day picture, these paths check for other users of the file by exact string match. A day naming the same stored file under another spelling (`PATCH` accepts any `/uploads/…`), or a second day that shares the URL, can lose its picture.
evidence: The pattern is the same as the 15.7 media-row check, and `PATCH` already unlinks immediately without such a check. It is only reachable through hand-crafted `PATCH` URLs. Comparing with `storedMediaUrlsNameSameFile` across the trip's rows would close it.
status: open

## Deferred from: code review of 15-10-the-trip-route-at-a-glance (2026-10-31)

### DW-431: Duplicate dayIndex rows give the route and the overview a different "last night" than get_day

source_spec: `_bmad-output/implementation-artifacts/15-10-the-trip-route-at-a-glance.md`
origin: bmad-code-review of 15-10, 2026-10-31
location: `travelplan/src/lib/mcp/routeShapes.ts` (`toTripRoute`, `days[index - 1]`), `travelplan/src/lib/trips/tripTravelSummary.ts` (`summarizeTripTravel`, same convention)
severity: low
summary: `trip_days` has no unique `(trip_id, day_index)`. If two rows share a dayIndex, the array-neighbour convention takes the sibling as the previous day, while `getTripWithDaysForUser`'s previousStay loop picks the nearest lower dayIndex. Route path, drawn-leg selection and the overview totals then disagree with `get_day`.
evidence: The route deliberately follows `summarizeTripTravel` (AC 5), so the route and the overview stay consistent with each other; the divergence is pre-existing in the overview. Normal trip creation never produces duplicate indices. Fixing it means changing the shared convention in `tripTravelSummary.ts` (or adding the unique constraint), not this story.
status: open

## Deferred from: code review of 16-1-the-trips-packing-list (2026-11-08)

### DW-432: Packing item delete skips the day confirmation when the loaded `dayCount` is stale

source_spec: `_bmad-output/implementation-artifacts/16-1-the-trips-packing-list.md`
origin: bmad-code-review of 16-1, 2026-11-08
location: `travelplan/src/components/features/trips/TripPackingList.tsx` (`handleDeleteFromEdit`)
severity: low
summary: The "Also removed from N days?" confirmation is decided from the `dayCount` loaded with the page. If links were added after that (16.2 UI, 16.4 connector, another user), the item and its links are deleted without asking.
evidence: In 16.1 no app path creates links, so it is unreachable today. Address in 16.2: re-read the item before deciding, or have DELETE take an expected day count and answer 409 on mismatch.
status: resolved (16.2) 2026-11-08
resolution: DELETE takes `confirmedDayCount`; a mismatch with existing links answers 409 `days_changed` with the fresh count and deletes nothing, and the page then asks with that count (`test/tripPackingList.test.tsx`, `test/packingListRoute.test.ts`, `test/packingListRepo.test.ts`).

### DW-433: Packing list keeps a row whose item was deleted elsewhere

source_spec: `_bmad-output/implementation-artifacts/16-1-the-trips-packing-list.md`
origin: bmad-code-review of 16-1, 2026-11-08
location: `travelplan/src/components/features/trips/TripPackingList.tsx` (`deleteItem`, `handleToggle`, `handleSave`)
severity: low
summary: A PATCH/DELETE for an item another participant already deleted answers 404 "Packing item not found"; the page shows a generic error and keeps the row, and every retry fails until reload.
evidence: Needs a dedicated error code from the route (e.g. `item_missing`) so the client can drop the row instead of matching the message.
status: open

### DW-434: Client components cache the CSRF token for the page lifetime

source_spec: `_bmad-output/implementation-artifacts/16-1-the-trips-packing-list.md`
origin: bmad-code-review of 16-1, 2026-11-08
location: `travelplan/src/components/features/trips/TripPackingList.tsx`, `TripDayView.tsx`, `TripDayPlanDialog.tsx`, `TripAccommodationDialog.tsx`, `TripDayTravelSegmentDialog.tsx` (`ensureCsrfToken`)
severity: low
summary: `ensureCsrfToken` returns the cached token forever; if it rotates or expires during a long session, every write answers `csrf_invalid` until a full reload, with no refetch-and-retry.
evidence: Pre-existing pattern copied by 16.1. A shared helper that refetches once on `csrf_invalid` would fix all callers.
status: open

### DW-435: Concurrent packing item creates can store two spellings of one category

source_spec: `_bmad-output/implementation-artifacts/16-1-the-trips-packing-list.md`
origin: bmad-code-review of 16-1, 2026-11-08
location: `travelplan/src/lib/repositories/packingListRepo.ts` (`resolveCategory`)
severity: low
summary: Two simultaneous creates with "technik" and "Technik" on a trip that does not use the category yet both see no existing spelling and store both. Grouping hides it (case-insensitive key), but export and later lookups are order-dependent.
evidence: Needs a `categoryKey` column or a post-create normalize inside the transaction; rare with a handful of participants.
status: open

### DW-436: Packing item name or category of only invisible characters is accepted

source_spec: `_bmad-output/implementation-artifacts/16-1-the-trips-packing-list.md`
origin: bmad-code-review of 16-1, 2026-11-08
location: `travelplan/src/lib/validation/packingListSchemas.ts`, `travelplan/src/lib/validation/tripImportSchemas.ts`
severity: low
summary: `.trim()` does not remove U+200B/U+2060/U+FEFF, so a name made only of them is stored: a blank-looking row with an untypeable name key.
evidence: Same gap as every other trimmed text field in the app; a shared "visible text" refine would cover them all.
status: open

### DW-437: Cost overview card `aria-label` hides its figure from screen readers

source_spec: `_bmad-output/implementation-artifacts/16-1-the-trips-packing-list.md`
origin: bmad-code-review of 16-1, 2026-11-08
location: `travelplan/src/components/features/trips/TripTimeline.tsx` (cost overview card, `trips.costOverview.openAria`)
severity: low
summary: The card link carries `aria-label="Open cost overview"`, which replaces the accessible name, so the total shown inside is never announced.
evidence: Pre-existing; 16.1 copied the pattern for the packing card (fixed there as a review patch).
status: open

## Deferred from: code review of 16-2-what-the-day-needs (2026-11-08)

### DW-438: Packing link/add-to-day race retry has no test

source_spec: `_bmad-output/implementation-artifacts/16-2-what-the-day-needs.md`
origin: bmad-code-review of 16-2, 2026-11-08
location: `travelplan/src/lib/repositories/packingListRepo.ts` (`retryOnceOnUniqueViolation`)
severity: low
summary: The P2002 retry on a concurrent link or same-name add-to-day is never exercised; the race handling is unverified.
evidence: No repo, route or component test produces a concurrent unique violation; needs a forced P2002 (e.g. a spied transaction) to pin.
status: open

### DW-439: Re-adding an item while its day remove is in flight can leave the day section out of sync

source_spec: `_bmad-output/implementation-artifacts/16-2-what-the-day-needs.md`
origin: bmad-code-review of 16-2, 2026-11-08
location: `travelplan/src/components/features/trips/TripDayPackingSection.tsx` (`handleRemove`, `addToDay`)
severity: low
summary: The optimistic remove makes the item pickable again; if the DELETE answers after the re-link POST, its returned item (without the day) overwrites the newer state until the next load.
evidence: Needs per-item request sequencing like the packing page's tick sequencing; rare (remove then re-add within one request round-trip).
status: open

## Deferred from: code review of 16-6-my-part-of-the-list (2026-11-08)

### DW-440: Restored packing category chip can sit off-screen in the scrolling chip row

source_spec: `_bmad-output/implementation-artifacts/16-6-my-part-of-the-list.md`
origin: bmad-code-review of 16-6, 2026-11-08
location: `travelplan/src/components/features/trips/TripPackingList.tsx` (category chip row, `packing-category-chips`)
severity: low
summary: The chip row scrolls horizontally (`overflowX: auto`, nowrap); a restored selection whose chip is near the end of the row is not scrolled into view, so on a phone the list looks filtered with no visible selected chip.
evidence: No `scrollIntoView` for the selected chip and no edge fade; enhancement beyond AC 1–5.
status: open

### DW-441: Per-trip packing category selections are never removed from localStorage

source_spec: `_bmad-output/implementation-artifacts/16-6-my-part-of-the-list.md`
origin: bmad-code-review of 16-6, 2026-11-08
location: `travelplan/src/components/features/trips/TripPackingList.tsx` (`packingCategoryStorageKey`, `storeCategories`)
severity: low
summary: One `travelplan.packingList.categories.<tripId>` key per visited trip stays in the browser after the trip is deleted or access is lost; "All categories" writes `[]` rather than removing the key.
evidence: Tiny per-viewer leftovers, no functional effect; a cleanup would need a list of the viewer's trips.
status: open

## Deferred from: code review of 16-3-take-along-in-the-day-email (2026-11-08)

### DW-442: Packing item names and categories may contain interior newlines

source_spec: `_bmad-output/implementation-artifacts/16-3-take-along-in-the-day-email.md`
origin: bmad-code-review of 16-3, 2026-11-08
location: `travelplan/src/lib/validation/packingListSchemas.ts` (`nameField`, `categoryField`); visible in `travelplan/src/lib/notifications/dayEmail.ts` (take-along text block)
severity: low
summary: The schemas trim only the ends, so the API (and the coming 16.4 connector) can store a name or category with an embedded line break; the day email's plain-text part then breaks its `- name` list and the HTML part collapses the break to a space.
evidence: The app's input is single-line, so only API/connector writes can trigger it; fix by collapsing interior whitespace/line breaks in validation (one-line fields) rather than in each renderer.
status: open

## Deferred from: code review of 16-4-the-packing-list-through-the-connector (2026-11-08)

### DW-443: Deleting a day removes the undo of a day-scoped packing add whose items survive

source_spec: `_bmad-output/implementation-artifacts/16-4-the-packing-list-through-the-connector.md`
origin: bmad-code-review of 16-4, 2026-11-08
location: `travelplan/prisma/schema.prisma` (`AiChange.tripDay ... onDelete: Cascade`); reached through `travelplan/src/lib/mcp/tools/packingTools.ts` (`add_packing_items` sets `tripDayId = args.dayId`)
severity: low
summary: An `add_packing_items` with `dayId` stores its `ai_changes` row on that day. Deleting the day cascades the row away, but the items it created are trip-wide and stay, so the change drops out of the packing page notice and `list_ai_changes` and can no longer be undone.
evidence: AC 6 asks for the day on the row by design; a fix would set the row's `tripDayId` to null on day delete for packing actions (`onDelete: SetNull` plus a scope rule), a schema change outside this story.
status: open

## Deferred from: code review of 16-7-not-needed-this-time (2026-11-08)

### DW-444: markNeeded link test does not prove a single write

source_spec: `_bmad-output/implementation-artifacts/16-7-not-needed-this-time.md`
origin: bmad-code-review of 16-7, 2026-11-08
location: `travelplan/test/packingListRepo.test.ts` (link / add-to-day with `markNeeded`)
severity: low
summary: Task 10 asks for "marks needed and links in one write (one `updatedAt` bump)"; the test only asserts `updatedAt` moved forward, which a double write would also pass.
evidence: The implementation folds `notNeeded: false` into the single `touchItem` update in `linkInTx` (verified in review), so this is test strength only, not a code defect.
status: open

## Deferred from: code review of 16-8-tags-on-packing-items (2026-11-08)

### DW-445: Undo of a packing change can bring back a second spelling of a tag

source_spec: `_bmad-output/implementation-artifacts/16-8-tags-on-packing-items.md`
origin: bmad-code-review of 16-8, 2026-11-08
location: `travelplan/src/lib/repositories/packingListRepo.ts` (`restoreTags`)
severity: low
summary: `restoreTags` recreates the snapshot's spellings as stored, without `resolveTags`, and with a new `createdAt`. If the trip's first spelling for that key changed in between (connector removes "kaufen" from A, user adds "Kaufen" to B, undo), A gets "kaufen" back while B keeps "Kaufen".
evidence: AC 19 asks undo to restore the prior tags exactly; AC 2 asks for one spelling per trip. The two conflict only in this sequence. A fix would resolve spellings on restore (exact by key, not by case) and keep `createdAt`.
status: open

### DW-446: App add after two lost unique races answers existed without the given tags

source_spec: `_bmad-output/implementation-artifacts/16-8-tags-on-packing-items.md`
origin: bmad-code-review of 16-8, 2026-11-08
location: `travelplan/src/lib/repositories/packingListRepo.ts` (`createPackingItem` catch)
severity: low
summary: `retryOnceOnUniqueViolation` reruns once; a second unique violation falls back to answering the name winner as `existed`, so the D3 tag merge does not happen and the client is not told.
evidence: Needs two consecutive races on the same name or tag; the JSDoc states the fallback. A fix would answer a conflict or retry the merge when tags were given.
status: open

### DW-447: No index on packing_item_tags.tag_key

source_spec: `_bmad-output/implementation-artifacts/16-8-tags-on-packing-items.md`
origin: bmad-code-review of 16-8, 2026-11-08
location: `travelplan/prisma/migrations/20261108160000_add_packing_item_tags/migration.sql`
severity: low
summary: `resolveTags` filters by `tag_key IN (...)` joined to the item's trip; the only index is the primary key `(packing_item_id, tag_key)`, whose first column is the item, so the lookup scans the table.
evidence: Tables are small today (dozens of tags per trip). An `@@index([tagKey])` in a new migration would fix it.
status: open

## Deferred from: code review of 16-5-copy-from-another-trip (2026-11-08)

### DW-448: Copy dialog: source list with more than 500 items cannot be copied as preselected

source_spec: `_bmad-output/implementation-artifacts/16-5-copy-from-another-trip.md`
origin: bmad-code-review of 16-5, 2026-11-08
location: `travelplan/src/components/features/trips/PackingCopyDialog.tsx (preselect) / packingListSchemas.ts (`PACKING_COPY_MAX_ITEMS`)`
severity: low
summary: Step 2 preselects every item; above 500 the POST fails with 400 `validation_error`, shown as a generic error, with no hint about the limit.
evidence: Packing lists today are far below 500. A fix would disable confirm with a hint above the cap, or batch.
status: open

### DW-449: Copy: a second lost unique race answers 500

source_spec: `_bmad-output/implementation-artifacts/16-5-copy-from-another-trip.md`
origin: bmad-code-review of 16-5, 2026-11-08
location: `travelplan/src/lib/repositories/packingListRepo.ts (`copyPackingItemsFromTrip`)`
severity: low
summary: `retryOnceOnUniqueViolation` reruns once; a second P2002 escapes to the route catch as `server_error`.
evidence: Needs two consecutive races on the same name during a copy; same shape as DW-446. A fix would catch the second violation and answer a retryable error.
status: open

### DW-450: Copy dialog: empty source list in step 2 has no message

source_spec: `_bmad-output/implementation-artifacts/16-5-copy-from-another-trip.md`
origin: bmad-code-review of 16-5, 2026-11-08
location: `travelplan/src/components/features/trips/PackingCopyDialog.tsx (step 2)`
severity: low
summary: If every item of the source was deleted after the trip listing, step 2 shows only "0 of 0 selected" and a disabled confirm.
evidence: Rare race between listing and choosing. A fix would show an empty-state line.
status: open

### DW-451: Copy dialog: gone source trip still listed after source_not_found

source_spec: `_bmad-output/implementation-artifacts/16-5-copy-from-another-trip.md`
origin: bmad-code-review of 16-5, 2026-11-08
location: `travelplan/src/components/features/trips/PackingCopyDialog.tsx (`backToTrips`)`
severity: low
summary: After a 404 `source_not_found`, "Other trip" returns to the cached trip list, which still offers the gone trip.
evidence: Low; a fix would drop the failed trip from `sources` or reload them on back.
status: open

### DW-452: Copy dialog: block elements inside label

source_spec: `_bmad-output/implementation-artifacts/16-5-copy-from-another-trip.md`
origin: bmad-code-review of 16-5, 2026-11-08
location: `travelplan/src/components/features/trips/PackingCopyDialog.tsx (group heading and item rows)`
severity: low
summary: The group header is a `<label>` containing an `<h3>`; item rows are `<label>`s containing `<div>`/`<p>`. Label allows phrasing content only.
evidence: Browsers render it fine; the input aria-label wins for the group. A fix would wrap only phrasing content or use `htmlFor`.
status: open

### DW-453: Story 16.5 test gaps

source_spec: `_bmad-output/implementation-artifacts/16-5-copy-from-another-trip.md`
origin: bmad-code-review of 16-5, 2026-11-08
location: `travelplan/test/packingListRepo.test.ts, tripPackingList.test.tsx, packingListCopyRoute.test.ts`
severity: low
summary: Not covered: the listing id tie-break on equal start dates, the network-failure branch of `handleCopy`, a viewer-only source through the route.
evidence: Behaviour is covered at other layers; low.
status: open

## Deferred from: dev-story of 9-4-every-document-of-the-trip-in-one-zip (2026-12-02)

### DW-454: Documents ZIP is held whole in the browser as a blob

source_spec: `_bmad-output/implementation-artifacts/9-4-every-document-of-the-trip-in-one-zip.md`
origin: bmad-dev-story of 9-4, 2026-12-02
location: `travelplan/src/components/features/trips/TripTimeline.tsx` (`handleDocumentsArchive`)
severity: low
summary: The server streams the ZIP, but the client reads it with `response.blob()` before saving, so the whole archive sits in browser memory. Same trade-off as the backup export (fetch + blob so `no_documents` / `archive_too_large` can be shown and a JSON envelope is never saved as a file).
evidence: A typical trip's documents are tens of MB. Revisit (e.g. a navigation download after a cheap pre-check) if Tommy's production check on the iPhone (AC11) shows strain.
status: open

### DW-455: A file removed between the archive pre-pass and its read breaks the download

source_spec: `_bmad-output/implementation-artifacts/9-4-every-document-of-the-trip-in-one-zip.md`
origin: bmad-dev-story of 9-4, 2026-12-02
location: `travelplan/src/lib/trips/tripDocumentsArchive.ts`, `travelplan/src/lib/trips/zipArchive.ts`
severity: low
summary: The pre-pass catches missing files before streaming, but a document deleted (or grown past 4 GiB) after it and before `createZipStream` reads it errors the stream mid-download. The route logs it and the client shows the generic error; a retry works. Accepted in the story rather than adding a fallback source kind to `createZipStream`.
evidence: Needs a concurrent delete during a download; covered by a route test that asserts the log line.
status: open

## Deferred from: code review of 9-4-every-document-of-the-trip-in-one-zip (2026-12-02)

### DW-456: Documents ZIP entry paths can exceed Windows MAX_PATH

source_spec: `_bmad-output/implementation-artifacts/9-4-every-document-of-the-trip-in-one-zip.md`
origin: bmad-code-review of 9-4, 2026-12-02
location: `travelplan/src/lib/trips/tripDocumentsArchive.ts` (entry names)
severity: low
summary: AC5 caps each segment at 120 code points, but root folder + day folder + file name can reach ~263 characters before the folder the user extracts into. Windows Explorer may refuse or skip such entries.
evidence: Needs a very long trip name and very long document names together; not seen in real data.
status: open

### DW-457: An archive of exactly 65,535 entries hits the ZIP64 sentinel

source_spec: `_bmad-output/implementation-artifacts/9-4-every-document-of-the-trip-in-one-zip.md`
origin: bmad-code-review of 9-4, 2026-12-02
location: `travelplan/src/lib/trips/zipArchive.ts` (`MAX_ENTRY_COUNT` check), `tripDocumentsArchive.ts` (pre-pass)
severity: low
summary: Both checks use `> 0xffff`, so 65,535 entries pass; some readers treat 0xFFFF in the end record as "look for ZIP64" and fail. Pre-existing writer boundary; `>=` in both places would close it.
evidence: Unreachable in practice (65k documents).
status: open

### DW-458: Next ≥16.4.5 strips the Content-Length our file routes set

source_spec: `_bmad-output/implementation-artifacts/8-11-december-security-updates.md`
origin: bmad-code-review of 8-11, 2026-12-02
location: `travelplan/src/app/uploads/[...path]/route.ts` (`streamFile`, comment near line 235), `travelplan/src/app/f/[fileId]/route.ts`; upstream `next/dist/server/send-response.js` (`FORBIDDEN_HEADERS`)
severity: low
summary: Since the GHSA-pc58-hwjq-p385 fix (16.4.5), `sendResponse` drops `content-length`, `content-encoding` and `transfer-encoding` from every app-route response. Full photo/document/ZIP/packet downloads go out chunked with no announced size (no progress total in the browser); 16.4.6 also gzips compressible handler responses (JSON). The route comment that reasons about a "committed" `Content-Length` (DW-225, DW-426 build on it) now describes a header Next removes. Truncation is still visible to clients because a destroyed chunked stream ends without its terminator. Handler unit tests call the route directly and still see the header, so they cannot catch this.
evidence: Measured under `next start` in 8.11's browser pass (full 200 chunked without our length; a ranged 206 still carried `content-length: 100`). Options when it matters: update the comment only; or set the length at the Nginx layer / accept chunked. No functional break seen.
status: open

## Deferred from: code review of 17-1-read-the-trip-offline (2026-12-17)

### DW-459: The offline worker counts an unreadable copy as a copy

source_spec: `_bmad-output/implementation-artifacts/17-1-read-the-trip-offline.md`
origin: bmad-code-review of 17-1, 2026-12-17
location: `travelplan/src/lib/offline/worker/offlineWorker.js` (`hasCopyFor`)
severity: low
summary: `hasCopyFor` only checks that an entry exists. With a damaged entry or one in another format version, a live page that needs more than 5 s is replaced by "The offline copy cannot be read".
evidence: Not reachable through a format change while `OFFLINE_FORMAT_VERSION` is 1. When it is raised, write the version as a header on the stored response and let the worker compare it.
status: open

## Deferred from: code review of 17-2-tickets-and-photos-offline-too (2026-12-17)

### DW-460: One file that always breaks off blocks the files after it

source_spec: `_bmad-output/implementation-artifacts/17-2-tickets-and-photos-offline-too.md`
origin: bmad-code-review of 17-2, 2026-12-17
location: `travelplan/src/lib/offline/fileSync.ts` (`downloadMissing`)
severity: low
summary: A broken-off body or a status such as 403 or 429 stops the whole run, as the story's outcome table says. The order is fixed, so if it is always the same file, every later run stops there and the files after it are never downloaded.
evidence: Needs a file the server can list but not read. Possible fix: put the failed file last in the next run.
status: open

### DW-461: The worker's limit for stored files covers only the headers

source_spec: `_bmad-output/implementation-artifacts/17-2-tickets-and-photos-offline-too.md`
origin: bmad-code-review of 17-2, 2026-12-17
location: `travelplan/src/lib/offline/worker/offlineWorker.js` (`answerLiveFile`)
severity: low
summary: On a live page, if the headers arrive within 5 s and the body then stalls or breaks, the picture or document stays incomplete although a stored version exists. A worker test pins the current behaviour (an answer that came in time is read to its end).
evidence: A fix has to read the whole body before answering, which gives up streaming for every stored file. The offline copy itself is not affected (`?offline=1`).
status: open

## Deferred from: code review of 17-3-back-to-live-data-by-itself (2026-12-19)

### DW-462: The automatic switch lands on an error page when the server answers 500

source_spec: `_bmad-output/implementation-artifacts/17-3-back-to-live-data-by-itself.md`
origin: bmad-code-review of 17-3, 2026-12-19
location: `travelplan/src/lib/offline/worker/offlineWorker.js` (`fetchWithinLimit`, `GATEWAY_ERRORS`)
severity: low
summary: The worker treats only 502/503/504 as unusable. If `/sw.js` answers the probe but the page itself answers 500, the automatic switch shows the error page instead of the copy. Before 17.3 this needed a tap; the worker's rule existed already.
evidence: Pre-existing worker behaviour, which the story says does not change. Possible fix: the worker also treats a 500 on a navigation of a page the copy holds as unusable.
status: open

### DW-463: A share sheet that never settles blocks the automatic switch for good

source_spec: `_bmad-output/implementation-artifacts/17-3-back-to-live-data-by-itself.md`
origin: bmad-code-review of 17-3, 2026-12-19
location: `travelplan/src/components/features/offline/useShareDocument.ts` (`share`)
severity: low
summary: If `navigator.share` never resolves (reported for some WebKit share targets), the hold is never released, so the page never switches by itself. `busyRef` already stayed stuck in that case (the share button stays dead), so this is a pre-existing hang that now also affects 17.3.
evidence: Not reproduced. Possible fix: a cap timer that releases both the hold and `busyRef`.
status: open

## Deferred from: code review of 17-4-start-on-todays-day (2026-12-19)

### DW-464: The offline shell shows "copy unreadable" instead of the list when every copy is unreadable

source_spec: `_bmad-output/implementation-artifacts/17-4-start-on-todays-day.md`
origin: bmad-code-review of 17-4, 2026-12-19
location: `travelplan/src/components/features/offline/OfflineShell.tsx:132`
severity: low
summary: With no readable copy (`copies.length === 0`) the shell shows the `offline.copyUnreadable` message, not the offline trips list. Story 17.4 AC 5 says "the offline trips list is shown" for an unreadable copy of the running trip; that holds while at least one other copy is readable.
evidence: Pre-existing shell behaviour from 17.1, not changed by 17.4. The list would be empty in that case anyway.
status: open
