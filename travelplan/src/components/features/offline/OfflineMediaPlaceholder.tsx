"use client";

import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { useI18n } from "@/i18n/provider";

type OfflineMediaPlaceholderProps = {
  /** What the picture shows: its `alt` text. Empty for a decorative picture, which becomes a plain area. */
  name: string;
  sx?: SxProps<Theme>;
  testId?: string;
};

/**
 * Story 17.1 (AC 7). Stands where a picture would be on the offline pages: files are not part of the copy
 * until Story 17.2, and a request for one could only end in a broken image.
 */
export default function OfflineMediaPlaceholder({ name, sx, testId }: OfflineMediaPlaceholderProps) {
  const { t } = useI18n();
  const label = name.trim();

  return (
    <Box
      component="span"
      data-testid={testId ?? "offline-media-placeholder"}
      {...(label ? { role: "img", "aria-label": `${label} - ${t("offline.fileUnavailable")}` } : { "aria-hidden": true })}
      sx={[
        (theme) => ({
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          padding: label ? "4px" : 0,
          backgroundColor: theme.palette.tokens.pillNeutral,
          color: theme.palette.tokens.inkSoft,
          fontSize: 11,
          lineHeight: 1.25,
          textAlign: "center",
          overflowWrap: "anywhere",
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {label || null}
    </Box>
  );
}
