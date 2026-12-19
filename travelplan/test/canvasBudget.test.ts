import { describe, expect, it } from "vitest";
import { canvasBudget, MAX_CANVAS_PIXELS, MAX_CANVAS_SIDE } from "@/lib/pdf/canvasBudget";

describe("canvasBudget (Story 17.5)", () => {
  it("keeps a canvas under the cap at its device pixels", () => {
    expect(canvasBudget(374, 529, 3, 1)).toEqual({ pixelWidth: 1122, pixelHeight: 1587 });
  });

  it("scales a canvas over the cap down to it, keeping the aspect ratio", () => {
    const { pixelWidth, pixelHeight } = canvasBudget(1000, 2000, 3, 2);
    expect(pixelWidth * pixelHeight).toBeLessThanOrEqual(MAX_CANVAS_PIXELS);
    expect(pixelWidth * pixelHeight).toBeGreaterThan(MAX_CANVAS_PIXELS * 0.99);
    expect(pixelHeight / pixelWidth).toBeCloseTo(2, 2);
  });

  it("stays within the cap at 4x zoom and 3x device pixels", () => {
    const { pixelWidth, pixelHeight } = canvasBudget(374, 529, 3, 4);
    expect(pixelWidth * pixelHeight).toBeLessThanOrEqual(MAX_CANVAS_PIXELS);
  });

  it("never gives less than one pixel", () => {
    expect(canvasBudget(0, 0, 3, 1)).toEqual({ pixelWidth: 1, pixelHeight: 1 });
  });

  it("keeps each side within the limit too, for a very tall and narrow page (review)", () => {
    const { pixelWidth, pixelHeight } = canvasBudget(374, 37400, 3, 1);
    expect(pixelHeight).toBeLessThanOrEqual(MAX_CANVAS_SIDE);
    expect(pixelWidth).toBeLessThanOrEqual(MAX_CANVAS_SIDE);
    // Whole pixels: the ratio stays within 1 %.
    expect(Math.abs(pixelHeight / pixelWidth - 100)).toBeLessThan(1);
  });
});
