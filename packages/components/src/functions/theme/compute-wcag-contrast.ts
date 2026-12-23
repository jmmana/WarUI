import { computeRelativeLuminance } from './compute-relative-luminance.js';

/** WCAG 2 contrast ratio (1-21) between two [r, g, b] colours. */
export function computeWcagContrast(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): number {
  const la = computeRelativeLuminance(a);
  const lb = computeRelativeLuminance(b);
  const high = Math.max(la, lb);
  const low = Math.min(la, lb);
  return (high + 0.05) / (low + 0.05);
}
