import {
  createVirtualizer,
  type WarVirtualizer,
  type WarVirtualizerScrollElement,
} from './virtual-scroller-core.js';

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

/** What one grid keeps between calls. */
interface GridState {
  options: WarVirtualGridOptions;
  rowVirtualizer: WarVirtualizer;
  columnVirtualizer: WarVirtualizer;
  overscan: number;
  pinned: number;
  header: number;
  focus: { row: number; column: number };
}

/** Builds one grid cell with its ARIA indexes. */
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

/** The column indexes to mount: pinned, windowed and the focused one. */
function getColumnsToMount(state: GridState): number[] {
  const set = new Set<number>();
  for (let c = 0; c < state.pinned; c++) set.add(c);
  if (state.options.virtualColumns === false) {
    for (let c = 0; c < state.options.columns; c++) set.add(c);
  } else {
    for (const v of state.columnVirtualizer.getVirtualItems()) set.add(v.index);
    set.add(state.focus.column);
  }
  return [...set].sort((a, b) => a - b);
}

/** Every cell to mount: the window, the pinned columns and the focus. */
function getGridCells(state: GridState): WarVirtualGridCell[] {
  const rows = new Set(
    state.rowVirtualizer.getVirtualItems().map((v) => v.index),
  );
  rows.add(state.focus.row);
  const columns = getColumnsToMount(state);
  const out: WarVirtualGridCell[] = [];
  for (const r of [...rows].sort((a, b) => a - b))
    for (const c of columns) out.push(createGridCell(state, r, c));
  return out;
}

/** The upper bound of the DOM cell count. */
function computeGridCellBudget(state: GridState): number {
  const { rowHeight, columnWidth } = state.options;
  const viewRows = Math.ceil(
    (state.rowVirtualizer.getViewportSize() || 0) / rowHeight,
  );
  const viewColumns = Math.ceil(
    (state.columnVirtualizer.getViewportSize() || 0) / columnWidth,
  );
  // One extra row and column for the focused cell kept mounted.
  return (
    (viewRows + 2 * state.overscan + 2) *
    (viewColumns + 2 * state.overscan + 2 + state.pinned)
  );
}

/** The focus a key leads to, before it is clamped to the grid. */
function resolveGridKey(
  state: GridState,
  key: string,
): { row: number; column: number } {
  const { rowHeight, columns } = state.options;
  const next = { ...state.focus };
  const page = Math.max(
    1,
    Math.floor(
      (state.rowVirtualizer.getViewportSize() || rowHeight) / rowHeight,
    ),
  );
  if (key === 'ArrowDown') next.row++;
  else if (key === 'ArrowUp') next.row--;
  else if (key === 'ArrowRight') next.column++;
  else if (key === 'ArrowLeft') next.column--;
  else if (key === 'PageDown') next.row += page;
  else if (key === 'PageUp') next.row -= page;
  else if (key === 'Home') next.column = 0;
  else if (key === 'End') next.column = columns - 1;
  return next;
}

/** Moves the focus by a key and scrolls the right axis. */
async function handleGridNavigate(
  state: GridState,
  key: string,
): Promise<{ row: number; column: number }> {
  const next = resolveGridKey(state, key);
  next.row = Math.min(state.options.rows - 1, Math.max(0, next.row));
  next.column = Math.min(state.options.columns - 1, Math.max(0, next.column));
  if (next.row !== state.focus.row)
    await state.rowVirtualizer.scrollToIndex(next.row, { align: 'auto' });
  // A pinned column is always on screen, so it never scrolls the axis.
  if (next.column !== state.focus.column && next.column >= state.pinned)
    await state.columnVirtualizer.scrollToIndex(next.column, { align: 'auto' });
  state.focus = next;
  return { ...state.focus };
}

/** Composes a row and a column virtualizer into one grid. */
export function createWarVirtualGrid(
  opts: WarVirtualGridOptions,
): WarVirtualGrid {
  const overscan = opts.overscan ?? 2;
  const state: GridState = {
    options: opts,
    overscan,
    pinned: Math.min(opts.pinnedColumns ?? 0, opts.columns),
    header: opts.headerRows ?? 1,
    focus: { row: 0, column: 0 },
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
  };
  return {
    rowVirtualizer: state.rowVirtualizer,
    columnVirtualizer: state.columnVirtualizer,
    aria: () => ({
      role: 'grid',
      'aria-rowcount': opts.rows + state.header,
      'aria-colcount': opts.columns,
    }),
    cells: () => getGridCells(state),
    cellBudget: () => computeGridCellBudget(state),
    setFocus(row, column) {
      state.focus = { row, column };
    },
    navigate: (key) => handleGridNavigate(state, key),
    destroy() {
      state.rowVirtualizer.destroy();
      state.columnVirtualizer.destroy();
    },
  };
}
