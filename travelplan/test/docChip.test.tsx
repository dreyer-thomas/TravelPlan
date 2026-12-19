// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DocumentViewerContextTestProvider } from "./helpers/documentViewer";
import DocChip from "@/components/ui/DocChip";
import { emotionDeclarations } from "./helpers/emotionStyles";
import { renderWithProviders } from "./helpers/renderWithProviders";

const DOCUMENT_URL = "/uploads/trips/trip-1/days/day-1/accommodations/acc-1/documents/doc-1700000000000-ab12cd34.pdf";

describe("DocChip", () => {
  it("labels the chip with the file name minus its final extension, and nothing else", () => {
    renderWithProviders(
      <DocChip documentUrl={DOCUMENT_URL} fileName="Ticket Rom.v2.pdf" index={0} total={1} />,
    );

    const chip = screen.getByRole("link");
    // Exact, not a substring: the visible text is the label and only the label. The glyph beside it
    // is `aria-hidden` and contributes no text, so an extension leaking back in would show up here.
    expect(chip).toHaveTextContent(/^Ticket Rom\.v2$/);
    expect(chip.textContent).toBe("Ticket Rom.v2");
  });

  it("is an anchor to the document that opens in a new tab with the opener severed", () => {
    renderWithProviders(
      <DocChip documentUrl={DOCUMENT_URL} fileName="Ticket Rom.pdf" index={0} total={1} />,
    );

    const chip = screen.getByRole("link");
    // An anchor rather than a button is what makes the chip keyboard-reachable over the timeline
    // card's stretched edit overlay (`overlaidContentSx`'s `"& a, & button"` opt-in). Outside iPhone and
    // iPad it stays one for images too (Story 17.5 below).
    expect(chip.tagName).toBe("A");
    expect(chip).toHaveAttribute("href", DOCUMENT_URL);
    expect(chip).toHaveAttribute("target", "_blank");
    const rel = chip.getAttribute("rel") ?? "";
    expect(rel.split(/\s+/)).toEqual(expect.arrayContaining(["noreferrer", "noopener"]));
  });

  /**
   * Nothing forbids two documents on one entry sharing a file name — the unique index is on
   * `sortOrder` — and two identically named links on one card is the defect Story 5.11's review found
   * on two comboboxes. The position disambiguates the accessible name while the visible label stays
   * the bare name, so both halves are asserted here: distinguishable names, identical text.
   */
  it("distinguishes two chips carrying the same file name", () => {
    renderWithProviders(
      <>
        <DocChip documentUrl="/uploads/a/one.pdf" fileName="Ticket.pdf" index={0} total={2} />
        <DocChip documentUrl="/uploads/a/two.pdf" fileName="Ticket.pdf" index={1} total={2} />
      </>,
    );

    const [first, second] = screen.getAllByRole("link");
    const firstName = first.getAttribute("aria-label");
    const secondName = second.getAttribute("aria-label");

    expect(firstName).toBeTruthy();
    expect(secondName).toBeTruthy();
    expect(firstName).not.toBe(secondName);
    // The name still carries the document's own name — the position is added to it, not instead of it.
    expect(firstName).toContain("Ticket");
    expect(secondName).toContain("Ticket");
    // …and the two are visibly identical, which is the point of disambiguating the name rather than
    // the label.
    expect(first.textContent).toBe("Ticket");
    expect(second.textContent).toBe("Ticket");
  });

  /**
   * DESIGN.md's 44px floor, read out of what Emotion actually declared rather than out of the
   * component's source: a source grep would pass for a `minHeight: 44` sitting in a branch that never
   * renders, or under a breakpoint that resets it. `emotionDeclarations` reads the CSSOM, which
   * `getComputedStyle` cannot do for `sx` rules in jsdom.
   */
  it("declares the 44px minimum height unconditionally", () => {
    renderWithProviders(
      <DocChip documentUrl={DOCUMENT_URL} fileName="Ticket Rom.pdf" index={0} total={1} />,
    );

    const minHeight = emotionDeclarations(screen.getByRole("link"), "min-height");
    expect(minHeight.base).toContain("44px");
    // Nothing may take it away again above a breakpoint — DW-180 is that exact failure, twice.
    for (const values of minHeight.media.values()) {
      for (const value of values) expect(value).toBe("44px");
    }
  });

  it("ellipsises the label on one line at the token's 160px", () => {
    renderWithProviders(
      <DocChip
        documentUrl={DOCUMENT_URL}
        fileName="A very long booking confirmation name that cannot fit.pdf"
        index={0}
        total={1}
      />,
    );

    const label = screen.getByText("A very long booking confirmation name that cannot fit");
    expect(emotionDeclarations(label, "max-width").base).toContain("160px");
    expect(emotionDeclarations(label, "text-overflow").base).toContain("ellipsis");
    expect(emotionDeclarations(label, "white-space").base).toContain("nowrap");
    expect(emotionDeclarations(label, "overflow").base).toContain("hidden");
  });

  it("shows the KI/AI badge after the label only for a document the connector attached (Story 15.7)", () => {
    const { unmount } = renderWithProviders(
      <DocChip documentUrl={DOCUMENT_URL} fileName="Ticket Rom.pdf" index={0} total={1} aiChanged />,
    );

    const chip = screen.getByRole("link");
    const badge = screen.getByTestId("ai-badge");
    expect(chip).toContainElement(badge);
    // After the label: the label stays the chip's first text, the badge follows it.
    expect(chip.textContent).toBe(`Ticket Rom${badge.textContent}`);
    expect(badge.textContent).not.toBe("");
    unmount();

    renderWithProviders(<DocChip documentUrl={DOCUMENT_URL} fileName="Ticket Rom.pdf" index={0} total={1} />);
    expect(screen.queryByTestId("ai-badge")).toBeNull();
    expect(screen.getByRole("link").textContent).toBe("Ticket Rom");
  });

  describe("on iPhone and iPad, online (Story 17.5)", () => {
    const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_3 like Mac OS X) AppleWebKit/605.1.15 Version/27.3 Safari/604.1";
    const IPAD = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/27.3 Safari/604.1";
    const openPdf = vi.fn();

    afterEach(() => {
      vi.restoreAllMocks();
      openPdf.mockReset();
      Reflect.deleteProperty(window.navigator, "maxTouchPoints");
    });

    const onDevice = (userAgent: string, touchPoints = 5) => {
      vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(userAgent);
      Object.defineProperty(window.navigator, "maxTouchPoints", { configurable: true, value: touchPoints });
    };
    const renderChip = (documentUrl: string, withViewer = true) =>
      renderWithProviders(
        withViewer ? (
          <DocumentViewerContextTestProvider openPdf={openPdf}>
            <DocChip documentUrl={documentUrl} fileName="Ticket Rom.pdf" index={0} total={2} />
          </DocumentViewerContextTestProvider>
        ) : (
          <DocChip documentUrl={documentUrl} fileName="Ticket Rom.pdf" index={0} total={2} />
        ),
      );

    it.each([
      ["iPhone", IPHONE, 5],
      ["iPad", IPAD, 5],
    ])("on an %s a PDF is a button that opens the viewer with the live address", (_device, userAgent, touchPoints) => {
      onDevice(userAgent, touchPoints);
      renderChip(DOCUMENT_URL);
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Open Ticket Rom (1 of 2)" }));
      expect(openPdf).toHaveBeenCalledWith({ src: DOCUMENT_URL, documentUrl: DOCUMENT_URL, fileName: "Ticket Rom.pdf", offline: false });
    });

    it("stays the link on a Mac without a touch screen", () => {
      onDevice(IPAD, 0);
      renderChip(DOCUMENT_URL);
      expect(screen.getByRole("link")).toHaveAttribute("target", "_blank");
      expect(openPdf).not.toHaveBeenCalled();
    });

    it("stays the link without a viewer to open", () => {
      onDevice(IPHONE);
      renderChip(DOCUMENT_URL, false);
      expect(screen.getByRole("link")).toHaveAttribute("href", DOCUMENT_URL);
    });

    it("opens an image document full screen inside the app, online too", async () => {
      onDevice(IPHONE);
      const imageUrl = DOCUMENT_URL.replace(/\.pdf$/, ".png");
      renderChip(imageUrl);
      fireEvent.click(screen.getByRole("button", { name: /Ticket Rom/ }));
      const viewer = within(await screen.findByRole("dialog"));
      expect(viewer.getByRole("img", { name: "Ticket Rom" })).toHaveAttribute("src", imageUrl);
      expect(openPdf).not.toHaveBeenCalled();
    });
  });
});
