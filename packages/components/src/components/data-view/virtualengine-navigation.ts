export interface WarDataViewVirtualization {
  enabled?: boolean;
  itemHeight?: number;
  overscan?: number;
  /** Number: fixed. Function: known per item. 'dynamic': measured. */
  keepFocusedRendered?: boolean;
  overscanStrategy?: 'fixed' | 'directional';
  itemSize?: number | 'dynamic' | ((index: number, item: unknown) => number);
  estimatedItemSize?: number;
  /** Draws only the columns of a table that are in view. */
  columns?: boolean;
  columnOverscan?: number;
}


export interface WarDataViewRange {
  start: number;
  end: number;
}


export interface WarDataViewEngineWindow extends WarDataViewRange {
  /** The rows to draw, when they are not just the run. */
  rows?: <T extends readonly [string | number, unknown]>(flat: T[]) => T[];
  /** The place in the whole list of the drawn row at a position. */
  indexAt?: (at: number) => number;
  before: number;
  after: number;
  total: number;
}


/** Highest element height most browsers accept before clamping. */
export const MAX_SCROLL_HEIGHT = 16_000_000;


/** Real scroll height of a list, capped so very tall lists still scroll. */
export const scrollHeightFor = (count: number, itemHeight: number): number =>
  Math.min(count * itemHeight, MAX_SCROLL_HEIGHT);


/** Ratio between the virtual and the real scroll space (1 when not scaled). */
export const scrollScale = (count: number, itemHeight: number): number =>
  Math.max(1, (count * itemHeight) / MAX_SCROLL_HEIGHT);


/** Overscan before and after the window, larger in the scroll direction. */
export function directionalOverscan(
  overscan: number,
  direction: 1 | -1 | 0,
  strategy: 'fixed' | 'directional' = 'fixed',
): { before: number; after: number } {
  if (strategy === 'fixed' || direction === 0)
    return { before: overscan, after: overscan };
  const big = overscan * 2;
  const small = Math.max(1, Math.floor(overscan / 2));
  return direction === 1
    ? { before: small, after: big }
    : { before: big, after: small };
}


/** Pure range math for fixed row heights: row i sits at i * itemHeight. */
export function fixedRange(
  count: number,
  itemHeight: number,
  scrollTop: number,
  viewport: number,
  overscan: number,
): WarDataViewEngineWindow {
  const height = Math.max(1, itemHeight);
  const scale = scrollScale(count, height);
  const top = Math.max(0, scrollTop) * scale;
  const first = Math.min(count, Math.floor(top / height));
  const visible = Math.max(0, Math.ceil(viewport / height) + 1);
  const start = Math.max(0, first - overscan);
  const end = Math.min(count, first + visible + overscan);
  return {
    start,
    end,
    before: start * height,
    after: Math.max(0, (count - end) * height),
    total: count,
  };
}


/** ARIA attributes of the rendered row at an absolute index. */
export const ariaRowAttributes = (
  index: number,
  count: number,
): Record<string, string> => ({
  'aria-rowindex': String(index + 1),
  'aria-rowcount': String(count),
});


export interface WarDataViewGridOptions {
  minItemWidth?: number;
  gap?: number;
  columns?: 'auto' | number;
}


export interface WarDataViewGridLayout {
  columns: number;
  rowHeight: number;
  rows: number;
}


/** Column count: floor((width+gap)/(minItemWidth+gap)), at least 1. */
export function gridColumns(
  width: number,
  grid: WarDataViewGridOptions,
): number {
  if (typeof grid.columns === 'number')
    return Math.max(1, Math.floor(grid.columns));
  const gap = grid.gap ?? 12;
  const min = Math.max(1, grid.minItemWidth ?? 180);
  return Math.max(1, Math.floor((width + gap) / (min + gap)));
}


/**
 * Column count with oscillation protection: when a scrollbar appeared after
 * the previous measure, the narrower width is kept so the count cannot flip.
 */
export function stableColumns(
  width: number,
  grid: WarDataViewGridOptions,
  previous?: { columns: number; width: number },
): number {
  const next = gridColumns(width, grid);
  if (!previous || next === previous.columns) return next;
  const narrowed = gridColumns(Math.min(width, previous.width), grid);
  // A grow that only fits without the scrollbar would flip back: stay put.
  if (next > previous.columns && width - previous.width < 24)
    return previous.columns;
  return narrowed === next ? next : Math.min(next, previous.columns);
}


/** Window of visual rows (each holding `columns` items) for the viewport. */
export function gridWindow(
  count: number,
  columns: number,
  rowHeight: number,
  scrollTop: number,
  viewport: number,
  overscan: number,
): WarDataViewEngineWindow {
  const rows = Math.ceil(count / columns);
  const w = fixedRange(rows, rowHeight, scrollTop, viewport, overscan);
  return {
    start: w.start * columns,
    end: Math.min(count, w.end * columns),
    before: w.before,
    after: w.after,
    total: count,
  };
}


/** Index of the first visible item, kept in view after the column count changes. */
export function anchorScrollTop(
  firstIndex: number,
  columns: number,
  rowHeight: number,
): number {
  return Math.floor(firstIndex / columns) * rowHeight;
}


/** 2D arrow, Home/End and page navigation inside a card grid. */
export function navigateGrid(
  index: number,
  key: string,
  columns: number,
  count: number,
  pageRows = 5,
): number {
  const last = count - 1;
  const clamp = (n: number): number => Math.max(0, Math.min(last, n));
  switch (key) {
    case 'ArrowRight':
      return clamp(index + 1);
    case 'ArrowLeft':
      return clamp(index - 1);
    case 'ArrowDown':
      return index + columns > last ? index : index + columns;
    case 'ArrowUp':
      return index - columns < 0 ? index : index - columns;
    case 'Home':
      return index - (index % columns);
    case 'End':
      return clamp(index - (index % columns) + columns - 1);
    case 'PageDown':
      return clamp(index + columns * pageRows);
    case 'PageUp':
      return clamp(index - columns * pageRows);
    default:
      return index;
  }
}
