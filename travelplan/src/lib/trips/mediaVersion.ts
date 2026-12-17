/**
 * Weak validator over size and mtime, which is what `serve-static` derives one from and what Next's
 * own static server was giving these URLs for free until this route took the job.
 *
 * A Route Handler is given neither an `ETag` nor a `304`: `generateEtags` does not reach route
 * handlers, and that is deliberate on Next's side. So "conditional-request behaviour is unchanged"
 * meant implementing it here rather than doing nothing.
 *
 * Story 17.2: also the `version` of a file in the offline copy's list, so the list and the `ETag` of
 * `/uploads` cannot drift apart.
 */
export const weakEtagFor = (stats: { size: number; mtimeMs: number }) =>
  `W/"${stats.size.toString(16)}-${Math.floor(stats.mtimeMs).toString(16)}"`;
