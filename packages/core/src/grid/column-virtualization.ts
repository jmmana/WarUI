import { GridConfigError, GridDisposedError } from './create-grid.js';
import {
  clampOverscan,
  resolveOverscan,
  type OverscanMode,
  type ResolvedOverscan,
} from './overscan.js';

/** A half-open range [start, end) of column indices. */
export interface ColRange {
  readonly start: number;
  readonly end: number;
}

/** Minimum column width enforced by the virtualizer. */
export const MIN_COLUMN_WIDTH = 1;

export interface ColRangeInput {
  /** Cumulative offsets array: offsets[i] = sum of widths[0..i-1]. Length = columnCount. */
  readonly offsets: readonly number[];
  /** Width of each column at the matching index. */
  readonly widths: readonly number[];
  readonly viewportWidth: number;
  readonly scrollLeft: number;
  readonly overscanColumns?: number;
  /** Pre-resolved directional overscan. Takes precedence over overscanColumns. */
  readonly resolvedOverscan?: ResolvedOverscan;
}

export interface ColVirtualizerOptions {
  readonly columns: ReadonlyArray<{ readonly width?: number }>;
  /** Column width used for columns that do not declare one. Defaults to 100. */
  readonly defaultColumnWidth?: number;
  /** Render only the visible columns plus overscan. Defaults to true. */
  readonly columnVirtualization?: boolean;
  /** Columns rendered beyond each viewport edge. Defaults to 1. */
  readonly overscanColumns?: number;
  /**
   * Symmetric: equal buffer on both sides.
   * Directional: larger buffer in the scroll direction (same total). Defaults to 'symmetric'.
   */
  readonly overscanMode?: OverscanMode;
  /** Set to true to emit dev-mode warnings for invalid overscan values. */
  readonly development?: boolean;
  readonly viewportWidth?: number;
  readonly scrollLeft?: number;
  readonly onRenderedRangeChange?: (range: ColRange) => void;
}

export interface ColVirtualizer {
  /** Returns the half-open range of rendered column indices. */
  getRenderedColumnRange(): ColRange;
  /** Cumulative offset of column i (left edge in px). O(1). */
  getColumnOffset(index: number): number;
  /** Column width at index i. O(1). */
  getColumnWidth(index: number): number;
  /** Total scrollable width. */
  getTotalWidth(): number;
  /** Update widths for the entire column array. */
  setColumns(columns: ReadonlyArray<{ readonly width?: number }>): void;
  setScrollLeft(scrollLeft: number): void;
  setViewportWidth(viewportWidth: number): void;
  setColumnVirtualization(enabled: boolean): void;
  /**
   * Update the symmetric overscan column count. Negative and non-integer
   * values are clamped with a dev-mode warning.
   */
  setOverscanColumns(overscan: number): void;
  /** Switch between 'symmetric' and 'directional' overscan. */
  setOverscanMode(mode: OverscanMode): void;
  /** Current overscan mode. */
  getOverscanMode(): OverscanMode;
  onRenderedRangeChange(listener: (range: ColRange) => void): () => void;
  dispose(): void;
}

// ── helpers ────────────────────────────────────────────────────────────────

function check(path: string, ok: boolean, message: string): void {
  if (!ok) throw new GridConfigError(path, message);
}

const nonNeg = (v: number) => Number.isFinite(v) && v >= 0;

/** Builds prefix-sum offsets from widths array. offsets[i] = sum of widths[0..i-1]. */
export function buildOffsets(widths: readonly number[]): number[] {
  const out = new Array<number>(widths.length);
  let total = 0;
  for (let i = 0; i < widths.length; i++) {
    out[i] = total;
    total += widths[i]!;
  }
  return out;
}

/** Clamps and normalises a column width declaration. */
function resolveWidth(
  col: { readonly width?: number },
  defaultWidth: number,
): number {
  const declared = col.width;
  if (declared === undefined || !Number.isFinite(declared)) {
    return defaultWidth;
  }
  if (declared <= 0) return MIN_COLUMN_WIDTH;
  return Math.max(MIN_COLUMN_WIDTH, declared);
}

/**
 * Returns the first index i where offsets[i] + widths[i] > scrollLeft.
 * Binary search over the prefix-sum array: O(log n).
 */
export function firstVisibleColumn(
  offsets: readonly number[],
  widths: readonly number[],
  scrollLeft: number,
): number {
  if (offsets.length === 0) return 0;
  let lo = 0;
  let hi = offsets.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid]! + widths[mid]! <= scrollLeft) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

/**
 * Returns the first index i where offsets[i] >= scrollLeft + viewportWidth.
 * Binary search: O(log n).
 */
export function lastVisibleColumn(
  offsets: readonly number[],
  scrollLeft: number,
  viewportWidth: number,
): number {
  const right = scrollLeft + viewportWidth;
  let lo = 0;
  let hi = offsets.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid]! < right) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

/**
 * Columns intersecting the viewport plus overscan. An empty dataset or a
 * zero-width viewport yields an empty range. When total column width is less
 * than the viewport there is no horizontal overflow, so all columns are
 * returned without virtualization overhead.
 */
export function computeRenderedColRange(input: ColRangeInput): ColRange {
  const { offsets, widths, viewportWidth } = input;
  const count = offsets.length;
  if (count === 0 || viewportWidth === 0) return { start: 0, end: 0 };
  const totalWidth = offsets[count - 1]! + widths[count - 1]!;
  if (totalWidth <= viewportWidth) return { start: 0, end: count };

  const symmetric = input.overscanColumns ?? 0;
  const { before, after } = input.resolvedOverscan ?? {
    before: symmetric,
    after: symmetric,
  };

  const maxLeft = Math.max(0, totalWidth - viewportWidth);
  const scrollLeft = Math.min(input.scrollLeft, maxLeft);

  const first = firstVisibleColumn(offsets, widths, scrollLeft);
  const last = lastVisibleColumn(offsets, scrollLeft, viewportWidth);
  const start = Math.max(0, first - before);
  const end = Math.min(count, last + after);
  return end > start ? { start, end } : { start: 0, end: 0 };
}

// ── factory ────────────────────────────────────────────────────────────────

/** Stateful column virtualizer with prefix-sum offset index. */
export function createColVirtualizer(
  options: ColVirtualizerOptions,
): ColVirtualizer {
  const dev = options.development ?? false;
  const defaultWidth = options.defaultColumnWidth ?? 100;
  let enabled = options.columnVirtualization ?? true;
  let scrollLeft = options.scrollLeft ?? 0;
  let viewportWidth = options.viewportWidth ?? 0;
  let overscan = clampOverscan(options.overscanColumns ?? 1, 'overscanColumns', dev);
  let overscanMode: OverscanMode = options.overscanMode ?? 'symmetric';
  let scrollDir: -1 | 0 | 1 = 0;
  const listeners = new Set<(range: ColRange) => void>();
  let disposed = false;

  if (options.onRenderedRangeChange)
    listeners.add(options.onRenderedRangeChange);

  let widths = options.columns.map((c) => resolveWidth(c, defaultWidth));
  let offsets = buildOffsets(widths);

  check('viewportWidth', nonNeg(viewportWidth), 'expected a non-negative number');
  check('scrollLeft', nonNeg(scrollLeft), 'expected a non-negative number');

  const compute = (): ColRange => {
    if (!enabled) return { start: 0, end: widths.length };
    return computeRenderedColRange({
      offsets,
      widths,
      viewportWidth,
      scrollLeft,
      resolvedOverscan: resolveOverscan(overscan, overscanMode, scrollDir),
    });
  };

  let range = compute();

  const live = () => {
    if (disposed) throw new GridDisposedError();
  };

  const notify = (next: ColRange) => {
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

  const update = () => notify(compute());

  return {
    getRenderedColumnRange() {
      live();
      return range;
    },
    getColumnOffset(index) {
      live();
      return offsets[index] ?? 0;
    },
    getColumnWidth(index) {
      live();
      return widths[index] ?? 0;
    },
    getTotalWidth() {
      live();
      if (widths.length === 0) return 0;
      return offsets[offsets.length - 1]! + widths[widths.length - 1]!;
    },
    setColumns(columns) {
      live();
      widths = columns.map((c) => resolveWidth(c, defaultWidth));
      offsets = buildOffsets(widths);
      update();
    },
    setScrollLeft(value) {
      live();
      check('scrollLeft', nonNeg(value), 'expected a non-negative number');
      scrollDir = value > scrollLeft ? 1 : value < scrollLeft ? -1 : 0;
      scrollLeft = value;
      update();
    },
    setViewportWidth(value) {
      live();
      check('viewportWidth', nonNeg(value), 'expected a non-negative number');
      viewportWidth = value;
      update();
    },
    setColumnVirtualization(value) {
      live();
      enabled = value;
      update();
    },
    setOverscanColumns(value) {
      live();
      overscan = clampOverscan(value, 'overscanColumns', dev);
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
      return () => listeners.delete(listener);
    },
    dispose() {
      disposed = true;
      listeners.clear();
    },
  };
}
