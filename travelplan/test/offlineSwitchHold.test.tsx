// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, renderHook, screen, waitFor } from "@testing-library/react";
import { Dialog, Menu, MenuItem } from "@mui/material";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FullscreenPhotoViewer from "@/components/ui/FullscreenPhotoViewer";
import { useShareDocument } from "@/components/features/offline/useShareDocument";
import { holdAutomaticSwitch, isAutomaticSwitchHeld } from "@/lib/offline/switchHold";
import { Providers } from "./helpers/renderWithProviders";

/** Story 17.3 (AC 3). What holds the automatic switch to the live page. */

const { readStoredFile } = vi.hoisted(() => ({ readStoredFile: vi.fn() }));
vi.mock("@/lib/offline/fileStore", () => ({ readStoredFile }));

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

describe("the share sheet", () => {
  const heldDuringShare: boolean[] = [];
  let outcome: () => Promise<void>;

  beforeEach(() => {
    heldDuringShare.length = 0;
    readStoredFile.mockReset().mockImplementation(async () => new Response("%PDF-"));
    Object.defineProperty(window.navigator, "share", {
      configurable: true,
      value: () => {
        heldDuringShare.push(isAutomaticSwitchHeld());
        return outcome();
      },
    });
  });

  it.each([
    ["opened", () => Promise.resolve()],
    ["closed by the user", () => Promise.reject(new DOMException("x", "AbortError"))],
    ["refused for a fresh tap", () => Promise.reject(new DOMException("x", "NotAllowedError"))],
    ["refused for the file", () => Promise.reject(new DOMException("x", "DataError"))],
    ["failed oddly", () => Promise.reject(new Error("x"))],
  ])("holds while it is open and releases when it was %s", async (_name, result) => {
    outcome = result;
    const { result: hook } = renderHook(() => useShareDocument("/uploads/trips/trip-1/t.pdf", "Ticket", null));
    expect(isAutomaticSwitchHeld()).toBe(false);
    await act(() => hook.current.share());
    expect(heldDuringShare).toEqual([true]);
    expect(isAutomaticSwitchHeld()).toBe(false);
  });

  it("holds nothing when there is no file to share", async () => {
    readStoredFile.mockResolvedValue(null);
    outcome = () => Promise.resolve();
    const { result: hook } = renderHook(() => useShareDocument("/uploads/trips/trip-1/t.pdf", "Ticket", null));
    await act(() => hook.current.share());
    expect(heldDuringShare).toEqual([]);
    expect(isAutomaticSwitchHeld()).toBe(false);
  });

  it("holds until the sheet is closed", async () => {
    let close: () => void = () => undefined;
    outcome = () => new Promise((resolve) => (close = resolve));
    const { result: hook } = renderHook(() => useShareDocument("/uploads/trips/trip-1/t.pdf", "Ticket", null));
    let sharing: Promise<void> = Promise.resolve();
    act(() => void (sharing = hook.current.share()));
    await waitFor(() => expect(heldDuringShare).toEqual([true]));
    expect(isAutomaticSwitchHeld()).toBe(true);
    close();
    await act(() => sharing);
    expect(isAutomaticSwitchHeld()).toBe(false);
  });
});
