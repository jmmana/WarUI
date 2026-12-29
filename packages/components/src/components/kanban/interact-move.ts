import { isCardLocked } from './interact-lock.js';
import { getPlacedColumnId } from './data-columns.js';
import { getLeafColumns } from './board-groups.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';
import { getStringField } from './board-fields.js';
import { getCardLane, getUniqueColumns } from './board-model.js';
import { getBoardUi, type DropTarget } from './board-state.js';
import { getBoardText } from './kanban-text.js';
import { applyOfferedChange, emitRejection } from './interact-commit.js';
import { setAnnouncement } from './interact-session.js';
import { isMoveBlocked } from './interact-block.js';
import { createChangeEntries } from './interact-changes.js';

/** Returns the column of a card. */
export function getColumnId(host: KanbanHost, card: KanbanCard): string {
  const value = getStringField(card, host.columnKeyField) ?? '';
  return getPlacedColumnId(host, value);
}

/** Returns a card moved to the column (and lane) of a drop target. */
function createPlacedCard(
  host: KanbanHost,
  card: KanbanCard,
  target: DropTarget,
): KanbanCard {
  const next: Record<string, unknown> = {
    ...card,
    [host.columnKeyField]: target.columnId,
  };
  if (
    host.swimlaneField &&
    target.laneId !== undefined &&
    getCardLane(host, card) !== target.laneId
  )
    next[host.swimlaneField] = target.laneId || null;
  return next as unknown as KanbanCard;
}

/** Returns the index in the card list where the dropped cards go. */
function getInsertIndex(
  host: KanbanHost,
  rest: readonly KanbanCard[],
  target: DropTarget,
): number {
  if (target.beforeId !== null) {
    const at = rest.findIndex((card) => card.id === target.beforeId);
    if (at >= 0) return at;
  }
  const isInCell = (card: KanbanCard): boolean =>
    getColumnId(host, card) === target.columnId &&
    (target.laneId === undefined || getCardLane(host, card) === target.laneId);
  for (let at = rest.length - 1; at >= 0; at -= 1)
    if (isInCell(rest[at]!)) return at + 1;
  return rest.length;
}

/** True when two card lists hold the same cards, in the same order, in the same places. */
function isSamePlacement(
  host: KanbanHost,
  before: readonly KanbanCard[],
  after: readonly KanbanCard[],
): boolean {
  return before.every((card, at) => {
    const next = after[at]!;
    return (
      card.id === next.id &&
      getColumnId(host, card) === getColumnId(host, next) &&
      getCardLane(host, card) === getCardLane(host, next)
    );
  });
}

/** True when a column with a blocking limit cannot take `added` more cards. */
export function isOverBlockingLimit(
  host: KanbanHost,
  column: KanbanColumn,
  added: number,
): boolean {
  if (host.wipMode !== 'block' || column.limit === undefined || !added)
    return false;
  const count = host.viewCards.filter(
    (card) => getColumnId(host, card) === column.id,
  ).length;
  return count + added > column.limit;
}

/** True, and reported, when a blocking limit does not allow `added` more cards in a column. */
export function isColumnFull(
  host: KanbanHost,
  columnId: string,
  added: number,
  moving: readonly KanbanCard[] = [],
): boolean {
  const column = getLeafColumns(host).find((item) => item.id === columnId);
  if (!column || !isOverBlockingLimit(host, column, added)) return false;
  emitRejection(
    host,
    'limit',
    getBoardText(host)('kanbanBlocked', {
      column: column.title,
      limit: column.limit!,
    }),
    {
      code: 'WIP_MAX',
      columnId,
      cardIds: moving.map((card) => card.id),
      fromColumnId: moving[0] && getColumnId(host, moving[0]),
      toColumnId: columnId,
    },
  );
  return true;
}

/** Announces where cards landed, and warns when the column is now over its limit. */
function emitMoveMessage(
  host: KanbanHost,
  moved: readonly KanbanCard[],
  columnId: string,
  index: number,
): void {
  const text = getBoardText(host);
  const column = getLeafColumns(host).find((item) => item.id === columnId)!;
  const message =
    moved.length > 1
      ? text('kanbanMovedMany', { count: moved.length, column: column.title })
      : text('kanbanMoved', {
          title: moved[0]!.title,
          column: column.title,
          position: index + 1,
        });
  const count = host.viewCards.filter(
    (card) => getColumnId(host, card) === columnId,
  ).length;
  const over = column.limit !== undefined && count > column.limit;
  setAnnouncement(
    host,
    over
      ? `${message} ${text('kanbanOverLimit', { column: column.title, limit: column.limit })}`
      : message,
  );
}

/** Says that the cards went to the end of a column that is collapsed. */
function emitCollapsedMessage(host: KanbanHost, columnId: string): void {
  const column = getLeafColumns(host).find((item) => item.id === columnId)!;
  setAnnouncement(
    host,
    getBoardText(host)('kanbanMovedCollapsed', { column: column.title }),
  );
}

/** Moves cards to a drop target; false when nothing moved or the move was refused. */
export function applyCardMove(
  host: KanbanHost,
  ids: readonly string[],
  target: DropTarget,
  reason?: 'menu',
): boolean {
  const moving = host.viewCards.filter(
    (card) => ids.includes(card.id) && !isCardLocked(host, card.id),
  );
  if (
    !moving.length ||
    !getLeafColumns(host).some((column) => column.id === target.columnId)
  )
    return false;
  const rest = host.viewCards.filter((card) => !moving.includes(card));
  const at = getInsertIndex(host, rest, target);
  const placed = moving.map((card) => createPlacedCard(host, card, target));
  const next = [...rest.slice(0, at), ...placed, ...rest.slice(at)];
  const movedIds = moving.map((card) => card.id);
  if (isSamePlacement(host, host.viewCards, next)) return false;
  if (isMoveBlocked(host, movedIds, target)) return false;
  const index = rest
    .slice(0, at)
    .filter((card) => getColumnId(host, card) === target.columnId).length;
  const detail = {
    cardIds: movedIds,
    fromColumnId: getColumnId(host, moving[0]!),
    toColumnId: target.columnId,
    ...(host.swimlaneField && { fromLaneId: getCardLane(host, moving[0]!) }),
    toLaneId: target.laneId,
    index,
    ...(reason && { reason }),
  };
  const change = { cards: createChangeEntries(host.viewCards, next, movedIds) };
  if (!applyOfferedChange(host, 'card-move', detail, () => change))
    return false;
  if (host.collapsedColumnIds?.includes(target.columnId))
    emitCollapsedMessage(host, target.columnId);
  else emitMoveMessage(host, moving, target.columnId, index);
  return true;
}

/** Moves a column to a position among the columns. */
export function applyColumnMove(
  host: KanbanHost,
  columnId: string,
  index: number,
): boolean {
  const columns = getUniqueColumns(host.columns);
  const from = columns.findIndex((column) => column.id === columnId);
  const to = Math.max(0, Math.min(columns.length - 1, index));
  if (from < 0 || from === to) return false;
  const locked = columns
    .slice(Math.min(from, to), Math.max(from, to) + 1)
    .find((column) => column.locked);
  if (locked)
    return emitRejection(
      host,
      'rejected',
      getBoardText(host)('kanbanLocked', { column: locked.title }),
      { code: 'LOCKED', columnId: locked.id },
    );
  const next: KanbanColumn[] = [...columns];
  const [column] = next.splice(from, 1);
  next.splice(to, 0, column!);
  const change = { columns: createChangeEntries(columns, next, [columnId]) };
  if (
    !applyOfferedChange(
      host,
      'column-move',
      { column, index: to },
      () => change,
    )
  )
    return false;
  setAnnouncement(
    host,
    getBoardText(host)('kanbanColumnMoved', {
      column: column!.title,
      position: to + 1,
      total: next.length,
    }),
  );
  return true;
}
