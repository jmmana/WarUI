import { GridConfigError, GridDisposedError } from './create-grid.js';
import { clampOverscan, resolveOverscan, type OverscanMode, type ResolvedOverscan } from './overscan.js';

/** A half-open range [start, end) of row indices. */
export interface RowRange {
  readonly start: number;
  readonly end: number;
}

export interface RowRangeInput {
  readonly rowCount: number;
  readonly rowHeight: number;
  readonly scrollTop: number;
  readonly viewportHeight: number;
  readonly overscanRows?: number;
  /** Pre-resolved directional overscan. Takes precedence over overscanRows. */
  readonly resolvedOverscan?: ResolvedOverscan;
}

export interface RowVirtualizerOptions {
  readonly rowCount: number;
  /** Fixed row height in CSS pixels. Defaults to 32. */
  readonly rowHeight?: number;
  /** Render only the visible rows plus overscan. Defaults to true. */
  readonly rowVirtualization?: boolean;
  /** Rows rendered beyond each viewport edge. Defaults to 3. */
  readonly overscanRows?: number;
  /**
   * Symmetric: equal buffer on both sides.
   * Directional: larger buffer in the scroll direction (same total). Defaults to 'symmetric'.
   */
  readonly overscanMode?: OverscanMode;
  /** Set to true to emit dev-mode warnings. */
  readonly development?: boolean;
  readonly viewportHeight?: number;
  readonly scrollTop?: number;
  readonly onRenderedRangeChange?: (range: RowRange) => void;
}

export interface RowVirtualizer {
  getRenderedRowRange(): RowRange;
  /** Scrollable height: rowCount * rowHeight. */
  getTotalHeight(): number;
  setScrollTop(scrollTop: number): void;
  setViewportHeight(height: number): void;
  setRowHeight(rowHeight: number): void;
  setRowCount(rowCount: number): void;
  setRowVirtualization(enabled: boolean): void;
  /**
   * Update the symmetric overscan row count. Negative and non-integer values
   * are clamped with a dev-mode warning.
   */
  setOverscanRows(overscan: number): void;
  /** Switch between 'symmetric' and 'directional' overscan. */
  setOverscanMode(mode: OverscanMode): void;
  /** Current overscan mode. */
  getOverscanMode(): OverscanMode;
  onRenderedRangeChange(listener: (range: RowRange) => void): () => void;
  dispose(): void;
}

const EMPTY: RowRange = Object.freeze({ start: 0, end: 0 });

function check(path: string, ok: boolean, message: string): void {
  if (!ok) throw new GridConfigError(path, message);
}

const nonNegative = (value: number) => Number.isFinite(value) && value >= 0;
const count = (value: number) => Number.isSafeInteger(value) && value >= 0;

function validate(input: RowRangeInput): void {
  check('rowCount', count(input.rowCount), 'expected a non-negative integer');
  check(
    'rowHeight',
    Number.isFinite(input.rowHeight) && input.rowHeight > 0,
    'expected a positive finite number',
  );
  check(
    'scrollTop',
    nonNegative(input.scrollTop),
    'expected a non-negative finite number',
  );
  check(
    'viewportHeight',
    nonNegative(input.viewportHeight),
    'expected a non-negative finite number',
  );
  check(
    'overscanRows',
    count(input.overscanRows ?? 0),
    'expected a non-negative integer',
  );
}

/**
 * Rows intersecting the viewport plus overscan. The scroll offset is clamped
 * to the scrollable extent. An empty dataset or a zero-height viewport yields
 * an empty range.
 */
export function computeRenderedRowRange(input: RowRangeInput): RowRange {
  validate(input);
  const { rowCount, rowHeight, viewportHeight } = input;
  const symmetric = input.overscanRows ?? 0;
  const { before, after } = input.resolvedOverscan ?? {
    before: symmetric,
    after: symmetric,
  };
  if (rowCount === 0 || viewportHeight === 0) return EMPTY;
  const maxTop = Math.max(0, rowCount * rowHeight - viewportHeight);
  const top = Math.min(input.scrollTop, maxTop);
  const first = Math.floor(top / rowHeight);
  const last = Math.min(
    rowCount,
    Math.ceil((top + viewportHeight) / rowHeight),
  );
  const start = Math.max(0, first - before);
  const end = Math.min(rowCount, last + after);
  return end > start ? { start, end } : EMPTY;
}

/** Tracks the rendered row range of a fixed-height row list. */
export function createRowVirtualizer(
  options: RowVirtualizerOptions,
): RowVirtualizer {
  const dev = options.development ?? false;
  let rowCount = options.rowCount;
  let rowHeight = options.rowHeight ?? 32;
  let enabled = options.rowVirtualization ?? true;
  let scrollTop = options.scrollTop ?? 0;
  let viewportHeight = options.viewportHeight ?? 0;
  let overscanRows = clampOverscan(options.overscanRows ?? 3, 'overscanRows', dev);
  let overscanMode: OverscanMode = options.overscanMode ?? 'symmetric';
  let scrollDir: -1 | 0 | 1 = 0;
  const listeners = new Set<(range: RowRange) => void>();
  let disposed = false;
  if (options.onRenderedRangeChange)
    listeners.add(options.onRenderedRangeChange);

  const compute = (): RowRange => {
    if (!enabled) {
      return rowCount === 0 ? EMPTY : { start: 0, end: rowCount };
    }
    return computeRenderedRowRange({
      rowCount,
      rowHeight,
      scrollTop,
      viewportHeight,
      resolvedOverscan: resolveOverscan(overscanRows, overscanMode, scrollDir),
    });
  };
  validate({ rowCount, rowHeight, scrollTop, viewportHeight, overscanRows });
  let range = compute();

  const live = () => {
    if (disposed) throw new GridDisposedError();
  };
  const update = () => {
    const next = compute();
    if (next.start === range.start && next.end === range.end) return;
    range = next;
    for (const listener of [...listeners]) {
      try {
        listener(range);
      } catch (error) {
        console.error(error);
      }
    }
  };

  return {
    getRenderedRowRange() {
      live();
      return range;
    },
    getTotalHeight() {
      live();
      return rowCount * rowHeight;
    },
    setScrollTop(value) {
      live();
      check('scrollTop', nonNegative(value), 'expected a non-negative number');
      scrollDir = value > scrollTop ? 1 : value < scrollTop ? -1 : 0;
      scrollTop = value;
      update();
    },
    setViewportHeight(value) {
      live();
      check(
        'viewportHeight',
        nonNegative(value),
        'expected a non-negative number',
      );
      viewportHeight = value;
      update();
    },
    setRowHeight(value) {
      live();
      check(
        'rowHeight',
        Number.isFinite(value) && value > 0,
        'expected a positive finite number',
      );
      rowHeight = value;
      update();
    },
    setRowCount(value) {
      live();
      check('rowCount', count(value), 'expected a non-negative integer');
      rowCount = value;
      update();
    },
    setRowVirtualization(value) {
      live();
      enabled = value;
      update();
    },
    setOverscanRows(value) {
      live();
      overscanRows = clampOverscan(value, 'overscanRows', dev);
      update();
    },
    setOverscanMode(mode) {
      live();
      overscanMode = mode;
      update();
    },
    getOverscanMode() {
      live();
      return overscanMode;
    },
    onRenderedRangeChange(listener) {
      live();
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      disposed = true;
      listeners.clear();
    },
  };
}
