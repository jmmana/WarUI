import { GridConfigError } from './create-grid.js';
import type {
  RowDataTransaction,
  RowNodeTransaction,
  RowTransactions,
} from './row-transactions.js';

export interface PerformanceStats {
  /** Transactions handed to applyTransactionAsync. */
  readonly transactionsQueued: number;
  /** Batches applied (each is one grid render). */
  readonly batchesApplied: number;
  /** Rows added, updated and removed across all batches. */
  readonly rowsChanged: number;
  /** Pending row changes dropped because `maxPendingRows` was exceeded. */
  readonly droppedRows: number;
  /** Row changes currently waiting. */
  readonly pendingRows: number;
  /** Duration of the last and the slowest batch, and the mean, in milliseconds. */
  readonly lastBatchMs: number;
  readonly maxBatchMs: number;
  readonly meanBatchMs: number;
  /** Batches that were postponed because the page was hidden. */
  readonly deferredWhileHidden: number;
}

export interface AsyncTransactionsOptions<TRow extends object> {
  readonly transactions: RowTransactions<TRow>;
  readonly getRowId: (row: TRow, index: number) => string | number;
  /** Quiet period before queued transactions are applied as one batch. Defaults to 50. */
  readonly asyncTransactionWaitMillis?: number;
  /** Bound on pending changes. The oldest are dropped and reported. Defaults to 1,000,000. */
  readonly maxPendingRows?: number;
  /** True while updates should only be queued (a background tab). Defaults to `document.hidden`. */
  readonly isHidden?: () => boolean;
  readonly onBatchApplied?: (
    result: RowNodeTransaction<TRow>,
    batchMs: number,
  ) => void;
  readonly onDropped?: (count: number) => void;
}

export interface AsyncTransactions<TRow extends object> {
  /** Queues the transaction. Updates of one id coalesce, so the queue is bounded by distinct ids. */
  applyTransactionAsync(
    transaction: RowDataTransaction<TRow>,
    callback?: (result: RowNodeTransaction<TRow>) => void,
  ): void;
  /** Applies pending changes now. Returns undefined when nothing is pending. */
  flushAsyncTransactions(): RowNodeTransaction<TRow> | undefined;
  getPerformanceStats(): PerformanceStats;
  resetPerformanceStats(): void;
  dispose(): void;
}

/**
 * Batches streaming transactions into one render per wait period. Within a
 * batch an update of a row added in the same batch folds into the add, an
 * update replaces an earlier update of the same id, and a remove cancels a
 * pending add or update of that id.
 */
export function createAsyncTransactions<TRow extends object>(
  options: AsyncTransactionsOptions<TRow>,
): AsyncTransactions<TRow> {
  if (typeof options?.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const wait = options.asyncTransactionWaitMillis ?? 50;
  if (typeof wait !== 'number' || !(wait >= 0))
    throw new GridConfigError(
      'asyncTransactionWaitMillis',
      'expected a non-negative number',
    );
  const maxPending = options.maxPendingRows ?? 1_000_000;
  const hidden =
    options.isHidden ??
    (() => typeof document !== 'undefined' && document.hidden === true);

  let adds = new Map<string, TRow>();
  let updates = new Map<string, TRow>();
  let removes = new Map<string, Partial<TRow>>();
  let addIndex: number | undefined;
  let callbacks: ((r: RowNodeTransaction<TRow>) => void)[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  let queued = 0;
  let batches = 0;
  let changed = 0;
  let dropped = 0;
  let deferred = 0;
  let last = 0;
  let max = 0;
  let total = 0;

  const pending = () => adds.size + updates.size + removes.size;
  const idOf = (row: TRow | Partial<TRow>) =>
    String(options.getRowId(row as TRow, 0));

  const dropOldest = () => {
    while (pending() > maxPending) {
      const map = updates.size ? updates : removes.size ? removes : adds;
      const first = map.keys().next().value as string;
      map.delete(first);
      dropped += 1;
      options.onDropped?.(1);
    }
  };

  const schedule = () => {
    if (timer !== undefined || disposed) return;
    timer = setTimeout(() => {
      timer = undefined;
      if (hidden()) {
        deferred += 1;
        schedule();
        return;
      }
      flush();
    }, wait);
  };

  const flush = (): RowNodeTransaction<TRow> | undefined => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    if (pending() === 0) return undefined;
    const tx: RowDataTransaction<TRow> = {
      ...(adds.size ? { add: [...adds.values()] } : {}),
      ...(addIndex !== undefined ? { addIndex } : {}),
      ...(updates.size ? { update: [...updates.values()] } : {}),
      ...(removes.size ? { remove: [...removes.values()] } : {}),
    };
    const cbs = callbacks;
    adds = new Map();
    updates = new Map();
    removes = new Map();
    addIndex = undefined;
    callbacks = [];
    const start = performance.now();
    const result = options.transactions.applyTransaction(tx);
    const ms = performance.now() - start;
    batches += 1;
    changed += result.add.length + result.update.length + result.remove.length;
    last = ms;
    max = Math.max(max, ms);
    total += ms;
    for (const cb of cbs) cb(result);
    options.onBatchApplied?.(result, ms);
    return result;
  };

  return {
    applyTransactionAsync(transaction, callback) {
      if (disposed) return;
      queued += 1;
      if (transaction.addIndex !== undefined && pending() > 0) flush();
      if (transaction.addIndex !== undefined) addIndex = transaction.addIndex;
      for (const row of transaction.remove ?? []) {
        const id = idOf(row);
        const hadAdd = adds.delete(id);
        updates.delete(id);
        if (!hadAdd) removes.set(id, row);
      }
      for (const row of transaction.update ?? []) {
        const id = idOf(row);
        removes.delete(id);
        if (adds.has(id)) adds.set(id, row);
        else updates.set(id, row);
      }
      for (const row of transaction.add ?? []) {
        const id = idOf(row);
        if (removes.has(id)) {
          // Remove then add of one id in a batch: the engine replaces the row.
          updates.set(id, row);
          removes.delete(id);
        } else adds.set(id, row);
      }
      if (callback) callbacks.push(callback);
      dropOldest();
      schedule();
    },
    flushAsyncTransactions: flush,
    getPerformanceStats: () => ({
      transactionsQueued: queued,
      batchesApplied: batches,
      rowsChanged: changed,
      droppedRows: dropped,
      pendingRows: pending(),
      lastBatchMs: last,
      maxBatchMs: max,
      meanBatchMs: batches ? total / batches : 0,
      deferredWhileHidden: deferred,
    }),
    resetPerformanceStats() {
      queued = batches = changed = dropped = deferred = 0;
      last = max = total = 0;
    },
    dispose() {
      disposed = true;
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      adds.clear();
      updates.clear();
      removes.clear();
      callbacks = [];
    },
  };
}

export interface FrameStats {
  readonly fps: number;
  readonly meanFrameMs: number;
  readonly worstFrameMs: number;
  readonly frames: number;
}

export interface FrameMeterOptions {
  /** Window in milliseconds over which fps is measured. Defaults to 1000. */
  readonly windowMs?: number;
  readonly now?: () => number;
  /** Frame scheduler. Defaults to requestAnimationFrame. */
  readonly requestFrame?: (cb: () => void) => unknown;
  readonly cancelFrame?: (handle: unknown) => void;
}

export interface FrameMeter {
  start(): void;
  stop(): void;
  /** Records a frame by hand (used in tests and non-DOM hosts). */
  tick(): void;
  getStats(): FrameStats;
}

/** Measures real frames. It reports only what it observed. */
export function createFrameMeter(options: FrameMeterOptions = {}): FrameMeter {
  const windowMs = options.windowMs ?? 1000;
  const now = options.now ?? (() => performance.now());
  const request =
    options.requestFrame ??
    ((cb: () => void) =>
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame(cb)
        : setTimeout(cb, 16));
  const cancel =
    options.cancelFrame ??
    ((h: unknown) =>
      typeof cancelAnimationFrame === 'function'
        ? cancelAnimationFrame(h as number)
        : clearTimeout(h as ReturnType<typeof setTimeout>));
  let times: number[] = [];
  let handle: unknown;
  let running = false;
  const tick = () => {
    const t = now();
    times.push(t);
    const cutoff = t - windowMs;
    let i = 0;
    while (i < times.length - 1 && times[i]! < cutoff) i += 1;
    if (i > 0) times = times.slice(i);
  };
  const loop = () => {
    if (!running) return;
    tick();
    handle = request(loop);
  };
  return {
    start() {
      if (running) return;
      running = true;
      handle = request(loop);
    },
    stop() {
      running = false;
      if (handle !== undefined) cancel(handle);
      handle = undefined;
    },
    tick,
    getStats() {
      if (times.length < 2)
        return {
          fps: 0,
          meanFrameMs: 0,
          worstFrameMs: 0,
          frames: times.length,
        };
      let worst = 0;
      for (let i = 1; i < times.length; i++)
        worst = Math.max(worst, times[i]! - times[i - 1]!);
      const span = times[times.length - 1]! - times[0]!;
      return {
        fps: span > 0 ? ((times.length - 1) * 1000) / span : 0,
        meanFrameMs: span / (times.length - 1),
        worstFrameMs: worst,
        frames: times.length,
      };
    },
  };
}
