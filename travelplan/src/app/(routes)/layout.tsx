import type { ReactNode } from "react";
import AppHeader from "@/components/AppHeader";
import LiveDocumentViewerProvider from "@/components/features/documents/LiveDocumentViewerProvider";

export default function RoutesLayout({ children }: { children: ReactNode }) {
  return (
    // Story 17.5: documents open in the in-app viewer on iPhone and iPad.
    <LiveDocumentViewerProvider>
      <AppHeader />
      {children}
    </LiveDocumentViewerProvider>
  );
}
