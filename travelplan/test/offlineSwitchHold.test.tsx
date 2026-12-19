// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { Dialog, Menu, MenuItem } from "@mui/material";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import FullscreenPhotoViewer from "@/components/ui/FullscreenPhotoViewer";
import { shareFile } from "@/lib/browser/shareFile";
import { holdAutomaticSwitch, isAutomaticSwitchHeld } from "@/lib/offline/switchHold";
import { Providers } from "./helpers/renderWithProviders";

/** Story 17.3 (AC 3). What holds the automatic switch to the live page. */

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(window.navigator, "share");
});

describe("the hold", () => {
  it("counts holds, and a release counts once however often it is called", () => {
    expect(isAutomaticSwitchHeld()).toBe(false);
    const first = holdAutomaticSwitch();
    const second = holdAutomaticSwitch();
    first();
    first();
    expect(isAutomaticSwitchHeld()).toBe(true);
    second();
    expect(isAutomaticSwitchHeld()).toBe(false);
  });

  it.each([false, true])("holds while a real MUI Dialog is open, kept mounted: %s", async (keepMounted) => {
    const view = render(
      <Dialog open keepMounted={keepMounted}>
        <p>content</p>
      </Dialog>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(isAutomaticSwitchHeld()).toBe(true);
    view.rerender(
      <Dialog open={false} keepMounted={keepMounted}>
        <p>content</p>
      </Dialog>,
    );
    await waitFor(() => expect(isAutomaticSwitchHeld()).toBe(false));
  });

  it("holds while a real MUI Menu is open", async () => {
    const anchor = document.createElement("button");
    document.body.append(anchor);
    const view = render(
      <Menu open anchorEl={anchor}>
        <MenuItem>one</MenuItem>
      </Menu>,
    );
    expect(isAutomaticSwitchHeld()).toBe(true);
    view.rerender(
      <Menu open={false} anchorEl={anchor}>
        <MenuItem>one</MenuItem>
      </Menu>,
    );
    await waitFor(() => expect(isAutomaticSwitchHeld()).toBe(false));
    anchor.remove();
  });

  it("holds while the full-screen photo viewer is open", async () => {
    const images = [{ key: "p", imageUrl: "/uploads/trips/trip-1/p.jpg", alt: "Harbour" }];
    const view = render(
      <Providers>
        <FullscreenPhotoViewer open images={images} startIndex={0} onClose={() => undefined} />
      </Providers>,
    );
    expect(isAutomaticSwitchHeld()).toBe(true);
    view.rerender(
      <Providers>
        <FullscreenPhotoViewer open={false} images={images} startIndex={0} onClose={() => undefined} />
      </Providers>,
    );
    await waitFor(() => expect(isAutomaticSwitchHeld()).toBe(false));
  });
});

describe("the share sheet (Story 17.5: shared from the document viewer)", () => {
  const heldDuringShare: boolean[] = [];
  let outcome: () => Promise<void>;
  const file = new File(["%PDF-"], "Ticket.pdf", { type: "application/pdf" });

  beforeEach(() => {
    heldDuringShare.length = 0;
    Object.defineProperty(window.navigator, "share", {
      configurable: true,
      value: () => {
        heldDuringShare.push(isAutomaticSwitchHeld());
        return outcome();
      },
    });
  });

  it.each([
    ["opened", () => Promise.resolve(), "shared"],
    ["closed by the user", () => Promise.reject(new DOMException("x", "AbortError")), "closed"],
    ["refused for a fresh tap", () => Promise.reject(new DOMException("x", "NotAllowedError")), "tapAgain"],
    ["refused for the file", () => Promise.reject(new DOMException("x", "DataError")), "failed"],
    ["failed oddly", () => Promise.reject(new Error("x")), "failed"],
  ])("holds while it is open and releases when it was %s", async (_name, result, expected) => {
    outcome = result;
    expect(isAutomaticSwitchHeld()).toBe(false);
    await expect(shareFile(file)).resolves.toBe(expected);
    expect(heldDuringShare).toEqual([true]);
    expect(isAutomaticSwitchHeld()).toBe(false);
  });

  it("holds until the sheet is closed", async () => {
    let close: () => void = () => undefined;
    outcome = () => new Promise((resolve) => (close = resolve));
    const sharing = shareFile(file);
    await waitFor(() => expect(heldDuringShare).toEqual([true]));
    expect(isAutomaticSwitchHeld()).toBe(true);
    close();
    await sharing;
    expect(isAutomaticSwitchHeld()).toBe(false);
  });
});
