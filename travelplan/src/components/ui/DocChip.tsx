"use client";

import { useState } from "react";
import { Box, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { useTheme } from "@mui/material/styles";
import { useOfflineState } from "@/components/features/offline/TripReadProvider";
import { canSharePdf, useShareDocument } from "@/components/features/offline/useShareDocument";
import { DocumentIcon } from "@/components/features/trips/TripIcons";
import AiBadge from "@/components/ui/AiBadge";
import FullscreenPhotoViewer from "@/components/ui/FullscreenPhotoViewer";
import { formatMessage } from "@/i18n";
import { useI18n } from "@/i18n/provider";
import { isIosDevice } from "@/lib/offline/platform";
import { documentDisplayName, documentUrlExtension, isPdfDocumentUrl } from "@/lib/trips/documentUploads";

/**
 * DESIGN.md's `doc-chip` (`:154-160`, `:260`): one attached document, drawn as a labelled chip rather
 * than a thumbnail. **The label is the content** — a photo identifies itself and a document does not,
 * so three unlabelled squares would force the user to open each one to find the ticket with their own
 * name on it, which is the case this component exists for.
 *
 * One component for both surfaces — the three timeline `tl-card`s and the two dialogs'
 * `DocumentUploadField` — because two copies of the 44px / label / ellipsis rules is how they drift,
 * and the point of DESIGN.md's entry is that the next surface does not re-derive a 32px unlabelled
 * variant. It lives in `src/components/ui/` for the same reason `FullscreenPhotoViewer` does: shared
 * chrome used across feature areas, owned by none of them.
 *
 * **Online it renders as an `<a target="_blank">`, never a button with a click handler.** Three things follow
 * from that with no extra wiring: it is keyboard-reachable and announced as a link, the browser owns
 * the new tab, and `overlaidContentSx`'s `"& a, & button"` opt-in (`TripDayView.tsx`) restores its
 * pointer events over the card's stretched edit overlay — the same mechanism the existing `linkUrl`
 * control relies on. It is also why an image document cannot end up in `FullscreenPhotoViewer` (AC6):
 * there is no handler here to route one into it.
 *
 * **This component draws the chip and nothing else.** Removal is the caller's, mirroring how
 * `PhotoUploadField` positions its own 44px remove button beside/over the thumbnail rather than
 * letting the thumbnail draw one: the timeline chips have no remove affordance at all, only the
 * dialog field does, and an `onRemove?` prop here would have to be a nested interactive control
 * inside an anchor — which is invalid HTML and unreachable for exactly the assistive technology the
 * 44px target is for.
 *
 * **Offline (Story 17.2)** it depends on where the file is and on the device:
 * - not on the device: plain text in the same shape, with "Not saved offline" after the name;
 * - iPhone and iPad: a button. In the home-screen app a new tab has no way back, so a PDF goes to the share
 *   sheet (or to the link, if the sheet does not take it), and an image opens full screen as a single picture, which mixes with no photo of the trip;
 * - everywhere else: the link, with the address the service worker answers from the device.
 */

export type DocChipProps = {
  /** Where the document lives. The href verbatim — the chip never rewrites or cache-busts it. */
  documentUrl: string;
  /** The stored `fileName` column, extension and all. The chip strips the extension for display. */
  fileName: string;
  /**
   * Zero-based position of this document within its entry, rendered one-based in the accessible name
   * the way `PhotoUploadField` renders `trips.gallery.removeImage`.
   *
   * It is not decoration. Nothing forbids two documents on one entry sharing a file name — the unique
   * index is on `sortOrder` — and two chips with the same accessible name is precisely the defect
   * Story 5.11's review found on two comboboxes. The position is what separates them.
   */
  index: number;
  /** How many documents the entry carries, for the "{index} of {total}" half of the name. */
  total: number;
  /**
   * Story 15.7. The connector attached this document (`aiChangedAt` set): the generic KI/AI badge follows
   * the label. The ticket is what a traveller checks before leaving, so the chip is where the marker shows.
   */
  aiChanged?: boolean;
  /** Layout only — margins and flex behaviour belong to whoever is arranging the chips. */
  sx?: SxProps<Theme>;
};

export default function DocChip({ documentUrl, fileName, index, total, aiChanged = false, sx }: DocChipProps) {
  const { tokens } = useTheme().palette;
  const { t } = useI18n();
  const { offline, fileSrc } = useOfflineState();
  const { state: shareState, prepare, share } = useShareDocument(documentUrl, fileName, fileSrc);
  const [viewerOpen, setViewerOpen] = useState(false);
  const label = documentDisplayName(fileName);
  const openLabel = formatMessage(t("trips.documents.openDocument"), { name: label, index: index + 1, total });

  const href = shareState === "gone" ? null : fileSrc(documentUrl);
  const onIos = offline && href !== null && isIosDevice();
  const opensShareSheet = onIos && isPdfDocumentUrl(documentUrl) && shareState !== "failed" && canSharePdf();
  const opensViewer = onIos && !isPdfDocumentUrl(documentUrl) && documentUrlExtension(documentUrl) !== null;

  const chip = (
    <Box
      {...(href === null
        ? { component: "span" }
        : opensShareSheet || opensViewer
          ? {
              component: "button",
              type: "button",
              "aria-label": openLabel,
              onPointerDown: opensShareSheet ? () => void prepare() : undefined,
              onClick: opensShareSheet ? () => void share() : () => setViewerOpen(true),
            }
          : {
              component: "a",
              href,
              target: "_blank",
              // Both, and in this order because that is how every other new-tab link in the app spells it:
              // `noopener` severs the opened tab's `window.opener` handle, `noreferrer` withholds the
              // referrer and implies `noopener` in modern browsers but not in the older ones still reaching
              // an authenticated media URL.
              rel: "noreferrer noopener",
              // The visible text is the bare name (DESIGN.md: the label is the content); this overrides it
              // with the disambiguated form, so what is read aloud distinguishes two same-named chips while
              // what is rendered stays the file's own name.
              "aria-label": openLabel,
            })}
      sx={[
        {
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          // 44px is the floor every interactive element in this system carries, and it is not
          // negotiable: DW-180 records it being lost twice to MUI components resetting their own
          // heights above `sm`, and Story 5.11's review found a 32px select for the same reason.
          // Spelled out rather than derived. No `{ "&&": ... }` bump is needed *here* — this is a
          // plain `Box component="a"`, which carries no MUI height rules for a bare `sx` to lose to.
          // A future variant built on Chip, Button or ListItem would need the bump; this one does not,
          // and claiming otherwise with an unnecessary specificity hack would hide when it matters.
          minHeight: 44,
          boxSizing: "border-box",
          padding: "0 10px",
          // `rounded.sm`. Radii have no token surface in this theme, so the literal is the honest
          // spelling — `theme.shape.borderRadius` is the 6px `rounded.DEFAULT` and would be wrong.
          borderRadius: "4px",
          backgroundColor: tokens.pillNeutral,
          color: tokens.ink,
          textDecoration: "none",
          // Only a `<button>` has these of its own.
          ...(opensShareSheet || opensViewer ? { border: "none", font: "inherit", cursor: "pointer" } : {}),
          maxWidth: "100%",
          "&:focus-visible": { outline: `2px solid ${tokens.ink}`, outlineOffset: "2px" },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <DocumentIcon sx={{ fontSize: 14, flexShrink: 0, color: tokens.inkSoft }} />
      <Typography
        component="span"
        sx={{
          fontSize: 11.5,
          fontWeight: 700,
          // Single line, ellipsised at the token's 160px. The chip is allowed to be narrower than its
          // label's natural width and never wider, which is what keeps a row of chips predictable.
          maxWidth: 160,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </Typography>
      {href === null ? (
        <Typography component="span" sx={{ fontSize: 11, lineHeight: 1.25, color: tokens.inkSoft }}>
          {t("offline.fileUnavailable")}
        </Typography>
      ) : null}
      {aiChanged ? <AiBadge sx={{ padding: "1px 6px" }} /> : null}
    </Box>
  );
  if (!onIos) return chip;

  return (
    <>
      {chip}
      {opensShareSheet || shareState === "failed" ? (
        <Typography
          component="span"
          role="status"
          sx={{ fontSize: 11.5, color: tokens.inkSoft, "&:empty": { display: "none" } }}
        >
          {shareState === "tapAgain" || shareState === "failed" ? t("offline.tapAgain") : null}
        </Typography>
      ) : null}
      {opensViewer ? (
        <FullscreenPhotoViewer
          open={viewerOpen}
          images={[{ key: documentUrl, imageUrl: documentUrl, alt: label }]}
          startIndex={0}
          onClose={() => setViewerOpen(false)}
        />
      ) : null}
    </>
  );
}
