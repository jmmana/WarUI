/** Actions a `before` handler keeps pending with `waitUntil`. */
import { emitAfter, getEventInit, type ApiContext } from './api-context.js';
import { createPayload, getCardIds, NAMES } from './api-changes.js';
import { getBoardUi } from './board-state.js';
import { applyCardDelete } from './interact-edit.js';
import { applyCardMove } from './interact-move.js';
import type { KanbanActionResult } from './api-types.js';

type Detail = Record<string, unknown>;

/** Marks the cards that wait for an answer as busy and locked. */
function setWaiting(
  context: ApiContext,
  ids: readonly string[],
  isWaiting: boolean,
): void {
  const { pending } = getBoardUi(context.host);
  for (const id of ids) {
    if (isWaiting) context.waiting.add(id);
    else context.waiting.delete(id);
    if (isWaiting) pending.add(id);
    else pending.delete(id);
  }
  context.host.requestUpdate();
  void context.host.updateComplete.then(() => {
    for (const card of context.host.renderRoot.querySelectorAll<HTMLElement>(
      '[data-card-id]',
    )) {
      if (!ids.includes(card.dataset['cardId']!)) continue;
      if (isWaiting) card.setAttribute('aria-busy', 'true');
      else card.removeAttribute('aria-busy');
    }
  });
}

/** Returns why the answers cancel an action, or an empty text when they grant it. */
async function getVerdict(
  waits: readonly PromiseLike<unknown>[],
  timeout: number | undefined,
): Promise<string> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<string>((resolve) => {
    if (timeout) timer = setTimeout(() => resolve('timeout'), timeout);
  });
  const answers = Promise.all(waits).then(
    (results) => (results.every(Boolean) ? '' : 'denied'),
    () => 'rejected',
  );
  try {
    return await Promise.race([answers, late]);
  } finally {
    clearTimeout(timer);
  }
}

/** Does a granted action, with the focus and messages the board gives it. */
function applyGranted(
  context: ApiContext,
  name: string,
  detail: Detail,
  retry: () => void,
): void {
  const { call, host } = context;
  call.approved = true;
  try {
    if (name === 'card-delete') applyCardDelete(host, getCardIds(detail));
    else if (name === 'card-move')
      applyCardMove(host, getCardIds(detail), {
        columnId: detail['toColumnId'] as string,
        laneId: detail['toLaneId'] as string | undefined,
        beforeId: detail['beforeId'] as string | null,
      });
    else retry();
  } finally {
    call.approved = false;
  }
}

/** Returns what puts focus back on the button, or card, that asked to delete. */
function createRefocus(
  context: ApiContext,
  name: string,
  ids: readonly string[],
): () => void {
  const root = context.host.renderRoot as ShadowRoot;
  const active = root.activeElement as HTMLElement | null;
  const isOnCard = active?.matches('[data-card-id]') ?? false;
  return () => {
    if (name !== 'card-delete') return;
    void context.host.updateComplete.then(() => {
      const card = Array.from(
        root.querySelectorAll<HTMLElement>('[data-card-id]'),
      ).find((item) => item.dataset['cardId'] === ids[0]);
      const button = card?.querySelector<HTMLElement>(
        '[data-action="delete-card"]',
      );
      (isOnCard ? card : (button ?? card))?.focus();
    });
  };
}

/** Keeps an action pending until the handlers' promises settle. */
export function handleWaits(
  context: ApiContext,
  name: string,
  detail: Detail,
  waits: readonly PromiseLike<unknown>[],
  retry: () => void,
): void {
  const ids = getCardIds(detail);
  const init = getEventInit(context);
  const isApi = context.call.depth > 0;
  const refocus = createRefocus(context, name, ids);
  setWaiting(context, ids, true);
  context.call.deferred = getVerdict(waits, context.options.vetoTimeout).then(
    (reason): KanbanActionResult => {
      if (context.isDestroyed)
        return { status: 'cancelled', reason: 'destroyed' };
      setWaiting(context, ids, false);
      if (reason) {
        emitAfter(
          context,
          NAMES[name]![2] || 'columnChangeCancelled',
          { ...createPayload(context, name, detail), reason },
          init,
        );
        if (!isApi) refocus();
        return { status: 'cancelled', reason };
      }
      if (isApi) context.call.depth += 1;
      applyGranted(context, name, detail, retry);
      if (isApi) context.call.depth -= 1;
      return { status: 'ok' };
    },
  );
}
