import { getAxisKey } from './board-axis.js';
import type { KanbanHost } from './kanban-host.js';
import { getColumnElement, focusCard } from './interact-focus.js';
import { applyColumnMove } from './interact-move.js';
import { handleEnterCard } from './interact-interior.js';

/** Where the column being moved from its handle started. */
const starts = new WeakMap<KanbanHost, { id: string; index: number }>();

/** Boards whose own redraw is about to give a handle its focus back. */
const redrawing = new WeakSet<KanbanHost>();

/** Forgets where a column started once its handle is left. */
export function handleHandleFocusOut(host: KanbanHost, event: Event): void {
  const target = event.target as HTMLElement;
  if (target.matches('[data-handle]') && !redrawing.has(host))
    starts.delete(host);
}

/** Focuses the placeholder of an empty column, or the column itself. */
export function focusColumnStop(host: KanbanHost, columnId: string): void {
  const column = getColumnElement(host, columnId);
  const empty = column?.querySelector<HTMLElement>('.war-kanban-none');
  if (!empty) return column?.focus();
  // A focusable element cannot be presentational.
  empty.removeAttribute('role');
  empty.tabIndex = -1;
  empty.focus();
}

/** Moves from an empty column to the neighbour in a direction. */
function handleSideColumn(
  host: KanbanHost,
  columnId: string,
  step: number,
): boolean {
  const columns = Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>('.war-kanban-column'),
    (column) => column.dataset['columnId']!,
  );
  const next = columns[columns.indexOf(columnId) + step];
  if (next === undefined) return false;
  const card = getColumnElement(host, next)?.querySelector<HTMLElement>(
    '[data-card-id]',
  );
  if (card) void focusCard(host, card.dataset['cardId']!);
  else focusColumnStop(host, next);
  return true;
}

/** Handles the keys of a focused column header or empty-column placeholder. */
export function handleColumnKey(
  host: KanbanHost,
  event: KeyboardEvent,
  columnId: string,
  step: number,
): void {
  if (step) {
    // The board already moves between column headers.
    if ((event.target as HTMLElement).matches('.war-kanban-column')) return;
    if (handleSideColumn(host, columnId, step)) event.preventDefault();
    return;
  }
  const target = event.target as HTMLElement;
  if (
    (event.key === 'Enter' || event.key === 'F2') &&
    target.matches('.war-kanban-column')
  ) {
    event.preventDefault();
    return handleEnterCard(host, target);
  }
  if (getAxisKey(host, event.key) !== 'ArrowDown') return;
  const first = getColumnElement(host, columnId)?.querySelector<HTMLElement>(
    '[data-card-id]',
  )?.dataset['cardId'];
  if (first === undefined) return;
  event.preventDefault();
  void focusCard(host, first);
}

/** Moves a column to a place and keeps focus on its handle. */
function handleColumnPlace(
  host: KanbanHost,
  columnId: string,
  index: number,
): void {
  redrawing.add(host);
  if (!applyColumnMove(host, columnId, index))
    return void redrawing.delete(host);
  void host.updateComplete.then(() => {
    getColumnElement(host, columnId)
      ?.querySelector<HTMLElement>('[data-handle]')
      ?.focus();
    redrawing.delete(host);
  });
}

/** Moves a column one place with Ctrl+Shift+Arrow and keeps it focused. */
export function handleColumnShift(
  host: KanbanHost,
  columnId: string,
  step: number,
): void {
  const from = host.columns.findIndex((column) => column.id === columnId);
  if (from < 0 || !applyColumnMove(host, columnId, from + step)) return;
  void host.updateComplete.then(() =>
    getColumnElement(host, columnId)?.focus(),
  );
}

/** Handles the keys of a column handle: arrows move the column, Escape puts it back. */
export function handleHandleKey(
  host: KanbanHost,
  event: KeyboardEvent,
  columnId: string,
  step: number,
): void {
  const at = host.columns.findIndex((item) => item.id === columnId);
  const start = starts.get(host);
  if (event.key === 'Escape' && start?.id === columnId) {
    event.preventDefault();
    starts.delete(host);
    return handleColumnPlace(host, columnId, start.index);
  }
  if (!step) return;
  event.preventDefault();
  if (start?.id !== columnId) starts.set(host, { id: columnId, index: at });
  handleColumnPlace(host, columnId, at + step);
}
