/**
 * Popover collision handling (COMM-A02-F17, issue #253).
 *
 * Framework-free and DOM-free. Coordinates are relative to the viewport (or
 * to whatever box `viewport` describes). Algorithm order: flip, then shift,
 * then fit. Only the top and bottom sides are supported; the popover is
 * start-aligned with the anchor and shifts along the horizontal axis.
 */

export type PopoverPlacement = 'top' | 'bottom';
/** What to do when the anchor is fully scrolled out of view. */
export type OutOfViewPolicy = 'hide' | 'close' | 'keep';

export interface Box {
  width: number;
  height: number;
}

export interface AnchorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface CollisionOptions {
  /** Preferred side. Default: 'bottom'. */
  placement?: PopoverPlacement;
  /** Use the opposite side when the preferred one is too small and the other has more room. Default: true. */
  flip?: boolean;
  /** Keep the popover inside the viewport along the horizontal axis. Default: true. */
  shift?: boolean;
  /** Shrink the popover height to the available space. Default: true. */
  fitViewport?: boolean;
  /** Space kept between the popover and the viewport edges, in px. Default: 8. */
  collisionPadding?: number;
  /** Gap between anchor and popover, in px. Default: 4. */
  offset?: number;
  /** Behaviour when the anchor is entirely outside the viewport. Default: 'hide'. */
  outOfView?: OutOfViewPolicy;
}

export interface CollisionResult {
  /** The side actually used. */
  placement: PopoverPlacement;
  x: number;
  y: number;
  /** Maximum popover height, or undefined when `fitViewport` is off. */
  maxHeight: number | undefined;
  anchorOutOfView: boolean;
  /** 'hide' and 'close' only appear when the anchor is out of view. */
  action: 'show' | 'hide' | 'close';
}

export function computeCollision(
  anchor: AnchorRect,
  popover: Box,
  viewport: Box,
  options: CollisionOptions = {},
): CollisionResult {
  const flipOn = options.flip ?? true;
  const shiftOn = options.shift ?? true;
  const fitOn = options.fitViewport ?? true;
  const pad = Math.max(0, options.collisionPadding ?? 8);
  const gap = options.offset ?? 4;
  const preferred = options.placement ?? 'bottom';
  const opposite: PopoverPlacement = preferred === 'bottom' ? 'top' : 'bottom';

  const areaTop = pad;
  const areaBottom = viewport.height - pad;
  const areaLeft = pad;
  const areaRight = viewport.width - pad;

  const space: Record<PopoverPlacement, number> = {
    bottom: Math.max(0, areaBottom - (anchor.top + anchor.height) - gap),
    top: Math.max(0, anchor.top - gap - areaTop),
  };

  // 1. Flip
  let placement = preferred;
  if (
    flipOn &&
    space[preferred] < popover.height &&
    space[opposite] > space[preferred]
  ) {
    placement = opposite;
  }

  // 2. Shift (horizontal axis)
  let x = anchor.left;
  if (shiftOn) {
    x = Math.max(areaLeft, Math.min(x, areaRight - popover.width));
  }

  // 3. Fit
  const maxHeight = fitOn ? space[placement] : undefined;
  const height =
    maxHeight === undefined ? popover.height : Math.min(popover.height, maxHeight);
  const y =
    placement === 'bottom'
      ? anchor.top + anchor.height + gap
      : anchor.top - gap - height;

  const anchorOutOfView =
    anchor.left + anchor.width <= 0 ||
    anchor.left >= viewport.width ||
    anchor.top + anchor.height <= 0 ||
    anchor.top >= viewport.height;
  const policy = options.outOfView ?? 'hide';
  const action =
    anchorOutOfView && policy !== 'keep' ? policy : 'show';

  return { placement, x, y, maxHeight, anchorOutOfView, action };
}

export interface PlacementTracker {
  /** The last reported placement, or undefined before the first update. */
  readonly current: PopoverPlacement | undefined;
  /** Reports a resolved placement. Returns true when it differed from the last one. */
  update(placement: PopoverPlacement): boolean;
  /** Forget the last placement, for example when the popover closes. */
  reset(): void;
}

/**
 * Deduplicates `placementChange`: the callback runs for the first resolved
 * placement and afterwards only when the placement differs from the last one.
 */
export function createPlacementTracker(
  onChange: (
    placement: PopoverPlacement,
    previous: PopoverPlacement | undefined,
  ) => void,
): PlacementTracker {
  let current: PopoverPlacement | undefined;
  return {
    get current() {
      return current;
    },
    update(placement) {
      if (placement === current) return false;
      const previous = current;
      current = placement;
      onChange(placement, previous);
      return true;
    },
    reset() {
      current = undefined;
    },
  };
}