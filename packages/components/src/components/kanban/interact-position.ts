import type { KanbanHost } from './kanban-host.js';
import { canChange } from './data-access.js';
import { getCardLane } from './board-model.js';
import { applyCardMove, getColumnId } from './interact-move.js';
import { setAnnouncement } from './interact-session.js';
import { focusCard } from './interact-focus.js';
import { getBoardText } from './kanban-text.js';
import type { KanbanCard } from './kanban-types.js';

/** A card with the cards of its column and lane, in order. */
export interface CardPlace {
  readonly card: KanbanCard;
  readonly stack: readonly KanbanCard[];
  readonly at: number;
}

/** True when the user may move cards. */
export function canMoveCards(host: KanbanHost): boolean {
  return Boolean(host.reorderable && !host.readOnly && canChange(host, 'move'));
}

/** Returns where a card stands, or nothing when it is gone. */
export function getCardPlace(
  host: KanbanHost,
  cardId: string,
): CardPlace | undefined {
  const card = host.viewCards.find((item) => item.id === cardId);
  if (!card) return undefined;
  const stack = host.viewCards.filter(
    (item) =>
      getColumnId(host, item) === getColumnId(host, card) &&
      getCardLane(host, item) === getCardLane(host, card),
  );
  return { card, stack, at: stack.indexOf(card) };
}

/** How many places a column offers to a card: its own, or one more. */
export function getPlaceCount(
  host: KanbanHost,
  place: CardPlace,
  columnId: string,
): number {
  if (columnId === getColumnId(host, place.card)) return place.stack.length;
  const laneId = getCardLane(host, place.card);
  const others = host.viewCards.filter(
    (item) =>
      getColumnId(host, item) === columnId &&
      getCardLane(host, item) === laneId,
  );
  return others.length + 1;
}

/**
 * Moves a card to a place, by default of its own column; an edge is announced,
 * not moved.
 */
export function applyCardPlace(
  host: KanbanHost,
  cardId: string,
  index: number,
  reason?: 'menu',
  to?: string,
): boolean {
  const place = getCardPlace(host, cardId);
  if (!place || !canMoveCards(host)) return false;
  const { card, at } = place;
  const columnId = to ?? getColumnId(host, card);
  const total = getPlaceCount(host, place, columnId);
  const next = Math.max(0, Math.min(total - 1, index));
  const isSame = columnId === getColumnId(host, card);
  const text = getBoardText(host);
  const column = host.columns.find((item) => item.id === columnId);
  if (isSame && next === at) {
    const values = { title: card.title, column: column?.title ?? columnId };
    setAnnouncement(host, text('kanbanAtEdge', values));
    return false;
  }
  const laneId = getCardLane(host, card);
  const rest = host.viewCards.filter(
    (item) =>
      item !== card &&
      getColumnId(host, item) === columnId &&
      getCardLane(host, item) === laneId,
  );
  const target = {
    columnId,
    laneId: host.swimlaneField ? laneId : undefined,
    beforeId: rest[next]?.id ?? null,
  };
  if (!applyCardMove(host, [cardId], target, reason)) return false;
  const values = { title: card.title, position: next + 1, total };
  setAnnouncement(host, text('kanbanPlaced', values));
  void focusCard(host, cardId);
  return true;
}
