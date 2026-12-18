import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  resetClientMetadataCacheForTests,
  resolveClientMetadata,
  setClientMetadataFetcherForTests,
} from "@/lib/oauth/clientMetadata";
import { matchesRegisteredRedirectUri } from "@/lib/oauth/redirectUri";

/** Tommy 2026-12-18: Meta AI has no client document of its own, so TravelPlan serves one for it. */

const META_CLIENT_ID = "https://plan.dreyer-travels.de/oauth-clients/meta-ai.json";
const META_REDIRECT = "https://agent.meta.ai/api/hatch/oauth/callback";
const served = readFileSync(path.join(process.cwd(), "public/oauth-clients/meta-ai.json"));

describe("Meta AI client document", () => {
  let savedHosts: string | undefined;
  beforeEach(() => {
    savedHosts = process.env.MCP_CLIENT_ID_HOSTS;
    resetClientMetadataCacheForTests();
    (globalThis as { rateLimitStore?: Map<string, unknown> }).rateLimitStore?.delete("oauth-client-metadata-fetch");
    setClientMetadataFetcherForTests(async (url) => ({
      ok: true,
      status: 200,
      headers: { "content-type": "application/json" },
      body: new Uint8Array(served),
      url,
    }));
  });
  afterEach(() => {
    if (savedHosts === undefined) delete process.env.MCP_CLIENT_ID_HOSTS;
    else process.env.MCP_CLIENT_ID_HOSTS = savedHosts;
    setClientMetadataFetcherForTests(null);
    resetClientMetadataCacheForTests();
  });

  it("is accepted once its path is allowed, and lets the login return only to Meta's callback", async () => {
    process.env.MCP_CLIENT_ID_HOSTS = "claude.ai/oauth/,plan.dreyer-travels.de/oauth-clients/";
    const result = await resolveClientMetadata(META_CLIENT_ID);
    expect(result).toEqual({
      ok: true,
      client: { clientId: META_CLIENT_ID, clientName: "Meta AI", redirectUris: [META_REDIRECT] },
    });
    if (!result.ok) return;
    expect(matchesRegisteredRedirectUri(META_REDIRECT, result.client.redirectUris)).toBe(true);
    expect(matchesRegisteredRedirectUri("https://agent.meta.ai/other", result.client.redirectUris)).toBe(false);
  });

  it("is still refused with the default allowlist", async () => {
    delete process.env.MCP_CLIENT_ID_HOSTS;
    expect(await resolveClientMetadata(META_CLIENT_ID)).toEqual({ ok: false, reason: "client_not_allowed" });
  });
});
