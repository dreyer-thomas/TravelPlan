import { describe, expect, it } from "vitest";
import { extractAttachmentFilename } from "@/lib/browser/blobDownload";
import { contentDispositionAttachment } from "@/lib/http/contentDisposition";

/**
 * Story 9.4. The `filename*=UTF-8''…` branch of `extractAttachmentFilename` runs for real now: the trip
 * documents ZIP sends the trip's own name there. Pinned against the header the server helper builds, so
 * the two ends cannot drift apart.
 */
describe("extractAttachmentFilename", () => {
  it("decodes an RFC 5987 filename* and prefers it over the ASCII fallback", () => {
    expect(
      extractAttachmentFilename(
        `attachment; filename="m-nchen-dokumente.zip"; filename*=UTF-8''M%C3%BCnchen%20%E2%80%93%20Dokumente.zip`,
      ),
    ).toBe("München – Dokumente.zip");
  });

  it("still reads a plain filename when there is no filename*", () => {
    expect(extractAttachmentFilename(`attachment; filename="trip-x-2026-12-02.zip"`)).toBe("trip-x-2026-12-02.zip");
  });

  it("round-trips the server's header, including the characters encodeURIComponent leaves alone", () => {
    const name = "Tom's (Süd) Reise* – Dokumente.zip";
    const header = contentDispositionAttachment(name, "tom-s-s-d-reise-dokumente.zip");
    expect(header).toBe(
      `attachment; filename="tom-s-s-d-reise-dokumente.zip"; filename*=UTF-8''Tom%27s%20%28S%C3%BCd%29%20Reise%2A%20%E2%80%93%20Dokumente.zip`,
    );
    expect(extractAttachmentFilename(header)).toBe(name);
  });
});
