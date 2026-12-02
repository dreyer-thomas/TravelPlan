/**
 * `attachment; filename="<ascii>"; filename*=UTF-8''<percent-encoded>` (RFC 6266 with RFC 5987's encoding).
 *
 * Story 9.4 is the first route to send a real, non-ASCII file name (`München – Dokumente.zip`). Browsers
 * that understand `filename*` use it; anything older falls back to the plain ASCII `filename`, which the
 * caller supplies already reduced (`toSafeSlug`) so it needs no quoting rules of its own.
 *
 * `encodeURIComponent` leaves `'()*!` unescaped; RFC 5987's `attr-char` allows `!` but not the other four,
 * so they are escaped here too.
 *
 * A lone UTF-16 surrogate (half an emoji, which JSON input can carry) would make `encodeURIComponent` throw
 * `URIError`, turning every download of that trip into a 500; it becomes U+FFFD first.
 */
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

export const contentDispositionAttachment = (utf8Name: string, asciiFallback: string) => {
  const encoded = encodeURIComponent(utf8Name.replace(LONE_SURROGATE, "\uFFFD")).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  const ascii = asciiFallback.replace(/[^\x20-\x7e]|["\\]/g, "_");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
};
