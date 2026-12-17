# Deployment Guide

The infrastructure half of this guide was discovered on the server during **Story 8.1** and is
recorded below. One thing is still missing and is called out where it belongs: **how new code reaches
the server**. Everything else — host, process manager, unit files, service user, install paths, both
Node versions and which application uses which — is written down.

Nothing in this guide is inferable from the repository. There is no `Dockerfile`, no
`docker-compose.yml`, no PM2 config and no systemd unit in the source tree. The only Node version pins
in the repo are `travelplan/package.json`'s `engines.node`, the root `.nvmrc`, and `node-version` in
the two GitHub Actions workflows — all four added by Story 8.1.

## The server, in one place

| | |
|---|---|
| Host name | `Travelblog` — **named after the other application**, not this one |
| Architecture | `arm64` (`aarch64`). Note CI runs on `ubuntu-latest`, which is **x64** — CI never exercises production's architecture |
| Process manager | **systemd**, system-level units in `/etc/systemd/system/` |
| Units | `TravelPlan.service`, `TravelBlogs.service` |
| Service user | **`app` for both applications** — they share it |
| TravelPlan tree | `/home/app/apps/TravelPlan/travelplan` |
| TravelBlogs tree | `/home/app/apps/TravelBlogs/travelblogs` |
| Runtime, both applications | Node **24.19.0** (ABI 137) at `/opt/node-24` → `/opt/node-v24.19.0-linux-arm64` |
| Node 20 | **Removed.** `/usr/bin/node` and the NodeSource `nodejs` package are gone as of 2026-08-15 |
| Media root | `/var/lib/travelplan/media` |
| Database | `/home/app/apps/TravelPlan/travelplan/prisma/prod.db` — **inside the application tree**, see the warning below |
| Listens on | `127.0.0.1:3001`, behind nginx |

**Both applications run as the same `app` user.** That matters whenever the two need to differ:
anything selecting a Node version *for the user* — `nvm`, a line in `~/.profile`, a change to the
system-wide `node` — moves both at once. Version selection has to be **per systemd unit**, never per
user. With systemd that is easy; under PM2, whose daemon is per-user, it would have been considerably
harder.

Right now both are on Node 24, so nothing depends on that separation — but it is what made the staged
migration possible, and it is what to reach for the next time the two must diverge.

### History, because it explains the shape of what follows

Story 8.1 moved **TravelPlan** to Node 24 on 2026-08-12 while TravelBlogs stayed on Node 20, which is
why this guide is written around installing one version alongside another and pinning per unit.
**TravelBlogs was migrated to Node 24 on 2026-08-15 and the Node 20 package was then removed.** The
end state is simpler than the procedure that produced it — but the procedure is the one to reuse for
the *next* major, so it is documented as it was actually performed.

## Infrastructure requirements

- Node.js **24.x**, pinned by `engines.node: ">=24 <25"` in `travelplan/package.json` and by the unit
  files. This is the only runtime installed on the host.
- SQLite on disk, via `@prisma/adapter-better-sqlite3`. Single-process — `next start` must not be run
  as a multi-instance cluster against one database file.
- A reverse proxy. `npm start` is `next start -p 3001 -H 127.0.0.1`, bound to loopback.
  `next.config.ts` documents an nginx `client_max_body_size 620m` (320m until 2026-10-16, when the
  import ceiling went from 300 to 600 MB), which is what lets a large trip backup reach the import
  route to be accepted or refused on its own terms. **Raise it on the server before deploying the
  600 MB ceiling**, or a backup over 320 MB gets a bare 413 from nginx.
- **The proxy must not serve `/uploads/` itself.** Uploaded media is authorised by a route handler, so
  a `location` block that answers those paths from disk bypasses the session check entirely and
  publishes every trip photo. This was live until 2026-08-05. Full detail and the one-line check in
  [deployment-configuration.md](deployment-configuration.md#reverse-proxy--uploads-must-reach-the-application).
- **A persistent media directory outside the application tree** — see below. This is the one
  infrastructure requirement that will silently destroy user data if it is missed.

## Environment configuration

The source tree reads thirteen variables. Three fail loudly when unset; two fall back silently, and those
are the ones to watch. Three (Story 12.1) configure the optional AI day suggestions, which are simply off
without a key. The last five (Story 8.8) are the SMTP settings for password-reset email; in production
the server refuses to start without them. Full table in
[deployment-configuration.md](deployment-configuration.md#environment-variables).

| Variable | Notes |
|---|---|
| `MEDIA_STORAGE_ROOT` | Absolute path to the uploaded-media directory. **The server refuses to start without it** — it answers `500` to every request rather than exiting, so health-check for `200` on a real route, not for an open port. |
| `DATABASE_URL` | `file:` URL to the SQLite database. |
| `JWT_SECRET` | Session signing key. |
| `APP_BASE_URL` | Public origin for password-reset email links, and the contact in the Wikimedia picture lookups' `User-Agent`. **Silently defaults to `http://localhost:3000`** — unset in production, every reset email is unusable and nothing logs it. |
| `OSRM_BASE_URL` | Optional. Route geometry; defaults to the public OSRM instance. |
| `ANTHROPIC_API_KEY` | Optional. Turns on the AI day suggestions; **every search is paid by the operator**. A secret — see the warning in the configuration guide. |
| `ANTHROPIC_MODEL` | Optional. Model for the suggestions; defaults to `claude-haiku-5-5`. A `claude-haiku-*` model is sent the basic web search tool (`web_search_20250305`), any other model the dynamic-filtering one (`web_search_20260209`). |
| `AI_SUGGESTIONS_DAILY_LIMIT` | Optional. Searches per user per server-local day; defaults to `20`. |
| `SMTP_HOST` | `smtp.strato.de`. **Required in production**, like the four below: missing or empty, the server refuses to start, and as with `MEDIA_STORAGE_ROOT` that shows as `500` on every request with the missing names in the journal. |
| `SMTP_PORT` | `465` (implicit TLS). `587` (STARTTLS, then required) is the fallback if the server cannot reach 465. |
| `SMTP_USER` | `webmaster@dreyer-travels.de`, the only mailbox in the Strato contract. |
| `SMTP_PASS` | That mailbox's password, set under "Postfach bearbeiten" in the Strato customer area. **Not** the Strato customer login. A secret. |
| `MAIL_FROM` | `TravelPlan <system@plan.dreyer-travels.de>`, an alias on that mailbox. |

Since Story 8.7, every AI day search that reaches Claude records what it consumed: the token counts,
the web searches, the outcome and the duration, but never the wish, the trip or the answer. Admins
see these numbers month by month at `/admin/ai-usage` ("AI usage" in the header menu). The page also
shows an **estimated** cost in USD, computed from the price table in `src/lib/ai/config.ts`. The
Anthropic console is the actual bill. Each request uses prompt caching, so the page also shows how
much input was read from the cache. No new variable is needed. If `ANTHROPIC_MODEL` names a model
the price table does not list, its searches are still counted, and the page says the estimate is
incomplete.

Since Story 12.5, a day search checks the web for the given date (opening hours, closures,
events) before it answers; the default model did so in every run of the comparison. That makes a
search slower: on Haiku 5.5 a search took 14-31 s (about
22 s on average) in the comparison, against 3-9 s before, when no search ever reached the web. The
60 s deadline is unchanged. Each web search adds $0.01, which on Haiku is most of a search's cost
(about $0.04 per search in the comparison).

Outside production (dev, test, CI) mail never leaves the process: it goes into an in-memory outbox, even
with the SMTP variables set. Delivery depends on Strato's DKIM signature, because `dreyer-travels.de`
publishes DMARC `p=reject` and no SPF record. Details, the reachability check and the optional SPF
record are in
[deployment-configuration.md](deployment-configuration.md#password-reset-email).

### Upgrading past Story 8.8: SMTP variables before the new build starts

Add the five `SMTP_*`/`MAIL_FROM` lines to `TravelPlan.service`, run `systemctl daemon-reload`, and only
then start the build that contains Story 8.8. Started without them, it answers `500` to every request.
Before that, check that the server can reach Strato at all:

```sh
timeout 5 bash -c "</dev/tcp/smtp.strato.de/465" && echo open   # the host has no nc
```

If it is not open, try `587` and set `SMTP_PORT=587`. Then request a real password reset on
`https://plan.dreyer-travels.de` for your own account, check that the mail arrives and its link points
at `https://plan.dreyer-travels.de/auth/reset-password?token=…`, set a new password through it, and check
the journal for a `password-reset/request: reset email not sent` line (there should be none).

### The media root

Since Story 8.3, uploaded photos and documents are **not** served as static files. They live outside
`public/` and are read back through `/uploads/[...path]`, a route handler that checks the session and
the caller's access to the trip before streaming any bytes — closing NFR2 for media, which until then
held only for database rows.

For the operator that means one directory to get right:

- Set `MEDIA_STORAGE_ROOT` to an **absolute path outside the application tree**
  (`/var/lib/travelplan/media` is the conventional shape; the concrete path is Story 8.1's to record).
- The **service user must be able to read and write it.**
- **It must survive a redeploy.** A root inside the application tree — which is what an unset variable
  would give you, since the default is `<cwd>/var` — is emptied the first time a deploy replaces that
  tree, with no error anywhere to explain where the photos went. This is why `src/instrumentation.ts`
  validates the root at startup rather than only documenting the rule: the check also refuses a
  relative root, a root inside `public/`, and a `public/uploads/` directory that has reappeared and
  would be served statically ahead of the authorising route. `next build` is exempt, so the
  application still builds without the variable.
- Keep the **whole subtree on one filesystem**: trip import relies on `fs.rename` within
  `<root>/uploads/trips/`, which fails with `EXDEV` across mounts. The root being its own mount is
  fine; splitting the subtree across mounts is not.

### Upgrading past Story 8.3 — one manual step, before the new build starts

The existing contents of `travelplan/public/uploads/` must be moved to `$MEDIA_STORAGE_ROOT/uploads/`
by hand, with the application stopped, and the file count and total size verified on the far side
before anything is deleted on the near side. There is deliberately no script for this. The exact
commands are in
[deployment-configuration.md](deployment-configuration.md#one-time-migration-when-upgrading-past-story-83).

No stored URL and no database row changes: a stored URL is `/uploads/trips/<tripId>/…` before and
after.

**And check the reverse proxy in the same pass**, because the move alone does not finish the job — this
is what went wrong on 2026-08-05. Remove any `location` that answers `/uploads/` from the filesystem,
then verify **through the public hostname**:

```sh
curl -s -o /dev/null -w '%{http_code}\n' https://<host>/uploads/trips/x/y.png   # must be 401, not 404
```

`401` means the request reached the authorising handler. `404` means the proxy is still answering it
and the authorisation gate is bypassed. Checking `127.0.0.1:3001` instead proves nothing here — it
skips the proxy, which is exactly how this defect stayed invisible.

## The production database lives inside the application tree

`DATABASE_URL=file:/home/app/apps/TravelPlan/travelplan/prisma/prod.db`.

Everything this guide says about `MEDIA_STORAGE_ROOT` needing to sit outside the application tree
applies to that file too, and nothing enforces it — `src/instrumentation.ts` validates the media root
at startup and has no equivalent for the database.

**In practice it is safe today, and the reason is worth knowing.** The deploy script updates the tree
with `git pull --ff-only`, in place; it never replaces the directory. Media had to move out because
`public/` is served statically, but the database has no such pressure. What *would* destroy it is a
change to a fresh-checkout-and-swap deploy, or a second clone made alongside. Tracked as `DW-328` at
low severity for that reason — a latent hazard, not an active one.

## Deployment process

Deploys run from `/usr/local/bin/deploy-travelplan.sh` on the server. A verbatim copy is committed at
[`deploy/deploy-travelplan.sh`](../deploy/deploy-travelplan.sh) so it can be reviewed, diffed and
restored — see [`deploy/README.md`](../deploy/README.md).

**Nothing synchronises the two.** The server runs its own copy; the repository holds a record taken on
2026-08-15. A change to one must be made to the other, and a drifted copy is worse than none because
it reads as authoritative. Compare them with `sha256sum` before trusting either.

Story 8.11 (2026-12-02) changed the repository copy first (the non-interactive build in step 8). Step 8
describes the server only once that copy has been installed to `/usr/local/bin` from `origin/main`,
before the deploy that ships it; the commands are in [`deploy/README.md`](../deploy/README.md).

What it does, in order:

1. Refuses to run if `$REPO_DIR` has uncommitted changes — someone edited on the server and
   `git pull --ff-only` would either discard or abort on it.
2. Records the `sha256` of `package-lock.json` **before** the pull.
3. `systemctl stop TravelPlan`, then installs an `ERR` trap that restarts the service on any failure —
   without which `set -e` would exit with the site still down.
4. Copies the database to `/home/app/backups/`, keeping the newest 10.
5. `git fetch` / `checkout` / `pull --ff-only`.
6. Runs `npm ci` **only if the lockfile hash changed**.
7. `npx prisma migrate deploy` — so migrations *are* applied automatically, contrary to what the
   repository alone would suggest.
8. `CI=1 npm run build </dev/null`, clears the trap, starts the service, sleeps 5s and checks
   `systemctl is-active`. The build **never prompts**: `CI=1` turns off Next's interactive
   "security version upgrade available" menu, which on 2026-12-02 held the build with the service
   stopped, and stdin from `/dev/null` keeps any future prompt from waiting for a key (Story 8.11).
   With `CI` set, Next logs `No build cache found` because `.next` was just removed; that is expected.

An upgrade that `next build` offers is done **in the repository, as a story**, never on the server:
accepting it there would edit `package.json` and the lockfile in `$REPO_DIR`, and the next deploy
would refuse at its dirty-tree check.

The shape is sound — the pre-flight dirty-tree check, the `ERR` trap and the backup are all doing real
work. Three defects, all recorded:

- **It does not pin `PATH`.** `npm ci` and `npm run build` run in the invoking shell, not under the
  unit, so they use whatever `node` that shell resolves — the unit's `Environment=PATH` applies only to
  the process systemd spawns and never reaches the script. While two majors coexisted this could build
  native modules against the wrong ABI on any deploy that changed the lockfile. It should export
  `PATH=/opt/node-24/bin:$PATH` and echo `node -v`, so every deploy log records which runtime built it.
- **It backs up the wrong database** — `cp "$APP_DIR/prisma/dev.db"` while the service runs
  `prod.db`. See `DW-332`.
- **`systemctl is-active` is not a health check.** It is true for a process that is up and answering
  `500` to everything, which is exactly the `MEDIA_STORAGE_ROOT` failure mode. Use the request below.

Two further facts about what runs on the server:

- Both applications install **dev dependencies** (`node_modules/vitest` is present in both trees),
  which has a consequence for the security gate — `DW-329`.
- The media-root move described above must happen **before** the first start of a build containing
  Story 8.3.

### Restarting

```sh
sudo systemctl restart TravelPlan     # never `systemctl restart node` or anything user-scoped
systemctl status TravelPlan --no-pager
```

### The health check that actually works

**Do not health-check the port, and do not health-check `/auth/login`.** Both report success through
real outages:

- An unset or invalid `MEDIA_STORAGE_ROOT` leaves the process alive with the port bound, answering
  `500` to everything.
- `/auth/login` renders a static form and touches neither the database nor `better-sqlite3`, so it
  answers `200` while the data layer is completely dead. This was observed for real during the Story
  8.1 upgrade: the application returned `200` on that route while running an ABI-115 interpreter
  against an ABI-137 `node_modules`, in which state every data-bearing request failed.

Use a request that forces a database read:

```sh
T=$(curl -s -c /tmp/cj http://127.0.0.1:3001/api/auth/csrf | grep -oE '[a-f0-9]{64}' | head -1)
curl -s -b /tmp/cj -X POST http://127.0.0.1:3001/api/auth/login \
  -H 'Content-Type: application/json' -H "x-csrf-token: $T" \
  --data '{"email":"nobody@example.invalid","password":"wrong"}' -w '\nHTTP %{http_code}\n'
```

`invalid_credentials` + **`401`** means a user lookup reached SQLite and answered. **`500`** means the
native module failed to load, whatever the rest of the site appears to do.

## Offline reading and the service worker

Since Story 17.1 a user can save a trip on a device and read it there without a connection. The part that
lives in the browser is a **service worker**, a script the browser keeps and runs for the whole site. It is
served by the app at `/sw.js` (`travelplan/src/app/sw.js/route.ts`), and only a device with a saved trip runs
it. It shows the offline page (`/offline`) when a trip page cannot be loaded: no connection, no answer within
5 seconds, or `502`, `503` and `504`. A deploy therefore shows saved trips as "offline" while the service is
stopped. That is intended.

Since Story 17.2 the trip's documents and, if the user wants them, its photos are saved with it. They are part of
the copy: whatever deletes the copy (sign-out, another account, removed access, the emergency switch) deletes
them too. The app downloads them through the normal `/uploads` addresses with the user's session, so a trip with
many files causes a series of ordinary requests after it was saved. Nothing has to be configured for that.

Nothing has to be set up. Each build has its own build id in `/sw.js`, so browsers fetch the new offline page
by themselves the next time the app is used.

### Check after a deploy

```sh
curl -sI https://<host>/sw.js
```

It must answer `200` with `content-type: text/javascript`, `cache-control: no-cache` and
`x-travelplan-build: <build id>`. If `expires` or another `cache-control` shows up, the proxy adds it; see
[deployment-configuration.md](deployment-configuration.md#reverse-proxy--the-offline-files).

### Emergency switch: turning the worker off on all devices

For the case that the worker does harm, such as pages that stay old or do not load on devices with a saved
trip.

**Do not delete the `/sw.js` route, and do not block the address in nginx.** A browser that gets a `404` for
its worker keeps the old one running. The worker has to be replaced by one that removes itself:

1. In `travelplan/src/lib/offline/config.ts`, set `OFFLINE_READING_ENABLED` to `false`.
2. Commit, push and deploy as usual.
3. Check that the replacement is served. This must print a number above 0:

   ```sh
   curl -s https://<host>/sw.js | grep -c 'registration.unregister'
   ```

Every device then switches itself off the next time it opens TravelPlan with a connection: the browser
fetches the new `/sw.js`, which deletes all offline copies with their documents and photos, and unregisters itself. The app no longer offers to
save trips. Nothing on the server is affected, and the users' trips are not touched; only the copies on the
devices are gone. A device that stays offline keeps its copy until it is online again.

To turn it on again, set the constant back to `true` and deploy. Users save their trips again.

## Changing TravelPlan's Node version

The two applications are separated **only** by their unit files. Both `ExecStart` lines invoke `npm`,
and `npm` resolves `node` through its shebang, so **the unit's `PATH` matters as much as its
`ExecStart`**: `npm start` spawns `next start`, and that child resolves `node` from `PATH`. Pinning one
without the other leaves the interpreter to chance.

Each unit therefore carries both:

```ini
Environment=PATH=/opt/node-24/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
ExecStart=/opt/node-24/bin/npm start
```

`TravelBlogs.service` has the same shape since its own migration on 2026-08-15. While the two versions
coexisted, that unit was deliberately left on `/usr/bin/npm run start` with the default `PATH` — which
is the mechanism to reuse whenever the two applications must run different majors again.

### Installing a Node version alongside the existing one

**Never install a new Node major from the NodeSource apt repository.** The package is named `nodejs`
regardless of major version, so apt *replaces* `/usr/bin/node` — and because both units resolve node
through `PATH`, that silently migrates TravelBlogs too. Use the official tarball in its own prefix:

```sh
cd /tmp
curl -fsSLO https://nodejs.org/dist/v24.19.0/node-v24.19.0-linux-arm64.tar.xz
sudo tar -xJf node-v24.19.0-linux-arm64.tar.xz -C /opt
sudo chown -R root:root /opt/node-v24.19.0-linux-arm64   # the tarball's uid 1000 maps to `app` here
sudo ln -sfn /opt/node-v24.19.0-linux-arm64 /opt/node-24
/opt/node-24/bin/node -v && /opt/node-24/bin/node -p process.versions.modules
/usr/bin/node -v                                          # MUST be unchanged
```

### Reinstalling `node_modules` after a version change

Native modules are compiled against Node's ABI, so **a Node major change requires a full reinstall**,
and the tree is unusable by the old version afterwards. `prisma generate` runs as `postinstall` and
needs `DATABASE_URL`, which a manual shell does not inherit from the unit:

```sh
sudo -u app -H bash -c '
  set -e
  test -x /opt/node-24/bin/npm || { echo "FATAL: prefix missing"; exit 1; }
  cd /home/app/apps/TravelPlan/travelplan
  export PATH=/opt/node-24/bin:$PATH
  export DATABASE_URL=file:/home/app/apps/TravelPlan/travelplan/prisma/prod.db
  echo "installing with: $(/opt/node-24/bin/node -v)"
  rm -rf node_modules
  /opt/node-24/bin/npm ci
  ls node_modules/better-sqlite3/build/Release/
'
```

Invoke `npm` by **absolute path**. `export PATH=/nonexistent:$PATH` is not an error — the shell simply
falls through to the system `npm` and installs against the wrong runtime with no failure. That happened
during Story 8.1 and was caught only by the `EBADENGINE` warning that `engines.node` now produces.

Two success markers:

- **No `EBADENGINE` for `travelplan@0.1.0`.** Its presence means the wrong interpreter ran.
- **`ls` prints only `better_sqlite3.node`.** `obj/`, `obj.target/` and `sqlite3.a` mean a source
  compile, which means the prebuild for that ABI/platform was not found. `better-sqlite3` 12.11.1
  publishes `node-v137` for `linux-arm64` but **no `node-v115`** — which is why this server compiled
  from source on Node 20 and stopped doing so on Node 24. The build toolchain is consequently optional
  on 24 and required on 20; keep it installed while a rollback is still plausible.

### Ordering, and why it is not reversible halfway

The reinstall makes `node_modules` ABI-137, which the running Node 20 process cannot load. From that
moment until the unit is switched, the application is broken for any data-bearing request — and
`Restart=on-failure` will happily restart it into a crash loop. **Do the reinstall and the unit change
in one sitting.**

```sh
# 1. install Node 24 in its own prefix, verify /usr/bin/node unchanged
# 2. reinstall node_modules as `app` on Node 24
# 3. edit TravelPlan.service: add the PATH line, repoint ExecStart
sudo systemd-analyze verify /etc/systemd/system/TravelPlan.service
sudo systemctl daemon-reload && sudo systemctl restart TravelPlan
# 4. verify — all three, not just the first
sudo readlink -f /proc/$(systemctl show -p MainPID --value TravelPlan)/exe    # /opt/node-24/...
sudo readlink -f /proc/$(systemctl show -p MainPID --value TravelBlogs)/exe   # /usr/bin/node
#    then the database-touching health check above
```

`systemd-analyze verify` only checks syntax. It passes happily on a file whose edits were never saved,
which is exactly how a restart during Story 8.1 came back on the old interpreter. **Confirm with
`readlink`, not with `verify` and not with "the site loads".**

### Rollback

**There is currently no older Node to roll back to** — Node 20 was removed on 2026-08-15, so the
procedure below is written for the *general* case of reverting to a previously installed version, and
would first require reinstalling one.

Reverting `ExecStart` alone is **not** a rollback. It leaves the old interpreter facing a
`node_modules` built for the new ABI, which it cannot load. Both steps are always required:

```sh
sudo cp ~/TravelPlan.service.bak /etc/systemd/system/TravelPlan.service
sudo -u app -H bash -c '
  cd /home/app/apps/TravelPlan/travelplan
  export PATH=/opt/node-<old>/bin:$PATH
  export DATABASE_URL=file:/home/app/apps/TravelPlan/travelplan/prisma/prod.db
  rm -rf node_modules && /opt/node-<old>/bin/npm ci
'
sudo systemctl daemon-reload && sudo systemctl restart TravelPlan
```

Whether that reinstall needs a build toolchain depends on the target version: `better-sqlite3` 12.11.1
publishes a `linux-arm64` prebuild for `node-v137` (Node 24) but **not** for `node-v115` (Node 20), so
a rollback to 20 compiles from source and needs `gcc`, `make` and `python3`. Keep them installed while
any rollback is still plausible.

## CI/CD details

**There is no automated deployment.** CI runs two GitHub Actions workflows and neither touches the
server:

| Workflow | Trigger | What it does |
|---|---|---|
| `security-audit.yml` | push to `main`/`master`, PRs, weekly cron, manual | `npm ci --ignore-scripts`, package provenance, `npm run audit:check` |
| `migration-guard.yml` | push to `main`/`master`, PRs | `npm run check:migrations` — migration immutability |

Both pin `node-version: 24` to match production, as of Story 8.1. Two caveats worth knowing:

- **`ubuntu-latest` is x64; production is arm64.** No CI job runs on the production architecture, so
  architecture-specific problems — a missing native prebuild, most obviously — can only be caught on
  the server.
- `--ignore-scripts` on the audit job exists because `postinstall` → `prisma generate` needs a
  `DATABASE_URL` that CI does not have. It is unrelated to the Node version.

Also note that `npm run audit:check` runs `npm audit --omit=dev`, while the server installs dev
dependencies — so the audited tree and the deployed tree are not the same tree. Tracked as `DW-329`.
