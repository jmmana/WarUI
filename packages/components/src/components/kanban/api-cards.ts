/** `moveCard`, `addCard`, `updateCard` and `removeCard`: the board's own rules apply. */
import {
  createApiError,
  emitAfter,
  handleOperation,
  type ApiContext,
} from './api-context.js';
import { computeChanges } from './api-changes.js';
import { applyBoardData } from './data-binding.js';
import { createChangeEntries } from './interact-changes.js';
import { applyOfferedChange } from './interact-commit.js';
import { applyCardDelete } from './interact-edit.js';
import { getColumnId } from './interact-move.js';
import { setSelection } from './interact-selection.js';
import { setAnnouncement } from './interact-session.js';
import { getLeafColumns } from './board-groups.js';
import { getDataText } from './data-text.js';
import { getBoardText } from './kanban-text.js';
import type {
  KanbanActionOptions,
  KanbanActionResult,
  KanbanAddOptions,
} from './api-types.js';
import type { KanbanCard } from './kanban-types.js';

let created = 0;

/** Returns a card of the board; an unknown id is invalid input. */
export function getCard(context: ApiContext, id: string): KanbanCard {
  const card = context.host.viewCards.find((item) => item.id === id);
  if (!card) throw createApiError('INVALID_INPUT', `no card "${id}"`);
  return card;
}

/** Returns the cards of one column, in order. */
export function getCellCards(
  context: ApiContext,
  columnId: string,
  cards = context.host.viewCards,
): KanbanCard[] {
  return cards.filter((card) => getColumnId(context.host, card) === columnId);
}

/** Returns where a card is now, as an action result. */
export function getPlace(
  context: ApiContext,
  id: string,
  status: KanbanActionResult['status'] = 'ok',
): KanbanActionResult {
  const card = context.host.viewCards.find((item) => item.id === id)!;
  const columnId = getColumnId(context.host, card);
  const index = getCellCards(context, columnId).indexOf(card);
  return { status, cardId: id, columnId, index };
}

/** Returns why the board did not apply an API change. */
export function getRefusal(
  context: ApiContext,
  id: string,
): KanbanActionResult {
  const { reason } = context.call;
  return {
    status: 'cancelled',
    cardId: id,
    reason: context.host.readOnly ? 'read-only' : reason || 'rejected',
  };
}

/** Says an API change to screen readers, when the app asked for that. */
function setApiAnnouncement(context: ApiContext, message: string): void {
  if (context.options.announceApiChanges)
    setAnnouncement(context.host, message);
}

/** Changes the data with no `before` event, rule or app veto. */
export function applyForced(
  context: ApiContext,
  next: readonly KanbanCard[],
  ids: readonly string[],
): void {
  const change = {
    cards: createChangeEntries(context.host.viewCards, next, ids),
  };
  applyBoardData(context.host, change, 'after');
}

/** Says politely that the card under the user's focus changed from outside. */
export function setRemoteNotice(context: ApiContext, id: string): void {
  const active = (context.host.renderRoot as ShadowRoot)
    .activeElement as HTMLElement | null;
  if (!context.call.silent || active?.dataset['cardId'] !== id) return;
  void context.host.updateComplete.then(() =>
    setAnnouncement(
      context.host,
      getDataText(context.host, 'kanbanUpdatedRemotely'),
    ),
  );
}

/** Offers a change to the board and turns the answer into a result. */
function handleOffer(
  context: ApiContext,
  name: string,
  id: string,
  detail: object,
  next: readonly KanbanCard[],
): KanbanActionResult | Promise<KanbanActionResult> {
  context.call.deferred = undefined;
  const change = {
    cards: createChangeEntries(context.host.viewCards, next, [id]),
  };
  // `card-add` reads the card again: a handler may have replaced or edited it.
  const create =
    name === 'card-add'
      ? () => {
          const { card } = detail as { card: KanbanCard };
          const at = next.findIndex((item) => item.id === id);
          const list = [...context.host.viewCards];
          list.splice(at, 0, card);
          return {
            cards: createChangeEntries(context.host.viewCards, list, [card.id]),
          };
        }
      : () => change;
  const isDone = applyOfferedChange(context.host, name, detail, create);
  if (context.call.deferred) return context.call.deferred;
  if (!isDone) return getRefusal(context, id);
  const added = (detail as { card?: KanbanCard }).card;
  return getPlace(context, name === 'card-add' ? added!.id : id);
}

/** Adds a card, under the board rules unless bypassed. */
export function handleAdd(
  context: ApiContext,
  draft: Partial<KanbanCard>,
  options: KanbanAddOptions = {},
): Promise<KanbanActionResult> {
  return handleOperation(context, options, () => {
    const { host } = context;
    created += 1;
    const record = draft as Record<string, unknown>;
    const columnId = String(
      record[host.columnKeyField] ?? getLeafColumns(host)[0]?.id ?? '',
    );
    const card = {
      title: '',
      id: `api-card-${Date.now().toString(36)}-${created}`,
      ...draft,
      [host.columnKeyField]: columnId,
    } as KanbanCard;
    if (host.viewCards.some((item) => item.id === card.id))
      throw createApiError('DUPLICATE_ID', `duplicate id "${card.id}"`);
    const first = getCellCards(context, columnId)[0];
    const next = [...host.viewCards];
    const at =
      options.position === 'top' && first ? next.indexOf(first) : next.length;
    next.splice(at, 0, card);
    if (options.bypassHooks) {
      applyForced(context, next, [card.id]);
      if (!context.call.silent)
        emitAfter(context, 'cardAdded', {
          card,
          columnId,
          index: getPlace(context, card.id).index,
        });
      return getPlace(context, card.id);
    }
    const detail = { card, columnId, source: 'api' };
    const result = handleOffer(context, 'card-add', card.id, detail, next);
    setApiAnnouncement(
      context,
      getBoardText(host)('kanbanAdded', { title: card.title }),
    );
    return result;
  });
}

/** Changes fields of a card. */
export function handleUpdate(
  context: ApiContext,
  id: string,
  patch: Record<string, unknown>,
  options: KanbanActionOptions = {},
): Promise<KanbanActionResult> {
  return handleOperation(context, options, () => {
    const previous = getCard(context, id);
    const card = { ...previous, ...patch, id } as KanbanCard;
    const changes = computeChanges(
      previous as unknown as Record<string, unknown>,
      card as unknown as Record<string, unknown>,
    );
    if (!Object.keys(changes).length) return getPlace(context, id, 'noop');
    const next = context.host.viewCards.map((item) =>
      item === previous ? card : item,
    );
    setRemoteNotice(context, id);
    if (!options.bypassHooks)
      return handleOffer(context, 'card-edit', id, { card, previous }, next);
    applyForced(context, next, [id]);
    if (!context.call.silent)
      emitAfter(context, 'cardEdited', { card, previous, changes });
    return getPlace(context, id);
  });
}

/** Removes a card. */
export function handleRemove(
  context: ApiContext,
  id: string,
  options: KanbanActionOptions = {},
): Promise<KanbanActionResult> {
  return handleOperation(context, options, () => {
    const card = getCard(context, id);
    const place = getPlace(context, id);
    const { host } = context;
    if (options.bypassHooks) {
      applyForced(
        context,
        host.viewCards.filter((item) => item !== card),
        [id],
      );
      if (host.selectedIds?.includes(id))
        setSelection(
          host,
          host.selectedIds.filter((item) => item !== id),
        );
      if (!context.call.silent)
        emitAfter(context, 'cardDeleted', { cards: [card] });
      return place;
    }
    context.call.deferred = undefined;
    applyCardDelete(host, [id]);
    if (context.call.deferred) return context.call.deferred;
    const isThere = host.viewCards.some((item) => item.id === id);
    return isThere ? getRefusal(context, id) : place;
  });
}
