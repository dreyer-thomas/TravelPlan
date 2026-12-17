"use client";

import { useState, useSyncExternalStore, type Ref } from "react";
import { Alert, Box, Button, CircularProgress, Typography } from "@mui/material";
import { useOfflineReadingSupported, useTripCopies } from "@/components/features/offline/useTripCopies";
import { formatMessage } from "@/i18n";
import { useI18n } from "@/i18n/provider";
import {
  getSaveState,
  removeTripCopy,
  saveTripOffline,
  subscribeToSaveState,
  type SaveFailure,
  type SaveState,
} from "@/lib/offline/copySync";
import { formatCopyDate } from "@/lib/offline/formatCopyDate";
import { isIosBrowserTab } from "@/lib/offline/platform";

const FAILURE_KEYS: Record<SaveFailure, string> = {
  network: "offline.saveErrorNetwork",
  storage: "offline.saveErrorStorage",
  unauthorized: "errors.unauthorized",
  server: "errors.server",
};

const SERVER_STATE: SaveState = { pending: false, failure: null };

type OfflineTripActionProps = {
  tripId: string;
  /** For the trip controls card, which restores focus after it was remounted (DW-107). */
  buttonRef: Ref<HTMLButtonElement>;
  onFocus: () => void;
};

/**
 * Story 17.1 (AC 1, 3). Saves the trip on this device, shows how old the copy is, and removes it. Offered to
 * every role that reads the trip. Whether a save is running lives in the store, because this is remounted when
 * the layout changes.
 */
export default function OfflineTripAction({ tripId, buttonRef, onFocus }: OfflineTripActionProps) {
  const { language, t } = useI18n();
  const supported = useOfflineReadingSupported();
  const copies = useTripCopies();
  const { pending, failure } = useSyncExternalStore(
    subscribeToSaveState,
    () => getSaveState(tripId),
    () => SERVER_STATE,
  );
  const [showIosHint, setShowIosHint] = useState(false);

  if (!supported || copies === null) return null;

  const entry = copies.find((candidate) => candidate.tripId === tripId);
  // A copy that cannot be read is not "saved": offer to save it again.
  const savedAt = entry?.state === "ok" ? entry.copy.bundle.generatedAt : null;

  const handleSave = () => {
    if (isIosBrowserTab() && !showIosHint) {
      setShowIosHint(true);
      return;
    }
    setShowIosHint(false);
    void saveTripOffline(tripId, language);
  };
  const saved = savedAt !== null && !pending;

  return (
    <Box data-testid="offline-trip-action" sx={{ mt: 1.5, display: "flex", flexDirection: "column", gap: 1, alignItems: "flex-start" }}>
      <Typography role="status" variant="body2" sx={{ color: "text.secondary", "&:empty": { display: "none" } }}>
        {pending
          ? t("offline.saving")
          : savedAt !== null
            ? formatMessage(t("offline.saved"), { date: formatCopyDate(savedAt, language) })
            : null}
      </Typography>
      {showIosHint && !saved && !pending && <Alert severity="info">{t("offline.iosHint")}</Alert>}
      {/* One button in all states, so it keeps the focus when "save" becomes "remove". */}
      <Button
        ref={buttonRef}
        variant="outlined"
        onFocus={onFocus}
        onClick={saved ? () => void removeTripCopy(tripId).catch(() => undefined) : handleSave}
        disabled={pending}
        aria-busy={pending}
        aria-label={pending ? t("offline.save") : undefined}
        sx={{ minWidth: 190 }}
      >
        {pending ? (
          <CircularProgress size={22} />
        ) : (
          t(saved ? "offline.remove" : showIosHint ? "offline.iosSaveAnyway" : "offline.save")
        )}
      </Button>
      {failure && !pending && !saved && <Alert severity="error">{t(FAILURE_KEYS[failure])}</Alert>}
    </Box>
  );
}
