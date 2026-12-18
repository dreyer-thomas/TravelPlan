/**
 * Story 17.3 (AC 3). What keeps the offline pages from switching to the live page by themselves: something the
 * reader has open. Every open MUI modal (`Dialog`, `Menu`, `Popover`, so the delete confirmation and the photo
 * viewer) is found in the DOM; what the DOM does not show, the share sheet above all, takes a hold.
 */

let holds = 0;

// A closed modal is unmounted, or kept with `MuiModal-hidden`.
const OPEN_MODAL = ".MuiModal-root:not(.MuiModal-hidden)";

/** Takes a hold; the returned function releases it, once however often it is called. */
export const holdAutomaticSwitch = (): (() => void) => {
  holds += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds -= 1;
  };
};

export const isAutomaticSwitchHeld = (): boolean => holds > 0 || document.querySelector(OPEN_MODAL) !== null;
