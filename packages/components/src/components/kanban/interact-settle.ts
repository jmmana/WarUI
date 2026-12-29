import { getDataText } from './data-text.js';
import { getLeafColumns } from './board-groups.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard } from './kanban-types.js';
import { getBoardUi } from './board-state.js';
import { applySavedCard } from './interact-reconcile.js';
import { getViews } from './data-fields.js';
import { getBoardText } from './kanban-text.js';
import { focusCard } from './interact-focus.js';
import { getSession, setAnnouncement } from './interact-session.js';
import type { Change } from './interact-commit.js';
import type { Entry } from './interact-changes.js';

/** Returns the column title of a card as it is drawn now. */
function getColumnTitle(host: KanbanHost, card: KanbanCard): string {
  const id = card[host.columnKeyField];
  return (
    getLeafColumns(host).find((column) => column.id === id)?.title ?? String(id)
  );
}

/** Returns the moved card of a change, the one that went to another column. */
function getMovedEntry(
  host: KanbanHost,
  change: Change,
): Entry<KanbanCard> | undefined {
  const field = host.columnKeyField;
  return change.cards?.find(
    (entry) =>
      entry.before &&
      entry.after &&
      entry.before.item[field] !== entry.after.item[field],
  );
}

/** Puts the records the app answered with in place of the optimistic ones. */
function applyServerCards(
  host: KanbanHost,
  change: Change,
  results: readonly unknown[],
): void {
  for (const card of getViews(host, results.flat())) {
    // A created card may come back with the id the server gave it.
    const [first] = change.cards ?? [];
    const isCreated = change.cards?.length === 1 && !first!.before;
    const entry =
      change.cards?.find((item) => item.id === card?.id) ??
      (isCreated && typeof card?.id === 'string' ? first : undefined);
    if (!card || !entry?.after) continue;
    const { id } = entry;
    const field = host.columnKeyField;
    const isElsewhere = card[field] !== entry.after.item[field];
    // Redo must restore what the server kept.
    Object.assign(entry.after, { item: card });
    Object.assign(entry, { id: card.id });
    applySavedCard(host, id, card);
    if (!isElsewhere) continue;
    const column = getColumnTitle(host, card);
    setAnnouncement(
      host,
      getBoardText(host)('kanbanServerMoved', { title: card.title, column }),
    );
  }
}

/** Returns the words to read out for a refusal: a text the app rejected with, or the timeout. */
function getReason(error: unknown): string {
  if (typeof error === 'string') return error;
  return (error as Error | undefined)?.name === 'TimeoutError'
    ? (error as Error).message
    : '';
}

/** Returns what to read out about a change that was undone. */
function getRefusalMessage(host: KanbanHost, change: Change): string {
  const text = getBoardText(host);
  const moved = getMovedEntry(host, change)?.before?.item;
  if (moved)
    return text('kanbanMoveFailed', {
      title: moved.title,
      column: getColumnTitle(host, moved),
    });
  const [first] = change.cards ?? [];
  return first && !first.before
    ? getDataText(host, 'kanbanCreateFailed', {
        title: first.after!.item.title,
      })
    : text('kanbanRejected');
}

/** Tells whether the app asked to show this change as not yet confirmed. */
function isAwaited(host: KanbanHost, change: Change): boolean {
  const option = host.optimistic;
  if (option === undefined || option === true) return false;
  if (option === false) return true;
  const [first] = change.cards ?? [];
  if (!first) return false;
  const kind = !first.before
    ? 'create'
    : getMovedEntry(host, change)
      ? 'move'
      : 'update';
  return option[kind] === false;
}

/** Dims the cards that wait for the server, or restores them. */
function setGhosts(
  host: KanbanHost,
  ids: readonly string[],
  opacity: string,
): void {
  void host.updateComplete.then(() => {
    for (const card of host.renderRoot.querySelectorAll<HTMLElement>(
      '[data-card-id]',
    ))
      if (ids.includes(card.dataset['cardId']!)) card.style.opacity = opacity;
  });
}

/** Undoes a refused change, says so assertively and keeps focus on the card. */
function handleRefusal(
  host: KanbanHost,
  change: Change,
  error: unknown,
  revert: () => void,
): void {
  const root = host.renderRoot as ShadowRoot;
  const focused = (root.activeElement as HTMLElement | null)?.dataset['cardId'];
  revert();
  const message = getRefusalMessage(host, change);
  const reason = getReason(error);
  getSession(host).alert.announce(reason ? `${message}. ${reason}` : message);
  host.emit('change-rejected', { reason: 'rejected' });
  const restoredState = { cards: host.viewCards, columns: host.columns };
  host.onMutationError?.({ change, error });
  host.onRollback?.({ change, error, restoredState });
  host.emit('change-rollback', { change, error, restoredState });
  if (focused && change.cards?.some((entry) => entry.id === focused))
    void focusCard(host, focused);
}

/** Returns the answers, or fails after `moveTimeout` milliseconds. */
function getAnswers(
  host: KanbanHost,
  change: Change,
  waits: readonly PromiseLike<unknown>[],
): Promise<unknown[]> {
  const all = Promise.all(waits);
  const limit = host.moveTimeout;
  if (!limit) return all;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      host.emit('move-timeout', { change });
      const text = getBoardText(host)('kanbanTimeout');
      reject(new DOMException(text, 'TimeoutError'));
    }, limit);
    void all.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

/** Keeps the changed cards marked until the app answers, then confirms or rolls back. */
export function handleAppAnswer(
  host: KanbanHost,
  change: Change,
  waits: readonly PromiseLike<unknown>[],
  revert: () => void,
): void {
  if (!waits.length) return;
  const { pending } = getBoardUi(host);
  const ids = change.cards?.map((entry) => entry.id) ?? [];
  ids.forEach((id) => pending.add(id));
  const isGhost = isAwaited(host, change);
  if (isGhost) setGhosts(host, ids, '0.5');
  const settle = (answer: () => void): void => {
    ids.forEach((id) => pending.delete(id));
    answer();
    if (isGhost) setGhosts(host, ids, '');
    host.requestUpdate();
  };
  void getAnswers(host, change, waits).then(
    (results) =>
      settle(() =>
        results.includes(false)
          ? handleRefusal(host, change, undefined, revert)
          : applyServerCards(host, change, results),
      ),
    (error: unknown) =>
      settle(() => handleRefusal(host, change, error, revert)),
  );
}
