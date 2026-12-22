import { supports } from './combo-platform.js';
export interface PopupBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface PopupPlacement {
  side: 'top' | 'bottom';
  align: 'start' | 'end';
  offset: number;
  flip: boolean;
  shift: boolean;
  rtl: boolean;
}

export interface PopupResult {
  side: 'top' | 'bottom';
  top: number;
  left: number;
  maxHeight: number;
}

/** Places a popup next to its anchor inside a boundary, in viewport coordinates. */
export function placePopup(
  anchor: PopupBox,
  popup: { width: number; height: number },
  boundary: PopupBox,
  { side, align, offset, flip, shift, rtl }: PopupPlacement,
): PopupResult {
  const below =
    boundary.top + boundary.height - (anchor.top + anchor.height) - offset;
  const above = anchor.top - boundary.top - offset;
  const room = { bottom: below, top: above };
  const other = side === 'bottom' ? 'top' : 'bottom';
  const chosen =
    flip && popup.height > room[side] && room[other] > room[side]
      ? other
      : side;
  const maxHeight = Math.max(0, Math.floor(room[chosen]));
  const height = Math.min(popup.height, maxHeight);
  let left =
    (align === 'start') !== rtl
      ? anchor.left
      : anchor.left + anchor.width - popup.width;
  if (shift)
    left = Math.max(
      boundary.left,
      Math.min(left, boundary.left + boundary.width - popup.width),
    );
  const top =
    chosen === 'bottom'
      ? anchor.top + anchor.height + offset
      : anchor.top - offset - height;
  return { side: chosen, top, left, maxHeight };
}

/** Shows the list in the browser top layer when the strategy asks for it. */
export function openInTopLayer(
  list: HTMLElement,
  strategy: string,
  view: Window,
): void {
  const popover = list as HTMLElement & {
    showPopover?: () => void;
  };
  if (
    strategy === 'top-layer' &&
    popover.showPopover &&
    supports('popover', view)
  ) {
    list.setAttribute('popover', 'manual');
    if (!list.matches(':popover-open')) popover.showPopover();
  }
}

/** Pins the list to the bottom (or the whole) of a small screen. */
export function applyMobileStyle(
  style: CSSStyleDeclaration,
  mode: string,
  viewport: number,
  keyboardInset: number,
): void {
  Object.assign(style, {
    position: 'fixed',
    left: '0',
    right: '0',
    top: mode === 'fullscreen' ? '0' : 'auto',
    width: 'auto',
    bottom: `${keyboardInset}px`,
    maxHeight:
      mode === 'fullscreen' ? 'none' : `${Math.round(viewport * 0.6)}px`,
    margin: '0',
  });
}

/** Sets the list width and height limit before it is placed. */
export function applyPopupSize(
  style: CSSStyleDeclaration,
  base: HTMLElement,
  popupWidth: string,
  popupMaxHeight: number | undefined,
): void {
  style.width =
    popupWidth === 'anchor'
      ? `${base.offsetWidth}px`
      : popupWidth === 'auto'
        ? 'max-content'
        : popupWidth;
  style.maxHeight = popupMaxHeight ? `${popupMaxHeight}px` : '';
}

/** Writes the computed spot onto the list. */
export function applySpot(
  list: HTMLElement,
  spot: ReturnType<typeof placePopup>,
  natural: number,
  host: DOMRect,
  fixed: boolean,
): void {
  const style = list.style;
  if (natural > spot.maxHeight && spot.maxHeight > 80)
    style.maxHeight = `${spot.maxHeight}px`;
  list.dataset.side = spot.side;
  Object.assign(style, {
    position: fixed ? 'fixed' : 'absolute',
    margin: '0',
    right: 'auto',
    bottom: 'auto',
    left: `${spot.left - (fixed ? 0 : host.left)}px`,
    top: `${spot.top - (fixed ? 0 : host.top)}px`,
  });
}

/** The height left on screen above the on-screen keyboard. */
export function getVisibleHeight(view: Window, keyboardInset: number): number {
  return Math.max(
    0,
    (view.visualViewport?.height ?? view.innerHeight) - keyboardInset,
  );
}

/** The whole window as placement bounds. */
export function getViewBounds(view: Window, height: number) {
  return { top: 0, left: 0, width: view.innerWidth, height };
}

/** Whether the field has scrolled out of the placement bounds. */
export function isOutside(
  anchor: DOMRect,
  bounds: { top: number; height: number },
): boolean {
  return anchor.bottom < bounds.top || anchor.top > bounds.top + bounds.height;
}
