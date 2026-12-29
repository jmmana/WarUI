import { apiHooks } from './api-hooks.js';
import { getDataText } from './data-text.js';
import {
  DiagramHistory,
  type DiagramHistoryCommand,
} from '@warlockcode/warui-core/diagram/history';
import { isColumnComputed, isColumnSetterFailing } from './data-accessors.js';
import { isSortLocked } from './data-query.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';
import { getBoardText } from './kanban-text.js';
import { getBoardUi } from './board-state.js';
import { setAnnouncement, getSession } from './interact-session.js';
import { applyEntries, type Entry } from './interact-changes.js';
import { handleAppAnswer } from './interact-settle.js';
import { applyBoardData as applyChange } from './data-binding.js';
import { canSave, handleSaveChange } from './data-save.js';

export interface Change {
  readonly cards?: readonly Entry<KanbanCard>[];
  readonly columns?: readonly Entry<KanbanColumn>[];
}

interface Command extends DiagramHistoryCommand {
  change: Change;
  /** Set when the app rejected the change: the history then steps over it. */
  dead: boolean;
}

/** Emits a cancelable event; returns the promises its listeners registered, or null when cancelled. */
function emitChange(
  host: KanbanHost,
  name: string,
  detail: object,
): PromiseLike<unknown>[] | null {
  const waits: PromiseLike<unknown>[] = [];
  Object.assign(detail, {
    waitUntil: (result: PromiseLike<unknown>) => waits.push(result),
  });
  return host.emit(name, detail, { cancelable: true }) ? waits : null;
}

/** Says that a change was refused and tells the app. */
export function emitRejection(
  host: KanbanHost,
  reason: 'limit' | 'rejected',
  message: string,
  detail: object = {},
): false {
  setAnnouncement(host, message);
  host.emit('change-rejected', { reason, ...detail });
  return false;
}

/** Builds the history of a board; undo and redo announce themselves to the app first. */
function createHistory(host: KanbanHost): DiagramHistory {
  const limit = host.keyboard?.historyLimit;
  return new DiagramHistory({
    ...(Number.isInteger(limit) && limit! > 0 ? { limit: limit! } : {}),
    onEvent: ({ kind, action, command }) => {
      const { change, dead } = command as Command;
      if (kind !== 'before' || action === 'execute' || dead) return true;
      const side = action === 'undo' ? 'before' : 'after';
      if (!canSave(host, change, side)) return false;
      const detail = {
        action,
        cards: applyEntries(host.viewCards, change.cards ?? [], side),
        columns: applyEntries(host.columns, change.columns ?? [], side),
      };
      const waits = emitChange(host, 'history-change', detail);
      if (waits) waits.push(...handleSaveChange(host, change, side));
      if (waits)
        handleAppAnswer(host, change, waits, () =>
          applyChange(host, change, action === 'undo' ? 'after' : 'before'),
        );
      return Boolean(waits);
    },
  });
}

/** Returns why a move may not happen, as a message key. */
function getMoveRefusal(
  host: KanbanHost,
  detail: object,
):
  | 'kanbanColumnBusy'
  | 'kanbanColumnReadOnly'
  | 'kanbanSortLocked'
  | 'kanbanRejected'
  | undefined {
  const { fromColumnId, toColumnId = '' } = detail as {
    fromColumnId?: string;
    toColumnId?: string;
  };
  if (host.columnState?.[toColumnId] === 'loading') return 'kanbanColumnBusy';
  if (fromColumnId !== toColumnId && isColumnComputed(host))
    return 'kanbanColumnReadOnly';
  const { cardId = '' } = detail as { cardId?: string };
  if (
    fromColumnId !== toColumnId &&
    isColumnSetterFailing(host, cardId, toColumnId)
  )
    return 'kanbanRejected';
  if (fromColumnId === toColumnId && isSortLocked(host))
    return 'kanbanSortLocked';
  if (host.onBeforeItemMove?.(detail as never) === false)
    return 'kanbanRejected';
  return undefined;
}

/** Offers a change to the app and, unless cancelled, applies it and records it for undo. */
export function applyOfferedChange(
  host: KanbanHost,
  name: string,
  detail: object,
  createChange: () => Change,
): boolean {
  // A change the adapter cannot store is refused before the app hears of it.
  if (host.readOnly || !canSave(host, createChange(), 'after')) return false;
  const refusal = name === 'card-move' && getMoveRefusal(host, detail);
  if (refusal) {
    const message =
      refusal === 'kanbanColumnReadOnly'
        ? getDataText(host, refusal)
        : getBoardText(host)(refusal);
    apiHooks.get(host)?.done(name, detail, null);
    return emitRejection(host, 'rejected', message, detail);
  }
  const waits = emitChange(host, name, detail);
  apiHooks
    .get(host)
    ?.done(name, detail, waits && [...waits], () =>
      applyOfferedChange(host, name, detail, createChange),
    );
  if (!waits) return false;
  const change = createChange();
  const command: Command = {
    change,
    dead: false,
    execute: () => void (command.dead || applyChange(host, change, 'after')),
    undo: () => void (command.dead || applyChange(host, change, 'before')),
  };
  const session = getSession(host);
  (session.history ??= createHistory(host)).execute(command);
  waits.push(...handleSaveChange(host, change, 'after'));
  handleAppAnswer(host, change, waits, () => {
    command.dead = true;
    applyChange(host, change, 'before');
  });
  return true;
}

/** True when the cards a step would move are still on the board. */
function hasCards(
  host: KanbanHost,
  change: Change,
  action: 'undo' | 'redo',
): boolean {
  const from = action === 'undo' ? 'after' : 'before';
  const ids = new Set(host.viewCards.map((card) => card.id));
  return (change.cards ?? []).every(
    (entry) => !entry[from] || ids.has(entry.id),
  );
}

/** Undoes or redoes one change, stepping over the rejected ones. */
export function applyHistoryStep(
  host: KanbanHost,
  action: 'undo' | 'redo',
): boolean {
  const history = getSession(host)?.history;
  if (!history || host.readOnly) return false;
  for (;;) {
    const before: number = history.list.filter((entry) => entry.applied).length;
    const index = action === 'undo' ? before - 1 : before;
    const command = (history as unknown as { entries: { command: Command }[] })
      .entries[index]?.command;
    const { pending } = getBoardUi(host);
    if (command?.change.cards?.some((entry) => pending.has(entry.id)))
      return false;
    if (command && !command.dead && !hasCards(host, command.change, action)) {
      // The entry can never apply: drop it, so the ones before stay reachable.
      command.dead = true;
      history[action]();
      setAnnouncement(host, getBoardText(host)('kanbanUndoGone'));
      return false;
    }
    if (!history[action]()) return false;
    if (!command?.dead) break;
  }
  setAnnouncement(
    host,
    getBoardText(host)(action === 'undo' ? 'kanbanUndone' : 'kanbanRedone'),
  );
  return true;
}
