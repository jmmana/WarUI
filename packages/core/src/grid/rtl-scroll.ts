export type GridDirection = 'ltr' | 'rtl';

/** Converts raw scrollLeft to a normalized logical offset (0 at the start edge) for any engine model. */
export function gridNormalizeScrollLeft(
  raw: number,
  maxScroll: number,
  dir: GridDirection,
  model: 'negative' | 'reverse' | 'default' = 'negative',
): number {
  if (dir === 'ltr') return raw;
  if (model === 'negative') return -raw;
  if (model === 'reverse') return maxScroll - raw;
  return raw;
}

/** Inverse of the above for writing scrollLeft from a logical offset. */
export function gridDenormalizeScrollLeft(
  logical: number,
  maxScroll: number,
  dir: GridDirection,
  model: 'negative' | 'reverse' | 'default' = 'negative',
): number {
  if (dir === 'ltr') return logical;
  if (model === 'negative') return -logical;
  if (model === 'reverse') return maxScroll - logical;
  return logical;
}

/** ArrowRight is visually right; in RTL that is logically backward. */
export function gridArrowToLogical(
  key: 'ArrowLeft' | 'ArrowRight',
  dir: GridDirection,
): 'forward' | 'backward' {
  const visualRight = key === 'ArrowRight';
  return dir === 'ltr'
    ? visualRight
      ? 'forward'
      : 'backward'
    : visualRight
      ? 'backward'
      : 'forward';
}

/** Visible logical column range for a logical offset, identical in either direction. */
export function gridVisibleColumns(
  widths: readonly number[],
  logicalLeft: number,
  viewport: number,
): { first: number; last: number } {
  let x = 0;
  let first = -1;
  let last = -1;
  widths.forEach((w, i) => {
    if (x + w > logicalLeft && x < logicalLeft + viewport) {
      if (first < 0) first = i;
      last = i;
    }
    x += w;
  });
  return { first, last };
}
