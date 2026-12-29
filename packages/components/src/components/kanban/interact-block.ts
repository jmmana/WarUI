import { apiHooks } from './api-hooks.js';
import { isColumnComputed } from './data-accessors.js';
import { getLeafColumns } from './board-groups.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanDrop } from './kanban-types.js';
import { getBoardUi, type DropTarget } from './board-state.js';
import {
  getColumnId,
  isColumnFull,
  isOverBlockingLimit,
} from './interact-move.js';
import { emitRejection } from './interact-commit.js';
import { setAnnouncement } from './interact-session.js';
import { getBoardText } from './kanban-text.js';

/** Why a move is refused. */
export interface MoveBlock {
  readonly code: 'WIP_MAX' | 'CAN_DROP';
  readonly message: string;
}

/** Asks `canDrop`; one that throws or answers later refuses the target. */
function getDropAnswer(
  host: KanbanHost,
  drop: KanbanDrop,
): boolean | string | undefined {
  const { development } = host.constructor as unknown as {
    development: boolean;
  };
  const reason = apiHooks.get(host)?.drop(drop);
  if (reason) return reason;
  try {
    const answer: unknown = host.canDrop?.(drop);
    if (!(answer instanceof Promise))
      return answer as boolean | string | undefined;
    answer.catch(() => undefined);
    if (development)
      console.warn('WarKanban: canDrop must answer at once, not a promise');
  } catch (error) {
    if (development) console.warn('WarKanban: canDrop threw', error);
  }
  return false;
}

/** Returns why the cards cannot land on a target, or nothing when they can. */
export function getMoveBlock(
  host: KanbanHost,
  ids: readonly string[],
  target: DropTarget,
): MoveBlock | undefined {
  const column = getLeafColumns(host).find(
    (item) => item.id === target.columnId,
  );
  if (!column) return undefined;
  const entering = host.viewCards.filter(
    (card) => ids.includes(card.id) && getColumnId(host, card) !== column.id,
  ).length;
  const text = getBoardText(host);
  const values = { column: column.title, limit: column.limit! };
  if (isOverBlockingLimit(host, column, entering))
    return { code: 'WIP_MAX', message: text('kanbanBlocked', values) };
  if (entering && isColumnComputed(host))
    return { code: 'CAN_DROP', message: text('kanbanRefused', values) };
  const answer = getDropAnswer(host, {
    cardIds: ids,
    toColumnId: column.id,
    toLaneId: target.laneId,
  });
  if (answer === undefined || answer === true) return undefined;
  const message = answer || text('kanbanRefused', values);
  return { code: 'CAN_DROP', message };
}

/** Says why the column refused and records it as a rejected change. */
function emitColumnRefusal(
  host: KanbanHost,
  ids: readonly string[],
  columnId: string,
  block: MoveBlock,
): void {
  const moving = host.viewCards.filter((card) => ids.includes(card.id));
  const entering = moving.filter(
    (card) => getColumnId(host, card) !== columnId,
  ).length;
  if (block.code === 'WIP_MAX') isColumnFull(host, columnId, entering, moving);
  else
    emitRejection(host, 'rejected', block.message, {
      code: block.code,
      columnId,
      cardIds: ids,
    });
}

/** True, and reported to the app and the user, when the target refuses the cards. */
export function isMoveBlocked(
  host: KanbanHost,
  ids: readonly string[],
  target: DropTarget,
): boolean {
  const block = getMoveBlock(host, ids, target);
  if (!block) return false;
  emitColumnRefusal(host, ids, target.columnId, block);
  const detail = {
    cardIds: ids,
    toColumnId: target.columnId,
    toLaneId: target.laneId,
    ...block,
  };
  host.emit('move-blocked', detail);
  return true;
}

/** Tells the user when no other column takes the lifted cards. */
export function handleAllBlocked(host: KanbanHost): void {
  const { dragIds } = getBoardUi(host);
  const from = host.viewCards.find((card) => card.id === dragIds[0]);
  const others = getLeafColumns(host).filter(
    (column) => from && column.id !== getColumnId(host, from),
  );
  const isBlocked = (columnId: string): boolean =>
    Boolean(
      getMoveBlock(host, dragIds, {
        columnId,
        laneId: undefined,
        beforeId: null,
      }),
    );
  if (others.length && others.every((column) => isBlocked(column.id)))
    setAnnouncement(host, getBoardText(host)('kanbanAllBlocked'));
}
