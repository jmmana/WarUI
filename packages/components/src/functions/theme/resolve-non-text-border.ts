import { computeRelativeLuminance } from './compute-relative-luminance.js';
import { computeRgbFromOklch } from './compute-rgb-from-oklch.js';
import { computeWcagContrast } from './compute-wcag-contrast.js';

const WHITE_RGB: readonly [number, number, number] = [255, 255, 255];
const DARK_INK_RGB: readonly [number, number, number] = [17, 24, 39];
const MIN_NON_TEXT_CONTRAST = 3;

/** Nudges an OKLCH border colour until it reaches 3:1 against `surfaceRgb`, and returns it as [r, g, b]. */
export function resolveNonTextBorder(
  L: number,
  C: number,
  H: number,
  surfaceRgb: readonly [number, number, number],
): [number, number, number] {
  const candidate = computeRgbFromOklch(L, C, H);
  if (computeWcagContrast(candidate, surfaceRgb) >= MIN_NON_TEXT_CONTRAST) {
    return candidate;
  }
  const surfaceLum = computeRelativeLuminance(surfaceRgb);
  const direction = surfaceLum > 0.4 ? -1 : 1;
  let adjustedL = L;
  for (let step = 0; step < 20; step++) {
    adjustedL = Math.min(1, Math.max(0, adjustedL + direction * 0.05));
    const next = computeRgbFromOklch(adjustedL, C, H);
    if (computeWcagContrast(next, surfaceRgb) >= MIN_NON_TEXT_CONTRAST) {
      return next;
    }
  }
  return direction < 0 ? [...DARK_INK_RGB] : [...WHITE_RGB];
}
