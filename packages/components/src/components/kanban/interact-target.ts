import { apiHooks } from './api-hooks.js';
import type { KanbanHost } from './kanban-host.js';
import { getCardLane } from './board-model.js';
import { getBoardUi, type DropTarget } from './board-state.js';
import { getColumnId } from './interact-move.js';
import { getMoveBlock } from './interact-block.js';

/** Returns the position the cards would take in the target column. */
function getTargetIndex(
  host: KanbanHost,
  ids: readonly string[],
  target: DropTarget,
): number {
  const rest = host.viewCards.filter(
    (card) =>
      !ids.includes(card.id) &&
      getColumnId(host, card) === target.columnId &&
      (target.laneId === undefined ||
        getCardLane(host, card) === target.laneId),
  );
  const at = rest.findIndex((card) => card.id === target.beforeId);
  return at < 0 ? rest.length : at;
}

/** Returns the dragged cards with where they would land, for the drag events. */
function createDragDetail(
  host: KanbanHost,
  ids: readonly string[],
  target: DropTarget | undefined,
): object {
  const first = host.viewCards.find((card) => card.id === ids[0]);
  return {
    cardIds: ids,
    fromColumnId: first && getColumnId(host, first),
    toColumnId: target?.columnId,
    toLaneId: target?.laneId,
    beforeId: target?.beforeId,
    index: target && getTargetIndex(host, ids, target),
  };
}

/** Tells the app that cards were picked up, by pointer or keyboard. */
export function emitDragStart(host: KanbanHost, ids: readonly string[]): void {
  host.emit('card-drag-start', createDragDetail(host, ids, undefined));
}

/** Stores where the dragged cards would land, marks a blocked column and tells the app. */
export function setDropTarget(
  host: KanbanHost,
  target: DropTarget | undefined,
): void {
  const ui = getBoardUi(host);
  if (target)
    target.isBlocked = Boolean(getMoveBlock(host, ui.dragIds, target));
  ui.target = target;
  if (target)
    host.emit('card-drag-over', createDragDetail(host, ui.dragIds, target));
}

/** Tells the app that a drag or a keyboard move ended, dropped or cancelled. */
export function emitDragEnd(
  host: KanbanHost,
  ids: readonly string[],
  target: DropTarget | undefined,
  isDropped: boolean,
): void {
  apiHooks.get(host)?.dragEnd(ids, isDropped);
  host.emit('card-drag-end', {
    ...createDragDetail(host, ids, target),
    isDropped,
  });
}
