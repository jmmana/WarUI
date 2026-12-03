import { GridConfigError, type GridApi } from './create-grid.js';

export type RangeSelectionMode = 'cell' | 'range';

export interface RangeSelectionConfig {
  /** Defaults to false. While false, pointer input selects nothing. */
  readonly enabled?: boolean;
  /** `range` extends the selection while dragging, `cell` selects one cell. Defaults to `range`. */
  readonly mode?: RangeSelectionMode;
}

/** Zero-based position among the visible rows and the columns. */
export interface CellPosition {
  readonly rowIndex: number;
  readonly columnIndex: number;
}

/** Inclusive, normalized bounds: start is never greater than end. */
export interface CellRange {
  readonly startRow: number;
  readonly endRow: number;
  readonly startColumn: number;
  readonly endColumn: number;
}

/** Payload of `selection:rangeChange` and `selection:rangeChangeEnd`. */
export interface RangeChange {
  readonly ranges: readonly CellRange[];
  readonly activeCell: CellPosition | undefined;
}

export interface RangeSelectionOptions {
  readonly rangeSelection?: RangeSelectionConfig;
  /** Fires during a drag, at most once per animation frame. */
  readonly onRangeChange?: (event: RangeChange) => void;
  /** Fires exactly once when the pointer is released. */
  readonly onRangeChangeEnd?: (event: RangeChange) => void;
  /** Frame scheduler. Defaults to requestAnimationFrame, or a 16 ms timer. */
  readonly scheduleFrame?: (callback: () => void) => unknown;
  readonly cancelFrame?: (handle: unknown) => void;
}

export interface RangeSelection {
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
  getMode(): RangeSelectionMode;
  setMode(mode: RangeSelectionMode): void;
  /** Starts a selection at the anchor cell. Does nothing while disabled. */
  pointerDown(cell: CellPosition): void;
  /** Extends the drag to a cell. Out-of-range cells are clamped. */
  pointerMove(cell: CellPosition): void;
  /** Ends the drag. Safe when the pointer is released outside the grid or window. */
  pointerUp(): void;
  isDragging(): boolean;
  getSelectedRanges(): readonly CellRange[];
  getActiveCell(): CellPosition | undefined;
  isCellSelected(rowIndex: number, columnIndex: number): boolean;
  clearRangeSelection(): void;
  dispose(): void;
}

/** Normalizes two corner cells into inclusive bounds. */
export function normalizeRange(a: CellPosition, b: CellPosition): CellRange {
  return {
    startRow: Math.min(a.rowIndex, b.rowIndex),
    endRow: Math.max(a.rowIndex, b.rowIndex),
    startColumn: Math.min(a.columnIndex, b.columnIndex),
    endColumn: Math.max(a.columnIndex, b.columnIndex),
  };
}

/** Distance in pixels from a viewport edge where auto-scroll starts. */
export const autoScrollThreshold = 24;

/**
 * Scroll delta per tick for a pointer coordinate along one axis. Zero further
 * than 24px from both edges. Speed grows linearly as the pointer nears the
 * edge and is capped at `maxSpeed` at or beyond it.
 */
export function autoScrollDelta(
  position: number,
  start: number,
  end: number,
  maxSpeed = 20,
): number {
  if (position < start + autoScrollThreshold) {
    const depth = Math.min(autoScrollThreshold, start + autoScrollThreshold - position);
    return -Math.max(1, Math.round((depth / autoScrollThreshold) * maxSpeed));
  }
  if (position > end - autoScrollThreshold) {
    const depth = Math.min(autoScrollThreshold, position - (end - autoScrollThreshold));
    return Math.max(1, Math.round((depth / autoScrollThreshold) * maxSpeed));
  }
  return 0;
}

/** Pointer range selection over the visible rows and the columns of a grid. */
export function createRangeSelection<TRow extends object>(
  api: GridApi<TRow>,
  options: RangeSelectionOptions = {},
): RangeSelection {
  let enabled = options.rangeSelection?.enabled === true;
  let mode: RangeSelectionMode = options.rangeSelection?.mode ?? 'range';
  if (mode !== 'cell' && mode !== 'range')
    throw new GridConfigError('rangeSelection.mode', 'expected "cell" or "range"');
  const schedule =
    options.scheduleFrame ??
    ((cb: () => void): unknown =>
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame(cb)
        : setTimeout(cb, 16));
  const cancel =
    options.cancelFrame ??
    ((handle: unknown) => {
      if (typeof cancelAnimationFrame === 'function')
        cancelAnimationFrame(handle as number);
      else clearTimeout(handle as ReturnType<typeof setTimeout>);
    });
  let anchor: CellPosition | undefined;
  let head: CellPosition | undefined;
  let ranges: readonly CellRange[] = [];
  let dragging = false;
  let dirty = false;
  let frame: unknown;
  let framePending = false;
  let disposed = false;

  const snapshot = (): RangeChange => ({
    ranges: ranges.map((r) => ({ ...r })),
    activeCell: anchor && { ...anchor },
  });
  const call = (fn: ((e: RangeChange) => void) | undefined) => {
    try {
      fn?.(snapshot());
    } catch (error) {
      console.error(error);
    }
  };
  const dropFrame = () => {
    if (framePending) cancel(frame);
    framePending = false;
  };
  const flush = () => {
    if (!dirty) return;
    dirty = false;
    call(options.onRangeChange);
  };
  const clamp = (cell: CellPosition): CellPosition => {
    const rows = api.getVisibleRows().length;
    const columns = api.getColumns().length;
    return {
      rowIndex: Math.max(0, Math.min(rows - 1, cell.rowIndex)),
      columnIndex: Math.max(0, Math.min(columns - 1, cell.columnIndex)),
    };
  };
  const valid = (cell: CellPosition) =>
    Number.isInteger(cell.rowIndex) &&
    Number.isInteger(cell.columnIndex) &&
    cell.rowIndex >= 0 &&
    cell.columnIndex >= 0 &&
    cell.rowIndex < api.getVisibleRows().length &&
    cell.columnIndex < api.getColumns().length;

  const controller: RangeSelection = {
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = value;
      if (!value) controller.clearRangeSelection();
    },
    getMode: () => mode,
    setMode(value) {
      if (value !== 'cell' && value !== 'range')
        throw new GridConfigError('rangeSelection.mode', 'expected "cell" or "range"');
      mode = value;
    },
    pointerDown(cell) {
      if (disposed || !enabled) return;
      if (!valid(cell))
        throw new GridConfigError('cell', 'expected an existing row and column');
      dropFrame();
      anchor = { ...cell };
      head = { ...cell };
      ranges = [normalizeRange(anchor, head)];
      dragging = true;
      dirty = true;
      flush();
    },
    pointerMove(cell) {
      if (disposed || !dragging || !anchor || mode === 'cell') return;
      if (!api.getVisibleRows().length || !api.getColumns().length) return;
      const next = clamp(cell);
      if (head && head.rowIndex === next.rowIndex && head.columnIndex === next.columnIndex)
        return;
      head = next;
      ranges = [normalizeRange(anchor, head)];
      dirty = true;
      if (!framePending) {
        framePending = true;
        frame = schedule(() => {
          framePending = false;
          flush();
        });
      }
    },
    pointerUp() {
      if (!dragging) return;
      dragging = false;
      dropFrame();
      flush();
      call(options.onRangeChangeEnd);
    },
    isDragging: () => dragging,
    getSelectedRanges: () => ranges.map((r) => ({ ...r })),
    getActiveCell: () => anchor && { ...anchor },
    isCellSelected: (rowIndex, columnIndex) =>
      ranges.some(
        (r) =>
          rowIndex >= r.startRow &&
          rowIndex <= r.endRow &&
          columnIndex >= r.startColumn &&
          columnIndex <= r.endColumn,
      ),
    clearRangeSelection() {
      dropFrame();
      dragging = false;
      dirty = false;
      const had = ranges.length > 0;
      anchor = undefined;
      head = undefined;
      ranges = [];
      if (had) call(options.onRangeChange);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      dropFrame();
      dragging = false;
      ranges = [];
      anchor = undefined;
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
