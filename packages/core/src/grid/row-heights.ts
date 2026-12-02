import { GridConfigError } from './create-grid.js';

export type RowDensity = 'compact' | 'standard' | 'comfortable';

/** Documented pixel height of each density preset. Comfortable meets a 44px target size. */
export const rowDensityHeights: Readonly<Record<RowDensity, number>> =
  Object.freeze({ compact: 28, standard: 36, comfortable: 44 });

export interface RowHeightChange {
  readonly index: number;
  readonly previous: number;
  readonly next: number;
}

export interface RowHeightsOptions<TRow extends object> {
  readonly rows: readonly TRow[];
  /** Global fixed height in pixels. Wins over the density preset. */
  readonly rowHeight?: number;
  /** Per-row height. Return undefined to use the fallback. NaN, zero, negatives and throws fall back with a warning. */
  readonly getRowHeight?: (row: TRow, index: number) => number | undefined;
  /** Defaults to 'standard'. */
  readonly density?: RowDensity;
  /** Defaults to the base row height. */
  readonly headerHeight?: number;
  readonly viewportHeight?: number;
  readonly onRowHeightChange?: (event: RowHeightChange) => void;
  readonly onWarning?: (message: string) => void;
}

export interface RowHeights<TRow extends object> {
  /** Resolved height of a row. */
  getRowHeight(index: number): number;
  /** Start offset of a row. Index equal to the row count gives the total height. */
  getRowOffset(index: number): number;
  /** Sum of all row heights. */
  getTotalHeight(): number;
  getHeaderHeight(): number;
  /** Fallback height: rowHeight, else the density preset. */
  getBaseRowHeight(): number;
  getDensity(): RowDensity;
  /** Index of the row that contains an offset. */
  getRowIndexAtOffset(offset: number): number;
  /** Changes the density. The scroll anchor row is preserved. */
  setDensity(density: RowDensity): void;
  /** Sets or clears (undefined) the global height. */
  setRowHeight(height: number | undefined): void;
  setGetRowHeight(fn: RowHeightsOptions<TRow>['getRowHeight']): void;
  setRows(rows: readonly TRow[]): void;
  /** Re-resolves every height, for example after data changed. */
  refresh(): void;
  setViewportHeight(height: number): void;
  setScrollTop(top: number): void;
  getScrollTop(): number;
  /** Half-open range of rows to render, with overscan rows on both sides. */
  getVisibleRange(overscan?: number): { start: number; end: number };
}

const good = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0;

/** Resolves fixed and per-row heights and keeps virtualization offsets consistent. */
export function createRowHeights<TRow extends object>(
  options: RowHeightsOptions<TRow>,
): RowHeights<TRow> {
  let rows = options.rows;
  if (!Array.isArray(rows))
    throw new GridConfigError('rows', 'expected an array');
  let density: RowDensity = options.density ?? 'standard';
  const checkDensity = (d: unknown) => {
    if (typeof d !== 'string' || !Object.hasOwn(rowDensityHeights, d))
      throw new GridConfigError(
        'density',
        'expected "compact", "standard" or "comfortable"',
      );
  };
  checkDensity(density);
  let rowHeight = options.rowHeight;
  if (rowHeight !== undefined && !good(rowHeight))
    throw new GridConfigError('rowHeight', 'expected a positive finite number');
  if (options.headerHeight !== undefined && !good(options.headerHeight))
    throw new GridConfigError(
      'headerHeight',
      'expected a positive finite number',
    );
  let fn = options.getRowHeight;
  if (fn !== undefined && typeof fn !== 'function')
    throw new GridConfigError('getRowHeight', 'expected a function');
  let viewport = options.viewportHeight ?? 0;
  let scrollTop = 0;
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const base = () => rowHeight ?? rowDensityHeights[density];
  let heights: Float64Array<ArrayBufferLike> = new Float64Array(0);
  let offsets: Float64Array<ArrayBufferLike> = new Float64Array(1);

  const compute = (): Float64Array => {
    const out = new Float64Array(rows.length);
    const fallback = base();
    rows.forEach((row, i) => {
      let h = fallback;
      if (fn) {
        try {
          const v: unknown = fn(row, i);
          if (v !== undefined) {
            if (good(v)) h = v;
            else
              warn(
                `getRowHeight returned an invalid height for row ${i}. Using ${fallback}px.`,
              );
          }
        } catch (error) {
          warn(
            `getRowHeight threw for row ${i}: ${error instanceof Error ? error.message : String(error)}. Using ${fallback}px.`,
          );
        }
      }
      out[i] = h;
    });
    return out;
  };
  const build = (next: Float64Array) => {
    heights = next;
    offsets = new Float64Array(next.length + 1);
    for (let i = 0; i < next.length; i++)
      offsets[i + 1] = (offsets[i] ?? 0) + (next[i] ?? 0);
  };
  const total = () => offsets[offsets.length - 1] ?? 0;
  const maxScroll = () => Math.max(0, total() - viewport);
  const clampScroll = (v: number) => Math.min(Math.max(0, v), maxScroll());
  const indexAt = (offset: number): number => {
    const n = heights.length;
    if (n === 0) return 0;
    let lo = 0;
    let hi = n - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if ((offsets[mid] ?? 0) <= offset) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  build(compute());

  const refresh = () => {
    const ai = indexAt(scrollTop);
    const oldH = heights[ai] ?? 0;
    const within = oldH ? (scrollTop - (offsets[ai] ?? 0)) / oldH : 0;
    const previous = heights;
    build(compute());
    scrollTop = clampScroll(
      (offsets[ai] ?? 0) + Math.min(within, 1) * (heights[ai] ?? 0),
    );
    if (options.onRowHeightChange)
      for (let i = 0; i < heights.length && i < previous.length; i++) {
        const a = previous[i] ?? 0;
        const b = heights[i] ?? 0;
        if (a !== b) {
          try {
            options.onRowHeightChange({ index: i, previous: a, next: b });
          } catch (error) {
            console.error(error);
          }
        }
      }
  };

  return {
    getRowHeight(index) {
      if (!Number.isInteger(index) || index < 0 || index >= heights.length)
        throw new GridConfigError('index', 'expected an existing row index');
      return heights[index] ?? 0;
    },
    getRowOffset(index) {
      if (!Number.isInteger(index) || index < 0 || index > heights.length)
        throw new GridConfigError('index', 'expected a row index in range');
      return offsets[index] ?? 0;
    },
    getTotalHeight: total,
    getHeaderHeight: () => options.headerHeight ?? base(),
    getBaseRowHeight: base,
    getDensity: () => density,
    getRowIndexAtOffset: indexAt,
    setDensity(next) {
      checkDensity(next);
      if (next === density) return;
      density = next;
      refresh();
    },
    setRowHeight(height) {
      if (height !== undefined && !good(height))
        throw new GridConfigError(
          'rowHeight',
          'expected a positive finite number',
        );
      rowHeight = height;
      refresh();
    },
    setGetRowHeight(next) {
      if (next !== undefined && typeof next !== 'function')
        throw new GridConfigError('getRowHeight', 'expected a function');
      fn = next;
      refresh();
    },
    setRows(next) {
      if (!Array.isArray(next))
        throw new GridConfigError('rows', 'expected an array');
      rows = next;
      build(compute());
      scrollTop = clampScroll(scrollTop);
    },
    refresh,
    setViewportHeight(height) {
      if (typeof height !== 'number' || !Number.isFinite(height) || height < 0)
        throw new GridConfigError('viewportHeight', 'expected a number >= 0');
      viewport = height;
      scrollTop = clampScroll(scrollTop);
    },
    setScrollTop(top) {
      if (typeof top !== 'number' || !Number.isFinite(top))
        throw new GridConfigError('scrollTop', 'expected a finite number');
      scrollTop = clampScroll(top);
    },
    getScrollTop: () => scrollTop,
    getVisibleRange(overscan = 0) {
      const n = heights.length;
      if (n === 0 || viewport === 0) return { start: 0, end: 0 };
      const first = indexAt(scrollTop);
      const last = indexAt(scrollTop + viewport - 1e-9);
      return {
        start: Math.max(0, first - overscan),
        end: Math.min(n, last + 1 + overscan),
      };
    },
  };
}
