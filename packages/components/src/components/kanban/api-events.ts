/** The handler registry: order, deduplication, errors and reentrancy. */
import type {
  KanbanApiEvent,
  KanbanApiHandler,
  KanbanApiOnOptions,
  KanbanApiOrigin,
} from './api-types.js';

export const API_EVENTS = new Set(
  (
    'boardReady boardRendered boardDestroyed boardError ' +
    'beforeCardMove cardMoved cardMoveCancelled beforeCardAdd cardAdded ' +
    'cardAddCancelled beforeCardEdit cardEdited cardEditCancelled ' +
    'beforeCardDelete cardDeleted cardDeleteCancelled beforeSelectionChange ' +
    'selectionChanged beforeDragStart dragStart dragOver dragLeave dragEnd ' +
    'beforeColumnChange columnChanged columnChangeCancelled beforeLaneChange ' +
    'laneChanged laneExpanded laneCollapsed beforeRefresh refreshed ' +
    'refreshFailed stateRestored batchCommitted batchRolledBack focusChanged'
  ).split(' '),
);

const RANK = { high: 0, normal: 1, low: 2 } as const;
const MAX_DEPTH = 100;

interface Entry {
  readonly handler: KanbanApiHandler;
  readonly rank: number;
  readonly isOnce: boolean;
}

export interface Dispatched {
  readonly event: KanbanApiEvent;
  readonly reason: string;
  readonly waits: PromiseLike<unknown>[];
}

export interface EventInit {
  readonly origin: KanbanApiOrigin;
  readonly batchId: string | null;
  readonly cancelable?: boolean;
}

/** Creates the envelope; `record` receives the veto and the promises. */
function createEnvelope(
  type: string,
  detail: Record<string, unknown>,
  init: EventInit,
  record: { reason?: string; waits: PromiseLike<unknown>[]; isOpen: boolean },
): KanbanApiEvent {
  const cancelable = init.cancelable ?? false;
  return {
    type,
    timestamp: Date.now(),
    origin: init.origin,
    batchId: init.batchId,
    cancelable,
    detail,
    get defaultPrevented() {
      return record.reason !== undefined;
    },
    preventDefault(reason = 'vetoed') {
      if (cancelable && record.isOpen) record.reason ??= reason;
    },
    waitUntil(result) {
      if (cancelable && record.isOpen) record.waits.push(result);
    },
  };
}

export class ApiEmitter {
  private readonly handlers = new Map<string, Entry[]>();
  private readonly queue: (() => void)[] = [];
  private depth = 0;
  /** How many reentrant calls led to what runs now. */
  private chain = 0;

  constructor(private readonly isDevelopment: () => boolean) {}

  /** Adds a handler once, whatever the number of calls. */
  handleOn(
    type: string,
    handler: KanbanApiHandler,
    options: KanbanApiOnOptions = {},
    isOnce = false,
  ): void {
    if (!API_EVENTS.has(type) && this.isDevelopment())
      console.warn(`WarKanban: unknown event "${type}"`);
    const list = this.handlers.get(type) ?? [];
    if (list.some((entry) => entry.handler === handler)) return;
    const rank = RANK[options.priority ?? 'normal'];
    const next = [...list, { handler, rank, isOnce }];
    this.handlers.set(
      type,
      next.sort((a, b) => a.rank - b.rank),
    );
  }

  handleOff(type: string, handler: KanbanApiHandler): void {
    const list = this.handlers.get(type) ?? [];
    this.handlers.set(
      type,
      list.filter((entry) => entry.handler !== handler),
    );
  }

  handleClear(): void {
    this.handlers.clear();
    this.queue.length = 0;
  }

  /** Runs the handlers of one event now. */
  emit(
    type: string,
    detail: Record<string, unknown>,
    init: EventInit,
    chain = this.chain,
  ): Dispatched {
    const record = {
      reason: undefined as string | undefined,
      waits: [] as PromiseLike<unknown>[],
      isOpen: true,
    };
    const event = createEnvelope(type, detail, init, record);
    const before = this.chain;
    this.chain = chain;
    this.depth += 1;
    for (const entry of [...(this.handlers.get(type) ?? [])]) {
      if (entry.isOnce) this.handleOff(type, entry.handler);
      try {
        entry.handler(event);
      } catch (error) {
        this.handleError(type, error);
      }
    }
    this.depth -= 1;
    this.chain = before;
    record.isOpen = false;
    Object.freeze(event);
    if (!this.depth) this.handleQueue();
    return { event, reason: record.reason ?? '', waits: record.waits };
  }

  /** A handler that throws is reported; it vetoes nothing and stops nobody. */
  private handleError(type: string, error: unknown): void {
    if (type === 'boardError') return console.error(error);
    this.emit('boardError', Object.freeze({ event: type, error }), {
      origin: 'api',
      batchId: null,
    });
  }

  /** The reentrancy depth of the running call, to carry into later events. */
  getChain(): number {
    return this.chain;
  }

  /** Runs a call now, or after the current dispatch when a handler made it. */
  handleCall<T>(run: () => T | Promise<T>): Promise<T> {
    // Runs at once; what it throws rejects the promise.
    if (!this.depth) return new Promise<T>((resolve) => resolve(run()));
    const chain = this.chain + 1;
    if (chain > MAX_DEPTH)
      return Promise.reject(
        Object.assign(new Error('WarKanban: REENTRANCY_LIMIT'), {
          code: 'REENTRANCY_LIMIT',
        }),
      );
    return new Promise<T>((resolve, reject) => {
      this.queue.push(() => {
        const before = this.chain;
        this.chain = chain;
        try {
          resolve(run());
        } catch (error) {
          reject(error instanceof Error ? error : new Error(String(error)));
        }
        this.chain = before;
      });
    });
  }

  private handleQueue(): void {
    while (this.queue.length && !this.depth) this.queue.shift()!();
  }
}
