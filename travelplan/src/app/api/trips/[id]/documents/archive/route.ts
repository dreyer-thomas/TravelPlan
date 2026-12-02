import type { NextRequest } from "next/server";
import { apiError } from "@/lib/errors/apiError";
import { contentDispositionAttachment } from "@/lib/http/contentDisposition";
import { fail } from "@/lib/http/response";
import { hasTripReadAccess } from "@/lib/auth/tripAccess";
import { requireSession } from "@/lib/auth/sessionGuard";
import { getRequestI18n } from "@/i18n/request";
import { getTripDocumentsArchiveSource } from "@/lib/repositories/tripRepo";
import { prepareTripDocumentsArchive } from "@/lib/trips/tripDocumentsArchive";
import { createZipStream } from "@/lib/trips/zipArchive";

// `node:fs` for the pre-pass and the document bytes, `node:zlib` for the CRCs.
export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    id?: string;
  }>;
};

const LOG_PREFIX = "documents archive GET";

/**
 * Logs a failure that happens after the headers are sent (a file deleted or grown between the pre-pass
 * and its read). Nothing can turn that into a 500 any more, and without this it would be silent on the
 * server; the client's `blob()` rejects and it shows the generic error.
 */
const logStreamFailure = (stream: ReadableStream<Uint8Array>, tripId: string): ReadableStream<Uint8Array> => {
  const reader = stream.getReader();
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        controller.enqueue(value);
      } catch (error) {
        console.error(`${LOG_PREFIX}: the archive failed while streaming`, {
          tripId,
          reason: error instanceof Error ? error.message : String(error),
        });
        controller.error(error);
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
};

/**
 * `GET /api/trips/[id]/documents/archive` - every document of the trip as one ZIP (Story 9.4, FR61).
 *
 * Guard chain `requireSession` → params → `hasTripReadAccess`, behind the proxy's session gate. **Read
 * access, not writer access**: a viewer who can open the trip may take its tickets offline, so this is not
 * the export route's `refuseUnlessTripWriter`. 404 for anyone else, never 403.
 *
 * The disk pre-pass (`prepareTripDocumentsArchive`) runs before the first byte, so missing or escaped
 * files become MISSING texts and an archive that would need ZIP64 is refused as `413 archive_too_large`
 * instead of breaking mid-download. Then the body streams through `createZipStream`, one document in memory
 * at a time, with no `content-length` (a file could change between `stat` and read).
 *
 * Language from one `getRequestI18n` call (DW-230). Error codes and `apiError` messages stay English.
 */
export const GET = async (request: NextRequest, context: RouteContext) => {
  const auth = await requireSession(request);
  if (auth.response) {
    return auth.response;
  }
  const userId = auth.session.sub;

  const { id: tripId } = await context.params;
  if (!tripId) {
    return fail(apiError("not_found", "Trip not found"), 404);
  }
  if (!(await hasTripReadAccess(userId, tripId))) {
    return fail(apiError("not_found", "Trip not found"), 404);
  }

  try {
    const source = await getTripDocumentsArchiveSource(tripId);
    if (!source) {
      return fail(apiError("not_found", "Trip not found"), 404);
    }

    const { language, t } = getRequestI18n(request);
    const prepared = await prepareTripDocumentsArchive({
      source,
      language,
      t,
      logPrefix: LOG_PREFIX,
    });

    if (prepared.kind === "empty") {
      // Its own code, not `not_found`: the client maps that one to "trip not found".
      return fail(apiError("no_documents", "This trip has no documents"), 404);
    }
    if (prepared.kind === "tooLarge") {
      return fail(apiError("archive_too_large", "This trip's documents do not fit in one ZIP archive"), 413);
    }

    // Every timestamp in the archive comes from `trip.updatedAt`, the convention `zipArchive.ts` keeps.
    const stream = createZipStream(prepared.entries, new Date(source.trip.updatedAt));

    return new Response(logStreamFailure(stream, tripId), {
      status: 200,
      headers: {
        "content-type": "application/zip",
        "content-disposition": contentDispositionAttachment(prepared.downloadName, prepared.asciiName),
        // Tickets carry names, addresses and booking codes.
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    // `getMediaRoot()` throws when `MEDIA_STORAGE_ROOT` is unset; that and anything else unexpected land
    // here, logged, rather than as a silent "please try again".
    console.error(`${LOG_PREFIX}: unable to build the documents archive`, {
      tripId,
      reason: error instanceof Error ? error.message : String(error),
    });
    return fail(apiError("server_error", "Unable to build the documents archive"), 500);
  }
};
