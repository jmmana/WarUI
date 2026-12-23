import type { ReactiveControllerHost } from 'lit';

export interface PlacementHost extends ReactiveControllerHost, HTMLElement {
  open: boolean;
  placement: 'inline' | 'banner' | 'toast' | 'contextual';
  placementBreakpoints:
    { [minWidth: number]: 'inline' | 'banner' | 'toast' } | undefined;
  position:
    'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';
  bannerTarget: string | Element | undefined;
  sticky: boolean;
  fixed: boolean;
  offset: number;
  stack: string;
  stackGap: number;
  stackOffset: number;
  avoidCollisions: string;
  collisionPadding: number;
  portal: boolean;
  portalHost: string | Element | undefined;
  maxWidth: string;
  measure: number;
  align: 'start' | 'center' | 'end';
  safeArea: boolean;
  safeAreaPadding: number;
  anchor: string | Element | undefined;
  side: 'top' | 'bottom' | 'start' | 'end';
}

export const stacks = new Map<string, Set<PlacementHost>>();

export const OWNED = [
  'position',
  'z-index',
  'inset-block-start',
  'inset-block-end',
  'inset-inline-start',
  'inset-inline-end',
  'inline-size',
  'max-inline-size',
  'margin-inline',
  'translate',
  'padding-block',
  'padding-inline',
  'top',
  'left',
] as const;

/** Resolves element. */
export function resolveElement(
  from: HTMLElement,
  target: string | Element | undefined,
): Element | null {
  if (target instanceof Element) return target;
  if (!target?.trim()) return null;
  try {
    return from.ownerDocument.querySelector(target);
  } catch {
    return null;
  }
}

/** First side with enough room, starting with the preferred one. */
export function getFitSide(
  preferred: PlacementHost['side'],
  anchor: { top: number; bottom: number; left: number; right: number },
  size: { width: number; height: number },
  view: { width: number; height: number },
  rtl = false,
): PlacementHost['side'] {
  const left = anchor.left >= size.width;
  const right = view.width - anchor.right >= size.width;
  const fits = {
    top: anchor.top >= size.height,
    bottom: view.height - anchor.bottom >= size.height,
    start: rtl ? right : left,
    end: rtl ? left : right,
  };
  const opposite = {
    top: 'bottom',
    bottom: 'top',
    start: 'end',
    end: 'start',
  } as const;
  const order = [
    preferred,
    opposite[preferred],
    'bottom',
    'top',
    'end',
    'start',
  ] as const;
  return order.find((side) => fits[side]) ?? preferred;
}
