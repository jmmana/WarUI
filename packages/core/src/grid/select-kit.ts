/** Row and cell selection behaviour and keyboard navigation, keyed by stable ids. */

export interface KitSelectionChange {
  readonly previous: readonly string[];
  readonly next: readonly string[];
  readonly added: readonly string[];
  readonly removed: readonly string[];
  readonly source: string;
}

export interface KitSelectionOptions {
  /** Rows that can never be selected. */
  readonly isRowSelectable?: (id: string) => boolean;
  /** Return false to veto, or another list to replace the change. */
  readonly onSelectionChanging?: (
    change: KitSelectionChange,
  ) => boolean | readonly string[] | void;
  readonly onSelectionChanged?: (change: KitSelectionChange) => void;
  readonly announce?: (message: string) => void;
}

export type HeaderCheckState = 'all' | 'some' | 'none';

export interface KitSelection {
  getSelectedIds(): readonly string[];
  isSelected(id: string): boolean;
  set(ids: readonly string[], source?: string): boolean;
  toggle(id: string, source?: string): boolean;
  /** Selects from the anchor to the id along `order`. */
  extendTo(id: string, order: readonly string[]): boolean;
  /** Header checkbox over a scope: selects the scope, or clears it when full. */
  toggleScope(scope: readonly string[]): boolean;
  getScopeState(scope: readonly string[]): HeaderCheckState;
  /** Drops (or keeps) selected rows that are no longer present after a filter or reload. */
  reconcile(
    present: readonly string[],
    policy: 'preserve' | 'drop-hidden',
  ): void;
  clear(): boolean;
}

export function createKitSelection(
  options: KitSelectionOptions = {},
): KitSelection {
  let selected = new Set<string>();
  let anchor: string | undefined;
  const allowed = (id: string) => options.isRowSelectable?.(id) !== false;

  const commit = (ids: readonly string[], source: string) => {
    const previous = [...selected];
    const propose = (list: readonly string[]) => {
      const next = [...new Set(list)].filter(allowed);
      return {
        previous,
        next,
        added: next.filter((id) => !selected.has(id)),
        removed: previous.filter((id) => !next.includes(id)),
        source,
      };
    };
    let change = propose(ids);
    if (!change.added.length && !change.removed.length) return false;
    const verdict = options.onSelectionChanging?.(change);
    if (verdict === false) {
      options.announce?.('Selection change refused');
      return false;
    }
    if (Array.isArray(verdict)) change = propose(verdict as string[]);
    selected = new Set(change.next);
    options.onSelectionChanged?.(change);
    options.announce?.(
      `${selected.size} ${selected.size === 1 ? 'row' : 'rows'} selected`,
    );
    return true;
  };
  const scoped = (scope: readonly string[]) => scope.filter(allowed);
  const state = (scope: readonly string[]): HeaderCheckState => {
    const ids = scoped(scope);
    const count = ids.filter((id) => selected.has(id)).length;
    return count === 0 ? 'none' : count === ids.length ? 'all' : 'some';
  };

  return {
    getSelectedIds: () => [...selected],
    isSelected: (id) => selected.has(id),
    set: (ids, source = 'api') => commit(ids, source),
    toggle(id, source = 'api') {
      anchor = id;
      return commit(
        selected.has(id)
          ? [...selected].filter((other) => other !== id)
          : [...selected, id],
        source,
      );
    },
    extendTo(id, order) {
      const from = order.indexOf(anchor ?? id);
      const to = order.indexOf(id);
      if (to < 0) return false;
      const start = from < 0 ? to : from;
      anchor ??= id;
      return commit(
        order.slice(Math.min(start, to), Math.max(start, to) + 1),
        'range',
      );
    },
    toggleScope(scope) {
      const ids = scoped(scope);
      const inScope = new Set(ids);
      return commit(
        state(scope) === 'all'
          ? [...selected].filter((id) => !inScope.has(id))
          : [...selected, ...ids],
        'header',
      );
    },
    getScopeState: state,
    reconcile(present, policy) {
      if (policy === 'preserve') return;
      const keep = new Set(present);
      commit(
        [...selected].filter((id) => keep.has(id)),
        'data',
      );
    },
    clear: () => commit([], 'api'),
  };
}

export interface HierarchyNode {
  readonly id: string;
  readonly parentId: string | null;
}

/** Cascading selection: toggling a parent toggles its subtree; partial parents are indeterminate. */
export function createHierarchySelection(nodes: readonly HierarchyNode[]) {
  const children = new Map<string, string[]>();
  for (const node of nodes) {
    if (node.parentId === null) continue;
    const list = children.get(node.parentId);
    if (list) list.push(node.id);
    else children.set(node.parentId, [node.id]);
  }
  const leaves = (id: string): string[] =>
    children.get(id)?.flatMap(leaves) ?? [id];
  const selected = new Set<string>();
  const getState = (id: string): HeaderCheckState => {
    const all = leaves(id);
    const count = all.filter((leaf) => selected.has(leaf)).length;
    return count === 0 ? 'none' : count === all.length ? 'all' : 'some';
  };
  return {
    toggle(id: string) {
      const add = getState(id) !== 'all';
      for (const leaf of leaves(id))
        if (add) selected.add(leaf);
        else selected.delete(leaf);
    },
    getState,
    getSelectedLeafIds: () => [...selected],
  };
}

export interface KitCellPosition {
  /** -2 is the filter row, -1 the header, 0 the first data row. */
  readonly row: number;
  readonly col: number;
}

export type NavigationAction =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'rowStart'
  | 'rowEnd'
  | 'gridStart'
  | 'gridEnd'
  | 'pageUp'
  | 'pageDown'
  | 'next'
  | 'previous'
  | 'toggleRow'
  | 'selectAll';

export type KeyBindings = Readonly<Record<string, NavigationAction | null>>;

export const defaultKeyBindings: KeyBindings = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  Home: 'rowStart',
  End: 'rowEnd',
  'Ctrl+Home': 'gridStart',
  'Ctrl+End': 'gridEnd',
  PageUp: 'pageUp',
  PageDown: 'pageDown',
  ' ': 'toggleRow',
  'Ctrl+a': 'selectAll',
};

/** `Ctrl+Shift+Home`; Meta counts as Ctrl. Shift is omitted for bindings that extend. */
export function keyChord(event: {
  readonly key: string;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
}): string {
  return `${event.ctrlKey || event.metaKey ? 'Ctrl+' : ''}${event.key}`;
}

export interface NavigationBounds {
  readonly rowCount: number;
  readonly colCount: number;
  /** Rows in one viewport, for PageUp and PageDown. */
  readonly pageSize?: number;
  /** Lowest row: -1 includes the header, -2 the filter row too. Defaults to -1. */
  readonly minRow?: number;
  readonly rtl?: boolean;
}

/** The cell an action leads to, or undefined when it leaves the grid or moves nothing. */
export function moveCell(
  from: KitCellPosition,
  action: NavigationAction,
  bounds: NavigationBounds,
): KitCellPosition | undefined {
  const min = bounds.minRow ?? -1;
  const lastRow = bounds.rowCount - 1;
  const lastCol = bounds.colCount - 1;
  const clamp = (row: number, col: number) => ({
    row: Math.min(lastRow, Math.max(min, row)),
    col: Math.min(lastCol, Math.max(0, col)),
  });
  const side = bounds.rtl ? -1 : 1;
  const page = bounds.pageSize ?? 10;
  switch (action) {
    case 'up':
      return clamp(from.row - 1, from.col);
    case 'down':
      return clamp(from.row + 1, from.col);
    case 'left':
      return clamp(from.row, from.col - side);
    case 'right':
      return clamp(from.row, from.col + side);
    case 'rowStart':
      return clamp(from.row, 0);
    case 'rowEnd':
      return clamp(from.row, lastCol);
    case 'gridStart':
      return clamp(0, 0);
    case 'gridEnd':
      return clamp(lastRow, lastCol);
    case 'pageUp':
      return clamp(Math.max(0, from.row - page), from.col);
    case 'pageDown':
      return clamp(from.row + page, from.col);
    case 'next':
    case 'previous': {
      const step = action === 'next' ? 1 : -1;
      const index = from.row * bounds.colCount + from.col + step;
      const row = Math.floor(index / bounds.colCount);
      if (row < min || row > lastRow) return undefined;
      return { row, col: index - row * bounds.colCount };
    }
    default:
      return undefined;
  }
}

export interface GridKeyboardOptions {
  readonly getBounds: () => NavigationBounds;
  readonly keyBindings?: KeyBindings;
  /** `exit` leaves the grid (ARIA default), `cells` walks cells, `row` stays in the row. */
  readonly tabBehaviour?: () => 'exit' | 'cells' | 'row';
  /** Return a position to override a move, or false to cancel it. */
  readonly onNavigate?: (
    next: KitCellPosition,
    from: KitCellPosition,
    action: NavigationAction,
  ) => KitCellPosition | false | void;
  readonly onMove?: (
    position: KitCellPosition,
    from: KitCellPosition,
    event: KeyboardEvent,
  ) => void;
  readonly onAction?: (
    action: 'toggleRow' | 'selectAll',
    from: KitCellPosition,
  ) => void;
  /** Brings a virtualized row into the DOM before it is focused. */
  readonly scrollToRow?: (row: number) => void;
}

/** The rendered cell at a logical position (`data-row`, `data-col` markup). */
export function findGridCell(
  grid: HTMLElement,
  position: KitCellPosition,
): HTMLElement | undefined {
  if (position.row === -1)
    return (
      grid.querySelectorAll<HTMLElement>('[role=columnheader]')[position.col] ??
      undefined
    );
  return grid.querySelector(`[data-row="${position.row}"]`)?.children[
    position.col
  ] as HTMLElement | undefined;
}

function positionOf(target: EventTarget | null): KitCellPosition | undefined {
  const cell = (target as Element | null)?.closest?.<HTMLElement>(
    '[role=gridcell], [role=columnheader]',
  );
  const row = cell?.parentElement;
  if (!cell || !row) return undefined;
  return {
    row:
      cell.getAttribute('role') === 'columnheader'
        ? -1
        : Number(row.dataset.row),
    col: [...row.children].indexOf(cell),
  };
}

/** Configurable keyboard navigation over a rendered grid. Returns a cleanup function. */
export function attachGridKeyboard(
  grid: HTMLElement,
  options: GridKeyboardOptions,
): () => void {
  const bindings = { ...defaultKeyBindings, ...options.keyBindings };
  const listener = (event: KeyboardEvent) => {
    const from = positionOf(event.target);
    if (!from) return;
    let action: NavigationAction | null | undefined = bindings[keyChord(event)];
    if (event.key === 'Tab') {
      const tab = options.tabBehaviour?.() ?? 'exit';
      if (tab === 'exit') return;
      action = event.shiftKey ? 'previous' : 'next';
    }
    if (action === undefined) return;
    event.stopPropagation();
    if (action === null) return event.preventDefault();
    if (action === 'toggleRow' || action === 'selectAll') {
      event.preventDefault();
      options.onAction?.(action, from);
      return;
    }
    let next = moveCell(from, action, options.getBounds());
    if (
      next &&
      event.key === 'Tab' &&
      options.tabBehaviour?.() === 'row' &&
      next.row !== from.row
    )
      next = undefined;
    if (!next) return;
    event.preventDefault();
    const decided = options.onNavigate?.(next, from, action);
    if (decided === false) return;
    const target = decided ?? next;
    if (target.row >= 0 && !findGridCell(grid, target))
      options.scrollToRow?.(target.row);
    const focus = () => {
      const cell = findGridCell(grid, target);
      if (cell) {
        cell.tabIndex = 0;
        cell.focus();
      }
      options.onMove?.(target, from, event);
    };
    if (findGridCell(grid, target)) focus();
    else grid.ownerDocument.defaultView?.requestAnimationFrame(focus);
  };
  grid.addEventListener('keydown', listener, true);
  return () => grid.removeEventListener('keydown', listener, true);
}

/** Enter or F2 moves into a cell's controls; Escape returns to the cell. */
export function attachCellInteraction(
  grid: HTMLElement,
  onModeChange?: (mode: 'navigation' | 'interaction') => void,
): () => void {
  const controls = 'button, a[href], input, select, textarea';
  const listener = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    const cell = target.closest<HTMLElement>('[role=gridcell]');
    if (!cell) return;
    if (target === cell) {
      if (event.key !== 'Enter' && event.key !== 'F2') return;
      const control = cell.querySelector<HTMLElement>(controls);
      if (!control) return;
      event.preventDefault();
      event.stopPropagation();
      control.focus();
      onModeChange?.('interaction');
    } else {
      event.stopPropagation();
      if (event.key !== 'Escape') return;
      event.preventDefault();
      cell.focus();
      onModeChange?.('navigation');
    }
  };
  grid.addEventListener('keydown', listener, true);
  return () => grid.removeEventListener('keydown', listener, true);
}

export interface KitCellRange {
  readonly anchor: KitCellPosition;
  readonly focus: KitCellPosition;
}

export interface CellSelectionModel {
  /** Starts a range; `add` keeps the existing ones (Ctrl). */
  start(cell: KitCellPosition, add?: boolean): void;
  /** Moves the far corner (drag, Shift+click, Shift+Arrow). */
  extend(cell: KitCellPosition): void;
  has(cell: KitCellPosition): boolean;
  getRanges(): readonly KitCellRange[];
  getCellCount(): number;
  clear(): void;
}

/** `cell` keeps one selected cell; `range` allows rectangles and disjoint ranges. */
export function createCellSelectionModel(
  mode: () => 'cell' | 'range' = () => 'range',
): CellSelectionModel {
  let ranges: KitCellRange[] = [];
  const inside = (range: KitCellRange, { row, col }: KitCellPosition) =>
    row >= Math.min(range.anchor.row, range.focus.row) &&
    row <= Math.max(range.anchor.row, range.focus.row) &&
    col >= Math.min(range.anchor.col, range.focus.col) &&
    col <= Math.max(range.anchor.col, range.focus.col);
  return {
    start(cell, add = false) {
      const range = { anchor: cell, focus: cell };
      ranges = add && mode() === 'range' ? [...ranges, range] : [range];
    },
    extend(cell) {
      const last = ranges.at(-1);
      if (!last || mode() === 'cell') return this.start(cell);
      ranges = [...ranges.slice(0, -1), { anchor: last.anchor, focus: cell }];
    },
    has: (cell) => ranges.some((range) => inside(range, cell)),
    getRanges: () => ranges,
    getCellCount() {
      const cells = new Set<string>();
      for (const { anchor, focus } of ranges)
        for (
          let r = Math.min(anchor.row, focus.row);
          r <= Math.max(anchor.row, focus.row);
          r += 1
        )
          for (
            let c = Math.min(anchor.col, focus.col);
            c <= Math.max(anchor.col, focus.col);
            c += 1
          )
            cells.add(`${r}:${c}`);
      return cells.size;
    },
    clear: () => (ranges = []),
  };
}

/** Where focus goes after data changes: the same row and column, or the nearest row. */
export function restoreFocusPosition(
  focused: {
    readonly rowId: string;
    readonly rowIndex: number;
    readonly col: number;
  },
  rowIds: readonly string[],
): KitCellPosition | undefined {
  if (!rowIds.length) return undefined;
  const found = rowIds.indexOf(focused.rowId);
  return {
    row: found >= 0 ? found : Math.min(focused.rowIndex, rowIds.length - 1),
    col: focused.col,
  };
}
