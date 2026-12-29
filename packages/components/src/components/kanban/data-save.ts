import { getCardLane } from './board-model.js';
import { getRecordDetail } from './data-fields.js';
import { handleQueuedCall } from './data-temp.js';
import type { KanbanDataAdapter, KanbanMoveRequest } from './data-types.js';
import type { KanbanHost } from './kanban-host.js';
import type { Change } from './interact-commit.js';
import { applyEntries, type Entry } from './interact-changes.js';
import type { KanbanCard } from './kanban-types.js';

export type Side = 'before' | 'after';
type Channel = 'load' | 'save';

interface Call {
  readonly method: keyof KanbanDataAdapter;
  readonly params: unknown;
}

const controllers = new WeakMap<KanbanHost, Map<Channel, AbortController>>();

/** Returns the signal shared by the calls of one kind until they are aborted. */
export function getSignal(host: KanbanHost, channel: Channel): AbortSignal {
  let channels = controllers.get(host);
  if (!channels)
    controllers.set(host, (channels = new Map<Channel, AbortController>()));
  let controller = channels.get(channel);
  if (!controller) channels.set(channel, (controller = new AbortController()));
  return controller.signal;
}

/** Aborts the calls of one kind that have not answered. */
export function handleAbort(host: KanbanHost, channel: Channel): void {
  controllers.get(host)?.get(channel)?.abort();
  controllers.get(host)?.delete(channel);
}

/** Reports a call, then makes it; a plain value or a throw become a promise. */
export function handleAdapterCall(
  host: KanbanHost,
  method: keyof KanbanDataAdapter,
  params: unknown,
  signal: AbortSignal,
  requestKey?: string,
): Promise<unknown> {
  const adapter = host.dataAdapter!;
  const isItem = method === 'createItem' || method === 'updateItem';
  if (isItem && host.fieldMap)
    params = (getRecordDetail(host, { card: params }) as { card: unknown })
      .card;
  host.emit('adapter-call', { method, params });
  const run = Reflect.get(adapter, method) as (...args: unknown[]) => unknown;
  const args = method === 'loadColumns' ? [] : [params];
  return new Promise((resolve) =>
    resolve(
      run.call(adapter, ...args, {
        signal,
        ...(requestKey === undefined ? {} : { requestKey }),
      }),
    ),
  );
}

/** Returns the move of one card, or undefined when it stayed where it was. */
function getMove(
  host: KanbanHost,
  change: Change,
  side: Side,
  from: NonNullable<Entry<KanbanCard>['before']>,
  to: NonNullable<Entry<KanbanCard>['before']>,
): KanbanMoveRequest | undefined {
  const key = host.columnKeyField;
  const lane = host.swimlaneField;
  const isMoved =
    to.index !== from.index ||
    from.item[key] !== to.item[key] ||
    Boolean(lane && from.item[lane] !== to.item[lane]);
  if (!isMoved) return undefined;
  const toColumnId = String(to.item[key]);
  const column = applyEntries(host.viewCards, change.cards ?? [], side).filter(
    (card) => card[key] === toColumnId,
  );
  const isMapped = host.fieldMap?.order || host.orderMode === 'rank';
  const rank = to.item[host.fieldMap && isMapped ? 'order' : 'rank'];
  return {
    id: to.item.id,
    fromColumnId: String(from.item[key]),
    toColumnId,
    ...(lane ? { toLaneId: getCardLane(host, to.item) } : {}),
    index: column.findIndex((card) => card.id === to.item.id),
    ...(rank === undefined ? {} : { rank }),
  };
}

/** Lists the adapter calls that store one side of a change. */
function getCalls(host: KanbanHost, change: Change, side: Side): Call[] {
  const other = side === 'after' ? 'before' : 'after';
  return (change.cards ?? []).map((entry): Call => {
    const to = entry[side];
    const from = entry[other];
    if (!to) return { method: 'deleteItem', params: entry.id };
    if (!from) return { method: 'createItem', params: to.item };
    const move = getMove(host, change, side, from, to);
    return move
      ? { method: 'moveItem', params: move }
      : { method: 'updateItem', params: to.item };
  });
}

/** Tells whether the adapter, if any, has every method a change needs. */
export function canSave(host: KanbanHost, change: Change, side: Side): boolean {
  const adapter = host.dataAdapter;
  return (
    !adapter ||
    getCalls(host, change, side).every(
      (call) => typeof adapter[call.method] === 'function',
    )
  );
}

/** Stores a change through the adapter; an answer nobody waits for is ignored. */
export function handleSaveChange(
  host: KanbanHost,
  change: Change,
  side: Side,
): Promise<unknown>[] {
  if (!host.dataAdapter) return [];
  const signal = getSignal(host, 'save');
  const isStale = (): boolean => signal.aborted || !host.isConnected;
  return getCalls(host, change, side).map((call) =>
    handleQueuedCall(host, call.method, call.params, (params) =>
      handleAdapterCall(host, call.method, params, signal),
    ).then(
      (result) => (isStale() ? undefined : result),
      (error: unknown) => {
        if (!isStale()) throw error;
        return undefined;
      },
    ),
  );
}
