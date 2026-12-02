# Sprint Change Proposal — 2026-12-02 (December Security Updates)

**Project:** TravelPlan
**Raised by:** Tommy
**Facilitated by:** John (PM) via `bmad-agent-pm` → `bmad-correct-course` (batch mode)
**Status:** Approved by Tommy 2026-12-02, including all points marked **[default]**. Edits 4.1–4.2 applied.
**Scope classification:** Minor. One new story (8.11) in Epic 8. No FR, no schema migration, no new environment variable in the app. One line in the deploy script.

---

## 1. Issue Summary

**The production dependency gate is red on `main`.** On 2026-12-02 `npm run audit:check` (`npm audit --omit=dev` plus the allowlist) reports **10 unsuppressed production findings**. None of them comes from Story 9.4. They are advisories published since Story 8.9 brought the gate to zero on 2026-10-21. Category: *technical maintenance, security*.

| Package (installed) | Severity | Path | Fixed in |
|---|---|---|---|
| `next@16.4.2` | 8 × moderate (`use cache` cross-param/cross-user leaks and poisoning, HttpOnly cookie exposure on Edge routes, cross-client response injection when forwarding fetched responses) | direct | `>16.4.4`, i.e. `16.4.5`/`16.4.6` on the current minor, or `16.5.0` |
| `zod@4.4.3` | high, GHSA-mrhx-c7xc-m3w5 (memory exhaustion validating oversized constrained collections) | direct | `4.6.6`, inside the declared `^4.1.11` |
| `cross-spawn@7.0.6` | critical, GHSA-ghv9-86vm-4v8m (command injection, **Windows only**) | `prisma` → `@prisma/dev` → `foreground-child@3.3.1` | `7.1.x`, inside `foreground-child`'s range |
| `effect@3.20.0` | high, GHSA-7589-6fvf-x4pw (ReDoS in `Schema.TemplateLiteral`) | `prisma` → `@prisma/config`, which pins `effect` **exactly** at `3.20.0` | `3.22.1+` (latest 3.x: `3.22.6`) |

**Second finding, from today's deploy.** During `deploy-travelplan.sh`, `next build` stopped at an interactive menu (*"Installed Next.js version 16.4.2 is affected by a known security vulnerability … Upgrade now / Skip / Skip until next version"*) **while the service was stopped**. The deploy waited for a keypress with TravelPlan offline. Tommy chose *Skip*. In `next/dist/esm/lib/upgrade/nudge.js:297` the menu is shown only when `!isCI && stdin.isTTY && stdout.isTTY && TERM !== 'dumb'`. *Upgrade now* starts an agent-driven upgrade (`lib/upgrade/harness.js`) that would edit `package.json` and the lockfile on the server, leaving a dirty tree that makes the next deploy refuse at its first check.

**Evidence:** `npm run audit:check` output and `npm audit --json` on 2026-12-02 at `566fc76`; the menu text as pasted by Tommy; Next's source as cited above.

**Context:** Tommy deployed `566fc76` to production on 2026-12-02 and verified Story 9.4 (ZIP download works). That deploy also took Story 8.9's updates live, closing 8.9's pending AC7.

## 2. Impact Analysis

### Epic impact

- **Epic 8 (Maintenance & Infrastructure)** is the standing home for this. It gets **Story 8.11**, after 8.10. Epic 8 stays `in-progress`.
- No other epic changes. No feature story depends on these versions.
- **Sequencing [default]:** 8.11 goes **before** the next feature story, because a red gate on `main` hides any new finding a feature would introduce.

### Artifact impact

| Artifact | Change |
|---|---|
| PRD | none (NFR hygiene, no FR) |
| `epics.md` | new Story 8.11 after Story 8.10 |
| Architecture | none. Overrides and the allowlist are existing mechanisms |
| UX | none |
| `sprint-status.yaml` | `8-11-december-security-updates: backlog` under Epic 8 |
| `deploy/deploy-travelplan.sh` | build runs non-interactively (part of the story, not of this proposal) |
| `docs/deployment-guide.md` | one sentence that the build never prompts (part of the story) |

### Technical impact

- `next` and `eslint-config-next` move together, exact-pinned as today.
- `zod` and `cross-spawn` by in-range lockfile refresh.
- `effect` needs an `overrides` entry, because `@prisma/config` pins an exact version. That is a minor-version jump (3.20 → 3.22) under a package we don't control, so it has to be proven by Prisma's own commands rather than assumed.
- The lockfile changes, so the production deploy runs `npm ci` (minutes, compiles `bcrypt` and `better-sqlite3`). This is expected, as in 8.9.

## 3. Recommended Approach

**Direct adjustment:** one story, following Story 8.9's pattern (update → regenerate → full gates → browser pass under `next start` → production deploy by Tommy).

**Rulings proposed:**

1. **Next version [default]: `16.4.6`**, the newest patch on the current minor, if `audit:check` is clean with it. Only if an advisory survives `16.4.6` does it go to `16.5.0`. Rationale: a patch release under an app that just shipped is the smaller variable. The Completion Notes say which advisories decided it.
2. **`effect` [default]: scoped override** `"@prisma/config": { "effect": "3.22.6" }` (or the lowest fixed 3.x that works), verified by `prisma generate`, `prisma migrate deploy` against a scratch database, `npm run check:migrations` and the full suite. **Fallback:** if Prisma breaks under the override, an `audit-allowlist.json` entry for GHSA-7589-6fvf-x4pw with the reason (build-time config loader, never fed request data) and an **expiry of 2027-03-01**, so it comes back when Prisma ships a fix.
3. **Non-interactive build [default]: `CI=1`** set for the build step in `deploy-travelplan.sh`, plus stdin from `/dev/null` as a second guard. `CI=1` also turns off the upgrade nudge and any other TTY-only prompt Next may add.
4. **No Dependabot/Renovate** in this story (same as 8.9: a separate decision).

**Effort:** small, about the size of 8.9 (half a day including the browser pass). **Risk:** low to moderate. The only non-routine element is the `effect` override. **Timeline:** before the next feature story.

## 4. Detailed Change Proposals

### 4.1 `epics.md`: new Story 8.11 (after Story 8.10, before Epic 9)

```markdown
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
```

### 4.2 `sprint-status.yaml`

Under `epic-8`, after `8-10-alle-flexibel-machen-goes-away: done`:

```yaml
  8-11-december-security-updates: backlog
```

Plus a `last_updated` line naming this proposal.

### 4.3 Recorded for later, not part of this change

These were found in the same review. They are noted here so they are not lost; none gets a story number now.

- **Dev-tooling findings:** `vitest@3.2.7` and `@vitest/coverage-v8` (critical: tinypool prototype-pollution RCE, `@vitest/mocker` path traversal), plus `vite`, `undici`, `brace-expansion`, `js-yaml`, `typescript-eslint`, `glob`, `minimatch`. Exposure is the local test runner, never the server. The fix is two major versions of `vitest` on a ~4,500-test suite. A candidate story (8.12) when Tommy schedules it.
- **`pdf-lib@1.17.1`:** no release since 2022. It builds the day packet and parses user-uploaded PDFs. No open advisory. Candidate for an architect review (Winston): how we use it, and what would replace it.
- **Finding the ZIP button (UX):** Tommy could not find *Alle Dokumente (ZIP)* in the trip actions card at the bottom of the overview. That placement (Stories 6.10 and 7.12) assumed actions "nobody reaches for". A download for every role is not that. Candidate for Sally (UX): actions row under the trip header, with Delete staying at the bottom.
- **Story 8.1** is still `review` in `sprint-status.yaml`, although `docs/deployment-guide.md` records the server on Node 24 since 2026-08-12. Candidate for closing to `done` after a `node -v` on the server.

## 5. Implementation Handoff

- **Scope:** Minor. Direct implementation by the Developer agent.
- **Next steps:** `bmad-create-story 8-11` → `bmad-dev-story` → `bmad-code-review` → production deploy by Tommy.
- **Success criteria:** `audit:check` green on `main` with at most the one dated allowlist entry; full gates and browser pass green; production deploy runs without a prompt and passes its session-gate check.
