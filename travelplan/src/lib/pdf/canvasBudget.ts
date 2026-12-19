/**
 * Story 17.5. The most device pixels one `<canvas>` of the document viewer may have.
 *
 * Safari on iOS limits the canvas memory of a page; a page that exceeds it draws blank or is killed. 16 million
 * pixels (4096 x 4096) is the per-canvas limit WebKit has long enforced on iOS, and the viewer stays under it even
 * when zoomed (`architecture.md`, "Offline copy", *PDF viewer*, rule 5). Above it the page is drawn a little less
 * sharp, never not at all.
 */
export const MAX_CANVAS_PIXELS = 16_777_216;

/** The longest side one canvas may have. A very tall receipt stays under the area cap and could still exceed what
 * the browser accepts per side; `getContext` would then fail. */
export const MAX_CANVAS_SIDE = 16_384;

export type CanvasSize = { pixelWidth: number; pixelHeight: number };

/** The canvas size for a page shown at `cssWidth` x `cssHeight`, at the device's pixel ratio and the viewer's zoom. */
export const canvasBudget = (cssWidth: number, cssHeight: number, devicePixelRatio: number, zoom: number): CanvasSize => {
  let width = cssWidth * devicePixelRatio * zoom;
  let height = cssHeight * devicePixelRatio * zoom;
  const area = width * height;
  if (area > MAX_CANVAS_PIXELS) {
    const factor = Math.sqrt(MAX_CANVAS_PIXELS / area);
    width *= factor;
    height *= factor;
  }
  const side = Math.max(width, height);
  if (side > MAX_CANVAS_SIDE) {
    width *= MAX_CANVAS_SIDE / side;
    height *= MAX_CANVAS_SIDE / side;
  }
  return { pixelWidth: Math.max(1, Math.floor(width)), pixelHeight: Math.max(1, Math.floor(height)) };
};
