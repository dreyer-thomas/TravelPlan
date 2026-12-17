"use client";

import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { useI18n } from "@/i18n/provider";

type OfflineMediaPlaceholderProps = {
  /** What the picture shows: its `alt` text. Empty for a decorative picture, which becomes a plain area. */
  name: string;
  /** Also shows why there is no picture. Where there is no room, only screen readers are told. */
  showReason?: boolean;
  sx?: SxProps<Theme>;
  testId?: string;
};

/**
 * Story 17.1 (AC 7) and 17.2 (AC 8). Stands on the offline pages where a picture would be whose file is not on
 * the device: not chosen, still missing, or removed by the browser. A request could only end in a broken image.
 */
export default function OfflineMediaPlaceholder({ name, showReason = false, sx, testId }: OfflineMediaPlaceholderProps) {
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
          flexDirection: "column",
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
      {label && showReason ? <span>{t("offline.fileUnavailable")}</span> : null}
    </Box>
  );
}
