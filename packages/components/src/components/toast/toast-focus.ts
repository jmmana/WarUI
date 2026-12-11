export interface WarToastRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export type WarToasterObscureStrategy = 'reposition' | 'collapse' | 'offset';

/** True when `target` lies entirely inside `region` (WCAG 2.4.11 failure). */
export function isFullyObscured(
  target: WarToastRect,
  region: WarToastRect,
): boolean {
  if (target.right <= target.left || target.bottom <= target.top) return false;
  return (
    target.left >= region.left &&
    target.right <= region.right &&
    target.top >= region.top &&
    target.bottom <= region.bottom
  );
}

/** Vertical shift that moves the region just clear of the target (negative = up). */
export function obscureShift(
  target: WarToastRect,
  region: WarToastRect,
  viewportHeight: number,
): number {
  const up = target.top - region.bottom - 4;
  const down = target.bottom - region.top + 4;
  const regionHeight = region.bottom - region.top;
  const roomAbove = region.top + up >= 0;
  const roomBelow = region.bottom + down <= viewportHeight;
  if (region.top >= viewportHeight / 2) {
    if (roomAbove) return up;
    return roomBelow ? down : 0;
  }
  if (roomBelow) return down;
  return roomAbove && regionHeight > 0 ? up : 0;
}
