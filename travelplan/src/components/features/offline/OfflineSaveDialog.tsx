"use client";

import { useEffect, useId, useState } from "react";
import { Alert, Box, Button, Checkbox, FormControlLabel, Skeleton, Typography } from "@mui/material";
import { FAILURE_KEYS } from "@/components/features/offline/failureKeys";
import { useTripCopies } from "@/components/features/offline/useTripCopies";
import DialogShell from "@/components/ui/DialogShell";
import { formatMessage } from "@/i18n";
import { useI18n } from "@/i18n/provider";
import { changeFileChoice, fetchFileList, saveTripOffline, type FileListResult } from "@/lib/offline/copySync";
import { formatFileSize } from "@/lib/offline/formatFileSize";
import { isIosBrowserTab } from "@/lib/offline/platform";
import type { FileChoice, OfflineFile } from "@/lib/offline/tripBundle";

const DEFAULT_CHOICE: FileChoice = { documents: true, photos: false };
const NOTHING_CHOSEN: FileChoice = { documents: false, photos: false };

type OfflineSaveDialogProps = { open: boolean; tripId: string; onClose: () => void };

/**
 * Story 17.2 (AC 1). What to save with the trip plan: documents, photos, with their number and size. Before the
 * first save and later, to change it. Opening it leaves nothing on the device.
 *
 * Give it a new `key` each time it opens (`useOpenInstanceKey`): the choice and the list belong to one opening.
 */
export default function OfflineSaveDialog({ open, tripId, onClose }: OfflineSaveDialogProps) {
  const { language, t } = useI18n();
  const hintId = useId();
  const copies = useTripCopies();
  const [touched, setTouched] = useState<FileChoice | null>(null);
  const [answer, setAnswer] = useState<FileListResult | null>(null);
  const [attempt, setAttempt] = useState(0);

  const entry = copies?.find((candidate) => candidate.tripId === tripId);
  const copy = entry?.state === "ok" ? entry.copy : null;
  // A copy from Story 17.1 has no list yet.
  const needsList = open && copies !== null && !copy?.bundle.files;

  useEffect(() => {
    if (!needsList) return;
    let active = true;
    void fetchFileList(tripId).then((result) => {
      if (active) setAnswer(result);
    });
    return () => {
      active = false;
    };
  }, [attempt, needsList, tripId]);

  const files: OfflineFile[] | null = copy?.bundle.files ?? (answer?.ok ? answer.files : null);
  const failure = files === null && answer?.ok === false ? answer.reason : null;
  const choice = touched ?? (copy ? (copy.choice ?? NOTHING_CHOSEN) : DEFAULT_CHOICE);
  const showIosHint = open && isIosBrowserTab();

  const handleConfirm = () => {
    onClose();
    if (copy) void changeFileChoice(tripId, choice, language).catch(() => undefined);
    else void saveTripOffline(tripId, language, choice);
  };

  const handleRetry = () => {
    setAnswer(null);
    setAttempt((current) => current + 1);
  };

  const describe = (kind: OfflineFile["kind"]) => {
    const ofKind = (files ?? []).filter((file) => file.kind === kind);
    if (ofKind.length === 0) return t("offline.noFiles");
    const size = formatFileSize(
      ofKind.reduce((bytes, file) => bytes + file.bytes, 0),
      language,
    );
    return formatMessage(t(ofKind.length === 1 ? "offline.fileCountOne" : "offline.fileCount"), {
      count: ofKind.length,
      size,
    });
  };

  const renderOption = (name: keyof FileChoice, kind: OfflineFile["kind"]) => (
    <FormControlLabel
      control={
        <Checkbox checked={choice[name]} onChange={(event) => setTouched({ ...choice, [name]: event.target.checked })} />
      }
      disabled={files !== null && !files.some((file) => file.kind === kind)}
      label={
        <Box component="span" sx={{ display: "flex", flexDirection: "column" }}>
          <Typography component="span" sx={{ fontWeight: 700 }}>
            {t(`offline.${name}`)}
          </Typography>
          {failure ? null : (
            <Typography component="span" variant="body2" data-testid={`offline-${name}-size`}>
              {files === null ? <Skeleton component="span" width={120} /> : describe(kind)}
            </Typography>
          )}
        </Box>
      }
      sx={{ minHeight: 44, mr: 0 }}
    />
  );

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      title={t("offline.dialogTitle")}
      width={460}
      closeLabel={t("common.close")}
      footerSx={{ justifyContent: "flex-end" }}
      footer={
        // Not before the sizes are known: nobody should start a download without having seen them.
        <Button variant="contained" onClick={handleConfirm} disabled={files === null}>
          {t(showIosHint ? "offline.iosSaveAnyway" : "offline.dialogSave")}
        </Button>
      }
    >
      <Box display="flex" flexDirection="column" gap={2}>
        {showIosHint && <Alert severity="info">{t("offline.iosHint")}</Alert>}
        <Box role="group" aria-labelledby={hintId} aria-busy={files === null && !failure} display="flex" flexDirection="column" gap={1}>
          <Typography id={hintId} variant="body2">
            {t("offline.dialogPlan")}
          </Typography>
          {renderOption("documents", "document")}
          {renderOption("photos", "photo")}
        </Box>
        {failure && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={handleRetry} sx={{ minHeight: 44 }}>
                {t("offline.retry")}
              </Button>
            }
          >
            {t(FAILURE_KEYS[failure])}
          </Alert>
        )}
      </Box>
    </DialogShell>
  );
}
