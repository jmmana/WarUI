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

export { computeAnchorPosition } from './spinner-anchor-position.js';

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
