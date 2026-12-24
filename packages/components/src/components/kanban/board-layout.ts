import { getLeafColumns } from './board-groups.js';
import { getColumnPin } from './column-actions.js';
import type { KanbanHost } from './kanban-host.js';
import { getBoardText } from './kanban-text.js';
import { handleLayoutChange } from './column-restore.js';

const reasons = new WeakMap<HTMLElement, 'api' | 'wheel'>();

/** Marks what moves the board next, for the `source` of `war-scroll`. */
export function setScrollSource(
  board: HTMLElement,
  source: 'api' | 'wheel' = 'api',
): void {
  reasons.set(board, source);
}

/** Reports a scroll of the board or of a column, and marks the headers that have content under them. */
export function handleLayoutScroll(host: KanbanHost, event: Event): void {
  const target = event.target as HTMLElement;
  const scrollLeft = Math.abs(target.scrollLeft);
  const { scrollTop } = target;
  if (target.matches?.('[part="board"]')) {
    target.toggleAttribute('data-scrolled', scrollTop > 0);
    target.toggleAttribute('data-scrolled-inline', scrollLeft > 0);
    handleLayoutChange(host);
    const source = reasons.get(target) ?? 'user';
    reasons.delete(target);
    host.emit('scroll', { scrollLeft, scrollTop, source });
    return;
  }
  if (!target.matches?.('.war-kanban-cards') || host.scrollMode === 'board')
    return;
  target
    .closest('.war-kanban-column')
    ?.toggleAttribute('data-scrolled', scrollTop > 0);
  host.emit('column-scroll', {
    columnId: target.dataset['column'],
    scrollTop,
  });
}

/** Turns a plain wheel into sideways scrolling, unless a list under it can still scroll. */
export function handleWheel(host: KanbanHost, event: WheelEvent): void {
  if (!host.wheelScrollHorizontal || event.shiftKey || !event.deltaY) return;
  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const target = event.target as HTMLElement;
  const board = target.closest<HTMLElement>('[part="board"]');
  if (!board) return;
  const canScroll = (element: HTMLElement): boolean =>
    event.deltaY > 0
      ? element.scrollTop + element.clientHeight < element.scrollHeight - 1
      : element.scrollTop > 0;
  const cell = target.closest<HTMLElement>('.war-kanban-cards');
  if ((cell && canScroll(cell)) || canScroll(board)) return;
  event.preventDefault();
  setScrollSource(board, 'wheel');
  board.scrollLeft += host.direction === 'rtl' ? -event.deltaY : event.deltaY;
}

/** Returns the first card in view of a scroller. */
function getTopCard(scroller: HTMLElement): HTMLElement | undefined {
  const top = scroller.getBoundingClientRect().top;
  return Array.from(
    scroller.querySelectorAll<HTMLElement>('[data-card-id]'),
  ).find((card) => card.getBoundingClientRect().bottom > top + 1);
}

/** Returns a function that brings the card now at the top back into view. */
export function getScrollRestore(root: ParentNode): (() => void) | undefined {
  const scrolled = Array.from(
    root.querySelectorAll<HTMLElement>('[part="board"], .war-kanban-cards'),
  ).find((element) => element.scrollTop > 0);
  const id = scrolled && getTopCard(scrolled)?.dataset['cardId'];
  if (!id) return undefined;
  return () => {
    const card = Array.from(
      root.querySelectorAll<HTMLElement>('[data-card-id]'),
    ).find((element) => element.dataset['cardId'] === id);
    card?.scrollIntoView?.({ block: 'start', inline: 'nearest' });
  };
}

/** Lets the keyboard reach a column list that scrolls on its own. */
function setScrollRegions(host: KanbanHost, board: HTMLElement): void {
  if (host.scrollMode !== 'column') return;
  for (const cell of board.querySelectorAll<HTMLElement>('.war-kanban-cards')) {
    const column = getLeafColumns(host).find(
      (item) => item.id === cell.dataset['column'],
    );
    if (cell.scrollHeight <= cell.clientHeight || !column) {
      cell.removeAttribute('tabindex');
      cell.removeAttribute('aria-label');
      continue;
    }
    cell.tabIndex = 0;
    cell.setAttribute(
      'aria-label',
      getBoardText(host)('kanbanColumnCards', { column: column.title }),
    );
  }
}

/** Stacks pinned columns from their edge, each after the ones before it. */
function setPinOffsets(board: HTMLElement): void {
  const gap = parseFloat(getComputedStyle(board).columnGap) || 0;
  for (const row of [board, ...board.querySelectorAll('.war-kanban-row')])
    for (const side of ['start', 'end']) {
      const columns = Array.from(
        row.querySelectorAll<HTMLElement>(`:scope > [data-pinned="${side}"]`),
      );
      if (side === 'end') columns.reverse();
      let offset = 0;
      for (const column of columns) {
        column.style.setProperty('--_kanban-pin-offset', `${offset}px`);
        offset += column.offsetWidth + gap;
      }
    }
}

/** Applies the layout numbers as custom properties and the scroll positions the columns ask for. */
export function setLayout(
  host: KanbanHost,
  applied: Map<string, number>,
): void {
  const board = host.renderRoot.querySelector<HTMLElement>('[part="board"]');
  if (!board) return;
  // A region allows no `aria-orientation`, so a vertical board is described.
  const note = host.renderRoot.querySelector('#war-kanban-orientation');
  if (note) board.setAttribute('aria-describedby', note.id);
  else board.removeAttribute('aria-describedby');
  const sizes = [
    ['--_kanban-sticky-offset', host.stickyOffset],
    ['--_kanban-min-body', host.columnMinBodyHeight],
    ['--war-kanban-collapsed-width', host.collapsedWidth],
  ] as const;
  for (const [name, size] of sizes)
    if (size === undefined) board.style.removeProperty(name);
    else board.style.setProperty(name, `${size}px`);
  for (const column of getLeafColumns(host)) {
    const top = column.scrollTop;
    if (top === undefined || applied.get(column.id) === top) continue;
    const cell = Array.from(
      board.querySelectorAll<HTMLElement>('.war-kanban-cards'),
    ).find((item) => item.dataset['column'] === column.id);
    if (!cell) continue;
    applied.set(column.id, top);
    cell.scrollTop = top;
  }
  setScrollRegions(host, board);
  if (host.columns.some((column) => getColumnPin(host, column)))
    setPinOffsets(board);
}

/** Moves the board to a distance from its start edge, marked as asked by code. */
export function setBoardScroll(element: unknown, value: number): void {
  const host = element as KanbanHost;
  const board = host.renderRoot.querySelector<HTMLElement>('[part="board"]');
  if (!board) return;
  setScrollSource(board);
  board.scrollLeft = host.direction === 'rtl' ? -value : value;
}
