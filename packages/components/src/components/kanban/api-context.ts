/** State shared by the parts of the programmatic API of one board. */
import type { KanbanHost } from './kanban-host.js';
import type { WarKanban } from './war-kanban.js';
import { ApiEmitter } from './api-events.js';
import type {
  KanbanActionOptions,
  KanbanActionResult,
  KanbanApiOptions,
  KanbanApiOrigin,
} from './api-types.js';

export interface ApiCall {
  depth: number;
  silent: boolean;
  /** A waited veto was granted: run the action without asking again. */
  approved: boolean;
  reason: string;
  /** The outcome of an action left waiting by `waitUntil`. */
  deferred: Promise<KanbanActionResult> | undefined;
}

export interface ApiBatch {
  readonly id: string;
  readonly isDeferred: boolean;
  readonly isAtomic: boolean;
  readonly operations: Promise<KanbanActionResult>[];
  readonly events: (() => void)[];
}

export interface ApiContext {
  readonly board: WarKanban;
  readonly host: KanbanHost;
  readonly options: KanbanApiOptions;
  readonly emitter: ApiEmitter;
  readonly call: ApiCall;
  batch: ApiBatch | undefined;
  /** Lets the board draw again before a batch ends. */
  releaseRender: (() => void) | undefined;
  input: KanbanApiOrigin;
  /** The last refusal came from a handler of the API. */
  hasApiVeto: boolean;
  isReady: boolean;
  isDestroyed: boolean;
  readonly ready: Promise<void>;
  resolveReady: () => void;
  rejectReady: (error: Error) => void;
  /** Cards waiting for a `waitUntil` answer. */
  readonly waiting: Set<string>;
  readonly cleanups: (() => void)[];
}

/** Creates the state of the API of a board. */
export function createContext(
  board: WarKanban,
  options: KanbanApiOptions,
): ApiContext {
  let resolveReady!: () => void;
  let rejectReady!: (error: Error) => void;
  const ready = new Promise<void>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  ready.catch(() => undefined);
  return {
    board,
    host: board as unknown as KanbanHost,
    options,
    emitter: new ApiEmitter(
      () => (board.constructor as typeof WarKanban).development,
    ),
    call: {
      depth: 0,
      silent: false,
      approved: false,
      reason: '',
      deferred: undefined,
    },
    batch: undefined,
    releaseRender: undefined,
    input: 'pointer',
    hasApiVeto: false,
    isReady: false,
    isDestroyed: false,
    ready,
    resolveReady,
    rejectReady,
    waiting: new Set(),
    cleanups: [],
  };
}

/** Returns the error of a call the board cannot take. */
export function createApiError(code: string, message = code): Error {
  return Object.assign(new Error(`WarKanban: ${message}`), { code });
}

/** Returns what an event dispatched now says about its cause. */
export function getEventInit(context: ApiContext): {
  origin: KanbanApiOrigin;
  batchId: string | null;
} {
  return {
    origin: context.call.depth ? 'api' : context.input,
    batchId: context.batch?.id ?? null,
  };
}

/** Sends an after-event once the DOM shows the change. */
export function emitAfter(
  context: ApiContext,
  type: string,
  detail: Record<string, unknown>,
  init = getEventInit(context),
): void {
  const chain = context.emitter.getChain();
  const send = (): void => {
    if (!context.isDestroyed)
      context.emitter.emit(type, Object.freeze(detail), init, chain);
  };
  if (context.batch?.isDeferred || context.batch?.isAtomic)
    context.batch.events.push(send);
  else void context.host.updateComplete.then(send);
}

/**
 * Runs one API call: it waits for the board to be ready, then runs inside the
 * `api` origin with the options of this call only.
 */
export function handleApiCall<T>(
  context: ApiContext,
  options: KanbanActionOptions,
  run: () => T | Promise<T>,
): Promise<T> {
  if (context.isDestroyed)
    return Promise.reject(createApiError('BOARD_DESTROYED'));
  if (!context.isReady)
    return context.ready.then(() => handleApiCall(context, options, run));
  return context.emitter.handleCall(() => {
    const { call } = context;
    const before = { silent: call.silent, reason: call.reason };
    call.depth += 1;
    call.silent = options.silent ?? false;
    call.reason = '';
    try {
      return run();
    } finally {
      call.depth -= 1;
      Object.assign(call, before);
    }
  });
}

/** Returns the result of an operation, keeping it for the running batch. */
export function handleOperation(
  context: ApiContext,
  options: KanbanActionOptions,
  run: () => KanbanActionResult | Promise<KanbanActionResult>,
): Promise<KanbanActionResult> {
  const { batch } = context;
  const result = handleApiCall(context, options, run);
  batch?.operations.push(result);
  return result;
}
