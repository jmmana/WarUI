/* --------------------------- F16/F19 sizing ------------------------- */

export const DENSITY_TARGET_PX: Record<
  'compact' | 'standard' | 'comfortable',
  number
> = {
  compact: 24,
  standard: 32,
  comfortable: 40,
};


/** SC 2.5.8: 24x24, or a smaller target whose 24px circle has no neighbour overlap. */
export function isTargetSizeOk(
  w: number,
  h: number,
  spacingToNeighbour: number,
  min = 24,
): boolean {
  if (w >= min && h >= min) return true;
  return Math.min(w, h) + spacingToNeighbour >= min;
}


/** Tells whether the user prefers reduced motion. */
export function isReducedMotion(
  animations: 'auto' | 'on' | 'off' | undefined,
  prefersReduced: boolean,
): boolean {
  if (animations === 'off') return true;
  if (animations === 'on') return false;
  return prefersReduced;
}


/** Pointer cancellation: acts on up inside the target only. */
export class WarPivotGridPointerGuard {
  private down: Element | undefined;
  press(target: Element): void {
    this.down = target;
  }
  release(target: Element): boolean {
    const ok = this.down === target;
    this.down = undefined;
    return ok;
  }
}
