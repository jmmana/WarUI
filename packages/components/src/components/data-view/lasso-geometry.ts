/** Rectangle math of the rubber-band selection, in the content coordinates of the item list. */
import type { Key } from './selection-apply.js';

export interface LassoRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export type LassoCombine = 'replace' | 'add' | 'toggle';

/** Returns the rectangle spanned by two points. */
export function getLassoRect(
  from: { x: number; y: number },
  to: { x: number; y: number },
): LassoRect {
  return {
    left: Math.min(from.x, to.x),
    top: Math.min(from.y, to.y),
    right: Math.max(from.x, to.x),
    bottom: Math.max(from.y, to.y),
  };
}

/** Returns whether an item is hit: any overlap, or full cover in `contain` mode. */
export function isLassoHit(
  lasso: LassoRect,
  item: LassoRect,
  mode: 'touch' | 'contain',
): boolean {
  if (mode === 'contain')
    return (
      item.left >= lasso.left &&
      item.right <= lasso.right &&
      item.top >= lasso.top &&
      item.bottom <= lasso.bottom
    );
  return (
    item.left < lasso.right &&
    item.right > lasso.left &&
    item.top < lasso.bottom &&
    item.bottom > lasso.top
  );
}

/** Returns the selection of a drag: the hit keys combined with the selection before it. */
export function getLassoKeys(
  base: readonly Key[],
  hits: readonly Key[],
  combine: LassoCombine,
): Key[] {
  if (combine === 'replace') return [...hits];
  if (combine === 'add') return [...new Set([...base, ...hits])];
  // Sets: a drag over thousands of items runs this on every frame.
  const hit = new Set(hits);
  const before = new Set(base);
  return [
    ...base.filter((key) => !hit.has(key)),
    ...hits.filter((key) => !before.has(key)),
  ];
}
