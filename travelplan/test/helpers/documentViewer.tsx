import { useEffect, useMemo, type ReactNode } from "react";
import DocumentViewerProvider from "@/components/features/documents/DocumentViewerProvider";
import type { DocumentViewerProps } from "@/components/ui/DocumentViewer";

/** Story 17.5. A provider whose viewer only reports what it was asked to open. */
export function DocumentViewerContextTestProvider({
  openPdf,
  children,
}: {
  openPdf: (document: DocumentViewerProps["document"]) => void;
  children: ReactNode;
}) {
  const Viewer = useMemo(
    () =>
      function ReportingViewer({ document }: DocumentViewerProps) {
        useEffect(() => openPdf(document), [document]);
        return null;
      },
    [openPdf],
  );
  return <DocumentViewerProvider viewer={Viewer}>{children}</DocumentViewerProvider>;
}
