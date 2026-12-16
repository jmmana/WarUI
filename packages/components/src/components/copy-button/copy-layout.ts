/** Layout helpers for WarCopyButton: tooltip flipping, hover reveal and input padding. */

export const TOOLTIP_PLACEMENTS = ['top', 'bottom', 'start', 'end'] as const;
export type WarCopyTooltipPlacement = (typeof TOOLTIP_PLACEMENTS)[number];

interface Box {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const OPPOSITE: Record<WarCopyTooltipPlacement, WarCopyTooltipPlacement> = {
  top: 'bottom',
  bottom: 'top',
  start: 'end',
  end: 'start',
};

export const oppositePlacement = (
  placement: WarCopyTooltipPlacement,
): WarCopyTooltipPlacement => OPPOSITE[placement];

/**
 * Returns the placement to use: the requested one, or its opposite when the
 * tooltip box (measured at the requested placement) leaves the viewport on
 * that side. `start`/`end` follow the writing direction.
 */
export function flipPlacement(
  placement: WarCopyTooltipPlacement,
  box: Box,
  viewport: { width: number; height: number },
  rtl: boolean,
): WarCopyTooltipPlacement {
  const physicalStart = rtl ? box.right > viewport.width : box.left < 0;
  const physicalEnd = rtl ? box.left < 0 : box.right > viewport.width;
  const overflow =
    placement === 'top'
      ? box.top < 0
      : placement === 'bottom'
        ? box.bottom > viewport.height
        : placement === 'start'
          ? physicalStart
          : physicalEnd;
  return overflow ? OPPOSITE[placement] : placement;
}
