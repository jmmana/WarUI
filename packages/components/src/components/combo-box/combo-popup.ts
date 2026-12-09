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
