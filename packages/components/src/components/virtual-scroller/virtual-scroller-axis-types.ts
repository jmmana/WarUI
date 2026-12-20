/** The position cache used by a scroller. */
export type WarVirtualScrollerCache = 'fenwick' | 'prefix';

/** Where a requested item lands in the viewport. */
export type WarVirtualScrollerAlign = 'start' | 'center' | 'end' | 'auto';

/** The minimal axis contract the scroller needs. */
export interface VirtualScrollerAxis {
  readonly totalSize: number;
  offset(index: number): number;
  visibleRange(
    scroll: number,
    viewport: number,
  ): { visible: { start: number; end: number } };
  measure(
    index: number,
    size: number,
    scroll: number,
    viewport: number,
  ): number;
  scrollSize(viewport: number): number;
  toLogical(scroll: number, viewport: number): number;
  toPhysical(scroll: number, viewport: number): number;
  sizeAt?(index: number): number;
  lane?(index: number): number;
  crossOf?(index: number): { start: number; size: number };
}
