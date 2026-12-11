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

export type MsWidthMode = 'match' | 'content' | 'fixed';

/** Panel width for a mode, kept within optional bounds. */
export function msPanelWidth(
  mode: MsWidthMode,
  triggerWidth: number,
  contentWidth: number,
  fixed = 0,
  min = 0,
  max = Number.POSITIVE_INFINITY,
): number {
  const base =
    mode === 'match' ? triggerWidth : mode === 'content' ? contentWidth : fixed;
  return Math.min(max, Math.max(min, base));
}

/** Slides the panel along the cross axis so it stays inside [boundaryStart, boundaryEnd]. */
export function msShift(
  left: number,
  panelWidth: number,
  boundaryStart: number,
  boundaryEnd: number,
): number {
  const maxLeft = boundaryEnd - panelWidth;
  if (maxLeft < boundaryStart) return boundaryStart;
  return Math.min(maxLeft, Math.max(boundaryStart, left));
}

/** Largest panel height that fits on the resolved side, capped by `max`. */
export function msFitHeight(
  trigger: MsRect,
  viewportHeight: number,
  side: MsSide,
  max = Number.POSITIVE_INFINITY,
  gap = 8,
): number {
  const room =
    side === 'bottom' ? viewportHeight - trigger.bottom : trigger.top;
  return Math.max(0, Math.min(max, room - gap));
}

export type MsPanelVariant = 'dropdown' | 'fullscreen' | 'sheet';

/** Fullscreen (or sheet) below the breakpoint or on coarse pointers, dropdown otherwise. */
export function msChooseVariant(
  viewportWidth: number,
  coarsePointer: boolean,
  breakpoint: number,
  mobile: Exclude<MsPanelVariant, 'dropdown'> = 'fullscreen',
): MsPanelVariant {
  return viewportWidth < breakpoint || coarsePointer ? mobile : 'dropdown';
}

/** Space the on-screen keyboard takes, from the visual viewport. */
export function msKeyboardInset(
  layoutHeight: number,
  visualHeight: number,
  visualOffsetTop = 0,
): number {
  return Math.max(0, layoutHeight - visualHeight - visualOffsetTop);
}

/** Snap point (fraction of height) closest to where a sheet drag ended; below the lowest dismisses (null). */
export function msSheetSnap(
  fraction: number,
  snaps: readonly number[],
  dismissBelow = 0.2,
): number | null {
  if (fraction < dismissBelow) return null;
  return snaps.reduce((best, s) =>
    Math.abs(s - fraction) < Math.abs(best - fraction) ? s : best,
  );
}
