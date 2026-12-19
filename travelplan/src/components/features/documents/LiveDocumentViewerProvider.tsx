"use client";

import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Button, CircularProgress, Typography } from "@mui/material";
import DocumentViewerProvider from "@/components/features/documents/DocumentViewerProvider";
import type { DocumentViewerProps } from "@/components/ui/DocumentViewer";
import { DocumentViewerFrame, DocumentViewerMessage, viewerButtonSx } from "@/components/ui/DocumentViewerFrame";
import { useI18n } from "@/i18n/provider";

/**
 * Story 17.5. The live pages' document viewer, loaded on the first tap so pdf.js is not part of every page's
 * scripts. Never rendered in the offline shell, which imports the viewer statically instead.
 *
 * Not `next/dynamic` (code review 2026-12-19): a chunk that fails to load (no signal on the first tap, or a deploy
 * that replaced it) would be thrown into the layout and take the whole page down, and React would keep the failure
 * for every later tap. Here a failed load is a message in the viewer's frame with *Erneut versuchen*, and a later
 * tap loads again. While it loads, the frame is already open.
 */

type Viewer = ComponentType<DocumentViewerProps>;

export const createLazyDocumentViewer = (load: () => Promise<{ default: Viewer }>): Viewer => {
  let loaded: Viewer | null = null;
  let loading: Promise<Viewer> | null = null;
  const loadOnce = () =>
    (loading ??= load().then(
      (module) => (loaded = module.default),
      (error: unknown) => {
        // The next attempt asks again.
        loading = null;
        throw error;
      },
    ));

  return function LazyDocumentViewer(props: DocumentViewerProps) {
    const { t } = useI18n();
    const [state, setState] = useState<"loading" | "failed" | "ready">(loaded ? "ready" : "loading");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
      if (loaded) return;
      let active = true;
      loadOnce().then(
        () => active && setState("ready"),
        () => active && setState("failed"),
      );
      return () => {
        active = false;
      };
    }, [attempt]);

    if (state === "ready" && loaded) {
      const Loaded = loaded;
      return <Loaded {...props} />;
    }
    return (
      <DocumentViewerFrame fileName={props.document.fileName} onClose={props.onClose}>
        <DocumentViewerMessage busy={state === "loading"}>
          {state === "loading" ? (
            <>
              <CircularProgress size={32} sx={{ color: "#FFFFFF" }} />
              <Typography>{t("documents.viewer.loading")}</Typography>
            </>
          ) : (
            <>
              <Typography>{t("documents.viewer.loadFailed")}</Typography>
              <Button
                onClick={() => {
                  setState("loading");
                  setAttempt((count) => count + 1);
                }}
                sx={viewerButtonSx}
              >
                {t("offline.retry")}
              </Button>
            </>
          )}
        </DocumentViewerMessage>
      </DocumentViewerFrame>
    );
  };
};

const LazyDocumentViewer = createLazyDocumentViewer(() => import("@/components/ui/DocumentViewer"));

export default function LiveDocumentViewerProvider({ children }: { children: ReactNode }) {
  return <DocumentViewerProvider viewer={LazyDocumentViewer}>{children}</DocumentViewerProvider>;
}
