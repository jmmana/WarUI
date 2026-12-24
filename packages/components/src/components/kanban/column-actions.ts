import type { KanbanHost } from './kanban-host.js';
import type {
  KanbanColumn,
  KanbanLayoutState,
  KanbanPinSide,
  KanbanScrollToOptions,
} from './kanban-types.js';

const MIN_WIDTH = 120;
const MAX_WIDTH = 2000;
const timers = new WeakMap<KanbanHost, number>();

/** Returns the column host typed with what the board feature uses. */
function getColumnHost(element: unknown): KanbanHost {
  return element as KanbanHost;
}

/** Returns the side a column is pinned to, or undefined when it scrolls with the rest. */
export function getColumnPin(
  host: KanbanHost,
  column: KanbanColumn,
): 'start' | 'end' | undefined {
  const side = host.pinnedColumns?.[column.id] ?? column.pinned;
  return side === 'start' || side === 'end' ? side : undefined;
}

/** Puts start-pinned columns first and end-pinned last; the data keeps its order. */
export function getPinnedOrder(
  host: KanbanHost,
  columns: readonly KanbanColumn[],
): readonly KanbanColumn[] {
  const rank = (column: KanbanColumn): number => {
    const side = getColumnPin(host, column);
    return side === 'start' ? 0 : side === 'end' ? 2 : 1;
  };
  return [...columns].sort((a, b) => rank(a) - rank(b));
}

/** Returns the limits of the width of a column. */
export function getWidthLimits(
  host: KanbanHost,
  column: KanbanColumn,
): { min: number; max: number } {
  const min = column.minWidth || host.columnMinWidth || MIN_WIDTH;
  const max = column.maxWidth || host.columnMaxWidth || MAX_WIDTH;
  return { min, max: Math.max(min, max) };
}

/** Collapses or expands a column, unless the app cancels; focus inside it moves to its button. */
export function setColumnCollapsed(
  element: unknown,
  columnId: string,
  collapsed: boolean,
): void {
  const host = getColumnHost(element);
  const current = host.collapsedColumnIds ?? [];
  if (current.includes(columnId) === collapsed) return;
  if (
    !host.emit('column-toggle', { columnId, collapsed }, { cancelable: true })
  )
    return;
  const root = host.renderRoot as ShadowRoot;
  const column = Array.from(
    root.querySelectorAll<HTMLElement>('.war-kanban-column'),
  ).find((item) => item.dataset['columnId'] === columnId);
  const hadFocus = Boolean(column?.contains(root.activeElement));
  host.collapsedColumnIds = collapsed
    ? [...current, columnId]
    : current.filter((id) => id !== columnId);
  if (hadFocus)
    void host.updateComplete.then(() =>
      column
        ?.querySelector<HTMLElement>('[data-action="toggle-column"]')
        ?.focus(),
    );
}

/** Stores a width within the limits of the column and tells the app. */
export function setColumnWidth(
  element: unknown,
  columnId: string,
  width: number,
): void {
  const host = getColumnHost(element);
  const column = host.columns.find((item) => item.id === columnId);
  if (!column || !Number.isFinite(width)) return;
  const { min, max } = getWidthLimits(host, column);
  const next = Math.round(Math.min(max, Math.max(min, width)));
  if (host.columnWidths?.[columnId] === next) return;
  host.columnWidths = { ...host.columnWidths, [columnId]: next };
  host.emit('column-resize', { columnId, width: next });
}

/** Pins or unpins a column and tells the app. */
export function setColumnPin(
  element: unknown,
  columnId: string,
  pinned: KanbanPinSide,
): void {
  const host = getColumnHost(element);
  const column = host.columns.find((item) => item.id === columnId);
  if (!column || (getColumnPin(host, column) ?? 'none') === pinned) return;
  host.pinnedColumns = { ...host.pinnedColumns, [columnId]: pinned };
  host.emit('column-pin-change', { columnId, pinned });
}

/** Resolves once the scroll position has stopped moving. */
function getScrollEnd(board: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    let last = Number.NaN;
    let still = 0;
    let frames = 0;
    const check = (): void => {
      still = board.scrollLeft === last ? still + 1 : 0;
      last = board.scrollLeft;
      frames += 1;
      // Two seconds at most, so a board that keeps moving still settles.
      if (still >= 3 || frames > 120) resolve();
      else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
}

/** Returns how far the board must move to show a column at the asked place. */
function getScrollDistance(
  host: KanbanHost,
  board: DOMRect,
  column: DOMRect,
  align: 'start' | 'center' | 'end',
  padding: number,
): number {
  if (align === 'center')
    return column.x + column.width / 2 - (board.x + board.width / 2);
  const toLeft = (align === 'start') === (host.direction === 'ltr');
  // Columns sit inside the padding of the board, not on its edge.
  return toLeft
    ? column.left - board.left - padding
    : column.right - board.right + padding;
}

/** Scrolls the board to a column, expanding and focusing it when asked. */
export async function handleScrollTo(
  element: unknown,
  columnId: string,
  options: KanbanScrollToOptions,
): Promise<void> {
  const host = getColumnHost(element);
  if (!host.columns.some((column) => column.id === columnId))
    throw new Error(`WarKanban: no column ${columnId}`);
  if (options.expand) setColumnCollapsed(host, columnId, false);
  await host.updateComplete;
  const root = host.renderRoot;
  const board = root.querySelector<HTMLElement>('[part="board"]');
  const column = Array.from(
    root.querySelectorAll<HTMLElement>('.war-kanban-column'),
  ).find((item) => item.dataset['columnId'] === columnId);
  if (!board || !column) return;
  const isReduced = globalThis.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const behavior = isReduced
    ? 'instant'
    : (options.behavior ?? host.scrollBehavior ?? 'smooth');
  const distance = getScrollDistance(
    host,
    board.getBoundingClientRect(),
    column.getBoundingClientRect(),
    options.align ?? 'start',
    parseFloat(getComputedStyle(board).paddingLeft) || 0,
  );
  board.scrollBy?.({ left: distance, behavior });
  if (options.focus) column.focus({ preventScroll: true });
  await getScrollEnd(board);
}

/** Waits for a quiet moment, then tells the app the layout changed. */
export function handleLayoutChange(element: unknown): void {
  const host = getColumnHost(element);
  clearTimeout(timers.get(host));
  timers.set(
    host,
    window.setTimeout(
      () => host.emit('layout-state-change', { state: host.getLayoutState() }),
      host.layoutStateDebounce ?? 250,
    ),
  );
}

/** Reads a saved layout; returns undefined, with a warning, when it cannot be used. */
function parseLayoutState(
  host: KanbanHost,
  value: KanbanLayoutState | string,
): KanbanLayoutState | undefined {
  try {
    const state = (
      typeof value === 'string' ? JSON.parse(value) : value
    ) as KanbanLayoutState | null;
    if (state?.version === host.layoutStateVersion) return state;
    console.warn('WarKanban: unknown layout state version', state?.version);
  } catch (error) {
    console.warn('WarKanban: layout state is not valid JSON', error);
  }
  return undefined;
}

/** Applies a saved layout, skipping columns that no longer exist. Cards are not touched. */
export function setLayoutState(
  element: unknown,
  value: KanbanLayoutState | string,
): boolean {
  const host = getColumnHost(element);
  const state = parseLayoutState(host, value);
  if (!state) return false;
  const known = new Set(host.columns.map((column) => column.id));
  const unknown = new Set<string>();
  const isKnown = (id: string): boolean => known.has(id) || !unknown.add(id);
  const pick = <T>(map: Readonly<Record<string, T>> | undefined) =>
    Object.fromEntries(Object.entries(map ?? {}).filter(([id]) => isKnown(id)));
  host.columnWidths = pick(state.widths);
  host.pinnedColumns = pick(state.pinned);
  host.collapsedColumnIds = (state.collapsed ?? []).filter(isKnown);
  if (unknown.size)
    console.warn('WarKanban: layout state names unknown columns', [...unknown]);
  if (state.density) host.density = state.density;
  const { scrollLeft } = state;
  if (scrollLeft !== undefined)
    void host.updateComplete.then(() => (host.scrollLeft = scrollLeft));
  return true;
}
