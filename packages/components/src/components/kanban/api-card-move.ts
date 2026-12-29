/** `moveCard`. */
import {
  createApiError,
  emitAfter,
  handleOperation,
  type ApiContext,
} from './api-context.js';
import {
  applyForced,
  getCard,
  getCellCards,
  getPlace,
  getRefusal,
  setRemoteNotice,
} from './api-cards.js';
import { applyCardMove, getColumnId } from './interact-move.js';
import { getCardLane } from './board-model.js';
import { getLeafColumns } from './board-groups.js';
import type { KanbanActionResult, KanbanMoveOptions } from './api-types.js';
import type { KanbanCard } from './kanban-types.js';

/** Returns the card list with one card moved, and the card it goes before. */
function computeMove(
  context: ApiContext,
  card: KanbanCard,
  options: KanbanMoveOptions,
): { next: KanbanCard[]; beforeId: string | null; isSame: boolean } {
  const { host } = context;
  const from = getColumnId(host, card);
  const columnId = options.columnId ?? from;
  const current = getCellCards(context, from).indexOf(card);
  const rest = host.viewCards.filter((item) => item !== card);
  const cell = getCellCards(context, columnId, rest);
  const index = Math.min(options.index ?? cell.length, cell.length);
  const beforeId = cell[index]?.id ?? null;
  const moved: Record<string, unknown> = {
    ...card,
    [host.columnKeyField]: columnId,
  };
  if (host.swimlaneField && options.laneId !== undefined)
    moved[host.swimlaneField] = options.laneId || null;
  const last = cell.length ? rest.indexOf(cell.at(-1)!) + 1 : rest.length;
  const at = beforeId ? rest.indexOf(cell[index]!) : last;
  const next = [...rest];
  next.splice(at, 0, moved as unknown as KanbanCard);
  const isSameLane =
    options.laneId === undefined || getCardLane(host, card) === options.laneId;
  const isSame = columnId === from && index === current && isSameLane;
  return { next, beforeId, isSame };
}

/** Checks the input of a move; bad input rejects the call. */
function handleMoveInput(
  context: ApiContext,
  options: KanbanMoveOptions,
): void {
  const { index, columnId } = options;
  if (index !== undefined && !(Number.isInteger(index) && index >= 0))
    throw createApiError('INVALID_INPUT', `bad index ${index}`);
  const columns = getLeafColumns(context.host);
  if (columnId !== undefined && !columns.some((c) => c.id === columnId))
    throw createApiError('INVALID_INPUT', `no column "${columnId}"`);
}

/** Moves a card without any rule, and reports it unless silent. */
function applyForcedMove(
  context: ApiContext,
  card: KanbanCard,
  next: readonly KanbanCard[],
): void {
  const fromColumnId = getColumnId(context.host, card);
  applyForced(context, next, [card.id]);
  if (context.call.silent) return;
  const { columnId: toColumnId, index } = getPlace(context, card.id);
  emitAfter(context, 'cardMoved', {
    cardIds: [card.id],
    fromColumnId,
    toColumnId,
    index,
  });
}

/** Moves a card, under the board rules unless bypassed. */
export function handleMove(
  context: ApiContext,
  id: string,
  options: KanbanMoveOptions,
): Promise<KanbanActionResult> {
  return handleOperation(context, options, () => {
    const card = getCard(context, id);
    handleMoveInput(context, options);
    const { next, beforeId, isSame } = computeMove(context, card, options);
    if (isSame) return getPlace(context, id, 'noop');
    setRemoteNotice(context, id);
    if (options.bypassHooks) applyForcedMove(context, card, next);
    else {
      context.call.deferred = undefined;
      const isMoved = applyCardMove(context.host, [id], {
        columnId: options.columnId ?? getColumnId(context.host, card),
        laneId: options.laneId,
        beforeId,
      });
      if (context.call.deferred) return context.call.deferred;
      if (!isMoved) return getRefusal(context, id);
    }
    return getPlace(context, id);
  });
}
