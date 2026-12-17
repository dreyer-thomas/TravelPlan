import { vi } from "vitest";

/**
 * Story 17.1. An in-memory `CacheStorage` for the offline suites (neither jsdom nor Node has one). `match`
 * honours `Vary` unless `ignoreVary` is set, because that difference decides whether the worker finds its page.
 * `quotaExceeded` makes every `put` fail the way a full device does, `quotaExceededFor` only those it names.
 */

const ORIGIN = "http://localhost";

type Entry = { url: string; requestHeaders: Headers; response: Response };

// By shape, not `instanceof Request`: the suites pass fake requests, and `keys()` below returns `{ url }`.
const isRequest = (key: RequestInfo | URL): key is Request => typeof key === "object" && "url" in key;
const toUrl = (key: RequestInfo | URL) => new URL(isRequest(key) ? key.url : String(key), ORIGIN).href;
const toHeaders = (key: RequestInfo | URL) => (isRequest(key) && key.headers ? key.headers : new Headers());

export class MemoryCache {
  entries: Entry[] = [];
  constructor(private readonly storage: MemoryCacheStorage) {}

  private find(key: RequestInfo | URL, options?: CacheQueryOptions) {
    const url = toUrl(key);
    const headers = toHeaders(key);
    return this.entries.find((entry) => {
      if (entry.url !== url) return false;
      if (options?.ignoreVary) return true;
      const vary = entry.response.headers.get("Vary");
      return !vary || vary.split(",").every((name) => headers.get(name.trim()) === entry.requestHeaders.get(name.trim()));
    });
  }

  async match(key: RequestInfo | URL, options?: CacheQueryOptions) {
    return this.find(key, options)?.response.clone();
  }

  async put(key: RequestInfo | URL, response: Response) {
    // Like a real cache: the body is read first, and only a complete one is stored.
    const body = await response.clone().arrayBuffer();
    if (this.storage.quotaExceeded || this.storage.quotaExceededFor(toUrl(key))) throw new DOMException("Quota exceeded", "QuotaExceededError");
    const stored = new Response(body, { status: response.status, headers: response.headers });
    const url = toUrl(key);
    this.entries = this.entries.filter((entry) => entry.url !== url);
    this.entries.push({ url, requestHeaders: new Headers(toHeaders(key)), response: stored });
  }

  async delete(key: RequestInfo | URL) {
    const url = toUrl(key);
    const before = this.entries.length;
    this.entries = this.entries.filter((entry) => entry.url !== url);
    return this.entries.length < before;
  }

  async keys() {
    return this.entries.map((entry) => ({ url: entry.url }) as Request);
  }
}

export class MemoryCacheStorage {
  quotaExceeded = false;
  quotaExceededFor: (url: string) => boolean = () => false;
  readonly store = new Map<string, MemoryCache>();

  async has(name: string) {
    return this.store.has(name);
  }
  async open(name: string) {
    const existing = this.store.get(name);
    if (existing) return existing;
    const cache = new MemoryCache(this);
    this.store.set(name, cache);
    return cache;
  }
  async delete(name: string) {
    return this.store.delete(name);
  }
  async keys() {
    return [...this.store.keys()];
  }
  /** Paths stored in one cache. */
  paths(name: string) {
    return (this.store.get(name)?.entries ?? []).map((entry) => new URL(entry.url).pathname + new URL(entry.url).search);
  }
}

export const stubCaches = () => {
  const storage = new MemoryCacheStorage();
  vi.stubGlobal("caches", storage);
  return storage;
};
