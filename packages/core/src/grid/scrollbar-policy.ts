export type GridScrollbarVisibility = 'auto' | 'always' | 'hidden';

export interface GridScrollbarPolicy {
  visibility: GridScrollbarVisibility;
  scrollByContent: boolean;
  scrollByThumb: boolean;
}

/** Whether a thumb is shown for the given overflow. */
export function gridShowThumb(
  p: GridScrollbarPolicy,
  overflowing: boolean,
  hovering = false,
): boolean {
  if (p.visibility === 'hidden') return false;
  if (p.visibility === 'always') return overflowing;
  return overflowing && hovering;
}

/** Whether a drag on the given surface scrolls, per policy (thumb-only ignores content drag). */
export function gridDragScrolls(
  p: GridScrollbarPolicy,
  surface: 'content' | 'thumb',
): boolean {
  return surface === 'content' ? p.scrollByContent : p.scrollByThumb;
}

/** Changing mode keeps the first visible row and column. */
export function gridChangeScrollbarMode(
  p: GridScrollbarPolicy,
  next: Partial<GridScrollbarPolicy>,
  firstVisible: { row: number; col: number },
): { policy: GridScrollbarPolicy; firstVisible: { row: number; col: number } } {
  return { policy: { ...p, ...next }, firstVisible: { ...firstVisible } };
}
