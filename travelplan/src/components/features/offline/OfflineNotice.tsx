"use client";

import { Box, Button, Container, Typography } from "@mui/material";
import { formatMessage } from "@/i18n";
import { useI18n } from "@/i18n/provider";
import { formatCopyDate } from "@/lib/offline/formatCopyDate";

type OfflineNoticeProps = {
  /** When the shown copy was made (ISO); `null` when there is no readable copy to speak of. */
  asOf: string | null;
  /** The last check found the server: see `useConnectionReturned`. */
  returned: boolean;
  /** Asks the network again for the page in the address; the copy returns after 5 seconds. */
  onRetry: () => void;
  /** Offered once the connection is back. Waits for the live page without a limit. */
  onLoadLive: () => void;
};

/**
 * Story 17.1 (AC 6, 8, 9). The persistent notice at the top of every offline page. Neutral, because reading
 * offline is a normal state. When the connection is back it offers the live data. The notice itself never
 * reloads; the shell switches by itself once the connection holds (Story 17.3, `useAutomaticLiveSwitch`).
 */
export default function OfflineNotice({ asOf, returned, onRetry, onLoadLive }: OfflineNoticeProps) {
  const { language, t } = useI18n();

  return (
    <Box
      data-testid="offline-notice"
      sx={(theme) => ({
        position: "sticky",
        top: 0,
        zIndex: theme.zIndex.appBar,
        backgroundColor: theme.palette.tokens.pillNeutral,
        color: theme.palette.tokens.ink,
        borderBottom: "1px solid",
        borderColor: theme.palette.tokens.border,
      })}
    >
      <Container maxWidth="lg">
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", columnGap: 1 }}>
          <Box sx={{ py: 0.5, minWidth: 0 }}>
            {asOf !== null && (
              <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                {formatMessage(t("offline.notice"), { date: formatCopyDate(asOf, language) })}
              </Typography>
            )}
            <Typography role="status" sx={{ fontSize: 13, "&:empty": { display: "none" } }}>
              {returned ? t("offline.backOnline") : null}
            </Typography>
          </Box>
          <Button variant="text" size="small" onClick={returned ? onLoadLive : onRetry} sx={{ minHeight: 44, ml: "auto", px: 0 }}>
            {t(returned ? "offline.switchToLive" : "offline.retry")}
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
