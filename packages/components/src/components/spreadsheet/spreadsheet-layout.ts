/** Where rows and columns are: two virtual axes and the visible window. */
import type { SheetState } from '@warlockcode/warui-core/spreadsheet/model';
import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';

export const DEFAULT_COLUMN_WIDTH = 100;
export const DEFAULT_ROW_HEIGHT = 24;
export const ROW_HEADER_WIDTH = 48;
export const COLUMN_HEADER_HEIGHT = 24;
/** A hidden row or column takes (next to) no room. */
const HIDDEN_SIZE = 1e-7;

export interface Axis {
  readonly count: number;
  readonly frozen: number;
  readonly hidden: ReadonlySet<number>;
  readonly total: number;
  offset(index: number): number;
  size(index: number): number;
  /** The index at a position of the unscrolled content. */
  at(position: number): number;
  /** Indexes to draw: the frozen ones and those in the scrolled window. */
  visible(scroll: number, viewport: number): number[];
}

function createAxis(
  count: number,
  estimate: number,
  sizes: Readonly<Record<number, number>>,
  hidden: ReadonlySet<number>,
  frozen: number,
): Axis {
  const axis = new VirtualAxis({
    count,
    estimate,
    pinnedStart: Math.min(frozen, count),
    overscan: estimate * 3,
  });
  const set = (index: number, size: number) => {
    if (index < count) axis.measure(index, size, 0, 0);
  };
  for (const [index, size] of Object.entries(sizes)) set(Number(index), size);
  for (const index of hidden) set(index, HIDDEN_SIZE);
  const offset = (index: number) => axis.offset(index);
  return {
    count,
    frozen: Math.min(frozen, count),
    hidden,
    total: axis.totalSize,
    offset,
    size: (index) =>
      hidden.has(index) ? 0 : offset(index + 1) - offset(index),
    at(position) {
      let low = 0;
      let high = count - 1;
      while (low < high) {
        const middle = (low + high + 1) >> 1;
        if (offset(middle) <= position) low = middle;
        else high = middle - 1;
      }
      return low;
    },
    visible(scroll, viewport) {
      const { pinnedStart, visible } = axis.visibleRange(
        scroll,
        Math.max(viewport, estimate),
      );
      const out: number[] = [];
      for (const range of [pinnedStart, visible])
        for (let i = range.start; i < range.end; i++)
          if (!hidden.has(i)) out.push(i);
      return out;
    },
  };
}

export interface Layout {
  readonly rows: Axis;
  readonly columns: Axis;
}

/** Creates the row and column positions of a sheet, frozen panes included. */
export function createLayout(
  sheet: SheetState,
  filtered: readonly number[],
): Layout {
  const m = sheet.meta;
  return {
    rows: createAxis(
      m.rows,
      DEFAULT_ROW_HEIGHT,
      m.heights,
      new Set([...m.hiddenRows, ...filtered]),
      m.frozenRows,
    ),
    columns: createAxis(
      m.columns,
      DEFAULT_COLUMN_WIDTH,
      m.widths,
      new Set(m.hiddenColumns),
      m.frozenColumns,
    ),
  };
}

/** The nearest shown index from `index` in a direction, or `index` itself. */
export function getNextShown(axis: Axis, index: number, step: number): number {
  for (let i = index + step; i >= 0 && i < axis.count; i += step)
    if (!axis.hidden.has(i)) return i;
  return index;
}

/** The scroll position that shows an index, keeping the current one if it can. */
export function getRevealScroll(
  axis: Axis,
  index: number,
  scroll: number,
  viewport: number,
): number {
  if (index < axis.frozen) return scroll;
  const frozen = axis.offset(axis.frozen);
  const start = axis.offset(index) - frozen;
  const end = axis.offset(index + 1) - frozen;
  if (start < scroll) return start;
  return end > scroll + viewport - frozen
    ? Math.min(start, end - viewport + frozen)
    : scroll;
}
