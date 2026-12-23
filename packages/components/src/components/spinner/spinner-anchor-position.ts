import type { AnchorRect, WarSpinnerPlacement } from './spinner-overlay-anchor.js';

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
  const getStart = (physicalX: number): number => rtl ? viewportWidth - physicalX : physicalX;
  const centerShiftX = rtl ? '50%' : '-50%';
  const toEndShiftX = rtl ? '100%' : '-100%';
  switch (placement) {
    case 'top':
      return {
        top: rect.top - gap,
        start: getStart(centerX),
        transform: `translate(${centerShiftX}, -100%)`,
      };
    case 'bottom':
      return {
        top: rect.bottom + gap,
        start: getStart(centerX),
        transform: `translate(${centerShiftX}, 0%)`,
      };
    case 'start':
      return {
        top: centerY,
        start: getStart(rtl ? rect.right + gap : rect.left - gap),
        transform: `translate(${toEndShiftX}, -50%)`,
      };
    case 'end':
      return {
        top: centerY,
        start: getStart(rtl ? rect.left - gap : rect.right + gap),
        transform: 'translate(0%, -50%)',
      };
    case 'top-start':
    case 'top-end':
    case 'bottom-start':
    case 'bottom-end':
      return computeCornerAnchorPosition(placement, rect, rtl, gap, getStart, toEndShiftX);
    default:
      return {
        top: centerY,
        start: getStart(centerX),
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
  getStart: (physicalX: number) => number,
  toEndShiftX: string,
): { top: number; start: number; transform: string } {
  switch (placement) {
    case 'top-start':
      return {
        top: rect.top - gap,
        start: getStart(rtl ? rect.right : rect.left),
        transform: 'translate(0%, -100%)',
      };
    case 'top-end':
      return {
        top: rect.top - gap,
        start: getStart(rtl ? rect.left : rect.right),
        transform: `translate(${toEndShiftX}, -100%)`,
      };
    case 'bottom-start':
      return {
        top: rect.bottom + gap,
        start: getStart(rtl ? rect.right : rect.left),
        transform: 'translate(0%, 0%)',
      };
    default:
      return {
        top: rect.bottom + gap,
        start: getStart(rtl ? rect.left : rect.right),
        transform: `translate(${toEndShiftX}, 0%)`,
      };
  }
}
