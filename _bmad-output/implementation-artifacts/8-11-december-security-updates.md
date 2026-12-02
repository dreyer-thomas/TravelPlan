---
authored_against: 566fc76
baseline_commit: 566fc764b927bc37778e51c21ffe85f62a224767
---

# Story 8.11: December Security Updates

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As the operator of TravelPlan,
I want the production dependencies updated past every advisory published since Story 8.9, and a deploy that never waits for a keypress,
so that the app is not running known-vulnerable code, the `audit:check` gate on `main` is green again, and the service is never left offline by an interactive prompt.

**FRs covered:** none (security maintenance; NFR2/NFR3 hygiene).
**Depends on:** nothing. Story 9.4 is committed (`566fc76`) and deployed.
**Origin:** Tommy with John (PM), 2026-12-02. See `_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-02-security-updates.md`. Rulings 1–4 of that proposal are approved and are the defaults below.

## Acceptance Criteria

1. **Gate green.** `npm run audit:check` passes with **zero** unsuppressed production findings. `npm audit signatures` passes. `audit-allowlist.json` gains at most one entry, and only under the `effect` fallback in AC4.
2. **Next.js.** `next` and `eslint-config-next` move together to the same exact version, the lowest that clears every `next` advisory: `16.4.6` if that suffices, otherwise `16.5.0`. Both stay exact-pinned. The Completion Notes name the version and which advisory, if any, forced the minor bump.
3. **zod and cross-spawn.** They resolve to at least `4.6.6` and `7.1.0` by refreshing the lockfile within the declared ranges. No `overrides` entry unless that is not enough (and then with the reason in the Completion Notes).
4. **effect.** `@prisma/config@7.10.1` pins `effect` at exactly `3.20.0`. A scoped `overrides` entry lifts it to the lowest fixed 3.x that works (at least `3.22.1`). `prisma generate` runs, the generated client is regenerated and committed unchanged in behaviour, `prisma migrate deploy` succeeds against a scratch copy of the database, `npm run check:migrations` passes, and no new migration is created.
   **Fallback:** if Prisma fails under the override, the override is dropped and GHSA-7589-6fvf-x4pw goes into `audit-allowlist.json` with the reason (Prisma's build-time config loader, never fed request data) and an expiry of `2027-03-01`.
5. **Non-interactive deploy.** In `deploy/deploy-travelplan.sh` the build runs with `CI=1` and stdin from `/dev/null`, so no Next.js prompt can wait for input while the service is stopped. A comment in the script says why, in the style of the existing comments (German, explains the failure it prevents). `docs/deployment-guide.md` notes that the deploy never prompts, and that an upgrade offered by `next build` is done in the repo as a story, never on the server.
6. **Verification.** `npm test`, `npm run typecheck`, `npm run lint` (no new errors) and `npm run build` pass. The app runs under `next start`, and the main flows work in a browser: sign-in, trip overview, day view with images, rich-text editing and saving a note, the print sheet, uploading and viewing a photo, the day document packet, the trip documents ZIP (9.4), and the password-reset request.
7. **Production (Tommy, manual).** Tommy deploys with the deploy script (which runs `npm ci` because the lockfile changed, then `prisma migrate deploy` and the build). The build shows no interactive prompt, the service is active, the session-gate check passes, a signed-in page answers 200 through the public hostname, `/uploads/…` still answers 401 to an anonymous request, and the journal shows no new errors.

**Out of scope:** major-version upgrades not required by an advisory (MUI 9, Prisma 8, ESLint 10, TypeScript 7, `@anthropic-ai/sdk` 1.x, `better-sqlite3` 13, `dotenv` 18); dev-only findings (the gate is `--omit=dev`; the `vitest` 3 → 5 migration is a separate candidate story); Dependabot/Renovate; replacing `pdf-lib`; the other items in the proposal's §4.3.

## Tasks / Subtasks

- [x] **Task 1: Baseline** (AC: 1)
  - [x] Confirm `travelplan/` is clean apart from planning files (`sprint-status.yaml`, `epics.md`, the proposal are uncommitted planning edits; they ride in this story's commit unless Tommy says otherwise).
  - [x] Save `npm audit --omit=dev --json` to the scratchpad as the "before" picture. On 2026-12-02 it is **6 vulnerable packages** (1 critical, 4 high, 1 moderate *as npm counts packages*; `prisma` and `@prisma/config` are only "via effect"). The 10 advisories: 7 × `next`, 1 × `zod`, 1 × `cross-spawn`, 1 × `effect` (table below). If a new advisory has appeared since, include it as long as it has a non-major fix.
  - [x] Record baseline counts: `npm test` files/tests, lint errors/warnings, so AC6 compares against numbers, not memory. (At story creation, `566fc76` plus planning edits: **4542 tests passed**.)
- [x] **Task 2: Next.js** (AC: 2)
  - [x] Set `"next"` and `"eslint-config-next"` to `"16.4.6"` exactly. Every `next` advisory has range `<=16.4.4`, so 16.4.6 clears all of them; 16.5.0 is not needed (and was published on 2026-12-02, the day this story was written).
  - [x] Skim the 16.4.3–16.4.6 release notes for anything touching `proxy.ts`, `instrumentation.ts`, `next.config.ts` (`experimental.proxyClientMaxBodySize`), route handlers, `cookies()`/`headers()`. Patch releases; no change is expected. Note anything relevant.
  - [x] `overrides.sharp` stays `^0.35.5` (`next@16.4.6` asks for `^0.35.5` too). `sharp` is also a direct dependency since Story 15.8.
- [x] **Task 3: zod and cross-spawn** (AC: 3)
  - [x] After Task 2's install, `npm update zod cross-spawn`. `zod` is a direct dep at `^4.1.11` (latest 4.6.7); every zod consumer accepts 4.x (`@anthropic-ai/sdk` `^3.25.0 || ^4.0.0`, `@modelcontextprotocol/server`/`core` `^4.2.0`, `zod-validation-error` and `eslint-plugin-react-hooks` `^3.25.0 || ^4.0.0`). `cross-spawn` comes via `foreground-child@3.3.1` (`^7.0.6`) and `eslint` (dev); latest 7.x is `7.1.2`. **Do not** let it go to `8.0.0` (that is `latest`, outside `^7`).
  - [x] Confirm with `npm ls zod cross-spawn` that there is one zod ≥ 4.6.6 and every cross-spawn ≥ 7.1.0.
- [x] **Task 4: effect** (AC: 4)
  - [x] Add to `overrides`: `"@prisma/config": { "effect": "3.22.6" }`. Try the newest 3.x first; if it breaks Prisma, step down toward `3.22.1` before giving up. `effect` in `prisma`'s own `package.json` is a **devDependency**, so `@prisma/config` is the only production path; keep the override scoped to it, not a global `"effect"` key.
  - [x] `npm install`, then `npm ls effect`: exactly one `effect`, the override version, under `@prisma/config`. npm reports an overridden exact pin as `invalid` in some versions; if so, note it, and check `npm ls` exit status is not treated as a failure anywhere in CI (it is not today; the workflow runs `npm ci --ignore-scripts` and `audit:check`).
  - [x] Prove Prisma works under it (all must pass, record each in the Debug Log):
    - `npx prisma generate` (also runs via `postinstall`). Diff `src/generated/prisma/**`: expect no diff at all, since Prisma stays 7.10.1. Any diff must be explained.
    - `npx prisma validate`.
    - `prisma migrate deploy` against an APFS clone of `prisma/dev.db` in the scratchpad (`cp -c`), with `DATABASE_URL=file:<clone>`: "No pending migrations" or applies cleanly. Never against the real `dev.db`.
    - `npx prisma migrate status` against the same clone.
    - `npm run check:migrations`; `git status prisma/migrations` shows nothing new.
    - `prisma.config.ts` is loaded by every one of these commands; that is exactly the code path `effect` serves (`@prisma/config` uses it to parse the config), so they are the real test.
  - [x] **Fallback only if a step fails:** remove the override, reinstall, and add to `audit-allowlist.json` `advisories`:
    ```json
    {
      "advisory": "GHSA-7589-6fvf-x4pw",
      "package": "effect",
      "justification": "@prisma/config 7.10.1 pins effect 3.20.0 exactly and breaks under an override; effect is used only by Prisma's CLI config loader at build/migrate time and never sees request data. Remove when Prisma ships a fixed pin.",
      "expires": "2027-03-01"
    }
    ```
    Keep the exact field names (the script rejects unknown keys and any expiry more than 180 days out; 2027-03-01 is 89 days from 2026-12-02). Say in the Completion Notes which step failed and how.
- [x] **Task 5: Gate** (AC: 1)
  - [x] `npm run audit:check` → "No vulnerabilities in the production dependency tree, and nothing suppressed" (or, under the fallback, exactly the one suppressed advisory). `npm audit signatures`.
  - [x] **Do not** run `npm audit fix --force` (it proposes `prisma@6.12.0`, a downgrade). Set versions by hand.
- [x] **Task 6: Deploy script and guide** (AC: 5)
  - [x] In `deploy/deploy-travelplan.sh`, change line 87 `npm run build` to `CI=1 npm run build </dev/null`. Scope `CI=1` to the build only, not `npm ci` or `prisma migrate deploy`.
  - [x] Above it, a German comment in the style of the `.next` block (lines 71–82): what happened on 2026-12-02 (the "Upgrade now / Skip" menu held the build with the service stopped), why (`canPromptForUpgrade()` in `next/dist/esm/lib/upgrade/nudge.js` shows the menu only when not CI, stdin and stdout are TTYs and `TERM` is not `dumb`), why both guards (`CI=1` turns the menu off; `</dev/null` makes stdin a non-TTY in case a future prompt ignores `CI`), and that "Upgrade now" would have edited `package.json` and the lockfile on the server, so the next deploy would refuse at the dirty-tree check. Cite the function name, not a line number (DW-406 shows line numbers rot between patches).
  - [x] Expected side effect to mention in the comment or guide: with `CI` set, `next build` prints `No build cache found. Please configure build caching…` because the script deletes `.next` first. Harmless; it is a log line, not a prompt.
  - [x] `bash -n deploy/deploy-travelplan.sh`.
  - [x] `docs/deployment-guide.md`, section *Deployment process*: add to the numbered list (the build step) that it runs with `CI=1` and stdin from `/dev/null` and never prompts, and one sentence that an upgrade offered by `next build` is done in the repository as a story, never on the server.
  - [x] **The server runs its own copy at `/usr/local/bin/deploy-travelplan.sh` and nothing syncs it** (deployment-guide "Deployment process"). The AC7 hand-off must tell Tommy to install the new script **before** running the deploy for this story, otherwise this very deploy still builds interactively.
- [x] **Task 7: Verify** (AC: 6)
  - [x] `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. Compare with the Task 1 baseline.
  - [x] Build once with `CI=1 npm run build </dev/null` locally too, to see the exact output the server will print (no menu, the cache line).
  - [x] Browser pass under `next start`, same harness as 8.9 (Debug Log there): APFS clones of `dev.db` and `var/` in the scratchpad, a throwaway password set **in the clone only**, local `MEDIA_STORAGE_ROOT`, dummy SMTP vars pointing at a closed port (the 8.8 boot check requires SMTP under `NODE_ENV=production`), `FILE_LINK_SECRET` set (Story 15.8 boot check), system Chrome headless via `playwright-core` installed in the scratchpad, not in the project. Every flow in AC6, including the trip documents ZIP (9.4) and the day document packet. Verify afterwards that the real `prisma/dev.db` hash is unchanged.
  - [x] Zod is the one bump that touches request handling (route body schemas, MCP tool input schemas). The suite covers the schemas; in the browser, saving a note and an upload exercise it. If the zod changelog 4.4 → 4.6 mentions changed error shapes or messages, run a grep for tests that assert on zod issue text.
- [x] **Task 8: Hand-off** (AC: 7)
  - [x] Completion Notes: before → after table; the "after" `npm audit --omit=dev` count (0); which `effect` path was taken.
  - [x] AC7 steps for Tommy as commands (template from 8.9's Completion Notes), **starting with installing the new deploy script**. The script does the `git pull` itself, so the new copy has to come from `origin/main` before it runs: `git -C /home/app/apps/TravelPlan fetch origin && git -C /home/app/apps/TravelPlan show origin/main:deploy/deploy-travelplan.sh | sudo tee /usr/local/bin/deploy-travelplan.sh >/dev/null` (keep its mode 755), and after the deploy `sha256sum` both copies. Then `node -v` (v24), the deploy, and the 8.9 checks (`is-active`, signed-in 200, `/uploads/trips/x/y.png` 401, `journalctl`). Keep the 8.9 warning about a failure after `npm ci` (DW-405).

### Review Findings

_bmad-code-review, 2026-12-02 (Blind Hunter, Edge Case Hunter, Acceptance Auditor). 1 decision, 2 patch, 1 defer, 17 dismissed._

- [x] [Review][Decision] Unversioned `effect` override outlives its reason — `"@prisma/config": { "effect": "3.22.6" }` applies to every future `@prisma/config` within `^7.10.1`. When Prisma ships a release with its own (fixed, possibly newer) `effect` pin, npm still forces 3.22.6 silently, a possible downgrade/mismatch, and nothing tells anyone to drop the override. Options: (a) key it to the version, `"@prisma/config@7.10.1": { "effect": "3.22.6" }`, so it stops applying on a Prisma bump and the `audit:check` gate on `main` turns red if the new release still pins a vulnerable `effect` (deviates from the spec's literal key); (b) keep as specified and add a ledger entry "remove the override when Prisma pins `effect` ≥ 3.22.1". **Resolved (Tommy): (a).** `package.json` override key is now `"@prisma/config@7.10.1"`; `npm install --package-lock-only --ignore-scripts` leaves the lockfile byte-identical, `npm ls effect` → one `effect@3.22.6 overridden` (exit 0), `audit:check` clean.
- [x] [Review][Patch] Deploy docs still call the repo copy a verbatim record of what runs [deploy/README.md:27-28, docs/deployment-guide.md:192] — this story is the first to change the repo copy ahead of the server; both say "taken verbatim from the server on 2026-08-15 … It is what runs". Until AC7's install step, the repo leads and the guide's new step 8 ("never prompts") is not yet true on the server. Note the 2026-12-02 change and the install-from-`origin/main` step.
- [x] [Review][Patch] AC7 hand-off misdescribes a build failure [8-11-december-security-updates.md, Completion Notes "If the deploy fails after `npm ci`"] — it says the ERR trap restarts the service "on the old 16.4.2 `.next`". That holds for a failure in `prisma generate`/`migrate deploy`; a failure in the build happens after `rm -rf .next` (deliberate, fail-closed), so the service has no build and stays down. Say both cases.
- [x] [Review][Defer] Next ≥16.4.5 drops handler-set `Content-Length`/`Content-Encoding` on route responses [travelplan/src/app/uploads/[...path]/route.ts:235, travelplan/src/app/f/[fileId]/route.ts] — deferred, upstream behaviour (DW-458). Full downloads go out chunked without a size; the route comment about a "committed" length is stale. Truncation is still signalled (chunked stream ends without terminator). Handler unit tests still see the header.

## Dev Notes

### The findings on 2026-12-02 (`npm audit --omit=dev` at `566fc76`)

| Package (installed) | Path | Advisory | Vulnerable range | Fix |
|---|---|---|---|---|
| `next@16.4.2` | direct, exact | GHSA-mfr8-8qww-v76h (`use cache` root params disclosure) | `>=16.3.0 <=16.4.4` | `16.4.6` |
| | | GHSA-vc7v-qv4w-wrv8 (nested `use cache` leak) | `>=16.2.0 <=16.4.4` | |
| | | GHSA-7qx7-33qx-rqx2 (SVG rejection bypass, image optimization) | `>=16.0.0 <=16.4.4` | |
| | | GHSA-f3mh-rxg3-f5g2 (HttpOnly cookie via internal header, Edge) | `>=16.0.0 <=16.4.4` | |
| | | GHSA-pc58-hwjq-p385 (cross-client response injection, self-hosted) | `>=16.0.0 <=16.4.4` | |
| | | GHSA-rhh4-g77r-r9qj (cross-user `use cache` disclosure) | `>=16.0.0 <=16.4.4` | |
| | | GHSA-vvgp-ww4w-46vf (fallback shell cache poisoning) | `>=16.4.0 <=16.4.4` | |
| `zod@4.4.3` | direct `^4.1.11`, deduped under sdk, MCP, eslint plugin | GHSA-mrhx-c7xc-m3w5 (memory exhaustion), high | `<4.6.6` | `4.6.7` in range |
| `cross-spawn@7.0.6` | `prisma` → `@prisma/dev` → `foreground-child@3.3.1` (`^7.0.6`); also `eslint` (dev) | GHSA-ghv9-86vm-4v8m (Windows batch command injection), critical | `>=7.0.0 <7.1.0` | `7.1.2` in range |
| `effect@3.20.0` | `prisma` → `@prisma/config@7.10.1` (exact `3.20.0`) | GHSA-7589-6fvf-x4pw (ReDoS in `Schema.TemplateLiteral`), high | `<=3.22.0` | override → `3.22.6` |

The proposal counts "8 × moderate" for `next`; the registry on 2026-12-02 lists 7 advisory ids. The set to clear is whatever `npm audit` reports at dev time.

**Registry on 2026-12-02:** `next` 16.4.3 (10-23), 16.4.4 (11-02), 16.4.5 (11-03), 16.4.6 (11-09), 16.5.0 (12-02). `eslint-config-next@16.4.6` exists. `next@16.4.6`: engines `>=20.9.0`, React peer `^19.0.0` (React stays 19.2.3), `postcss` 8.5.23 exact, optional `sharp ^0.35.5`. `prisma`: `prev` = 7.10.1 (newest stable 7.x), `latest` = `8.0.0-rc.36`, so `^7.10.1` stays on 7.x. `effect` 3.x up to 3.22.6, deps `fast-check ^3.23.1`, `@standard-schema/spec ^1.0.0`.

### The interactive build menu

`next build` (CLI, `next/dist/cli/next-build.js`) calls `shouldPromptForUpgrade()`; when it is true it forks the build as a child and shows the "Upgrade now / Skip / Skip until next version" menu in the parent. `canPromptForUpgrade()` in `next/dist/esm/lib/upgrade/nudge.js` is `(!isCI || <test flag>) && stdin.isTTY && stdout.isTTY && TERM !== 'dumb'`. `isCI` comes from Next's bundled `ci-info`, which treats `CI=1` as CI. So `CI=1` alone switches the menu off, and `</dev/null` independently makes `stdin.isTTY` false.

**Also known, not in the ACs:** the whole feature is driven by `experimental.agentUpgrade`, default `'security'` (`config-shared.js`), and the schema accepts `false`. Setting `experimental: { agentUpgrade: false }` in `next.config.ts` would switch it off from inside the repo, so it would hold even if the server's script copy drifts. The approved ruling is `CI=1` + `/dev/null` in the script; the config switch is Question 1, not to be added without Tommy.

### What this touches

- `travelplan/package.json`: `next`, `eslint-config-next` (exact `16.4.6`); `overrides` gains `"@prisma/config": { "effect": "3.22.6" }`. `zod` range may stay `^4.1.11` (the lockfile does the work); raising the floor to `^4.6.6` is acceptable and makes the floor itself exclude the vulnerable versions, as 8.9 did for Tiptap. Say which in the Completion Notes.
- `travelplan/package-lock.json`: regenerated.
- `travelplan/src/generated/prisma/**`: tracked; expected unchanged (Prisma version unchanged).
- `travelplan/audit-allowlist.json`: only under the fallback.
- `deploy/deploy-travelplan.sh`: the build line and its comment.
- `docs/deployment-guide.md`: the *Deployment process* section.
- No app source change expected. If one is forced, keep it minimal and name it.

### Traps

1. **`npm audit fix --force`** proposes `prisma@6.12.0`. Never.
2. **`npm update cross-spawn`** must stay on 7.x. `^7.0.6` keeps it there; do not `npm install cross-spawn@latest` (8.0.0) or add a direct dependency.
3. **Override syntax.** npm `overrides` nested form `"@prisma/config": { "effect": "3.22.6" }` applies to `effect` under `@prisma/config` only. A top-level `"effect": "…"` would also hit `prisma`'s dev dependency path, which is harmless but broader than needed. If `npm install` errors with `EOVERRIDE`, it is because a direct dependency conflicts; there is none for `effect`.
4. **The `postinstall`** (`prisma generate`) needs `DATABASE_URL` from `travelplan/.env` locally.
5. **CI runs `npm ci --ignore-scripts`** (`.github/workflows/security-audit.yml`). The generated client must stay committed, and `npm ci` must accept the lockfile with the override (it does if `npm install` wrote it).
6. **`next` and `eslint-config-next`** must match exactly.
7. **The deploy script on the server is a separate copy** (see Task 8). Changing the repo file alone does nothing on the server.
8. **Don't put `CI=1` on the whole script.** `npm ci` under `CI` is fine, but scoping it to the build keeps the change to what the problem needs.
9. **Under `next start`, boot checks need** `MEDIA_STORAGE_ROOT`, SMTP vars (8.8) and `FILE_LINK_SECRET` (15.8). Use dummies in the scratchpad, never production values.

### What must not regress

The whole suite (baseline in Task 1), `proxy.test.ts`, `instrumentation.test.ts`, the `audit-check` script tests (`test/` covers `scripts/audit-check.mjs`; adding an allowlist entry must not break them), `next build` without SMTP variables, the migration-immutability check, the MCP connector (zod-validated tool inputs; covered by its tests).

### Previous story intelligence (8.9, same pattern)

- The before/after audit, release-notes skim, `npm ls` duplicate check, browser harness and AC7 command block all worked; reuse them. Its Debug Log has the harness details (Secure cookie over http with Playwright's `request` client gives a false 401; type slowly in the editor).
- 8.9 found the pre-existing `prisma migrate diff` drift on `cost_payments`/`trip_members` (DW-407). Expect it again; it is not this story's.
- 8.9's build had 11 Turbopack "whole project traced" warnings (DW-410). Same count expected.
- Lint baseline then was 0 errors / 80 warnings; take today's number in Task 1.

### Git intelligence

Recent commits (`fa84061`…`566fc76`) are Epic 16 and Story 9.4 features; none touches dependencies except 15.8's `sharp` direct dep. 9.4 added the trip documents ZIP, which is in the browser pass now.

### Project Structure Notes

Dependencies, lockfile, one deploy-script line with its comment, one docs paragraph. No schema, UI, i18n or env change.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story 8.11]
- [Source: _bmad-output/planning-artifacts/sprint-change-proposal-2026-12-02-security-updates.md (rulings 1–4, §4.3 out of scope)]
- [Source: _bmad-output/implementation-artifacts/8-9-security-updates-for-next-prisma-and-tiptap.md (pattern, harness, AC7 commands)]
- [Source: travelplan/scripts/audit-check.mjs, travelplan/audit-allowlist.json (field rules, 180-day limit)]
- [Source: deploy/deploy-travelplan.sh:71-87; docs/deployment-guide.md#Deployment process]
- [Source: travelplan/node_modules/next/dist/esm/lib/upgrade/nudge.js `canPromptForUpgrade`; next/dist/server/config-shared.js `agentUpgrade: 'security'`]
- `npm audit --omit=dev --json` and `npm view` output, 2026-12-02 (story creation)

### Questions (defaults applied; confirm before or during dev)

1. **Also set `experimental.agentUpgrade: false` in `next.config.ts`?** It turns Next's upgrade nudge off from inside the repo, independent of the server's script copy. Default: **no**, the approved ruling is `CI=1` + `/dev/null` only.
2. **Raise the `zod` floor to `^4.6.6`?** Default: **yes**, so the declared range itself excludes the vulnerable versions.

## Dev Agent Record

### Agent Model Used

Claude Opus 5.5 (claude-opus-5-5), via bmad-dev-story, 2026-12-02.

### Debug Log References

- **Before (Task 1):** HEAD `566fc76`; only the planning files uncommitted. `npm audit --omit=dev` = **6 vulnerable packages** (1 critical, 4 high, 1 moderate), exactly the Dev Notes set: 7 × `next`, `zod` GHSA-mrhx-c7xc-m3w5, `cross-spawn` GHSA-ghv9-86vm-4v8m, `effect` GHSA-7589-6fvf-x4pw (`prisma`, `@prisma/config` only "via effect"). No new advisory. Baseline suite **273 files / 4542 tests passed**; lint **0 errors / 80 warnings**.
- **Install:** `package.json` edited by hand (`next`/`eslint-config-next` `16.4.6`, `zod` `^4.6.6`, override `"@prisma/config": { "effect": "3.22.6" }`), `npm install`, then `npm update zod cross-spawn`. No ERESOLVE, no `--force`. npm 11.18.0 prints `allow-scripts` warnings for 7 install scripts; they are informational and the root `postinstall` (`prisma generate`) still runs.
- **`npm ls`:** one `next@16.4.6`; one `zod@4.6.7` (deduped under the SDK, MCP server/core, the ESLint hooks plugin); `cross-spawn@7.1.2` under `eslint` and `foreground-child` (still 7.x); one `effect@3.22.6`, reported `overridden` (not `invalid`), exit status 0.
- **Prisma under the override (Task 4), all with `effect@3.22.6`:**
  - `npx prisma generate`: "Generated Prisma Client (7.10.1)"; `git status src/generated` is empty, no diff at all.
  - `npx prisma validate`: valid.
  - `prisma migrate deploy` on an APFS clone of `prisma/dev.db` in the scratchpad: the local `dev.db` is **8 migrations behind** (`20261029120000_add_oauth_connector` … `20261108160000_add_packing_item_tags`), so the clone actually **applied 8 migrations** under the override. A second, fresh clone showed the same. Stronger than a "no pending" run.
  - `prisma migrate status` on the clone: 39 migrations, "Database schema is up to date".
  - `npm run check:migrations`: passed; `git status prisma/migrations` empty.
  - Every command printed "Loaded Prisma config from prisma.config.ts", the `@prisma/config` path that uses `effect`.
- **Release notes, next 16.4.3–16.4.6:** 16.4.5 is the security release and lists exactly the 7 advisory ids. Relevant to us: 16.4.3 "Don't load the app-page runtime in proxy.ts" (internal; `proxy.test.ts` and the browser pass are green); 16.4.6 "Automatically compress route handler responses" (vercel/next.js#101220): route-handler responses are now gzipped by `next start` when the type is compressible, and since the GHSA-pc58 fix Next **strips `Content-Encoding`/`Content-Length` that a handler sets** on a full response. Measured under `next start`: JSON API answers `content-encoding: gzip`; `/uploads/…` full 200 is `Transfer-Encoding: chunked` without our `content-length`; a ranged request still answers **206** with `content-range` and `content-length: 100`; `image/png`, `application/pdf`, `application/zip` are not compressed. No functional effect; noted below.
- **zod 4.4 → 4.6 release notes:** 4.5 stops auto-binding schema methods; 4.6 builds `safeParse` errors lazily (error maps run on first `.error` read). A grep for plucked methods (`(xSchema.parse)`, `.map(x.safeParse)`, `= xSchema.parse;`) and for `z.config(` finds nothing in `src`. No test asserts on changed zod messages (the suite is identical to baseline).
- **Build:** `CI=1 npm run build </dev/null` after `rm -rf .next`, as on the server: exit 0, **no menu**, and the expected `⚠ No build cache found …` line. **13** Turbopack "whole project traced" warnings vs 11 in 8.9: the two extra sites are `tripRepo.ts:2424` (document export) and `uploadPaths.ts:398/403` (document containment), Epic 9 code added after 8.9, not this upgrade (DW-410's condition).
- **Browser pass (Task 7)** under `next start` on 16.4.6, port 3109, against APFS clones of `dev.db` (the migrated one) and `var/` (559 MB) in the scratchpad, a throwaway password set **in the clone only**, dummy SMTP at closed `127.0.0.1:2599`, a dummy `FILE_LINK_SECRET`, system Chrome headless via `playwright-core` in the scratchpad. Trip *Neuseeland*, day 11 (3 documents, 5 item photos):
  - sign-in → `/trips` ✓
  - trip overview: 43/43 images ✓
  - day view: 13/13 images (after scrolling for the lazy ones) ✓
  - print sheet: 10/10 images ✓
  - day document packet: 200 `application/pdf`, 2,244,479 bytes, `%PDF-` (same byte count as 8.9) ✓
  - trip documents ZIP (9.4): 200 `application/zip`, 9,511,075 bytes, starts `PK`, `attachment; filename="neuseeland-dokumente.zip"` + UTF-8 `filename*` ✓
  - signed-in `/uploads/…`: 200 `image/png`, `private, max-age=0, must-revalidate, no-transform`, `nosniff`; `Range: bytes=0-99` → 206 ✓
  - anonymous `/uploads/<real file>` and `/uploads/trips/x/y.png`: **401** ✓
  - **Editor:** opened an activity, typed with Bold, Italic, a two-item bullet list and a Link (toolbar prompt), OK → `PATCH` 200 (gzip) → reload → reopen: the editor HTML after reload is **byte-identical** to before saving, with `<strong>`, `<em>`, the `<ul>` and `href="https://example.org/probe-8-11"` present. Done twice ✓
  - **Photo upload:** "Medien & Links" → Hochladen → `POST /day-plan-items/images` 200, gallery 3 → 4 (second run 4 → 5); the new row `img-1796242327979-….png` is in the clone DB and its URL answers 200 ✓
  - **Password reset request:** `/auth/forgot-password` → `POST /api/auth/password-reset/request` 200; the log shows `reset email not sent … ECONNREFUSED 127.0.0.1:2599` (fire-and-forget, as designed) ✓
  - 0 page errors, 0 console errors; the server log has nothing else.
  - **Harness notes:** the card text intercepts a pointer click on `day-plan-item-edit-overlay` in headless Chrome, so the script calls the button's `click()` directly. The keyboard selection I used for the link spread it over the list items; that is the script, and the round-trip is exact either way.
- **Cleanup:** server stopped by its PID (3109 free), `var-clone` and the cookie file deleted, real `prisma/dev.db` sha256 **unchanged**.
- **Lockfile:** `npm install --package-lock-only --ignore-scripts` leaves it byte-identical, so `npm ci` (CI and server) accepts it with the override.

### Completion Notes List

- **Gate (AC1):** `npm run audit:check` → "No vulnerabilities in the production dependency tree, and nothing suppressed." `npm audit --omit=dev`: **0** (was 6 packages / 10 advisories). `npm audit signatures`: 779 verified signatures, 214 attestations. **`audit-allowlist.json` unchanged**: the fallback was not needed.

  | Package | Before | After | How |
  |---|---|---|---|
  | `next` | 16.4.2 (7 moderate) | **16.4.6** | exact pin |
  | `eslint-config-next` | 16.4.2 | **16.4.6** | exact pin, matches `next` |
  | `zod` | 4.4.3 (high) | **4.6.7** | range raised to `^4.6.6` |
  | `cross-spawn` | 7.0.6 (critical, Windows) | **7.1.2** | lockfile refresh in `^7.0.6`, no override |
  | `effect` | 3.20.0 (high) | **3.22.6** | scoped override under `@prisma/config` |

- **Next (AC2):** **16.4.6**. All 7 advisories (GHSA-mfr8-8qww-v76h, -vc7v-qv4w-wrv8, -7qx7-33qx-rqx2, -f3mh-rxg3-f5g2, -pc58-hwjq-p385, -rhh4-g77r-r9qj, -vvgp-ww4w-46vf) are fixed in 16.4.5; **no advisory forced 16.5.0**.
- **zod / cross-spawn (AC3):** in-range lockfile refresh, no override. **Question 2 default applied:** the `zod` floor is now `^4.6.6`, so the declared range itself excludes the vulnerable versions.
- **effect (AC4):** the **override path** held: `"@prisma/config": { "effect": "3.22.6" }` (newest 3.x; no step-down needed). `prisma generate` (client unchanged, no diff), `validate`, `migrate deploy` (8 real migrations on a clone), `migrate status` and `check:migrations` all pass; no migration created.
- **Deploy (AC5):** `deploy/deploy-travelplan.sh` builds with `CI=1 npm run build </dev/null`, `CI` scoped to the build only, with a German comment naming `canPromptForUpgrade()`, both guards, the dirty-tree consequence of "Upgrade now", and the harmless `No build cache found` line. `bash -n` passes. `docs/deployment-guide.md` step 8 says the build never prompts, and adds that an upgrade offered by `next build` is done in the repo as a story, never on the server. **Question 1 default applied:** no `experimental.agentUpgrade` change in `next.config.ts`.
- **Verification (AC6):** suite **273 files / 4542 tests passed** (identical to baseline); `typecheck` clean; lint **0 errors / 80 warnings** (identical); `npm run build` passes. Browser pass under `next start`: every AC6 flow green (Debug Log).
- **No app source change.**
- **For the reviewer: Next 16.4.5+ strips the `Content-Length` our route handlers set on full 200 responses** (`/uploads/[...path]`, and by the same code path `/f/[fileId]`), as part of its GHSA-pc58-hwjq-p385 fix, and 16.4.6 gzips compressible handler responses (JSON). Range replies (206) keep `content-length`. Images, PDFs, the packet and the ZIP all work; the visible difference is that a full download no longer announces its size, and the comment near `uploads/[...path]/route.ts:235` about `Content-Length` describes a header Next now removes on that branch. Not changed here; a candidate for the deferred ledger if it matters.
- **AC7: for Tommy (manual, on the server).** **Install the new deploy script first**, otherwise this very deploy still builds interactively (the server runs its own copy at `/usr/local/bin`, and the script does its own `git pull`, so the new copy has to come from `origin/main` after this story is pushed). Run as `app` from a shell where `node -v` prints v24:

  ```bash
  node -v                                   # must be v24.x
  ls -l /usr/local/bin/deploy-travelplan.sh # note owner and mode (755)
  git -C /home/app/apps/TravelPlan fetch origin
  git -C /home/app/apps/TravelPlan show origin/main:deploy/deploy-travelplan.sh | sudo tee /usr/local/bin/deploy-travelplan.sh >/dev/null
  sudo chmod 755 /usr/local/bin/deploy-travelplan.sh
  grep -n 'CI=1 npm run build </dev/null' /usr/local/bin/deploy-travelplan.sh   # one hit
  /usr/local/bin/deploy-travelplan.sh       # lockfile changed -> npm ci (slower), then prisma migrate deploy (nothing pending) and the build: NO menu, one "No build cache found" line
  sha256sum /usr/local/bin/deploy-travelplan.sh /home/app/apps/TravelPlan/deploy/deploy-travelplan.sh   # identical
  systemctl is-active TravelPlan            # active
  curl -s -o /dev/null -w '%{http_code}\n' -b 'session=<a valid session cookie>' https://plan.dreyer-travels.de/trips     # 200
  curl -s -o /dev/null -w '%{http_code}\n' https://plan.dreyer-travels.de/uploads/trips/x/y.png                         # 401
  journalctl -u TravelPlan --since "<deploy start time>" --no-pager | grep -iE 'error|warn'                              # nothing new
  ```

  Plus the session-gate check from `docs/deployment-guide.md`. Optionally open one day with photos and one note in the editor.

  **If the deploy fails after `npm ci`**, the ERR trap only runs `systemctl start`, and what it starts depends on where it failed:
  - in `prisma generate` or `migrate deploy` (before `rm -rf .next`): the service comes back on the **old** 16.4.2 `.next` against the **new** `node_modules`, and `systemctl is-active` may say `active` although the server is mismatched (DW-405);
  - in the build (after `rm -rf .next`, deliberately fail-closed): there is **no** build to start, so the site stays down (or `is-active` flips while `next start` fails); it does not fall back.

  Either way: read the error, fix the cause and run the deploy script again (it rebuilds `.next` from scratch). If it can't be fixed right away, `git revert` the 8-11 commit and deploy again, which runs `npm ci` back to the old tree.

### File List

- `travelplan/package.json` (modified)
- `travelplan/package-lock.json` (modified)
- `deploy/deploy-travelplan.sh` (modified)
- `docs/deployment-guide.md` (modified)
- `deploy/README.md` (modified; review patch: repo copy ahead of the server until installed)
- `_bmad-output/implementation-artifacts/deferred-work.md` (modified; DW-458 from review)
- `_bmad-output/implementation-artifacts/8-11-december-security-updates.md` (new; this story)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified)
- `_bmad-output/planning-artifacts/epics.md` (modified; Story 8.11 from the approved proposal)
- `_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-02-security-updates.md` (new; the approved proposal)

### Change Log

- 2026-12-02: Story created (bmad-create-story) from the approved sprint change proposal.
- 2026-12-02: Implemented (bmad-dev-story): next/eslint-config-next 16.4.6, zod ^4.6.6 (4.6.7), cross-spawn 7.1.2 by lockfile refresh, effect 3.22.6 via scoped override under @prisma/config (no allowlist entry); deploy script builds with `CI=1 … </dev/null`; deployment guide updated. Gate 0 findings; 4542 tests, typecheck, lint 0/80, build and browser pass green. Status → review.
- 2026-12-02: Code review (bmad-code-review): override re-keyed to `"@prisma/config@7.10.1"` (Tommy's decision; lockfile byte-identical, audit clean); deploy/README.md and deployment guide note the repo copy leads until installed; AC7 failure note split into before/after `rm -rf .next`; DW-458 (Next strips handler Content-Length) deferred. Status → done.
