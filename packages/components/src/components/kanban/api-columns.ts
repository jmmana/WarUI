/** `addColumn`, `renameColumn`, `moveColumn`, `removeColumn` and `collapseColumn`. */
import {
  createApiError,
  emitAfter,
  getEventInit,
  handleOperation,
  type ApiContext,
} from './api-context.js';
import { handleBatch } from './api-batch.js';
import { handleMove } from './api-card-move.js';
import { setColumnCollapsed } from './column-actions.js';
import { applyOfferedChange } from './interact-commit.js';
import { createChangeEntries } from './interact-changes.js';
import { applyColumnMove, getColumnId } from './interact-move.js';
import type { KanbanActionResult } from './api-types.js';
import type { KanbanColumn } from './kanban-types.js';

/** Returns a column and its place; an unknown id is invalid input. */
function getColumn(
  context: ApiContext,
  id: string,
): { column: KanbanColumn; index: number } {
  const index = context.host.columns.findIndex((column) => column.id === id);
  if (index < 0) throw createApiError('INVALID_INPUT', `no column "${id}"`);
  return { column: context.host.columns[index]!, index };
}

/** Offers a column change to the board and returns the result. */
function handleColumnOffer(
  context: ApiContext,
  name: string,
  detail: object,
  next: readonly KanbanColumn[],
  columnId: string,
): KanbanActionResult | Promise<KanbanActionResult> {
  context.call.deferred = undefined;
  const change = {
    columns: createChangeEntries(context.host.columns, next, [columnId]),
  };
  const isDone = applyOfferedChange(context.host, name, detail, () => change);
  if (context.call.deferred) return context.call.deferred;
  return isDone
    ? { status: 'ok', columnId }
    : {
        status: 'cancelled',
        columnId,
        reason: context.call.reason || 'rejected',
      };
}

/** Adds a column. */
export function handleColumnAdd(
  context: ApiContext,
  column: KanbanColumn,
  index = context.host.columns.length,
): Promise<KanbanActionResult> {
  return handleOperation(context, {}, () => {
    const { columns } = context.host;
    if (columns.some((item) => item.id === column.id))
      throw createApiError('DUPLICATE_ID', `duplicate id "${column.id}"`);
    const next = [...columns];
    next.splice(index, 0, column);
    const detail = { column, index };
    return handleColumnOffer(context, 'column-add', detail, next, column.id);
  });
}

/** Renames a column. */
export function handleColumnRename(
  context: ApiContext,
  id: string,
  title: string,
): Promise<KanbanActionResult> {
  return handleOperation(context, {}, () => {
    const { column, index } = getColumn(context, id);
    if (column.title === title) return { status: 'noop', columnId: id };
    const item = { ...column, title };
    const next = context.host.columns.map((c) => (c === column ? item : c));
    const detail = { column: item, index };
    return handleColumnOffer(context, 'column-edit', detail, next, id);
  });
}

/** Moves a column. */
export function handleColumnMove(
  context: ApiContext,
  id: string,
  index: number,
): Promise<KanbanActionResult> {
  return handleOperation(context, {}, () => {
    const from = getColumn(context, id).index;
    if (!Number.isInteger(index) || index < 0)
      throw createApiError('INVALID_INPUT', `bad index ${index}`);
    if (Math.min(index, context.host.columns.length - 1) === from)
      return { status: 'noop', columnId: id, index };
    context.call.deferred = undefined;
    const isDone = applyColumnMove(context.host, id, index);
    if (context.call.deferred) return context.call.deferred;
    return isDone
      ? { status: 'ok', columnId: id, index }
      : {
          status: 'cancelled',
          columnId: id,
          reason: context.call.reason || 'rejected',
        };
  });
}

/** Removes a column; one with cards needs a column to take them. */
export function handleColumnRemove(
  context: ApiContext,
  id: string,
  options: { relocateTo?: string } = {},
): Promise<KanbanActionResult> {
  let result: KanbanActionResult = { status: 'ok', columnId: id };
  return handleBatch(context, async () => {
    const { host } = context;
    const { column, index } = getColumn(context, id);
    const cards = host.viewCards.filter((c) => getColumnId(host, c) === id);
    // `beforeColumnChange` may set `relocateTo`; the board event carries it.
    const detail = {
      column,
      index,
      relocateTo: options.relocateTo,
      isRemoval: true,
    };
    const next = host.columns.filter((item) => item !== column);
    const isAllowed = host.dispatchEvent(
      new CustomEvent('war-column-delete', { detail, cancelable: true }),
    );
    const { relocateTo } = detail;
    const isStuck = cards.length > 0 && (!relocateTo || relocateTo === id);
    if (!isAllowed || isStuck) {
      const reason = isAllowed ? 'not-empty' : context.call.reason || 'vetoed';
      result = { status: 'cancelled', columnId: id, reason };
      emitAfter(context, 'columnChangeCancelled', {
        changeKind: 'remove',
        column,
        reason,
      });
      return;
    }
    if (relocateTo) getColumn(context, relocateTo);
    for (const card of cards)
      await handleMove(context, card.id, { columnId: relocateTo! });
    const change = {
      columns: createChangeEntries(host.columns, next, [id]),
    };
    context.call.approved = true;
    applyOfferedChange(
      host,
      'column-delete',
      { column, index, relocateTo },
      () => change,
    );
    context.call.approved = false;
  }).then(() => result);
}

/** Collapses or expands a column. */
export function handleColumnCollapse(
  context: ApiContext,
  id: string,
  isCollapsed = true,
): Promise<KanbanActionResult> {
  return handleOperation(context, {}, () => {
    getColumn(context, id);
    const current = context.host.collapsedColumnIds ?? [];
    if (current.includes(id) === isCollapsed)
      return { status: 'noop', columnId: id };
    setColumnCollapsed(context.host, id, isCollapsed);
    const next = context.host.collapsedColumnIds ?? [];
    return next.includes(id) === isCollapsed
      ? { status: 'ok', columnId: id }
      : {
          status: 'cancelled',
          columnId: id,
          reason: context.call.reason || 'vetoed',
        };
  });
}

/** Turns the board's collapse event into the column events. */
export function createToggleBridge(context: ApiContext): void {
  const listener = (event: Event): void => {
    const { columnId, collapsed } = (
      event as CustomEvent<{ columnId: string; collapsed: boolean }>
    ).detail;
    const detail = Object.freeze({
      columnId,
      changeKind: collapsed ? 'collapse' : 'expand',
    });
    const init = getEventInit(context);
    const asked = context.emitter.emit('beforeColumnChange', detail, {
      ...init,
      cancelable: true,
    });
    if (asked.reason) {
      context.call.reason = asked.reason;
      event.preventDefault();
    }
    queueMicrotask(() => {
      if (!event.defaultPrevented && !context.call.silent)
        emitAfter(context, 'columnChanged', { ...detail }, init);
    });
  };
  context.board.addEventListener('war-column-toggle', listener);
  context.cleanups.push(() =>
    context.board.removeEventListener('war-column-toggle', listener),
  );
}
