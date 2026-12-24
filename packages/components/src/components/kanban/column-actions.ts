import { isVertical } from './board-axis.js';
import {
  getColumnNodes,
  getLeafColumns,
  hasGroups,
} from './board-groups.js';
import type { KanbanHost } from './kanban-host.js';
import type {
  KanbanColumn,
  KanbanPinSide,
  KanbanScrollToOptions,
} from './kanban-types.js';

const MIN_WIDTH = 120;
const MAX_WIDTH = 2000;
const warnedPins = new WeakSet<KanbanColumn>();
const startedColumns = new WeakMap<KanbanHost, Set<string>>();

/** Returns the columns whose `collapsed` flag no longer applies. */
export function getStartedColumns(host: KanbanHost): Set<string> {
  let ids = startedColumns.get(host);
  if (!ids) startedColumns.set(host, (ids = new Set()));
  return ids;
}

/** Returns the column host typed with what the board feature uses. */
function getColumnHost(element: unknown): KanbanHost {
  return element as KanbanHost;
}

/** Warns once, in development, about a pin on a board part that cannot take it. */
function handleNestedPin(host: KanbanHost, column: KanbanColumn): void {
  const { development } = host.constructor as unknown as {
    development: boolean;
  };
  if (!development || warnedPins.has(column)) return;
  warnedPins.add(column);
  console.warn('WarKanban: a column in a group cannot be pinned', column.id);
}

/** Returns the side a column is pinned to, or undefined when it scrolls with the rest. */
export function getColumnPin(
  host: KanbanHost,
  column: KanbanColumn,
): 'start' | 'end' | undefined {
  if (isVertical(host)) return undefined;
  const side = host.pinnedColumns?.[column.id] ?? column.pinned;
  if (side !== 'start' && side !== 'end') return undefined;
  // A group and its sub-columns cannot be pinned.
  const isNested =
    hasGroups(host) &&
    (Boolean(column.children?.length) || !host.columns.includes(column));
  if (!isNested) return side;
  handleNestedPin(host, column);
  return undefined;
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

/** Returns the drawn element of a column or group. */
function getDrawnColumn(
  root: ParentNode,
  columnId: string,
): HTMLElement | undefined {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      '.war-kanban-column, .war-kanban-group',
    ),
  ).find((item) => item.dataset['columnId'] === columnId);
}

/** Collapses or expands a column, unless the app cancels; focus inside it moves to its button. */
export function setColumnCollapsed(
  element: unknown,
  columnId: string,
  collapsed: boolean,
): void {
  const host = getColumnHost(element);
  const current = host.collapsedColumnIds ?? [];
  // What was asked here wins over `columns[].collapsed`.
  getStartedColumns(host).add(columnId);
  if (current.includes(columnId) === collapsed) return;
  if (
    !host.emit('column-toggle', { columnId, collapsed }, { cancelable: true })
  )
    return;
  const root = host.renderRoot as ShadowRoot;
  const column = getDrawnColumn(root, columnId);
  const hadFocus = Boolean(column?.contains(root.activeElement));
  host.collapsedColumnIds = collapsed
    ? [...current, columnId]
    : current.filter((id) => id !== columnId);
  if (hadFocus)
    void host.updateComplete.then(() =>
      // A group changes its element when it collapses or expands.
      getDrawnColumn(root, columnId)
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
  const column = getLeafColumns(host).find((item) => item.id === columnId);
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
  const column = getLeafColumns(host).find((item) => item.id === columnId);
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
  const node = getColumnNodes(host).find((item) => item.column.id === columnId);
  if (!node) throw new Error(`WarKanban: no column ${columnId}`);
  if (options.expand)
    for (const id of [...node.parents, columnId])
      setColumnCollapsed(host, id, false);
  await host.updateComplete;
  const root = host.renderRoot;
  const board = root.querySelector<HTMLElement>('[part="board"]');
  const column = getDrawnColumn(root, columnId);
  if (!board || !column) return;
  const isReduced = globalThis.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const behavior = isReduced
    ? 'instant'
    : (options.behavior ?? host.scrollBehavior ?? 'smooth');
  if (isVertical(host)) {
    const top = column.getBoundingClientRect().top;
    board.scrollBy?.({ top: top - board.getBoundingClientRect().top, behavior });
  }
  const distance = getScrollDistance(
    host,
    board.getBoundingClientRect(),
    column.getBoundingClientRect(),
    options.align ?? 'start',
    parseFloat(getComputedStyle(board).paddingLeft) || 0,
  );
  if (!isVertical(host)) board.scrollBy?.({ left: distance, behavior });
  if (options.focus) column.focus({ preventScroll: true });
  await getScrollEnd(board);
}
