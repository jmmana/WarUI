import { GridConfigError, type GridApi } from './create-grid.js';

/** A cell position. `rowIndex` -1 is the header row. */
export interface NavCell {
  readonly rowIndex: number;
  readonly columnIndex: number;
}

export interface CellFocusEvent {
  readonly previous: NavCell | undefined;
  readonly next: NavCell;
}

export interface NavKeyEvent {
  readonly key: string;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
  readonly altKey?: boolean;
}

export interface KeyDownEvent {
  readonly key: string;
  readonly handled: boolean;
  readonly cell: NavCell | undefined;
}

export interface KeyboardNavigationOptions {
  /** Defaults to true. While false no key is handled. */
  readonly keyboardNavigation?: boolean;
  /** Rows moved by PageUp and PageDown. Defaults to 10. */
  readonly pageSize?: number;
  /** Arrow keys wrap at the edges. Defaults to false. */
  readonly wrapNavigation?: boolean;
  /** Home and End move within the row ('row', default) or to the grid edges ('grid'). */
  readonly homeEndScope?: 'row' | 'grid';
  /** Mirrors ArrowLeft and ArrowRight when true. */
  readonly isRtl?: () => boolean;
  /** Hidden columns are skipped. Receives the column index. */
  readonly isColumnHidden?: (columnIndex: number) => boolean;
  /** Hidden or collapsed rows are skipped. Receives the visible row index. */
  readonly isRowHidden?: (rowIndex: number) => boolean;
  readonly onCellFocus?: (event: CellFocusEvent) => void;
  readonly onKeyDown?: (event: KeyDownEvent) => void;
}

export interface KeyboardNavigation {
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
  setPageSize(size: number): void;
  setWrapNavigation(wrap: boolean): void;
  setHomeEndScope(scope: 'row' | 'grid'): void;
  /** The logical focused cell, or undefined before any focus. */
  getFocusedCell(): NavCell | undefined;
  /** Sets the focused cell. Row -1 is the header. Throws for an out-of-range cell. */
  focusCell(rowIndex: number, columnIndex: number): void;
  /** The single tab stop: the remembered cell, adjusted to existing rows and visible columns. */
  getTabStop(): NavCell | undefined;
  /** 0 for exactly one cell, -1 for all others. */
  getTabIndex(rowIndex: number, columnIndex: number): 0 | -1;
  /** Resolves the tab stop and stores it as focused. Call when focus enters the grid. */
  enter(): NavCell | undefined;
  /** True when no body row is visible, so the tab stop is a header cell. */
  isEmpty(): boolean;
  /** Handles a key. Returns true when consumed, so the caller can preventDefault. */
  handleKey(event: NavKeyEvent): boolean;
  dispose(): void;
}

/** Roving tabindex keyboard navigation over the visible rows and columns of a grid. */
export function createKeyboardNavigation<TRow extends object>(
  api: GridApi<TRow>,
  options: KeyboardNavigationOptions = {},
): KeyboardNavigation {
  let enabled = options.keyboardNavigation !== false;
  let pageSize = options.pageSize ?? 10;
  let wrap = options.wrapNavigation === true;
  let scope: 'row' | 'grid' = options.homeEndScope ?? 'row';
  const checkSize = (v: unknown) => {
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 1)
      throw new GridConfigError('pageSize', 'expected a positive safe integer');
  };
  const checkScope = (v: string) => {
    if (v !== 'row' && v !== 'grid')
      throw new GridConfigError('homeEndScope', 'expected "row" or "grid"');
  };
  checkSize(pageSize);
  checkScope(scope);
  let last: NavCell | undefined;
  let disposed = false;

  const columnCount = () => api.getColumns().length;
  const rowCount = () => api.getVisibleRows().length;
  const cols = (): number[] =>
    Array.from({ length: columnCount() }, (_, i) => i).filter(
      (i) => !options.isColumnHidden?.(i),
    );
  /** Header (-1) followed by the visible body rows. */
  const seq = (): number[] => {
    const out = [-1];
    for (let i = 0; i < rowCount(); i++)
      if (!options.isRowHidden?.(i)) out.push(i);
    return out;
  };

  const resolve = (): NavCell | undefined => {
    const columns = cols();
    if (!columns.length) return undefined;
    const rows = seq();
    if (!last)
      return { rowIndex: rows[1] ?? -1, columnIndex: columns[0] as number };
    const tailRow = rows[rows.length - 1] as number;
    const tailCol = columns[columns.length - 1] as number;
    const row = rows.find((r) => r >= last!.rowIndex) ?? tailRow;
    const col = columns.find((c) => c >= last!.columnIndex) ?? tailCol;
    return { rowIndex: row, columnIndex: col };
  };

  const set = (cell: NavCell): void => {
    const previous = last;
    if (
      previous &&
      previous.rowIndex === cell.rowIndex &&
      previous.columnIndex === cell.columnIndex
    )
      return;
    last = { ...cell };
    try {
      options.onCellFocus?.({ previous, next: { ...cell } });
    } catch (error) {
      console.error(error);
    }
  };

  const target = (pos: NavCell, event: NavKeyEvent): NavCell | undefined => {
    const columns = cols();
    const rows = seq();
    const ctrl = event.ctrlKey === true || event.metaKey === true;
    const ri = rows.indexOf(pos.rowIndex);
    const ci = columns.indexOf(pos.columnIndex);
    const rtl = options.isRtl?.() === true;
    const lastRow = rows[rows.length - 1] as number;
    const lastCol = columns[columns.length - 1] as number;
    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowDown': {
        if (ctrl) return undefined;
        let n = ri + (event.key === 'ArrowDown' ? 1 : -1);
        if (n < 0 || n >= rows.length) {
          if (!wrap) return pos;
          n = (n + rows.length) % rows.length;
        }
        return { rowIndex: rows[n] as number, columnIndex: pos.columnIndex };
      }
      case 'ArrowLeft':
      case 'ArrowRight': {
        if (ctrl) return undefined;
        let dir = event.key === 'ArrowRight' ? 1 : -1;
        if (rtl) dir = -dir;
        const n = ci + dir;
        if (n >= 0 && n < columns.length)
          return { rowIndex: pos.rowIndex, columnIndex: columns[n] as number };
        if (!wrap) return pos;
        if (pos.rowIndex < 0 || rows.length < 2)
          return {
            rowIndex: pos.rowIndex,
            columnIndex: (dir > 0 ? columns[0] : lastCol) as number,
          };
        const body = rows.length - 1;
        const idx = ((ri - 1 + dir + body) % body) + 1;
        return {
          rowIndex: rows[idx] as number,
          columnIndex: (dir > 0 ? columns[0] : lastCol) as number,
        };
      }
      case 'Home':
      case 'End': {
        const home = event.key === 'Home';
        const col = (home ? columns[0] : lastCol) as number;
        if (ctrl || scope === 'grid')
          return {
            rowIndex: home ? (rows[1] ?? -1) : lastRow,
            columnIndex: col,
          };
        return { rowIndex: pos.rowIndex, columnIndex: col };
      }
      case 'PageUp':
      case 'PageDown': {
        if (ctrl || rows.length < 2) return ctrl ? undefined : pos;
        if (pos.rowIndex < 0 && event.key === 'PageUp') return pos;
        const n = Math.min(
          Math.max(ri + (event.key === 'PageDown' ? pageSize : -pageSize), 1),
          rows.length - 1,
        );
        return { rowIndex: rows[n] as number, columnIndex: pos.columnIndex };
      }
      default:
        return undefined;
    }
  };

  const controller: KeyboardNavigation = {
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = value;
    },
    setPageSize(size) {
      checkSize(size);
      pageSize = size;
    },
    setWrapNavigation(value) {
      wrap = value;
    },
    setHomeEndScope(value) {
      checkScope(value);
      scope = value;
    },
    getFocusedCell: () => last && { ...last },
    focusCell(rowIndex, columnIndex) {
      if (
        !Number.isInteger(rowIndex) ||
        !Number.isInteger(columnIndex) ||
        rowIndex < -1 ||
        rowIndex >= rowCount() ||
        columnIndex < 0 ||
        columnIndex >= columnCount()
      )
        throw new GridConfigError(
          'cell',
          'expected an existing row (or -1 for the header) and column',
        );
      set({ rowIndex, columnIndex });
    },
    getTabStop: resolve,
    getTabIndex(rowIndex, columnIndex) {
      const stop = resolve();
      return stop &&
        stop.rowIndex === rowIndex &&
        stop.columnIndex === columnIndex
        ? 0
        : -1;
    },
    enter() {
      const stop = resolve();
      if (stop) set(stop);
      return stop;
    },
    isEmpty: () => seq().length === 1,
    handleKey(event) {
      if (disposed || !enabled) return false;
      const pos = resolve();
      let handled = false;
      if (pos && !event.altKey) {
        const next = target(pos, event);
        if (next) {
          handled = true;
          set(next);
        }
      }
      try {
        options.onKeyDown?.({
          key: event.key,
          handled,
          cell: last && { ...last },
        });
      } catch (error) {
        console.error(error);
      }
      return handled;
    },
    dispose() {
      disposed = true;
      last = undefined;
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
