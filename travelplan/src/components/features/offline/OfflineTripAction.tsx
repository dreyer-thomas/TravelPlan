"use client";

import { useEffect, useRef, useSyncExternalStore, type FocusEvent, type Ref } from "react";
import { Alert, Box, Button, CircularProgress, LinearProgress, Typography } from "@mui/material";
import { useForkRef } from "@mui/material/utils";
import { visuallyHidden } from "@mui/utils";
import { FAILURE_KEYS } from "@/components/features/offline/failureKeys";
import { useStoredFiles } from "@/components/features/offline/useStoredFiles";
import { useOfflineReadingSupported, useTripCopies } from "@/components/features/offline/useTripCopies";
import { formatMessage } from "@/i18n";
import { useI18n } from "@/i18n/provider";
import {
  getSaveState,
  loadMissingFiles,
  removeTripCopy,
  subscribeToSaveState,
  type SaveState,
} from "@/lib/offline/copySync";
import {
  cancelFileRun,
  getFileRunState,
  IDLE_FILE_RUN,
  missingFiles,
  subscribeToFileRuns,
} from "@/lib/offline/fileSync";
import { chosenFiles } from "@/lib/offline/fileStore";
import { formatCopyDate } from "@/lib/offline/formatCopyDate";
import { formatFileSize } from "@/lib/offline/formatFileSize";

const SERVER_STATE: SaveState = { pending: false, failure: null };

type OfflineTripActionProps = {
  tripId: string;
  /** Opens `OfflineSaveDialog`. It lives in the parent, because this is remounted when the layout changes. */
  onChoose: () => void;
  /** For the trip controls card, which restores focus after it was remounted (DW-107). In every state. */
  buttonRef: Ref<HTMLButtonElement>;
  onFocus: () => void;
};

/**
 * Story 17.1 (AC 1, 3) and 17.2 (AC 3-5). Saves the trip on this device, shows how old and how complete the copy
 * is, changes and removes it. Offered to every role that reads the trip. What is running lives in the stores,
 * because this is remounted when the layout changes.
 */
export default function OfflineTripAction({ tripId, onChoose, buttonRef, onFocus }: OfflineTripActionProps) {
  const { language, t } = useI18n();
  const supported = useOfflineReadingSupported();
  const copies = useTripCopies();
  const stored = useStoredFiles([tripId]);
  const save = useSyncExternalStore(subscribeToSaveState, () => getSaveState(tripId), () => SERVER_STATE);
  const run = useSyncExternalStore(subscribeToFileRuns, () => getFileRunState(tripId), () => IDLE_FILE_RUN);

  const entry = copies?.find((candidate) => candidate.tripId === tripId);
  // A copy that cannot be read is not "saved": offer to save it again.
  const copy = entry?.state === "ok" ? entry.copy : null;
  const missing = copy && stored ? missingFiles(copy, stored).length : 0;
  const kind =
    save.pending || (copy && run.checking)
      ? "saving"
      : !copy
        ? "unsaved"
        : run.running
          ? "downloading"
          : missing > 0
            ? "missing"
            : "complete";

  // The first button is the same element in all states and keeps the focus. The others come and go: if the one
  // just pressed is gone, the focus moves to the first instead of being lost.
  const firstButtonRef = useRef<HTMLButtonElement | null>(null);
  const attachFirstButton = useForkRef(firstButtonRef, buttonRef);
  const hadFocusRef = useRef(false);
  useEffect(() => {
    if (hadFocusRef.current && document.activeElement === document.body) firstButtonRef.current?.focus();
  }, [kind]);
  useEffect(() => {
    // A click on an empty part of the page leaves the action without naming a new target. Without this, the end
    // of a download minutes later would take the focus and scroll back here. The dialog returns the focus itself.
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target?.closest('[data-testid="offline-trip-action"], .MuiModal-root')) hadFocusRef.current = false;
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);
  const handleFocus = () => {
    hadFocusRef.current = true;
    onFocus();
  };
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    // Without a target the focused button was removed or disabled, or the window lost the focus.
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) hadFocusRef.current = false;
  };

  if (!supported || copies === null || stored === null) return null;

  const first = {
    unsaved: { key: "offline.save", onClick: onChoose },
    saving: { key: "offline.save", onClick: undefined },
    downloading: { key: "offline.cancelDownload", onClick: () => void cancelFileRun(tripId) },
    missing: {
      key: "offline.loadMissing",
      onClick: () => void loadMissingFiles(tripId, language).catch(() => undefined),
    },
    complete: { key: "offline.change", onClick: onChoose },
  }[kind];
  const saving = kind === "saving";
  const storageFull = kind === "missing" && (copy?.paused === "storage" || run.failure === "storage");
  const saveFailure = copy && save.firstSave ? null : save.failure;
  // A copy removed in another tab leaves this page's last download behind.
  const failure = saveFailure ?? (!copy || run.failure === "storage" || run.failure === "elsewhere" ? null : run.failure);
  const progress = formatMessage(t("offline.progress"), {
    done: run.done,
    total: run.total,
    doneSize: formatFileSize(run.doneBytes, language),
    totalSize: formatFileSize(run.totalBytes, language),
  });

  return (
    <Box
      data-testid="offline-trip-action"
      onFocus={handleFocus}
      onBlur={handleBlur}
      sx={{ mt: 1.5, display: "flex", flexDirection: "column", gap: 1, alignItems: "flex-start" }}
    >
      {/* Announces beginning and end, not the progress: a screen reader would read every step. */}
      <Typography role="status" variant="body2" sx={{ color: "text.secondary", "&:empty": { display: "none" } }}>
        {saving
          ? t("offline.saving")
          : copy
            ? formatMessage(t("offline.saved"), { date: formatCopyDate(copy.bundle.generatedAt, language) })
            : null}
        {kind === "downloading" && (
          <Box component="span" sx={visuallyHidden}>
            {` ${t("offline.saving")}`}
          </Box>
        )}
        {kind === "complete" && copy && chosenFiles(copy).length > 0 && (
          <Box component="span" sx={visuallyHidden}>
            {` ${t("offline.filesComplete")}`}
          </Box>
        )}
      </Typography>
      {kind === "downloading" && (
        <Box sx={{ width: "100%", maxWidth: 360 }}>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 0.5 }}>
            {progress}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={run.totalBytes > 0 ? Math.round((run.doneBytes / run.totalBytes) * 100) : 0}
            aria-label={t("offline.saving")}
            aria-valuetext={progress}
          />
        </Box>
      )}
      {kind === "missing" && (
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {missing === 1 ? t("offline.missingOne") : formatMessage(t("offline.missing"), { count: missing })}
        </Typography>
      )}
      {kind === "missing" && run.failure === "elsewhere" && <Alert severity="info">{t("offline.downloadingElsewhere")}</Alert>}
      {storageFull && <Alert severity="warning">{t("offline.filesStorageFull")}</Alert>}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        <Button
          ref={attachFirstButton}
          variant="outlined"
          onClick={first.onClick}
          disabled={saving}
          aria-busy={saving}
          aria-label={saving ? t(first.key) : undefined}
          sx={{ minWidth: 190 }}
        >
          {saving ? <CircularProgress size={22} /> : t(first.key)}
        </Button>
        {kind === "missing" && (
          <Button variant="outlined" onClick={onChoose}>
            {t("offline.change")}
          </Button>
        )}
        {(kind === "missing" || kind === "complete") && (
          <Button variant="outlined" onClick={() => void removeTripCopy(tripId).catch(() => undefined)}>
            {t("offline.remove")}
          </Button>
        )}
      </Box>
      {failure && !saving && kind !== "downloading" && <Alert severity="error">{t(FAILURE_KEYS[failure])}</Alert>}
    </Box>
  );
}
