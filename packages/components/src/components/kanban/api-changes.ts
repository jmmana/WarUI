/** Turns the board's cancelable `war-*` events into `before`, after and cancelled events. */
import type { KanbanApiHook } from './api-hooks.js';
import { emitAfter, getEventInit, type ApiContext } from './api-context.js';
import { getCardLane } from './board-model.js';
import { getColumnId } from './interact-move.js';
import { handleWaits } from './api-waits.js';
import {
  getBlankReason,
  getOwnRefusal,
  handleRelocation,
} from './api-own-rules.js';
import { setAnnouncement } from './interact-session.js';
import { getDataText } from './data-text.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';

type Detail = Record<string, unknown>;

/** What a `before` event leaves for the answer of its change. */
interface ChangeMemory {
  /** An empty reason: the action waits. */
  readonly reasons: WeakMap<object, string>;
  readonly retries: WeakMap<object, () => void>;
}

export const NAMES: Record<string, readonly [string, string, string, string?]> =
  {
    'card-move': ['beforeCardMove', 'cardMoved', 'cardMoveCancelled'],
    'card-add': ['beforeCardAdd', 'cardAdded', 'cardAddCancelled'],
    'card-edit': ['beforeCardEdit', 'cardEdited', 'cardEditCancelled'],
    'card-delete': ['beforeCardDelete', 'cardDeleted', 'cardDeleteCancelled'],
    'column-add': [
      'beforeColumnChange',
      'columnChanged',
      'columnChangeCancelled',
      'add',
    ],
    'column-edit': [
      'beforeColumnChange',
      'columnChanged',
      'columnChangeCancelled',
      'rename',
    ],
    'column-move': [
      'beforeColumnChange',
      'columnChanged',
      'columnChangeCancelled',
      'move',
    ],
    'column-delete': [
      'beforeColumnChange',
      'columnChanged',
      'columnChangeCancelled',
      'remove',
    ],
  };

/** Returns the fields that changed, nested ones as `a.b`. */
export function computeChanges(
  from: Detail,
  to: Detail,
  path = '',
): Record<string, { from: unknown; to: unknown }> {
  const changes: Record<string, { from: unknown; to: unknown }> = {};
  for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
    const a = from[key];
    const b = to[key];
    if (Object.is(a, b)) continue;
    const isPlain = (value: unknown): boolean =>
      value?.constructor === Object || Array.isArray(value);
    if (isPlain(a) && isPlain(b))
      Object.assign(
        changes,
        computeChanges(a as Detail, b as Detail, `${path}${key}.`),
      );
    else changes[path + key] = { from: a, to: b };
  }
  return changes;
}

/** Returns what an event says about a change, without the board's internals. */
export function createPayload(
  context: ApiContext,
  name: string,
  detail: Detail,
): Detail {
  const payload: Detail = { ...detail };
  delete payload['waitUntil'];
  const [, , , changeKind] = NAMES[name]!;
  if (changeKind) payload['changeKind'] = changeKind;
  if (name === 'card-add') {
    const card = payload['card'] as KanbanCard;
    const isSame = (item: KanbanCard): boolean => item.id === card.id;
    const found = context.host.viewCards.find(isSame);
    if (found) {
      const columnId = getColumnId(context.host, found);
      payload['columnId'] = columnId;
      payload['index'] = context.host.viewCards
        .filter((item) => getColumnId(context.host, item) === columnId)
        .indexOf(found);
    }
  }
  if (name === 'card-edit')
    payload['changes'] = computeChanges(
      detail['previous'] as Detail,
      detail['card'] as Detail,
    );
  if (name === 'column-edit' || name === 'column-move') {
    const column = detail['column'] as KanbanColumn;
    const index = context.host.columns.findIndex((c) => c.id === column.id);
    const before = context.host.columns[index];
    payload['before'] = name === 'column-edit' ? before?.title : index;
    payload['after'] = name === 'column-edit' ? column.title : detail['index'];
  }
  return payload;
}

/** Returns the ids of the cards a change is about. */
export function getCardIds(detail: Detail): string[] {
  const cards = (detail['cards'] as KanbanCard[] | undefined) ?? [];
  const card = detail['card'] as KanbanCard | undefined;
  return (
    (detail['cardIds'] as string[] | undefined) ??
    (card ? [card.id] : cards.map((item) => item.id))
  );
}

/** Says why a move was refused. */
function emitCancelled(
  context: ApiContext,
  name: string,
  detail: Detail,
  reason: string,
): void {
  const [, , cancelled] = NAMES[name]!;
  context.call.reason = reason;
  emitAfter(context, cancelled, {
    ...createPayload(context, name, detail),
    reason,
  });
  if (name === 'card-move' || reason === 'not-empty')
    void context.host.updateComplete.then(() =>
      setAnnouncement(
        context.host,
        getDataText(context.host, 'kanbanMoveRefused', { reason }),
      ),
    );
}

/** Returns what a `before` event says: a writable draft and where cards are. */
function createQuestion(
  context: ApiContext,
  name: string,
  detail: Detail,
): Detail {
  const payload = createPayload(context, name, detail);
  if (name === 'card-add')
    payload['card'] = { ...(detail['card'] as KanbanCard) };
  if (name === 'card-move') {
    const [first] = getCardIds(detail);
    const card = context.host.viewCards.find((item) => item.id === first);
    if (card) {
      payload['fromColumnId'] = getColumnId(context.host, card);
      payload['fromLaneId'] = getCardLane(context.host, card);
    }
  }
  if (name === 'column-delete') payload['relocateTo'] = detail['relocateTo'];
  return payload;
}

/** Asks the handlers about a change; a veto cancels the board's event. */
function handleBefore(
  context: ApiContext,
  name: string,
  event: CustomEvent<Detail>,
  memory: ChangeMemory,
): void {
  if (context.call.approved) return;
  const { reasons, retries } = memory;
  const { detail } = event;
  const payload = createQuestion(context, name, detail);
  const asked = context.emitter.emit(
    NAMES[name]![0],
    getFrozen(name, payload),
    {
      ...getEventInit(context),
      cancelable: true,
    },
  );
  if (name === 'card-add') detail['card'] = payload['card'];
  if (name === 'column-delete') detail['relocateTo'] = payload['relocateTo'];
  const refusal =
    (event.defaultPrevented && 'vetoed') ||
    asked.reason ||
    getOwnRefusal(context, name, detail);
  if (refusal) {
    context.hasApiVeto = asked.reason !== '';
    reasons.set(detail, refusal);
    event.preventDefault();
  } else if (asked.waits.length) {
    reasons.set(detail, '');
    event.preventDefault();
    handleWaits(context, name, detail, asked.waits, () =>
      retries.get(detail)?.(),
    );
  } else if (
    name === 'column-delete' &&
    detail['relocateTo'] &&
    !detail['isRemoval']
  ) {
    reasons.set(detail, '');
    handleRelocation(context, event);
  }
}

/** Freezes a payload; the two fields a handler may set stay writable. */
function getFrozen(name: string, payload: Detail): Detail {
  const open =
    name === 'card-add' ? 'card' : name === 'column-delete' ? 'relocateTo' : '';
  if (!open) return Object.freeze(payload);
  for (const key of Object.keys(payload))
    if (key !== open) Object.defineProperty(payload, key, { writable: false });
  return Object.preventExtensions(payload);
}

/** Sends the after or cancelled event of a change the board offered. */
export function handleDone(
  context: ApiContext,
  name: string,
  detail: Detail,
  waits: readonly PromiseLike<unknown>[] | null,
  memory: ChangeMemory,
): void {
  if (!NAMES[name]) return;
  const { reasons } = memory;
  const reason = reasons.get(detail);
  // An empty reason: the action waits, and answers for itself.
  if (reason === '') return void reasons.delete(detail);
  if (!waits) return emitCancelled(context, name, detail, reason ?? 'rejected');
  if (context.call.silent) return;
  const init = getEventInit(context);
  const payload = createPayload(context, name, detail);
  const send = (): void => emitAfter(context, NAMES[name]![1], payload, init);
  if (!waits.length) return send();
  void Promise.all(waits).then(
    (results) =>
      results.includes(false)
        ? emitCancelled(context, name, detail, 'denied')
        : send(),
    () => emitCancelled(context, name, detail, 'rejected'),
  );
}

/** Listens to the board's cancelable events and returns the `done` hook. */
export function createChangeBridge(
  context: ApiContext,
): Pick<KanbanApiHook, 'done' | 'getReason' | 'getBlankReason'> {
  const memory: ChangeMemory = {
    reasons: new WeakMap(),
    retries: new WeakMap(),
  };
  for (const name of Object.keys(NAMES)) {
    const listener = (event: Event): void =>
      handleBefore(context, name, event as CustomEvent<Detail>, memory);
    context.board.addEventListener(`war-${name}`, listener);
    context.cleanups.push(() =>
      context.board.removeEventListener(`war-${name}`, listener),
    );
  }
  return {
    done: (name, detail, waits, retry) => {
      if (retry) memory.retries.set(detail, retry);
      handleDone(context, name, detail as Detail, waits, memory);
    },
    // 'vetoed' alone is a `war-*` listener of the app: 2.0.0 closes the editor.
    getReason: (detail) => {
      const reason = memory.reasons.get(detail);
      return reason === 'vetoed' && !context.hasApiVeto ? undefined : reason;
    },
    getBlankReason: (columnId) => getBlankReason(context, columnId),
  };
}
