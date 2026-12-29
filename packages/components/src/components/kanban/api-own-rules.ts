/** What the API itself refuses or does around a change. */
import { getEventInit, type ApiContext } from './api-context.js';
import { getCardIds } from './api-changes.js';
import { handleColumnRemove } from './api-columns.js';
import { getColumnId } from './interact-move.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';

type Detail = Record<string, unknown>;

/** With `keepNonEmptyColumns`, a column with cards needs `relocateTo`. */
function getColumnRefusal(context: ApiContext, detail: Detail): string {
  const { host, options } = context;
  if (!options.keepNonEmptyColumns || detail['isRemoval']) return '';
  const { id } = detail['column'] as KanbanColumn;
  const hasCards = host.viewCards.some((c) => getColumnId(host, c) === id);
  const to = detail['relocateTo'];
  return hasCards && !(to && to !== id) ? 'not-empty' : '';
}

/** Cancels the button's delete and removes the column after moving its cards. */
export function handleRelocation(
  context: ApiContext,
  event: CustomEvent<Detail>,
): void {
  event.preventDefault();
  const { detail } = event;
  const { id } = detail['column'] as KanbanColumn;
  const relocateTo = detail['relocateTo'] as string;
  queueMicrotask(() => {
    context.call.approved = true;
    void handleColumnRemove(context, id, { relocateTo }).finally(
      () => (context.call.approved = false),
    );
  });
}

/** Returns why the board itself refuses a `before` event, if it does. */
export function getOwnRefusal(
  context: ApiContext,
  name: string,
  detail: Detail,
): string {
  if (getCardIds(detail).some((id) => context.waiting.has(id)))
    return 'pending';
  if (name === 'column-delete') return getColumnRefusal(context, detail);
  if (name !== 'card-add') return '';
  const { id } = detail['card'] as KanbanCard;
  return context.host.viewCards.some((card) => card.id === id)
    ? 'duplicate-id'
    : '';
}

/** Asks `beforeCardAdd` about a blank title; nothing is added either way. */
export function getBlankReason(
  context: ApiContext,
  columnId: string,
): string | undefined {
  const card = { id: '', title: '', [context.host.columnKeyField]: columnId };
  const { reason } = context.emitter.emit(
    'beforeCardAdd',
    { card, columnId, source: 'quickAdd' },
    { ...getEventInit(context), cancelable: true },
  );
  return reason || undefined;
}
