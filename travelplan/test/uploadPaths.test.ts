import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { assertMediaRootConfigured } from "@/lib/trips/mediaRootBoot";
import {
  getAccommodationDocumentUploadDir,
  getAccommodationImageUploadDir,
  getDayPlanItemDocumentUploadDir,
  getDayPlanItemImageUploadDir,
  getMediaRoot,
  getTripDayUploadDir,
  getTripUploadDir,
  resolveManagedItemMediaDir,
  getTripsUploadRoot,
  isExternalMediaUrl,
  isSafeMediaSegment,
  mediaPathIsDirectlyIn,
  mediaPathIsInside,
  mediaPathsNameSameFile,
  MediaContainmentError,
  readStoredMediaDayId,
  resolveContainedTripMediaPath,
  resolveStoredMediaPath,
} from "@/lib/trips/uploadPaths";

/**
 * Guards the two separate properties `uploadPaths.ts` exists to hold.
 *
 * **Test isolation (DW-22).** Four image-route suites clean up with
 * `fs.rm(<uploadsRoot>, { recursive: true, force: true })`. While every route hardcoded
 * `path.join(process.cwd(), "public", ...)`, `uploadsRoot` resolved to the developer's live
 * `public/uploads/trips` - so `npm test` deleted real uploaded images. A hero image and two day
 * images were lost that way before the routes were moved onto the configurable root.
 *
 * **NFR2 (Story 8.3).** The root is now also the thing that keeps uploaded media out of the
 * statically-served tree. `public/` is served by Next ahead of any route handler and without
 * consulting the session, so a path that resolves inside it is readable by anyone holding the URL -
 * which trip photos, frequently not the owner's to publish, must not be.
 */
describe("upload paths", () => {
  const realPublicDir = path.join(process.cwd(), "public");

  it("resolves every upload path outside the repo's public directory under test", () => {
    const paths = [
      getMediaRoot(),
      getTripsUploadRoot(),
      getTripUploadDir("trip-1"),
      getTripDayUploadDir("trip-1", "day-1"),
      getAccommodationImageUploadDir("trip-1", "day-1", "stay-1"),
      getDayPlanItemImageUploadDir("trip-1", "day-1", "item-1"),
      getAccommodationDocumentUploadDir("trip-1", "day-1", "stay-1"),
      getDayPlanItemDocumentUploadDir("trip-1", "day-1", "item-1"),
      resolveStoredMediaPath("/uploads/trips/trip-1/hero.png"),
      resolveStoredMediaPath("/uploads/trips/trip-1/days/day-1/accommodations/stay-1/documents/doc-1.pdf"),
    ];

    for (const resolved of paths) {
      expect(path.isAbsolute(resolved)).toBe(true);
      expect(resolved.startsWith(realPublicDir)).toBe(false);
    }
  });

  /**
   * The assertion above proves less than it looks like it does: `test/setup.ts` sets
   * `MEDIA_STORAGE_ROOT` to a temp directory, so under test it is nearly a tautology. This is the
   * case that can actually fail - it removes the variable and interrogates the *default*, which is
   * what dev and production run on. Before Story 8.3 the default was `<cwd>/public` and this failed.
   *
   * The variable is restored in `finally` because the whole suite shares one process
   * (`vitest.config.ts` pins `maxForks: 1` and `fileParallelism: false`): leaking the unset value
   * would send every later suite's writes into the repo's real `var/` tree.
   */
  it("keeps the default root outside public/ when MEDIA_STORAGE_ROOT is unset", () => {
    const configured = process.env.MEDIA_STORAGE_ROOT;
    delete process.env.MEDIA_STORAGE_ROOT;
    try {
      const defaultRoot = getMediaRoot();
      expect(path.isAbsolute(defaultRoot)).toBe(true);
      expect(defaultRoot).not.toBe(realPublicDir);
      expect(defaultRoot.startsWith(`${realPublicDir}${path.sep}`)).toBe(false);
      // And the whole tree beneath it, since that is what actually gets written to.
      expect(path.join(defaultRoot, "uploads", "trips").startsWith(realPublicDir)).toBe(false);
    } finally {
      process.env.MEDIA_STORAGE_ROOT = configured;
    }
  });

  /**
   * The production fail-fast, and the reason it needs a test of its own.
   *
   * The case above unsets the variable but runs under `NODE_ENV=test`, so it exercises the *default*
   * branch and never the throw. Without this block, deleting the entire production guard leaves the
   * whole suite green - which is exactly the property that got `isSafeMediaSegment` moved out of the
   * route handler, and the guard is what `docs/deployment-configuration.md` calls the only real
   * enforcement of "the media root must survive a redeploy".
   *
   * `NODE_ENV` is restored in `finally` for the same reason the variable is: one process, shared by
   * every suite (`vitest.config.ts` pins `maxForks: 1` and `fileParallelism: false`).
   */
  describe("the media root refuses to be misconfigured", () => {
    const withEnv = (env: Record<string, string | undefined>, assertion: () => void) => {
      const saved = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]));
      for (const [key, value] of Object.entries(env)) {
        if (value === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = value;
        }
      }
      try {
        assertion();
      } finally {
        for (const [key, value] of Object.entries(saved)) {
          if (value === undefined) {
            delete process.env[key];
          } else {
            process.env[key] = value;
          }
        }
      }
    };

    it("throws in production when MEDIA_STORAGE_ROOT is unset", () => {
      withEnv({ NODE_ENV: "production", MEDIA_STORAGE_ROOT: undefined }, () => {
        expect(() => getMediaRoot()).toThrow(/MEDIA_STORAGE_ROOT must be set in production/);
      });
    });

    it("keeps the default in development and test rather than throwing", () => {
      withEnv({ NODE_ENV: "development", MEDIA_STORAGE_ROOT: undefined }, () => {
        expect(getMediaRoot()).toBe(path.join(process.cwd(), "var"));
      });
    });

    /**
     * Setting the variable wrongly is worse than leaving it unset: the production guard never runs,
     * so nothing else in the system would ever complain.
     */
    it("refuses a relative root, which would resolve inside the application tree", () => {
      withEnv({ MEDIA_STORAGE_ROOT: "var" }, () => {
        expect(() => getMediaRoot()).toThrow(/must be an absolute path/);
      });
      withEnv({ MEDIA_STORAGE_ROOT: "./media" }, () => {
        expect(() => getMediaRoot()).toThrow(/must be an absolute path/);
      });
    });

    /**
     * The one misconfiguration that undoes the whole of Story 8.3 while leaving every test green and
     * the serve route working perfectly: Next serves `public/` statically, ahead of the handler.
     */
    it("refuses a root inside the statically-served public directory", () => {
      withEnv({ MEDIA_STORAGE_ROOT: path.join(realPublicDir, "media") }, () => {
        expect(() => getMediaRoot()).toThrow(/must not be inside/);
      });
      withEnv({ MEDIA_STORAGE_ROOT: realPublicDir }, () => {
        expect(() => getMediaRoot()).toThrow(/must not be inside/);
      });
    });

    it("treats a whitespace-only root as unset rather than as a path", () => {
      withEnv({ NODE_ENV: "production", MEDIA_STORAGE_ROOT: "   " }, () => {
        expect(() => getMediaRoot()).toThrow(/must be set in production/);
      });
    });

    /**
     * The boot check, which is what makes the deployment docs' "the application refuses to start"
     * literally true rather than aspirational. `getMediaRoot()`'s own throw is per call and every
     * caller is inside a request handler, so on its own it lets a misconfigured server boot, bind and
     * pass a health check - the failure then surfaces as a 500 on a thumbnail.
     *
     * `NODE_ENV` is an allow-list here, unlike `getMediaRoot`'s deny-one comparison: this runs only
     * inside the Next server, where "staging" or an unset value is no reason to accept a root inside
     * the application tree.
     */
    describe("assertMediaRootConfigured", () => {
      it("passes on a correctly configured root", () => {
        expect(() => assertMediaRootConfigured()).not.toThrow();
      });

      it("refuses to start when the root is unset and NODE_ENV is not development or test", () => {
        for (const nodeEnv of ["production", "staging", undefined]) {
          withEnv({ NODE_ENV: nodeEnv, MEDIA_STORAGE_ROOT: undefined }, () => {
            expect(() => assertMediaRootConfigured(), String(nodeEnv)).toThrow(
              /MEDIA_STORAGE_ROOT must be set when starting the server/,
            );
          });
        }
      });

      it("allows the default in development and test", () => {
        for (const nodeEnv of ["development", "test"]) {
          withEnv({ NODE_ENV: nodeEnv, MEDIA_STORAGE_ROOT: undefined }, () => {
            expect(() => assertMediaRootConfigured(), nodeEnv).not.toThrow();
          });
        }
      });

      /**
       * `next build` reads and writes no media and runs with `NODE_ENV=production`, so without this
       * exemption the build itself would demand the variable and the app would be unbuildable without
       * one. Story 8.3's Debug Log relied on the build succeeding for exactly this reason.
       */
      it("exempts the production build phase", () => {
        withEnv(
          { NEXT_PHASE: "phase-production-build", NODE_ENV: "production", MEDIA_STORAGE_ROOT: undefined },
          () => {
            expect(() => assertMediaRootConfigured()).not.toThrow();
          },
        );
      });

      it("surfaces a relative or public-tree root at boot rather than on a request", () => {
        withEnv({ MEDIA_STORAGE_ROOT: "relative/media" }, () => {
          expect(() => assertMediaRootConfigured()).toThrow(/must be an absolute path/);
        });
        withEnv({ MEDIA_STORAGE_ROOT: path.join(realPublicDir, "media") }, () => {
          expect(() => assertMediaRootConfigured()).toThrow(/must not be inside/);
        });
      });

      /**
       * The condition that silently undoes the entire story: if `public/uploads/` reappears - a
       * rollback, a restore from an old backup, a half-finished migration - Next serves every file
       * under it statically again while the authorising route keeps working perfectly and the suite
       * stays green. Nothing else in the system would notice, which is why boot refuses.
       */
      it("refuses to start when public/uploads has reappeared", () => {
        const servedUploads = path.join(realPublicDir, "uploads");
        expect(fs.existsSync(servedUploads)).toBe(false);
        fs.mkdirSync(servedUploads, { recursive: true });
        try {
          expect(() => assertMediaRootConfigured()).toThrow(/exists and Next serves it statically/);
        } finally {
          fs.rmSync(servedUploads, { recursive: true, force: true });
        }
        // Restored, so the sibling absence assertion below is not affected by this one.
        expect(fs.existsSync(servedUploads)).toBe(false);
      });
    });
  });

  /**
   * A file left behind in `public/uploads/` stays publicly readable no matter what the code above
   * does, so AC1 asks for its absence directly.
   *
   * **This assertion is vacuous in CI.** `.gitignore` never tracked `public/uploads/`, so the
   * directory does not exist on a fresh checkout and this passes without proving anything. Its
   * audience is the developer's machine and the server, where the 458 MB of real media actually
   * lived - which is why it ships alongside the default-root case above rather than instead of it.
   */
  it("has no leftover public/uploads directory", () => {
    expect(fs.existsSync(path.join(realPublicDir, "uploads"))).toBe(false);
  });

  it("honours MEDIA_STORAGE_ROOT and keeps the stored URL layout intact beneath it", () => {
    const root = getMediaRoot();
    expect(root).toBe(process.env.MEDIA_STORAGE_ROOT);

    // The served URL shape is a contract with the DB and the browser, so only the root may move:
    // everything below it must still mirror `/uploads/trips/<trip>/days/<day>/...`.
    expect(getTripsUploadRoot()).toBe(path.join(root, "uploads", "trips"));
    expect(getTripUploadDir("trip-1")).toBe(path.join(root, "uploads", "trips", "trip-1"));
    expect(getTripDayUploadDir("trip-1", "day-1")).toBe(
      path.join(root, "uploads", "trips", "trip-1", "days", "day-1"),
    );
    expect(getAccommodationImageUploadDir("trip-1", "day-1", "stay-1")).toBe(
      path.join(root, "uploads", "trips", "trip-1", "days", "day-1", "accommodations", "stay-1"),
    );
    expect(getDayPlanItemImageUploadDir("trip-1", "day-1", "item-1")).toBe(
      path.join(root, "uploads", "trips", "trip-1", "days", "day-1", "day-plan-items", "item-1"),
    );

    // Documents (Story 9.1) sit in a `documents` subdirectory of the entry's own directory, not
    // beside its photos: a directory walk over the entry reads it as "this entry's photographs", and
    // an image filed as a ticket would otherwise be indistinguishable from one.
    expect(getAccommodationDocumentUploadDir("trip-1", "day-1", "stay-1")).toBe(
      path.join(getAccommodationImageUploadDir("trip-1", "day-1", "stay-1"), "documents"),
    );
    expect(getDayPlanItemDocumentUploadDir("trip-1", "day-1", "item-1")).toBe(
      path.join(getDayPlanItemImageUploadDir("trip-1", "day-1", "item-1"), "documents"),
    );
    // Spelled out as well as composed, because the composition is what the assertion above checks and
    // the served URL shape is what the database and the browser actually agree on.
    expect(getAccommodationDocumentUploadDir("trip-1", "day-1", "stay-1")).toBe(
      path.join(root, "uploads", "trips", "trip-1", "days", "day-1", "accommodations", "stay-1", "documents"),
    );
    expect(getDayPlanItemDocumentUploadDir("trip-1", "day-1", "item-1")).toBe(
      path.join(root, "uploads", "trips", "trip-1", "days", "day-1", "day-plan-items", "item-1", "documents"),
    );
  });

  /**
   * The first of the serve route's three containment layers, asserted here because through the HTTP
   * surface it is invisible: every input it refuses is *also* refused by the lexical and `realpath`
   * layers behind it, with the same 404, so an end-to-end test cannot tell which layer acted.
   * Verified by deleting the guard from the route - `test/uploadsServeRoute.test.ts` stayed entirely
   * green, which is exactly how a mandatory layer gets refactored away by accident.
   *
   * What it buys is that a hostile segment never reaches `path.resolve` or `fs` in the first place.
   * A `\0` in particular otherwise arrives at `fs.realpath`, which throws, and the route's `catch`
   * turns that into the same 404 - correct by accident rather than by design.
   */
  /**
   * Story 8.4. Every spelling below resolves onto one file, so the comparators that decide where that file
   * is must answer alike for all of them - including case, because a case-insensitive filesystem opens
   * `/Uploads/…` and `/uploads/…` as the same file. While the fold was missing, a `/Uploads/…` row was
   * judged to be outside the very directory it was inside, so the import rule kept a URL it should have
   * nulled and the cleanup logged a refusal instead of removing the file. Asserted directly, because
   * through the routes both spellings answer alike.
   *
   * **And none of them is decided by a shape test any more.** `isExternalMediaUrl` is the only string test
   * left, and it says "not external" for every one of these - so they all reach the containment check
   * rather than taking a silent "nothing of ours here" exit. The `/x/../uploads/…` row is the one that
   * ended the four-iteration arms race: its own leading segment is popped by the `..` that follows it, so a
   * first-segment shape test read it as naming no file of ours while it resolves to exactly this file.
   */
  describe("media path comparators answer alike for every spelling of one file", () => {
    it("treats a case-variant uploads segment as the same media path", () => {
      const dayDir = getTripDayUploadDir("trip-1", "day-1");

      for (const url of [
        "/uploads/trips/trip-1/days/day-1/day.webp",
        "//uploads/trips/trip-1/days/day-1/day.webp",
        "uploads/trips/trip-1/days/day-1/day.webp",
        "/./uploads/trips/trip-1/days/day-1/day.webp",
        "/Uploads/trips/trip-1/days/day-1/day.webp",
        "/x/../uploads/trips/trip-1/days/day-1/day.webp",
      ]) {
        expect(isExternalMediaUrl(url), url).toBe(false);
        expect(mediaPathIsDirectlyIn(resolveStoredMediaPath(url), dayDir), url).toBe(true);
        expect(mediaPathIsInside(resolveStoredMediaPath(url), getTripUploadDir("trip-1")), url).toBe(true);
      }
    });

    it("still refuses a nested file, a traversal and a sibling trip whose id is a prefix", () => {
      const dayDir = getTripDayUploadDir("trip-1", "day-1");
      const nested = resolveStoredMediaPath("/uploads/trips/trip-1/days/day-1/accommodations/a/img.webp");
      const escaped = resolveStoredMediaPath("/uploads/trips/trip-1/days/day-1/../../../../../victim.txt");

      expect(mediaPathIsDirectlyIn(nested, dayDir)).toBe(false);
      expect(mediaPathIsDirectlyIn(escaped, dayDir)).toBe(false);
      // The trailing separator: `trip-1` must not read as inside `trip-10`.
      expect(mediaPathIsInside(resolveStoredMediaPath("/uploads/trips/trip-10/hero.jpg"), getTripUploadDir("trip-1"))).toBe(
        false,
      );
    });

    /**
     * The other direction, and the only shape question left. A value with a scheme names nothing on this
     * disk, so it is the one silent exit `removeManagedMediaFile` permits and the one value the import
     * rules leave verbatim. Everything path-shaped - traversals included - answers `false` and goes on to
     * the containment check, which fails closed. `C:/x` parses as scheme `c:`, which reads as external:
     * the safe direction here (no unlink, no null) and unreachable from any writer.
     */
    it("separates values with a scheme from everything path-shaped", () => {
      for (const external of ["https://cdn.example.com/hero.jpg", "http://x/y.png", "data:image/png;base64,AA", "C:/x"]) {
        expect(isExternalMediaUrl(external), external).toBe(true);
      }

      for (const internal of [
        "/uploads/trips/trip-1/days/day-1/day.webp",
        "//uploads/trips/trip-1/days/day-1/day.webp",
        "uploads/trips/trip-1/days/day-1/day.webp",
        "/./uploads/trips/trip-1/days/day-1/day.webp",
        "/Uploads/trips/trip-1/days/day-1/day.webp",
        "/x/../uploads/trips/other-trip/hero.jpg",
        "/uploads/trips/trip-1/days/day-1/../../../../../victim.txt",
        "",
      ]) {
        expect(isExternalMediaUrl(internal), internal).toBe(false);
      }
    });

    /**
     * Story 8.4, iteration 5. The third comparator was left out of the fold, and this pair is a deletion.
     *
     * The day-image cleanup asks two questions about the previous URL: "is it a different file from the new
     * one?" (`storedMediaUrlsNameSameFile`, which fires the cleanup) and "is it directly inside this day's
     * directory?" (`mediaPathIsDirectlyIn`, which permits it). While the first compared case-sensitively and
     * the second folded case, a `/Uploads/…` previous URL against a `/uploads/…` new one answered *yes* to
     * both - two files, one directory - so the route unlinked the file the row had just been pointed at.
     */
    it("answers 'same file' for the spellings the containment check treats as one directory", () => {
      const canonical = resolveStoredMediaPath("/uploads/trips/trip-1/days/day-1/day.webp");

      for (const url of [
        "/uploads/trips/trip-1/days/day-1/day.webp",
        "//uploads/trips/trip-1/days/day-1/day.webp",
        "uploads/trips/trip-1/days/day-1/day.webp",
        "/./uploads/trips/trip-1/days/day-1/day.webp",
        "/Uploads/trips/trip-1/days/day-1/day.webp",
        "/uploads//trips/trip-1/days/day-1/day.webp",
      ]) {
        expect(mediaPathsNameSameFile(resolveStoredMediaPath(url), canonical), url).toBe(true);
      }

      // Two genuinely different files in the same directory stay different, or the cleanup would stop
      // removing a replaced photo at all.
      expect(mediaPathsNameSameFile(resolveStoredMediaPath("/uploads/trips/trip-1/days/day-1/day.png"), canonical)).toBe(
        false,
      );
    });
  });

  /**
   * Story 8.4, iteration 5. `readStoredMediaDayId` is what builds the directory the four media routes are
   * allowed to unlink in (AC9), so a `null` from it means "log and skip" - a committed row delete with the
   * bytes left on disk.
   *
   * It ran its own parse of the raw string, which is how it came to disagree with the comparator beside it
   * about the same value: `mediaPathIsDirectlyIn` said "directly inside the entry's own directory" while
   * this said "no day", and the file was orphaned for good (confirmed by execution on the
   * accommodation-images DELETE). It now derives the day from `path.relative` against the *resolved* trip
   * directory, so there is one authority on what a URL names and no spelling can make the two disagree.
   * Asserted against the comparator rather than alone, because the defect was the disagreement.
   */
  describe("readStoredMediaDayId agrees with the comparators about the same url", () => {
    it("reads the day out of every spelling that resolves into the entry's own directory", () => {
      const entryDir = getAccommodationImageUploadDir("trip-1", "day-1", "stay-1");

      for (const url of [
        "/uploads/trips/trip-1/days/day-1/accommodations/stay-1/img.webp",
        "//uploads/trips/trip-1/days/day-1/accommodations/stay-1/img.webp",
        "uploads/trips/trip-1/days/day-1/accommodations/stay-1/img.webp",
        "/./uploads/trips/trip-1/days/day-1/accommodations/stay-1/img.webp",
        "/Uploads/trips/trip-1/days/day-1/accommodations/stay-1/img.webp",
        "/uploads//trips/trip-1/days/day-1/accommodations/stay-1/img.webp",
        "/uploads/trips/trip-1/days/day-1/./accommodations/stay-1/img.webp",
        "/x/../uploads/trips/trip-1/days/day-1/accommodations/stay-1/img.webp",
      ]) {
        // The premise: all three questions are about one file on disk.
        expect(isExternalMediaUrl(url), url).toBe(false);
        expect(mediaPathIsDirectlyIn(resolveStoredMediaPath(url), entryDir), url).toBe(true);
        expect(readStoredMediaDayId(url, "trip-1"), url).toBe("day-1");
      }
    });

    it("still refuses another trip, an unsafe day segment and a url that names no day", () => {
      expect(readStoredMediaDayId("/uploads/trips/trip-2/days/day-1/x.webp", "trip-1")).toBeNull();
      expect(readStoredMediaDayId("/uploads/trips/trip-1/days/../x.webp", "trip-1")).toBeNull();
      expect(readStoredMediaDayId("/uploads/trips/trip-1/hero.png", "trip-1")).toBeNull();
      expect(readStoredMediaDayId("https://cdn.example.com/hero.jpg", "trip-1")).toBeNull();
      expect(readStoredMediaDayId("", "trip-1")).toBeNull();
    });
  });

  describe("isSafeMediaSegment", () => {
    it("accepts the segment shapes real stored URLs are made of", () => {
      for (const segment of [
        "trips",
        "cmf1x2y3z0000abcd",
        "days",
        "hero.png",
        "day.jpg",
        "img-1764512345678-a1b2c3d4.webp",
        "accommodations",
        "day-plan-items",
        // Legal in a filename and legal here: only separators, dot-segments and NUL are refused.
        "a file with spaces.png",
        "ümlaut.png",
        "..hidden.png",
      ]) {
        expect(isSafeMediaSegment(segment), segment).toBe(true);
      }
    });

    it("refuses every spelling that is not a single path component", () => {
      for (const segment of [
        // Empty, which `path.join` silently swallows.
        "",
        ".",
        "..",
        // Next delivers catch-all segments URL-decoded, so `%2F` and `%5C` arrive like this - a
        // separator living *inside* one array element.
        "../escaped.png",
        "..\\escaped.png",
        "nested/file.png",
        "/etc/hosts",
        "C:\\Windows\\win.ini",
        // `fs` throws on a NUL rather than refusing cleanly, so it must not get that far.
        "hero.png\0.txt",
        "\0",
      ]) {
        expect(isSafeMediaSegment(segment), JSON.stringify(segment)).toBe(false);
      }
    });
  });

  it("maps a stored URL back onto the configured root", () => {
    const root = getMediaRoot();
    const expected = path.join(root, "uploads", "trips", "trip-1", "hero.png");

    // The leading slash must not make `path.join` discard the root - that would send unlink() at the
    // filesystem root instead of the configured one.
    expect(resolveStoredMediaPath("/uploads/trips/trip-1/hero.png")).toBe(expected);
    expect(resolveStoredMediaPath("uploads/trips/trip-1/hero.png")).toBe(expected);
  });
});

describe("resolveManagedItemMediaDir (Story 14.1 AC7)", () => {
  const tripId = "trip1";
  const itemId = "item1";
  const tripDir = path.resolve(getTripUploadDir(tripId));
  const resolve = (storedUrl: string, kind: "image" | "document" = "image") =>
    resolveManagedItemMediaDir({ storedUrl, tripId, itemId, kind });

  it("accepts the item's own folders on any day and under parked/, for its kind", () => {
    expect(resolve(`/uploads/trips/${tripId}/days/d1/day-plan-items/${itemId}/a.webp`)).toBe(
      path.join(tripDir, "days", "d1", "day-plan-items", itemId),
    );
    expect(resolve(`/uploads/trips/${tripId}/days/d2/day-plan-items/${itemId}/a.webp`)).toBe(
      path.join(tripDir, "days", "d2", "day-plan-items", itemId),
    );
    expect(resolve(`/uploads/trips/${tripId}/parked/day-plan-items/${itemId}/a.webp`)).toBe(
      path.join(tripDir, "parked", "day-plan-items", itemId),
    );
    expect(resolve(`/uploads/trips/${tripId}/parked/day-plan-items/${itemId}/documents/t.pdf`, "document")).toBe(
      path.join(tripDir, "parked", "day-plan-items", itemId, "documents"),
    );
    expect(resolve(`/uploads/trips/${tripId}/days/d1/day-plan-items/${itemId}/documents/t.pdf`, "document")).toBe(
      path.join(tripDir, "days", "d1", "day-plan-items", itemId, "documents"),
    );
  });

  it("refuses another item, another trip, a traversal, the wrong kind, a stay's folder and an external URL", () => {
    expect(resolve(`/uploads/trips/${tripId}/parked/day-plan-items/other/a.webp`)).toBeNull();
    expect(resolve(`/uploads/trips/other-trip/parked/day-plan-items/${itemId}/a.webp`)).toBeNull();
    expect(resolve(`/uploads/trips/${tripId}/parked/day-plan-items/${itemId}/../other/a.webp`)).toBeNull();
    expect(resolve(`/uploads/trips/${tripId}/../other-trip/parked/day-plan-items/${itemId}/a.webp`)).toBeNull();
    expect(resolve(`/uploads/trips/${tripId}/parked/day-plan-items/${itemId}/documents/t.pdf`, "image")).toBeNull();
    expect(resolve(`/uploads/trips/${tripId}/parked/day-plan-items/${itemId}/a.webp`, "document")).toBeNull();
    expect(resolve(`/uploads/trips/${tripId}/days/d1/accommodations/${itemId}/a.webp`)).toBeNull();
    expect(resolve(`/uploads/trips/${tripId}/parked/day-plan-items/${itemId}/nested/a.webp`)).toBeNull();
    expect(resolve(`/uploads/trips/${tripId}/parked/day-plan-items/${itemId}`)).toBeNull();
    expect(resolve("https://example.com/a.webp")).toBeNull();
    expect(resolve("")).toBeNull();
  });

  it("reads the stored spelling the way the filesystem does (a //uploads/ or /Uploads/ URL is still ours)", () => {
    expect(resolve(`//uploads/trips/${tripId}/parked/day-plan-items/${itemId}/a.webp`)).toBe(
      path.join(tripDir, "parked", "day-plan-items", itemId),
    );
    expect(resolve(`/Uploads/trips/${tripId}/parked/day-plan-items/${itemId}/a.webp`)).not.toBeNull();
  });
});

/**
 * Story 9.4 (AC6). The per-trip containment the day packet used to hold privately, now shared with the trip
 * documents archive. Asserted directly here because through either route its refusals look the same as a
 * missing file: both become a degraded document, so a broken layer would pass every route test.
 */
describe("resolveContainedTripMediaPath (Story 9.4)", () => {
  const tripId = "contain-trip";
  const docUrl = (rest: string) => `/uploads/trips/${tripId}/${rest}`;
  const tripDir = () => getTripUploadDir(tripId);
  const writeFile = (dir: string, name: string) => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), "bytes");
    return path.join(dir, name);
  };
  const cleanup = () => {
    fs.rmSync(tripDir(), { recursive: true, force: true });
    fs.rmSync(`${tripDir()}-evil`, { recursive: true, force: true });
  };

  it("returns the real path of a file inside the trip's own directory", async () => {
    cleanup();
    const written = writeFile(path.join(tripDir(), "days", "d1", "documents"), "doc-1.pdf");
    const real = await resolveContainedTripMediaPath(tripId, docUrl("days/d1/documents/doc-1.pdf"));
    expect(real).toBe(fs.realpathSync(written));
    cleanup();
  });

  it("refuses a sibling directory whose name only starts with the trip id", async () => {
    cleanup();
    writeFile(`${tripDir()}-evil`, "doc-1.pdf");
    const refusal = resolveContainedTripMediaPath(tripId, `/uploads/trips/${tripId}-evil/doc-1.pdf`);
    await expect(refusal).rejects.toBeInstanceOf(MediaContainmentError);
    await expect(refusal).rejects.toMatchObject({ layer: "lexical", message: "Document path escaped the trip upload root" });
    cleanup();
  });

  it("refuses a `..` that climbs out of the trip into another one", async () => {
    cleanup();
    writeFile(`${tripDir()}-evil`, "doc-1.pdf");
    await expect(
      resolveContainedTripMediaPath(tripId, docUrl(`../${tripId}-evil/doc-1.pdf`)),
    ).rejects.toMatchObject({ layer: "lexical" });
    cleanup();
  });

  it("refuses a symlink inside the trip that points outside it", async () => {
    cleanup();
    const target = writeFile(`${tripDir()}-evil`, "secret.pdf");
    const linkDir = path.join(tripDir(), "days", "d1", "documents");
    fs.mkdirSync(linkDir, { recursive: true });
    fs.symlinkSync(target, path.join(linkDir, "doc-1.pdf"));
    const refusal = resolveContainedTripMediaPath(tripId, docUrl("days/d1/documents/doc-1.pdf"));
    await expect(refusal).rejects.toBeInstanceOf(MediaContainmentError);
    await expect(refusal).rejects.toMatchObject({
      layer: "symlink",
      message: "Document symlink target escaped the trip upload root",
    });
    cleanup();
  });

  it("rejects with ENOENT for a file that is simply gone", async () => {
    cleanup();
    await expect(resolveContainedTripMediaPath(tripId, docUrl("days/d1/documents/gone.pdf"))).rejects.toMatchObject({
      code: "ENOENT",
    });
  });

  it("accepts files under a media root that is itself a symlink (the macOS /private case)", async () => {
    const previous = process.env.MEDIA_STORAGE_ROOT;
    const base = fs.mkdtempSync(path.join(os.tmpdir(), "contain-root-"));
    const realRoot = path.join(base, "real");
    const linkedRoot = path.join(base, "linked");
    fs.mkdirSync(realRoot);
    fs.symlinkSync(realRoot, linkedRoot);
    process.env.MEDIA_STORAGE_ROOT = linkedRoot;
    try {
      const written = writeFile(path.join(getTripUploadDir(tripId), "days", "d1", "documents"), "doc-1.pdf");
      const real = await resolveContainedTripMediaPath(tripId, docUrl("days/d1/documents/doc-1.pdf"));
      expect(real).toBe(fs.realpathSync(written));
      expect(real.startsWith(fs.realpathSync(realRoot))).toBe(true);
    } finally {
      process.env.MEDIA_STORAGE_ROOT = previous;
      fs.rmSync(base, { recursive: true, force: true });
    }
  });
});
