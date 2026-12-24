import { isVertical } from './board-axis.js';
import type { KanbanHost } from './kanban-host.js';
import { createBoardModel } from './board-model.js';
import type { DropTarget } from './board-state.js';

const REACH = 64;

/** Returns how far a point is from a rectangle. */
function getDistance(rect: DOMRect, x: number, y: number): number {
  return Math.hypot(
    Math.max(rect.left - x, 0, x - rect.right),
    Math.max(rect.top - y, 0, y - rect.bottom),
  );
}

/** True when the point is on the board or close to it. */
function isNearBoard(host: KanbanHost, x: number, y: number): boolean {
  const board = host.renderRoot.querySelector('[part="board"]');
  return (
    Boolean(board) && getDistance(board!.getBoundingClientRect(), x, y) <= REACH
  );
}

/** Returns the card before which a drop lands in a cell, given the pointer height. */
function getBeforeId(
  host: KanbanHost,
  cell: HTMLElement,
  x: number,
  y: number,
): string | null {
  const cards = Array.from(
    cell.querySelectorAll<HTMLElement>(':scope > [data-card-id]'),
  );
  for (const card of cards) {
    if (card.hasAttribute('data-dragged')) continue;
    const rect = card.getBoundingClientRect();
    const isBefore = isVertical(host)
      ? (host.direction === 'rtl') !== x < rect.left + rect.width / 2
      : y < rect.top + rect.height / 2;
    if (isBefore) return card.dataset['cardId']!;
  }
  if (!cell.hasAttribute('data-virtual')) return null;
  const all = createBoardModel(host).cells.get(cell.dataset['cell']!) ?? [];
  const last = all.findIndex(
    (card) => card.id === cards.at(-1)?.dataset['cardId'],
  );
  return all[last + 1]?.id ?? null;
}

/** Returns where dragged cards would land for a pointer position. */
export function getDropTarget(
  host: KanbanHost,
  x: number,
  y: number,
): DropTarget | undefined {
  if (!isNearBoard(host, x, y)) return undefined;
  let column: HTMLElement | undefined;
  let best = Infinity;
  for (const item of host.renderRoot.querySelectorAll<HTMLElement>(
    '.war-kanban-column',
  )) {
    if (!item.offsetParent && !item.getClientRects().length) continue;
    const distance = getDistance(item.getBoundingClientRect(), x, y);
    if (distance < best) [column, best] = [item, distance];
  }
  if (!column) return undefined;
  const cell = column.querySelector<HTMLElement>('[data-cell]');
  return {
    columnId: column.dataset['columnId']!,
    laneId: cell?.dataset['lane'],
    beforeId: cell ? getBeforeId(host, cell, x, y) : null,
  };
}

/** Returns the position a dragged column would take, or undefined away from the board. */
export function getColumnIndex(
  host: KanbanHost,
  columnId: string,
  x: number,
  y: number,
): number | undefined {
  if (!isNearBoard(host, x, y)) return undefined;
  const row =
    host.renderRoot.querySelector('.war-kanban-row') ??
    host.renderRoot.querySelector('[part="board"]')!;
  const others = Array.from(
    row.querySelectorAll<HTMLElement>(':scope > .war-kanban-column'),
  ).filter((column) => column.dataset['columnId'] !== columnId);
  const rtl = host.direction === 'rtl';
  return others.filter((column) => {
    const rect = column.getBoundingClientRect();
    if (isVertical(host)) return y > rect.top + rect.height / 2;
    const middle = rect.left + rect.width / 2;
    return rtl ? x < middle : x > middle;
  }).length;
}
