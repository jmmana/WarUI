import { GridConfigError, type GridApi } from './create-grid.js';
import type { FocusPosition } from './state.js';

export type FocusModelKind = 'roving-tabindex' | 'active-descendant';
export type InitialFocusTarget = 'first-cell' | 'last-focused' | 'selected-row';

export interface FocusedCellChange {
  readonly previous: FocusPosition | undefined;
  readonly next: FocusPosition | undefined;
}

export interface FocusModelOptions<TRow extends object> {
  /** Defaults to 'roving-tabindex'. */
  readonly focusModel?: FocusModelKind;
  /** Where focus lands when nothing was focused yet. Defaults to 'first-cell'. */
  readonly initialFocus?: InitialFocusTarget;
  /** Must match the grid's getRowId. Without it the source position is the id. */
  readonly getRowId?: (row: TRow, index: number) => string | number;
  /** Prefix of generated cell ids. Defaults to `war-grid`. */
  readonly idPrefix?: string;
  readonly onFocusedCellChange?: (event: FocusedCellChange) => void;
}

export interface FocusModel {
  getFocusModel(): FocusModelKind;
  setFocusModel(model: FocusModelKind): void;
  getFocusedCell(): FocusPosition | undefined;
  /** Sets the logical focus (the same as the grid focusCell). */
  focusCell(rowId: string, columnId: string): void;
  /** True when no row is visible, so focus belongs to the empty message container. */
  isEmpty(): boolean;
  /** The cell that carries the single tab stop (roving) or the active cell (active-descendant). */
  getTabStop(): FocusPosition | undefined;
  /** Resolves the tab stop and stores it as the focused cell. Call on grid entry. */
  enter(): FocusPosition | undefined;
  /** 0 for the single tab stop in roving mode, otherwise -1. */
  getTabIndex(rowId: string, columnId: string): 0 | -1;
  /** 0 in active-descendant mode (the container holds focus), otherwise undefined. */
  getContainerTabIndex(): 0 | undefined;
  getCellId(rowId: string, columnId: string): string | undefined;
  /** Id for aria-activedescendant in active-descendant mode. */
  getActiveDescendantId(): string | undefined;
  dispose(): void;
}

const kinds: readonly string[] = ['roving-tabindex', 'active-descendant'];
const initials: readonly string[] = [
  'first-cell',
  'last-focused',
  'selected-row',
];

/** Single tab stop focus model over the logical focus of a grid. */
export function createFocusModel<TRow extends object>(
  api: GridApi<TRow>,
  options: FocusModelOptions<TRow> = {},
): FocusModel {
  let kind: FocusModelKind = options.focusModel ?? 'roving-tabindex';
  if (!kinds.includes(kind))
    throw new GridConfigError(
      'focusModel',
      'expected "roving-tabindex" or "active-descendant"',
    );
  const initial = options.initialFocus ?? 'first-cell';
  if (!initials.includes(initial))
    throw new GridConfigError(
      'initialFocus',
      'expected "first-cell", "last-focused" or "selected-row"',
    );
  const prefix = options.idPrefix ?? 'war-grid';
  let disposed = false;
  let remembered:
    { pos: FocusPosition; rowIndex: number; colIndex: number } | undefined;

  const columnIds = () => api.getColumns().map((c) => c.id);
  const visibleIds = (): string[] => {
    const source = api.getState().rows;
    const position = new Map<TRow, number>();
    source.forEach((row, i) => {
      if (!position.has(row)) position.set(row, i);
    });
    return api.getRowModel().visible.map((row) => {
      const i = position.get(row) ?? 0;
      return String(options.getRowId ? options.getRowId(row, i) : i);
    });
  };
  const remember = (pos: FocusPosition) => {
    const ids = visibleIds();
    remembered = {
      pos,
      rowIndex: Math.max(0, ids.indexOf(pos.rowId)),
      colIndex: Math.max(0, columnIds().indexOf(pos.columnId)),
    };
  };
  const start = api.getFocusedCell();
  if (start) remember(start);

  const off = api.on('focus:changed', ({ previous, next }) => {
    if (disposed) return;
    if (next) remember(next);
    options.onFocusedCellChange?.({ previous, next });
  });

  const resolve = (): FocusPosition | undefined => {
    const ids = visibleIds();
    const cols = columnIds();
    if (!ids.length || !cols.length) return undefined;
    const base = api.getFocusedCell() ?? remembered?.pos;
    if (base) {
      let r = ids.indexOf(base.rowId);
      let c = cols.indexOf(base.columnId);
      if (r < 0) r = Math.min(remembered?.rowIndex ?? 0, ids.length - 1);
      if (c < 0) c = Math.min(remembered?.colIndex ?? 0, cols.length - 1);
      return { rowId: ids[r] ?? '', columnId: cols[c] ?? '' };
    }
    let r = 0;
    if (initial === 'selected-row') {
      const selected = new Set(api.getState().selection.rowIds);
      const found = ids.findIndex((id) => selected.has(id));
      if (found >= 0) r = found;
    }
    return { rowId: ids[r] ?? '', columnId: cols[0] ?? '' };
  };

  const cellId = (rowId: string, columnId: string): string | undefined => {
    const row = api.getRowIndex(rowId);
    const col = columnIds().indexOf(columnId);
    return row < 0 || col < 0 ? undefined : `${prefix}-cell-${row}-${col}`;
  };

  const model: FocusModel = {
    getFocusModel: () => kind,
    setFocusModel(next) {
      if (!kinds.includes(next))
        throw new GridConfigError(
          'focusModel',
          'expected "roving-tabindex" or "active-descendant"',
        );
      kind = next;
    },
    getFocusedCell: () => api.getFocusedCell(),
    focusCell: (rowId, columnId) => api.focusCell(rowId, columnId),
    isEmpty: () => visibleIds().length === 0,
    getTabStop: resolve,
    enter() {
      const stop = resolve();
      if (stop) api.setFocusedCell(stop);
      return stop;
    },
    getTabIndex(rowId, columnId) {
      if (kind !== 'roving-tabindex') return -1;
      const stop = resolve();
      return stop && stop.rowId === rowId && stop.columnId === columnId
        ? 0
        : -1;
    },
    getContainerTabIndex: () => (kind === 'active-descendant' ? 0 : undefined),
    getCellId: cellId,
    getActiveDescendantId() {
      if (kind !== 'active-descendant') return undefined;
      const focused = api.getFocusedCell();
      if (!focused || !visibleIds().includes(focused.rowId)) return undefined;
      return cellId(focused.rowId, focused.columnId);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      off();
    },
  };
  api.onDispose(() => model.dispose());
  return model;
}
