import { contrastRatio, apcaContrast } from './intel.js';
import type { WarColorPickerColor } from './color.js';

export type WarColorPickerOverlayLevel =
  'AA' | 'AAA' | 'AA-large' | 'ui-component';
export type WarColorPickerOverlayResolution = 'low' | 'medium' | 'high';
export type WarColorPickerOverlayStyle = 'hatch' | 'dim' | 'contour-only';
export type WarColorPickerOverlayAlgorithm = 'wcag' | 'apca';

/** WCAG ratio a level needs. */
export const LEVEL_RATIO: Record<WarColorPickerOverlayLevel, number> = {
  AA: 4.5,
  AAA: 7,
  'AA-large': 3,
  'ui-component': 3,
};
/** APCA use-case guidance targets (Lc); guidance only, not conformance. */
export const APCA_TARGETS: Record<string, number> = {
  body: 75,
  large: 60,
  'non-text': 45,
};
/** Grid columns by rows for each resolution. */
export const GRID: Record<WarColorPickerOverlayResolution, [number, number]> = {
  low: [12, 8],
  medium: [36, 24],
  high: [90, 60],
};
/** Clamps a custom Lc target to the APCA range 0 to 108. */
export const clampLc = (lc: number): number =>
  Math.min(108, Math.max(0, Number.isFinite(lc) ? lc : 0));

export type SafeTest = (color: Required<WarColorPickerColor>) => boolean;
/** Test for a WCAG level against a background. */
export const wcagTest =
  (
    bg: WarColorPickerColor,
    level: WarColorPickerOverlayLevel,
    background = false,
  ): SafeTest =>
  (c) =>
    (background ? contrastRatio(bg, c) : contrastRatio(c, bg)) >=
    LEVEL_RATIO[level] - 1e-9;
/** Test for an APCA Lc target against a background. */
export const apcaTest =
  (bg: WarColorPickerColor, lc: number, background = false): SafeTest =>
  (c) =>
    Math.abs(background ? apcaContrast(bg, c) : apcaContrast(c, bg)) >= lc;

/** Samples the saturation/value area at the centre of each cell; true marks a safe cell. rows[0] is the top (value 100). */
export function safeGrid(
  hue: number,
  test: SafeTest,
  cols: number,
  rows: number,
): boolean[][] {
  const grid: boolean[][] = [];
  for (let r = 0; r < rows; r++) {
    const line: boolean[] = [];
    for (let c = 0; c < cols; c++)
      line.push(
        test({
          h: hue,
          s: ((c + 0.5) / cols) * 100,
          v: 100 - ((r + 0.5) / rows) * 100,
          a: 1,
        }),
      );
    grid.push(line);
  }
  return grid;
}
/** Edges between safe and unsafe cells as [x1, y1, x2, y2] in cell units. */
export function contour(grid: boolean[][]): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  grid.forEach((line, r) =>
    line.forEach((safe, c) => {
      if (c + 1 < line.length && line[c + 1] !== safe)
        out.push([c + 1, r, c + 1, r + 1]);
      if (r + 1 < grid.length && grid[r + 1]![c] !== safe)
        out.push([c, r + 1, c + 1, r + 1]);
    }),
  );
  return out;
}
