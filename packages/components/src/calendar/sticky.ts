import { lengthToPx, parseLength } from './length.js';

/** Pure sticky-offset helpers (CALE-A01-F12, F13). */

export type StickyRegion = 'header' | 'toolbar' | 'columns';

export const STICKY_ORDER: readonly StickyRegion[] = ['header', 'toolbar', 'columns'];

/** Resolves a number, CSS length or function offset to px (invalid becomes 0). */
export function resolveStickyOffset(
  offset: number | string | (() => number),
  rem = 16,
): number {
  if (typeof offset === 'function') {
    const value = offset();
    return Number.isFinite(value) && value >= 0 ? value : 0;
  }
  const parsed = parseLength(offset);
  return (parsed && lengthToPx(parsed, rem)) ?? 0;
}

/**
 * Accumulated `top` for each pinned region: every pinned region sits below the
 * offset plus the heights of the pinned regions before it.
 */
export function stickyTops(
  offset: number,
  heights: Readonly<Record<StickyRegion, number>>,
  pinned: readonly StickyRegion[],
): Partial<Record<StickyRegion, number>> {
  const tops: Partial<Record<StickyRegion, number>> = {};
  let top = offset;
  for (const region of STICKY_ORDER) {
    if (!pinned.includes(region)) continue;
    tops[region] = top;
    top += heights[region];
  }
  return tops;
}
