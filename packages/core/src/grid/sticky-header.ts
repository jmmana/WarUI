export interface GridStickyHeaderOptions {
  readonly offset?: number;
}

/** Whether the header is stuck: any part of the body is in view and the header scrolled above the offset line. */
export function gridStickyHeaderState(
  gridTop: number,
  gridHeight: number,
  headerHeight: number,
  opts: GridStickyHeaderOptions = {},
): { stuck: boolean; top: number } {
  const offset = opts.offset ?? 0;
  const bodyBottom = gridTop + gridHeight;
  const stuck = gridTop < offset && bodyBottom - headerHeight > offset;
  return { stuck, top: stuck ? offset : Math.max(gridTop, offset) };
}

/** Header scrollLeft mirrors the body scrollLeft so columns stay aligned. */
export function gridHeaderScrollLeft(bodyScrollLeft: number): number {
  return bodyScrollLeft;
}

export function gridStickyCss(offset: number): string {
  return `.war-grid-header { position: sticky; top: var(--war-sticky-header-offset, ${offset}px); }`;
}
