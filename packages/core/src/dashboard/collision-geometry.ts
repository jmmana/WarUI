import type { Rect, LayoutItem, CollisionConfig } from './collision-types.js';

export function at<T>(list: readonly T[], index: number): T {
  const value = list[index];
  if (value === undefined) throw new RangeError(`Missing entry ${index}`);
  return value;
}


export const clamp = (value: number, low: number, high: number) =>
  Math.min(Math.max(value, low), high);


export function intersects(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  );
}


/** Pairwise overlap permission (F18): global flag, or either item's flag. */
export function overlapAllowed(
  a: Pick<LayoutItem, 'allowOverlap'>,
  b: Pick<LayoutItem, 'allowOverlap'>,
  cfg: Pick<CollisionConfig, 'allowOverlap'>,
): boolean {
  return (
    cfg.allowOverlap === true || a.allowOverlap === true || b.allowOverlap === true
  );
}


/** True when two different items intersect and the overlap is not allowed. */
export function collides(
  a: LayoutItem,
  b: LayoutItem,
  cfg: Pick<CollisionConfig, 'allowOverlap'>,
): boolean {
  return a.id !== b.id && intersects(a, b) && !overlapAllowed(a, b, cfg);
}


/** Compaction is stricter: only two overlap-allowed items ignore each other. */
export function blocksCompaction(
  a: LayoutItem,
  b: LayoutItem,
  cfg: Pick<CollisionConfig, 'allowOverlap'>,
): boolean {
  return (
    intersects(a, b) &&
    cfg.allowOverlap !== true &&
    !(a.allowOverlap === true && b.allowOverlap === true)
  );
}


export const byPosition = (work: readonly LayoutItem[]) => (i: number, j: number) =>
  at(work, i).y - at(work, j).y || at(work, i).x - at(work, j).x || i - j;


export const sameRect = (a: Rect, b: Rect) =>
  a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
