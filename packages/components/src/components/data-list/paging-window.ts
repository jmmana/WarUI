import type { WarDataListScrollAlign } from './paging-pages.js';

// ---------------------------------------------------------------- windowing

export interface WarDataListWindowOptions {
  count: number;
  /** Fixed height or a function returning the height of an index. */
  itemHeight: number | ((index: number) => number);
  viewportHeight: number;
  scrollTop: number;
  overscan?: number;
  overscanUnit?: 'items' | 'px';
  overscanForward?: number;
  overscanBackward?: number;
  /** Largest scroll height the host can render; larger totals are scaled. */
  maxScrollHeight?: number;
  direction?: 'forward' | 'backward';
}


export interface WarDataListWindow {
  start: number;
  end: number;
  offsetTop: number;
  totalHeight: number;
  /** Virtual-to-real scale factor (1 unless totalHeight exceeds maxScrollHeight). */
  scale: number;
  visibleStart: number;
  visibleEnd: number;
}


/** Prefix sums so variable heights resolve with a binary search. */
export function heightIndex(
  count: number,
  height: number | ((index: number) => number),
): Float64Array {
  const offsets = new Float64Array(count + 1);
  for (let i = 0; i < count; i++)
    offsets[i + 1] =
      offsets[i]! +
      Math.max(0, typeof height === 'number' ? height : height(i));
  return offsets;
}


function indexAt(offsets: Float64Array, position: number): number {
  let low = 0;
  let high = offsets.length - 2;
  if (high < 0) return 0;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (offsets[mid]! <= position) low = mid;
    else high = mid - 1;
  }
  return low;
}

/** Extends the visible range by the overscan before and after it. */
function extendWithOverscan(
  options: WarDataListWindowOptions,
  table: Float64Array,
  count: number,
  realTop: number,
  visibleStart: number,
  visibleEnd: number,
): { start: number; end: number } {
  const unit = options.overscanUnit ?? 'items';
  const base = options.overscan ?? 3;
  const forward = options.overscanForward ?? base;
  const backward = options.overscanBackward ?? base;
  let before = options.direction === 'forward' ? backward : forward;
  let after = options.direction === 'forward' ? forward : backward;
  if (options.direction === undefined) {
    before = base;
    after = base;
  }
  if (unit === 'items')
    return {
      start: Math.max(0, visibleStart - before),
      end: Math.min(count, visibleEnd + after),
    };
  return {
    start: indexAt(table, Math.max(0, realTop - before)),
    end: Math.min(
      count,
      indexAt(table, realTop + options.viewportHeight + after) + 1,
    ),
  };
}


export function computeWindow(
  options: WarDataListWindowOptions,
  offsets?: Float64Array,
): WarDataListWindow {
  const count = Math.max(0, options.count);
  if (count === 0)
    return {
      start: 0,
      end: 0,
      offsetTop: 0,
      totalHeight: 0,
      scale: 1,
      visibleStart: 0,
      visibleEnd: 0,
    };
  const table = offsets ?? heightIndex(count, options.itemHeight);
  const totalHeight = table[count]!;
  let scale = 1;
  if (options.maxScrollHeight && totalHeight > options.maxScrollHeight)
    scale = totalHeight / options.maxScrollHeight;
  const realTop = Math.min(
    Math.max(0, options.scrollTop) * scale,
    Math.max(0, totalHeight - options.viewportHeight),
  );
  const visibleStart = indexAt(table, realTop);
  const visibleEnd = Math.min(
    count,
    indexAt(table, realTop + options.viewportHeight) + 1,
  );
  const { start, end } = extendWithOverscan(
    options,
    table,
    count,
    realTop,
    visibleStart,
    visibleEnd,
  );
  return {
    start,
    end,
    offsetTop: table[start]!,
    totalHeight,
    scale,
    visibleStart,
    visibleEnd,
  };
}


/** Scroll offset that places `index` according to the alignment. */
export function scrollOffsetFor(
  offsets: Float64Array,
  index: number,
  viewportHeight: number,
  currentTop: number,
  align: WarDataListScrollAlign = 'start',
  offset = 0,
): number {
  const last = offsets.length - 2;
  const at = Math.min(Math.max(0, index), Math.max(0, last));
  const top = offsets[at]!;
  const bottom = offsets[at + 1]!;
  const size = bottom - top;
  const max = Math.max(0, offsets[offsets.length - 1]! - viewportHeight);
  let target: number;
  switch (align) {
    case 'center':
      target = top - (viewportHeight - size) / 2;
      break;
    case 'end':
      target = bottom - viewportHeight;
      break;
    case 'auto':
      if (top < currentTop) target = top;
      else if (bottom > currentTop + viewportHeight)
        target = bottom - viewportHeight;
      else target = currentTop;
      break;
    default:
      target = top;
  }
  return Math.min(max, Math.max(0, target + offset));
}
