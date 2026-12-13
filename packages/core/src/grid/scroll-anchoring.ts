export interface GridAnchorState {
  readonly firstVisibleId: string;
  readonly screenTop: number;
}

/** Computes the scroll adjustment that keeps the anchored row at the same on-screen position. */
export function gridAnchorAdjust(
  anchor: GridAnchorState,
  offsetOf: (id: string) => number | undefined,
  scrollTop: number,
  strategy: 'first-visible' | 'top' = 'first-visible',
): number {
  if (strategy === 'top' && scrollTop === 0) return 0;
  const off = offsetOf(anchor.firstVisibleId);
  if (off === undefined) return 0;
  return off - scrollTop - anchor.screenTop;
}

/** Applies anchoring and reports the delta; at scrollTop 0 inserts at top stay visible. */
export function gridApplyAnchoring(
  scrollTop: number,
  anchor: GridAnchorState,
  offsetOf: (id: string) => number | undefined,
  onAnchorAdjust: (delta: number) => void = () => undefined,
  stickToTop = true,
): number {
  if (stickToTop && scrollTop === 0) return 0;
  const delta = gridAnchorAdjust(anchor, offsetOf, scrollTop);
  if (delta !== 0) onAnchorAdjust(delta);
  return scrollTop + delta;
}

/** Native overflow-anchor must be disabled on the container so the grid controls anchoring. */
export const GRID_SCROLL_CONTAINER_STYLE: Readonly<Record<string, string>> = {
  'overflow-anchor': 'none',
};
