import { type WarVirtualizerScrollElement, type WarVirtualizer, createVirtualizer } from './virtual-scroller-core.js';

/**
 * Integration recipes (A13): a two-axis table, a combobox listbox and a tree,
 * all built on the headless core and free of any framework.
 */

// ------------------------------------------------------------- F16: grid

export interface WarVirtualGridOptions {
  rows: number;
  columns: number;
  rowHeight: number;
  columnWidth: number;
  overscan?: number;
  /** Columns that never leave the first screen position. */
  pinnedColumns?: number;
  virtualColumns?: boolean;
  /** Rows taken by sticky headers; aria-rowindex starts after them. */
  headerRows?: number;
  getScrollElement: () => WarVirtualizerScrollElement | null;
}

export interface WarVirtualGridCell {
  row: number;
  column: number;
  ariaRowIndex: number;
  ariaColIndex: number;
  pinned: boolean;
}

export interface WarVirtualGridAria {
  role: 'grid';
  'aria-rowcount': number;
  'aria-colcount': number;
}

export interface WarVirtualGrid {
  rowVirtualizer: WarVirtualizer;
  columnVirtualizer: WarVirtualizer;
  aria(): WarVirtualGridAria;
  /** Every cell to mount: the window, the pinned columns and the focus. */
  cells(): WarVirtualGridCell[];
  /** The upper bound of the DOM cell count. */
  cellBudget(): number;
  setFocus(row: number, column: number): void;
  /** Moves the focus by a key and scrolls the right axis. */
  navigate(key: string): Promise<{ row: number; column: number }>;
  destroy(): void;
}

/** The state that one grid keeps between calls. */
interface GridState {
  opts: WarVirtualGridOptions;
  overscan: number;
  pinned: number;
  header: number;
  rowVirtualizer: WarVirtualizer;
  columnVirtualizer: WarVirtualizer;
  focus: { row: number; column: number };
}

/** Creates the two virtualizers and the state of a grid. */
function createGridState(opts: WarVirtualGridOptions): GridState {
  const overscan = opts.overscan ?? 2;
  return {
    opts,
    overscan,
    pinned: Math.min(opts.pinnedColumns ?? 0, opts.columns),
    header: opts.headerRows ?? 1,
    rowVirtualizer: createVirtualizer({
      count: opts.rows,
      estimateSize: opts.rowHeight,
      overscan,
      getScrollElement: opts.getScrollElement,
    }),
    columnVirtualizer: createVirtualizer({
      count: opts.columns,
      estimateSize: opts.columnWidth,
      overscan,
      horizontal: true,
      getScrollElement: opts.getScrollElement,
    }),
    focus: { row: 0, column: 0 },
  };
}

/** Describes one cell with its ARIA indexes. */
function createGridCell(
  state: GridState,
  row: number,
  column: number,
): WarVirtualGridCell {
  return {
    row,
    column,
    ariaRowIndex: row + 1 + state.header,
    ariaColIndex: column + 1,
    pinned: column < state.pinned,
  };
}

/** Lists the columns to mount: pinned, in view and the focused one. */
function listGridColumns(state: GridState): number[] {
  const set = new Set<number>();
  for (let c = 0; c < state.pinned; c++) set.add(c);
  if (state.opts.virtualColumns === false) {
    for (let c = 0; c < state.opts.columns; c++) set.add(c);
  } else {
    for (const v of state.columnVirtualizer.getVirtualItems()) set.add(v.index);
    set.add(state.focus.column);
  }
  return [...set].sort((a, b) => a - b);
}

/** Lists the cells to mount: the rows in view times the columns to mount. */
function listGridCells(state: GridState): WarVirtualGridCell[] {
  const rows = new Set(
    state.rowVirtualizer.getVirtualItems().map((v) => v.index),
  );
  rows.add(state.focus.row);
  const columns = listGridColumns(state);
  const out: WarVirtualGridCell[] = [];
  for (const r of [...rows].sort((a, b) => a - b))
    for (const c of columns) out.push(createGridCell(state, r, c));
  return out;
}

/** Counts the most cells that can be mounted at once. */
function measureGridCellBudget(state: GridState): number {
  const { opts, overscan, pinned } = state;
  const viewRows = Math.ceil(
    (state.rowVirtualizer.getViewportSize() || 0) / opts.rowHeight,
  );
  const viewColumns = Math.ceil(
    (state.columnVirtualizer.getViewportSize() || 0) / opts.columnWidth,
  );
  // One extra row and column for the focused cell kept mounted.
  return (
    (viewRows + 2 * overscan + 2) * (viewColumns + 2 * overscan + 2 + pinned)
  );
}

/** Computes the focus that a key moves to, kept inside the grid. */
function computeGridFocus(
  state: GridState,
  key: string,
): { row: number; column: number } {
  const { opts, focus } = state;
  const next = { ...focus };
  const page = Math.max(
    1,
    Math.floor(
      (state.rowVirtualizer.getViewportSize() || opts.rowHeight) /
        opts.rowHeight,
    ),
  );
  if (key === 'ArrowDown') next.row++;
  else if (key === 'ArrowUp') next.row--;
  else if (key === 'ArrowRight') next.column++;
  else if (key === 'ArrowLeft') next.column--;
  else if (key === 'PageDown') next.row += page;
  else if (key === 'PageUp') next.row -= page;
  else if (key === 'Home') next.column = 0;
  else if (key === 'End') next.column = opts.columns - 1;
  next.row = Math.min(opts.rows - 1, Math.max(0, next.row));
  next.column = Math.min(opts.columns - 1, Math.max(0, next.column));
  return next;
}

/** Moves the focus with a key and scrolls the axes that need it. */
async function navigateGrid(
  state: GridState,
  key: string,
): Promise<{ row: number; column: number }> {
  const next = computeGridFocus(state, key);
  const { focus } = state;
  if (next.row !== focus.row)
    await state.rowVirtualizer.scrollToIndex(next.row, { align: 'auto' });
  // A pinned column is always on screen, so it never scrolls the axis.
  if (next.column !== focus.column && next.column >= state.pinned)
    await state.columnVirtualizer.scrollToIndex(next.column, {
      align: 'auto',
    });
  state.focus = next;
  return { ...state.focus };
}

/** Composes a row and a column virtualizer into one grid. */
export function createWarVirtualGrid(
  opts: WarVirtualGridOptions,
): WarVirtualGrid {
  const state = createGridState(opts);
  return {
    rowVirtualizer: state.rowVirtualizer,
    columnVirtualizer: state.columnVirtualizer,
    aria: () => ({
      role: 'grid',
      'aria-rowcount': opts.rows + state.header,
      'aria-colcount': opts.columns,
    }),
    cells: () => listGridCells(state),
    cellBudget: () => measureGridCellBudget(state),
    setFocus(row, column) {
      state.focus = { row, column };
    },
    navigate: (key) => navigateGrid(state, key),
    destroy() {
      state.rowVirtualizer.destroy();
      state.columnVirtualizer.destroy();
    },
  };
}
