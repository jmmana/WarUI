export const ANCHOR_PLACEMENTS = [
  'center',
  'top',
  'bottom',
  'start',
  'end',
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const;

export type WarSpinnerPlacement = (typeof ANCHOR_PLACEMENTS)[number];

export interface AnchorRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

/** Computes logical viewport coordinates and CSS transform for an anchored spinner. */
export function computeAnchorPosition(
  rect: AnchorRect,
  placement: WarSpinnerPlacement,
  rtl: boolean,
  viewportWidth = 0,
  gap = 8,
): { top: number; start: number; transform: string } {
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const startOf = (physicalX: number): number => rtl ? viewportWidth - physicalX : physicalX;
  const centerShiftX = rtl ? '50%' : '-50%';
  const toEndShiftX = rtl ? '100%' : '-100%';
  switch (placement) {
    case 'top':
      return {
        top: rect.top - gap,
        start: startOf(centerX),
        transform: `translate(${centerShiftX}, -100%)`,
      };
    case 'bottom':
      return {
        top: rect.bottom + gap,
        start: startOf(centerX),
        transform: `translate(${centerShiftX}, 0%)`,
      };
    case 'start':
      return {
        top: centerY,
        start: startOf(rtl ? rect.right + gap : rect.left - gap),
        transform: `translate(${toEndShiftX}, -50%)`,
      };
    case 'end':
      return {
        top: centerY,
        start: startOf(rtl ? rect.left - gap : rect.right + gap),
        transform: 'translate(0%, -50%)',
      };
    case 'top-start':
    case 'top-end':
    case 'bottom-start':
    case 'bottom-end':
      return computeCornerAnchorPosition(placement, rect, rtl, gap, startOf, toEndShiftX);
    default:
      return {
        top: centerY,
        start: startOf(centerX),
        transform: `translate(${centerShiftX}, -50%)`,
      };
  }
}

/** Computes the anchored position for the four corner placements. */
function computeCornerAnchorPosition(
  placement: WarSpinnerPlacement,
  rect: AnchorRect,
  rtl: boolean,
  gap: number,
  startOf: (physicalX: number) => number,
  toEndShiftX: string,
): { top: number; start: number; transform: string } {
  switch (placement) {
    case 'top-start':
      return {
        top: rect.top - gap,
        start: startOf(rtl ? rect.right : rect.left),
        transform: 'translate(0%, -100%)',
      };
    case 'top-end':
      return {
        top: rect.top - gap,
        start: startOf(rtl ? rect.left : rect.right),
        transform: `translate(${toEndShiftX}, -100%)`,
      };
    case 'bottom-start':
      return {
        top: rect.bottom + gap,
        start: startOf(rtl ? rect.right : rect.left),
        transform: 'translate(0%, 0%)',
      };
    default:
      return {
        top: rect.bottom + gap,
        start: startOf(rtl ? rect.left : rect.right),
        transform: `translate(${toEndShiftX}, 0%)`,
      };
  }
}

/** True when `element` is connected and neither it nor an ancestor is hidden via attribute or CSS. */
export function isAnchorVisible(
  element: Element | null | undefined,
  view?: Window | null,
): boolean {
  if (!element || !element.isConnected) return false;
  let current: Element | null = element;
  while (current) {
    if (current.hasAttribute('hidden')) return false;
    const style = view?.getComputedStyle?.(current);
    if (style && (style.display === 'none' || style.visibility === 'hidden'))
      return false;
    current = current.parentElement;
  }
  return true;
}
