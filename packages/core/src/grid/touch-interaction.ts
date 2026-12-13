export interface GridTouchOptions {
  readonly longPressDelay?: number;
  readonly touchHandles?: boolean;
  readonly coarsePointer: boolean;
}

export const gridMinTouchTarget = 44;

/** Interactive target size: at least 44x44 under a coarse pointer. */
export function gridTouchTargetSize(
  width: number,
  height: number,
  opts: GridTouchOptions,
): { width: number; height: number } {
  if (!opts.coarsePointer) return { width, height };
  return {
    width: Math.max(width, gridMinTouchTarget),
    height: Math.max(height, gridMinTouchTarget),
  };
}

/** Row drag starts only from a drag handle on touch so vertical scroll is never blocked. */
export function gridShouldStartRowDrag(
  startedOnHandle: boolean,
  opts: GridTouchOptions,
): boolean {
  return opts.coarsePointer
    ? startedOnHandle && opts.touchHandles !== false
    : true;
}

/** Every hover-only action has a long-press equivalent. */
export function gridLongPressAction(
  heldMs: number,
  opts: GridTouchOptions,
): 'contextmenu' | 'none' {
  return heldMs >= (opts.longPressDelay ?? 500) ? 'contextmenu' : 'none';
}

/** CSS declarations that stop text selection and callout during long press, without disabling page zoom. */
export const gridTouchCss =
  '.war-grid { -webkit-touch-callout: none; user-select: none; touch-action: manipulation; }';
