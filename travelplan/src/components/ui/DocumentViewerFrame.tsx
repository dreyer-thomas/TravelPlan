"use client";

import type { ReactNode } from "react";
import { Box, Button, Dialog, Typography } from "@mui/material";
import { ON_PHOTO_CHROME } from "@/components/features/trips/TripIcons";
import { formatMessage } from "@/i18n";
import { useI18n } from "@/i18n/provider";
import { documentDisplayName } from "@/lib/trips/documentUploads";

/**
 * Story 17.5. The full-screen frame of the document viewer: the name, the actions and *Schließen* at the top, the
 * content below. Kept apart from `DocumentViewer.tsx` because it does not bring pdf.js: the live pages show it
 * while the viewer itself is still loading, or could not be loaded (`LiveDocumentViewerProvider.tsx`).
 *
 * An MUI `Dialog`, so Story 17.3's automatic switch waits while it is open, and focus returns to the chip.
 */

const VIEWER_SURFACE = "rgba(0, 0, 0, 0.92)";

export const viewerButtonSx = {
  ...ON_PHOTO_CHROME,
  minHeight: 44,
  minWidth: 44,
  px: 1.5,
  borderRadius: "6px",
  textTransform: "none",
  fontWeight: 700,
  flexShrink: 0,
} as const;

export function DocumentViewerFrame({
  fileName,
  onClose,
  actions,
  notice,
  children,
}: {
  fileName: string;
  onClose: () => void;
  /** Buttons before *Schließen*. */
  actions?: ReactNode;
  /** A short line under the top bar. */
  notice?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const name = documentDisplayName(fileName);
  return (
    <Dialog
      open
      onClose={onClose}
      fullScreen
      slotProps={{
        backdrop: { sx: { backgroundColor: "transparent" } },
        paper: {
          "aria-label": formatMessage(t("documents.viewer.label"), { name }),
          sx: {
            backgroundColor: VIEWER_SURFACE,
            // As `FullscreenPhotoViewer`: the theme's border, radius and shadow would read as a rim.
            border: "none",
            borderRadius: 0,
            boxShadow: "none",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            color: "#FFFFFF",
          },
        },
      }}
    >
      <Box
        component="header"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 1.25,
          pb: 0.75,
          pt: "calc(env(safe-area-inset-top, 0px) + 6px)",
          flexShrink: 0,
        }}
      >
        <Typography
          component="h2"
          sx={{ flex: 1, minWidth: 0, fontWeight: 700, fontSize: 15, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
        >
          {name}
        </Typography>
        {actions}
        <Button onClick={onClose} sx={viewerButtonSx}>
          {t("common.close")}
        </Button>
      </Box>
      {notice ? (
        <Typography role="status" sx={{ px: 1.5, pb: 0.75, fontSize: 12.5, color: "rgba(255,255,255,.8)" }}>
          {notice}
        </Typography>
      ) : null}
      {children}
    </Dialog>
  );
}

/** A message in the middle of the viewer, with optional buttons below it. */
export function DocumentViewerMessage({ children, busy = false }: { children: ReactNode; busy?: boolean }) {
  return (
    <Box
      role="status"
      aria-busy={busy || undefined}
      sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, px: 3, textAlign: "center" }}
    >
      {children}
    </Box>
  );
}
