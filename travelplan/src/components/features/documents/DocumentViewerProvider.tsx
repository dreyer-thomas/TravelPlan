"use client";

import { createContext, useContext, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { DocumentViewerProps, ViewedDocument } from "@/components/ui/DocumentViewer";

/**
 * Story 17.5 (FR38). Lets `DocChip` open a PDF in the full-screen viewer without importing it.
 *
 * The viewer brings pdf.js (about 1.8 MB). Live pages must not carry that in every trip page's scripts, so they
 * pass a viewer that loads it on the first tap (`LiveDocumentViewerProvider`). The offline shell must not load
 * anything lazily, because the service worker stores only the scripts its HTML names, so it passes the viewer
 * imported statically (`OfflineShell.tsx`). This file imports only the viewer's types.
 *
 * Without a provider, `useDocumentViewer()` is `null` and the chip stays a link.
 */

export type DocumentViewerContextValue = { openPdf: (document: ViewedDocument) => void };

const DocumentViewerContext = createContext<DocumentViewerContextValue | null>(null);

export const useDocumentViewer = (): DocumentViewerContextValue | null => useContext(DocumentViewerContext);

type Opened = { document: ViewedDocument; key: number; pathname: string | null };

export default function DocumentViewerProvider({
  viewer: Viewer,
  children,
}: {
  viewer: ComponentType<DocumentViewerProps>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [opened, setOpened] = useState<Opened | null>(null);
  // A new key for every opening, so opening the same document again starts afresh.
  const countRef = useRef(0);
  const value = useMemo<DocumentViewerContextValue>(
    () => ({
      openPdf: (document) => {
        countRef.current += 1;
        setOpened({ document, key: countRef.current, pathname: window.location.pathname });
      },
    }),
    [],
  );

  // The page changed underneath (back in a Safari tab): the document belongs to the page it was opened on.
  // Reset during render, as React prescribes for state derived from props.
  const openedHere = opened !== null && (pathname === null || opened.pathname === pathname);
  if (opened !== null && !openedHere) setOpened(null);

  return (
    <DocumentViewerContext.Provider value={value}>
      {children}
      {opened && openedHere ? <Viewer key={opened.key} document={opened.document} onClose={() => setOpened(null)} /> : null}
    </DocumentViewerContext.Provider>
  );
}
