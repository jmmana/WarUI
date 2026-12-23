import { computeWcagContrast } from './compute-wcag-contrast.js';

const WHITE_RGB: readonly [number, number, number] = [255, 255, 255];
const BLACK_RGB: readonly [number, number, number] = [0, 0, 0];
const DARK_INK_RGB: readonly [number, number, number] = [17, 24, 39];
const MIN_TEXT_CONTRAST = 4.5;

/** Picks white, dark ink or black as the label colour with the best contrast on `background`. */
export function resolveContrastLabel(
  background: readonly [number, number, number],
): { rgb: [number, number, number]; ratio: number } {
  const whiteRatio = computeWcagContrast(WHITE_RGB, background);
  const darkInkRatio = computeWcagContrast(DARK_INK_RGB, background);
  const blackRatio = computeWcagContrast(BLACK_RGB, background);
  if (whiteRatio >= blackRatio && whiteRatio >= darkInkRatio) {
    return { rgb: [...WHITE_RGB], ratio: whiteRatio };
  }
  if (darkInkRatio >= MIN_TEXT_CONTRAST) {
    return { rgb: [...DARK_INK_RGB], ratio: darkInkRatio };
  }
  return { rgb: [...BLACK_RGB], ratio: blackRatio };
}
