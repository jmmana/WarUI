import {
  DiagramHistory,
  type DiagramHistoryCommand,
} from '@warlockcode/warui-core/diagram/history';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';
import { getBoardUi } from './board-state.js';
import { getBoardText } from './kanban-text.js';
import { setAnnouncement, getSession } from './interact-session.js';
import { applyEntries, type Entry } from './interact-changes.js';

export interface Change {
  readonly cards?: readonly Entry<KanbanCard>[];
  readonly columns?: readonly Entry<KanbanColumn>[];
}

interface Command extends DiagramHistoryCommand {
  change: Change;
  /** Set when the app rejected the change: the history then steps over it. */
  dead: boolean;
}

/** Writes one side of a change into the board data. */
function applyChange(
  host: KanbanHost,
  change: Change,
  side: 'before' | 'after',
): void {
  if (change.columns?.length)
    host.columns = applyEntries(host.columns, change.columns, side);
  if (change.cards?.length)
    host.cards = applyEntries(host.cards, change.cards, side);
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

/** Keeps the changed cards marked until the app answers, and runs `revert` when it says no. */
function handleAppAnswer(
  host: KanbanHost,
  change: Change,
  waits: readonly PromiseLike<unknown>[],
  revert: () => void,
): void {
  if (!waits.length) return;
  const { pending } = getBoardUi(host);
  const ids = change.cards?.map((entry) => entry.id) ?? [];
  ids.forEach((id) => pending.add(id));
  const settle = (rejected: boolean): void => {
    ids.forEach((id) => pending.delete(id));
    if (rejected) {
      revert();
      emitRejection(host, 'rejected', getBoardText(host)('kanbanRejected'));
    }
    host.requestUpdate();
  };
  void Promise.all(waits).then(
    (results) => settle(results.includes(false)),
    () => settle(true),
  );
}

/** Builds the history of a board; undo and redo announce themselves to the app first. */
function createHistory(host: KanbanHost): DiagramHistory {
  return new DiagramHistory({
    onEvent: ({ kind, action, command }) => {
      const { change, dead } = command as Command;
      if (kind !== 'before' || action === 'execute' || dead) return true;
      const side = action === 'undo' ? 'before' : 'after';
      const detail = {
        action,
        cards: applyEntries(host.cards, change.cards ?? [], side),
        columns: applyEntries(host.columns, change.columns ?? [], side),
      };
      const waits = emitChange(host, 'history-change', detail);
      if (waits)
        handleAppAnswer(host, change, waits, () =>
          applyChange(host, change, action === 'undo' ? 'after' : 'before'),
        );
      return Boolean(waits);
    },
  });
}

/** Offers a change to the app and, unless cancelled, applies it and records it for undo. */
export function applyOfferedChange(
  host: KanbanHost,
  name: string,
  detail: object,
  createChange: () => Change,
): boolean {
  if (host.readOnly) return false;
  const waits = emitChange(host, name, detail);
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
  handleAppAnswer(host, change, waits, () => {
    command.dead = true;
    applyChange(host, change, 'before');
  });
  return true;
}

/** Undoes or redoes one change, stepping over the rejected ones. */
export function applyHistoryStep(
  host: KanbanHost,
  action: 'undo' | 'redo',
): boolean {
  const history = getSession(host)?.history;
  if (!history || host.readOnly) return false;
  for (;;) {
    const before = history.list.filter((entry) => entry.applied).length;
    const index = action === 'undo' ? before - 1 : before;
    const command = (history as unknown as { entries: { command: Command }[] })
      .entries[index]?.command;
    if (!history[action]()) return false;
    if (!command?.dead) break;
  }
  setAnnouncement(
    host,
    getBoardText(host)(action === 'undo' ? 'kanbanUndone' : 'kanbanRedone'),
  );
  return true;
}
