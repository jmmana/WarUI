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

/** Moves a card to a place of its own column; an edge is announced, not moved. */
export function applyCardPlace(
  host: KanbanHost,
  cardId: string,
  index: number,
  reason?: 'menu',
): boolean {
  const place = getCardPlace(host, cardId);
  if (!place || !canMoveCards(host)) return false;
  const { card, stack, at } = place;
  const to = Math.max(0, Math.min(stack.length - 1, index));
  const columnId = getColumnId(host, card);
  const text = getBoardText(host);
  if (to === at) {
    const column = host.columns.find((item) => item.id === columnId);
    const values = { title: card.title, column: column?.title ?? columnId };
    setAnnouncement(host, text('kanbanAtEdge', values));
    return false;
  }
  const rest = stack.filter((item) => item !== card);
  const target = {
    columnId,
    laneId: host.swimlaneField ? getCardLane(host, card) : undefined,
    beforeId: rest[to]?.id ?? null,
  };
  if (!applyCardMove(host, [cardId], target, reason)) return false;
  const values = { title: card.title, position: to + 1, total: stack.length };
  setAnnouncement(host, text('kanbanPlaced', values));
  void focusCard(host, cardId);
  return true;
}
