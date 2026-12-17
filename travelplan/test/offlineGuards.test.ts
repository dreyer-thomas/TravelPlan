import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { metadata as rootMetadata } from "@/app/layout";
import { metadata as offlineMetadata } from "@/app/offline/page";
import { parseOfflineRoute } from "@/lib/offline/offlineRoute";
import { config as proxyConfig } from "@/proxy";
import nextConfig from "../next.config";

/** Story 17.1. Conditions the offline pages depend on and that a change elsewhere could break silently. */

const SRC = path.resolve(__dirname, "..", "src");

describe("configuration", () => {
  it("leaves experimental.useOffline off (see next.config.ts)", () => {
    expect(nextConfig.experimental ?? {}).not.toHaveProperty("useOffline");
  });

  it("leaves the offline files outside the proxy, so they need no session", () => {
    const { pathToRegexp } = createRequire(import.meta.url)("next/dist/compiled/path-to-regexp") as {
      pathToRegexp: (pattern: string) => RegExp;
    };
    const covers = (pathname: string) => proxyConfig.matcher.some((pattern) => pathToRegexp(pattern).test(pathname));
    expect(covers("/trips/x/days/y")).toBe(true);
    expect(covers("/api/trips/x/offline")).toBe(true);
    for (const pathname of ["/offline", "/sw.js", "/manifest.webmanifest", "/icons/icon-192.png", "/apple-icon.png"]) {
      expect(covers(pathname), pathname).toBe(false);
    }
  });

  it("keeps the offline page out of search engines", () => {
    expect(offlineMetadata.robots).toEqual({ index: false, follow: false });
  });
});

/** The modules a file brings into the browser, followed through static imports (not `import type`). */
const reachableFrom = (entry: string): Map<string, string> => {
  const seen = new Map<string, string>();
  const resolve = (from: string, specifier: string): string | null => {
    const base = specifier.startsWith("@/")
      ? path.join(SRC, specifier.slice(2))
      : specifier.startsWith(".")
        ? path.resolve(path.dirname(from), specifier)
        : null;
    if (!base) return null;
    const candidates = [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx")];
    return candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null;
  };
  const visit = (file: string) => {
    if (seen.has(file)) return;
    const source = readFileSync(file, "utf8");
    seen.set(file, source);
    for (const [, typeOnly, specifier] of source.matchAll(/^(?:import|export)\s+(type\s)?[^;]*?from\s+"([^"]+)"/gm)) {
      const target = typeOnly ? null : resolve(file, specifier);
      if (target) visit(target);
    }
  };
  visit(entry);
  return seen;
};

describe("lazily loaded code", () => {
  it("is reachable from the offline page only through the two map panels, which do not show a map there", () => {
    const modules = reachableFrom(path.join(SRC, "components/features/offline/OfflineShell.tsx"));
    expect(modules.size).toBeGreaterThan(50);
    const lazy = [...modules]
      .filter(([, source]) => /from "next\/dynamic"|[^.\w]import\(/.test(source.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "")))
      .map(([file]) => path.basename(file))
      .sort();
    // `offlineShell.test.tsx` renders both pages and finds the text in place of the map. Anything else that
    // turns up here needs the same proof: the worker does not store lazily loaded files.
    expect(lazy).toEqual(["TripDayMapPanel.tsx", "TripOverviewMapPanel.tsx"]);
  });
});

describe("the home-screen app", () => {
  it("opens the trips without browser bars", () => {
    expect(manifest()).toMatchObject({ id: "/trips", start_url: "/trips", scope: "/", display: "standalone", name: "TravelPlan" });
    expect(rootMetadata.appleWebApp).toMatchObject({ capable: true, title: "TravelPlan" });
  });

  it("has icons of the declared sizes, one of them maskable", async () => {
    const icons = manifest().icons ?? [];
    for (const icon of icons) {
      const { width, height, format } = await sharp(path.join(SRC, "..", "public", icon.src)).metadata();
      expect(`${width}x${height} image/${format}`, icon.src).toBe(`${icon.sizes} ${icon.type}`);
    }
    expect(icons.filter((icon) => icon.purpose === "maskable")).toHaveLength(1);
    const apple = await sharp(path.join(SRC, "app", "apple-icon.png")).metadata();
    expect([apple.width, apple.height, apple.hasAlpha]).toEqual([180, 180, false]);
  });
});

describe("parseOfflineRoute", () => {
  it.each([
    ["/", { page: "list" }],
    ["/trips", { page: "list" }],
    ["/trips/", { page: "list" }],
    ["/offline", { page: "list" }],
    ["/trips/t", { page: "overview", tripId: "t" }],
    ["/trips/t/", { page: "overview", tripId: "t" }],
    ["/trips/t/costs", { page: "costs", tripId: "t" }],
    ["/trips/t/packing", { page: "packing", tripId: "t" }],
    ["/trips/t/days/d", { page: "day", tripId: "t", dayId: "d" }],
    ["/trips/t/days", { page: "unavailable", tripId: "t" }],
    ["/trips/t/map", { page: "unavailable", tripId: "t" }],
    ["/trips/t/days/d/print", { page: "unavailable", tripId: "t" }],
    ["/trips/%E0%A4%A", { page: "overview", tripId: "%E0%A4%A" }],
    ["/account", { page: "unavailable", tripId: null }],
  ])("%s", (pathname, expected) => {
    expect(parseOfflineRoute(pathname)).toEqual(expected);
  });

  it("knows every page the trips have", () => {
    const pages = (readdirSync(path.join(SRC, "app/(routes)/trips"), { recursive: true }) as string[])
      .filter((file) => file.endsWith("page.tsx"))
      .map((file) => path.dirname(file))
      .sort();
    // A new page here must either become part of the copy or stay "needs a connection" on purpose.
    expect(pages).toEqual([
      ".",
      "[id]",
      "[id]/costs",
      "[id]/days/[dayId]",
      "[id]/days/[dayId]/map",
      "[id]/days/[dayId]/print",
      "[id]/map",
      "[id]/packing",
    ]);
  });
});
