/** Dropdown placement, flip and portal helpers for WarMultiSelect. */
export type MsSide = 'bottom' | 'top';
export type MsAlign = 'start' | 'end';

export interface MsRect {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** Chooses the side with room, preferring `preferred`; flips when it would overflow. */
export function msFlip(
  trigger: MsRect,
  panelHeight: number,
  viewportHeight: number,
  preferred: MsSide = 'bottom',
): MsSide {
  const below = viewportHeight - trigger.bottom;
  const above = trigger.top;
  const fits = (side: MsSide) =>
    (side === 'bottom' ? below : above) >= panelHeight;
  if (fits(preferred)) return preferred;
  const other: MsSide = preferred === 'bottom' ? 'top' : 'bottom';
  if (fits(other)) return other;
  return below >= above ? 'bottom' : 'top';
}

/** Horizontal offset for start/end alignment, RTL-aware. */
export function msAlignOffset(
  trigger: MsRect,
  panelWidth: number,
  align: MsAlign,
  dir: 'ltr' | 'rtl' = 'ltr',
): number {
  const startsLeft = (align === 'start') === (dir === 'ltr');
  return startsLeft ? trigger.left : trigger.right - panelWidth;
}

/** Moves the listbox into `document.body` (portal) and returns the restore function. */
export function msPortal(listbox: HTMLElement, host: HTMLElement): () => void {
  const parent = listbox.parentNode;
  const marker = host.ownerDocument.createComment('war-multi-select-portal');
  parent?.insertBefore(marker, listbox);
  host.ownerDocument.body.append(listbox);
  return () => {
    marker.parentNode?.insertBefore(listbox, marker);
    marker.remove();
  };
}
