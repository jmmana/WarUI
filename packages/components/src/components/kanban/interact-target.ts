import { getLeafColumns } from './board-groups.js';
import type { KanbanHost } from './kanban-host.js';
import { getBoardUi, type DropTarget } from './board-state.js';
import { getColumnId, isOverBlockingLimit } from './interact-move.js';

/** Returns the dragged cards with where they would land, for the drag events. */
function createDragDetail(host: KanbanHost, ids: readonly string[], target: DropTarget | undefined): object {
  const first = host.viewCards.find((card) => card.id === ids[0]);
  return {
    cardIds: ids,
    fromColumnId: first && getColumnId(host, first),
    toColumnId: target?.columnId,
    toLaneId: target?.laneId,
    beforeId: target?.beforeId,
  };
}

/** Tells the app that cards were picked up, by pointer or keyboard. */
export function emitDragStart(host: KanbanHost, ids: readonly string[]): void {
  host.emit('card-drag-start', createDragDetail(host, ids, undefined));
}

/** Stores where the dragged cards would land, marks a blocked column and tells the app. */
export function setDropTarget(host: KanbanHost, target: DropTarget | undefined): void {
  const ui = getBoardUi(host);
  const column = getLeafColumns(host).find((item) => item.id === target?.columnId);
  const entering = host.viewCards.filter(
    (card) => ui.dragIds.includes(card.id) && getColumnId(host, card) !== target?.columnId,
  ).length;
  if (target && column) target.isBlocked = isOverBlockingLimit(host, column, entering);
  ui.target = target;
  if (target) host.emit('card-drag-over', createDragDetail(host, ui.dragIds, target));
}

/** Tells the app that a drag or a keyboard move ended, dropped or cancelled. */
export function emitDragEnd(
  host: KanbanHost,
  ids: readonly string[],
  target: DropTarget | undefined,
  isDropped: boolean,
): void {
  host.emit('card-drag-end', { ...createDragDetail(host, ids, target), isDropped });
}
