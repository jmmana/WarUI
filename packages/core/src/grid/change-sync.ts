/**
 * Saving pending changes (GRID-A15-F17, F19 to F24): optimistic updates with
 * rollback, cancellation, retry with backoff, conflicts and a local log.
 */
import {
  diffFields,
  type ChangeStore,
  type PendingChange,
} from './change-store.js';

type Row = Record<string, unknown>;

export type RowSyncState = 'pending' | 'synced' | 'failed' | 'conflict';

export interface SaveContext {
  readonly signal: AbortSignal;
  readonly attempt: number;
  /** Version of the confirmed row, when `versionField` is set. */
  readonly version: unknown;
}

/** What a rejected `send` may carry. */
export interface SaveFailure {
  readonly status?: number;
  readonly message?: string;
  /** The server row of a 409 or 412; `null` when it was deleted there. */
  readonly server?: object | null;
  readonly errors?: readonly {
    readonly rowId: string;
    readonly columnId?: string;
    readonly message: string;
  }[];
}

export interface ConflictInfo<TRow extends object = Row> {
  readonly rowId: string;
  readonly base: TRow | undefined;
  readonly local: TRow;
  readonly server: TRow | null;
  /** Fields whose local and server values differ. */
  readonly fields: readonly {
    readonly field: string;
    readonly base: unknown;
    readonly mine: unknown;
    readonly theirs: unknown;
    /** True when only one side changed it, so it can be merged unaided. */
    readonly auto: 'mine' | 'theirs' | undefined;
  }[];
}

export type ConflictResolution =
  'mine' | 'theirs' | Readonly<Record<string, 'mine' | 'theirs'>>;

export interface TransactionLogEntry {
  readonly transactionId: number;
  readonly time: string;
  readonly action:
    | 'edit'
    | 'validate'
    | 'save'
    | 'retry'
    | 'rollback'
    | 'cancel'
    | 'conflict'
    | 'resolution'
    | 'undo';
  readonly rowId: string | undefined;
  readonly outcome: string;
  readonly values?: Readonly<Row>;
}

export interface WarGridSyncOptions<TRow extends object = Row> {
  /**
   * Stores one change. Resolve with the stored row to take server values (such
   * as a new version); reject with a `SaveFailure`.
   */
  readonly send: (change: PendingChange<TRow>, context: SaveContext) => unknown;
  /** `auto` saves each edit at once; `manual` (default) waits for `save()`. */
  readonly mode?: 'auto' | 'manual';
  /** What a failed save does: `rollback` or `keep` (default) the local value. */
  readonly onFailure?: 'rollback' | 'keep';
  readonly retry?: {
    /** Attempts including the first. Defaults to 3. */
    readonly maxAttempts?: number;
    /** Delay before the next attempt in ms. Defaults to exponential with jitter. */
    readonly backoff?: (attempt: number) => number;
    /** Statuses worth another attempt. Defaults to network errors, 408, 429 and 5xx. */
    readonly retryOn?: (status: number | undefined) => boolean;
  };
  readonly versionField?: string;
  /** `version` (default) reports conflicts; `none` lets the last write win. */
  readonly concurrency?: 'version' | 'none';
  /** Merges rows whose local and server changes do not overlap. */
  readonly autoMerge?: boolean;
  /** Resolves a conflict without the dialog; return undefined to leave it. */
  readonly resolver?: (
    conflict: ConflictInfo<TRow>,
  ) => ConflictResolution | undefined;
  /** Undo of saved changes: `off` clears history on save, `on` saves the undo, `confirm` asks first. */
  readonly undoSaved?: 'off' | 'on' | 'confirm';
  readonly confirmUndo?: (rows: number) => boolean | Promise<boolean>;
  /** Local log of operations, off by default. Nothing is ever sent anywhere. */
  readonly log?:
    | boolean
    | { readonly maxEntries?: number; readonly redact?: readonly string[] };
}

export interface SaveResult {
  readonly saved: readonly string[];
  readonly failed: readonly string[];
  readonly conflicts: readonly string[];
  /** Rows left pending because the save was cancelled. */
  readonly cancelled: readonly string[];
}

export interface SyncHost {
  readonly store: ChangeStore;
  /** Validation messages of a row; a row with any is not sent. */
  invalid(rowId: string): boolean;
  serverErrors(errors: NonNullable<SaveFailure['errors']>): void;
  /** Replaces or removes a row and returns the id the new row has. */
  write(rowId: string, row: Row | undefined): string | undefined;
  /** History label of a resolved conflict. */
  resolveLabel?(): string;
  rowOf(rowId: string): Row | undefined;
  changed(): void;
  failed(rowId: string, message: string): void;
}

const transient = (status: number | undefined) =>
  status === undefined || status === 408 || status === 429 || status >= 500;

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const done = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', done);
  });

const online = (signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (globalThis.navigator?.onLine !== false) return resolve();
    const done = () => {
      globalThis.removeEventListener('online', done);
      signal.removeEventListener('abort', done);
      resolve();
    };
    globalThis.addEventListener('online', done);
    signal.addEventListener('abort', done);
  });

export function createChangeSync(options: WarGridSyncOptions, host: SyncHost) {
  const { store } = host;
  const states = new Map<string, RowSyncState>();
  const failures = new Map<string, string>();
  const conflicts = new Map<string, ConflictInfo>();
  const flights = new Map<string, Promise<void>>();
  let controller = new AbortController();
  let progress = { done: 0, total: 0, running: false };
  const log: TransactionLogEntry[] = [];
  let transaction = 0;
  let logging = Boolean(options.log);
  const logOptions = typeof options.log === 'object' ? options.log : {};

  const note = (
    action: TransactionLogEntry['action'],
    outcome: string,
    rowId?: string,
    values?: Row,
    transactionId = transaction,
  ) => {
    if (!logging) return;
    const safe =
      values &&
      Object.fromEntries(
        Object.entries(values).map(([key, value]) => [
          key,
          logOptions.redact?.includes(key) ? '***' : value,
        ]),
      );
    log.push({
      transactionId,
      time: new Date().toISOString(),
      action,
      rowId,
      outcome,
      ...(safe && { values: safe }),
    });
    const max = logOptions.maxEntries ?? 500;
    if (log.length > max) log.splice(0, log.length - max);
  };

  const changeOf = (rowId: string) =>
    store.getPendingChanges().find((change) => change.rowId === rowId);

  const conflictOf = (
    change: PendingChange,
    server: Row | null,
  ): ConflictInfo => {
    const base = change.original;
    const mine = new Set(change.fields.map((item) => item.field));
    const theirs = new Set(
      server && base ? diffFields(base, server).map((item) => item.field) : [],
    );
    const fields = server
      ? diffFields(server, change.row)
          .filter((item) => item.field !== options.versionField)
          .map(({ field, original, current }) => ({
            field,
            base: base?.[field],
            mine: current,
            theirs: original,
            auto: !mine.has(field)
              ? ('theirs' as const)
              : !theirs.has(field)
                ? ('mine' as const)
                : undefined,
          }))
      : [];
    return { rowId: change.rowId, base, local: change.row, server, fields };
  };

  /** Builds the merged row and sends it again against the server version. */
  const resolve = (rowId: string, resolution: ConflictResolution) => {
    const conflict = conflicts.get(rowId);
    if (!conflict) return false;
    const { server } = conflict;
    conflicts.delete(rowId);
    states.delete(rowId);
    if (server === null) {
      // Deleted on the server: `mine` creates it again, `theirs` drops it.
      store.confirm(rowId, undefined);
      if (resolution === 'theirs') host.write(rowId, undefined);
    } else {
      const merged: Row = { ...server };
      for (const item of conflict.fields) {
        const side =
          typeof resolution === 'string'
            ? resolution
            : (resolution[item.field] ?? item.auto ?? 'mine');
        if (side === 'mine') merged[item.field] = item.mine;
      }
      store.confirm(rowId, server);
      const current = host.rowOf(rowId) ?? conflict.local;
      const values = Object.fromEntries(
        diffFields(current, merged).map((item) => [item.field, item.current]),
      );
      store.setValues(
        rowId,
        values,
        host.resolveLabel?.() ?? 'Resolve conflict',
      );
    }
    note('resolution', 'resolved', rowId);
    host.changed();
    return true;
  };

  const sendRow = async (rowId: string, signal: AbortSignal, id: number) => {
    const max = options.retry?.maxAttempts ?? 3;
    const retryOn = options.retry?.retryOn ?? transient;
    const backoff =
      options.retry?.backoff ??
      ((attempt: number) =>
        Math.min(8000, 250 * 2 ** (attempt - 1)) * (0.75 + Math.random() / 2));
    // A server that answers every merge with another conflict must not loop.
    let merges = 0;
    for (let attempt = 1; ; attempt++) {
      await online(signal);
      const change = changeOf(rowId);
      if (!change || signal.aborted) return;
      const version = options.versionField
        ? change.original?.[options.versionField]
        : undefined;
      states.set(rowId, 'pending');
      host.changed();
      try {
        const reply = await options.send(change, { signal, attempt, version });
        const stored =
          typeof reply === 'object' && reply !== null
            ? (reply as Row)
            : undefined;
        if (change.type === 'deleted') store.confirm(rowId, undefined);
        else {
          const confirmed = stored ?? change.row;
          // A newer edit stays on top of what the server just stored.
          const now = host.rowOf(rowId);
          if (now) {
            const later = Object.fromEntries(
              diffFields(change.row, now).map((i) => [i.field, i.current]),
            );
            // The server may have given the row its real id.
            const id = host.write(rowId, { ...confirmed, ...later }) ?? rowId;
            if (id !== rowId) {
              store.confirm(rowId, undefined);
              store.renameRow(rowId, id);
              states.set(id, 'synced');
            }
            store.confirm(
              id,
              Object.keys(later).length ? confirmed : host.rowOf(id),
            );
          } else store.confirm(rowId, confirmed);
        }
        states.set(rowId, 'synced');
        failures.delete(rowId);
        note('save', 'saved', rowId, change.row, id);
        if (options.undoSaved === 'off' || options.undoSaved === undefined) {
          if (!store.hasChanges()) store.clearHistory();
        }
        return;
      } catch (error) {
        const failure = (error ?? {}) as SaveFailure;
        const message = failure.message ?? String(error);
        if (signal.aborted) {
          states.delete(rowId);
          return;
        }
        if (
          (failure.status === 409 || failure.status === 412) &&
          options.concurrency !== 'none' &&
          failure.server !== undefined
        ) {
          const conflict = conflictOf(change, failure.server as Row | null);
          conflicts.set(rowId, conflict);
          states.set(rowId, 'conflict');
          note('conflict', message, rowId, undefined, id);
          const automatic =
            options.resolver?.(conflict) ??
            (options.autoMerge &&
            conflict.server &&
            conflict.fields.every((item) => item.auto)
              ? {}
              : undefined);
          if (
            automatic !== undefined &&
            merges++ < 5 &&
            resolve(rowId, automatic)
          ) {
            attempt = 0;
            continue;
          }
          return;
        }
        if (failure.status === 422 && failure.errors)
          host.serverErrors(failure.errors);
        if (attempt < max && retryOn(failure.status)) {
          note('retry', message, rowId, undefined, id);
          await wait(backoff(attempt), signal);
          if (!signal.aborted) continue;
          states.delete(rowId);
          return;
        }
        states.set(rowId, 'failed');
        failures.set(rowId, message);
        note('save', message, rowId, undefined, id);
        if (options.onFailure === 'rollback') {
          store.revertRow(rowId);
          states.delete(rowId);
          note('rollback', 'reverted', rowId, undefined, id);
        }
        host.failed(rowId, message);
        return;
      }
    }
  };

  /** Sends one row; a second call while it is in flight queues behind it. */
  const queue = (rowId: string, signal: AbortSignal, id: number) => {
    const next = (flights.get(rowId) ?? Promise.resolve())
      .then(() => sendRow(rowId, signal, id))
      .finally(() => {
        if (flights.get(rowId) === next) flights.delete(rowId);
        host.changed();
      });
    flights.set(rowId, next);
    return next;
  };

  const save = async (
    request: {
      readonly signal?: AbortSignal;
      readonly rowIds?: readonly string[];
    } = {},
  ): Promise<SaveResult> => {
    const signal = controller.signal;
    const abort = () => cancel();
    request.signal?.addEventListener('abort', abort);
    if (request.signal?.aborted) cancel();
    const id = ++transaction;
    const wanted = store
      .getPendingChanges()
      .map((change) => change.rowId)
      .filter(
        (rowId) =>
          (!request.rowIds || request.rowIds.includes(rowId)) &&
          !conflicts.has(rowId) &&
          !host.invalid(rowId),
      );
    progress = { done: 0, total: wanted.length, running: true };
    host.changed();
    for (const rowId of wanted) {
      if (signal.aborted || request.signal?.aborted) break;
      await queue(rowId, signal, id);
      progress = { ...progress, done: progress.done + 1 };
      host.changed();
    }
    request.signal?.removeEventListener('abort', abort);
    progress = { ...progress, running: false };
    const pending = new Set(store.getPendingChanges().map((c) => c.rowId));
    const stopped = signal.aborted || Boolean(request.signal?.aborted);
    host.changed();
    return {
      saved: wanted.filter((rowId) => states.get(rowId) === 'synced'),
      failed: wanted.filter((rowId) => failures.has(rowId)),
      conflicts: wanted.filter((rowId) => conflicts.has(rowId)),
      cancelled: stopped ? wanted.filter((rowId) => pending.has(rowId)) : [],
    };
  };

  function cancel() {
    if (controller.signal.aborted) return;
    controller.abort();
    controller = new AbortController();
    for (const [rowId, state] of states)
      if (state === 'pending') states.delete(rowId);
    note('cancel', 'cancelled');
    host.changed();
  }

  return {
    save,
    cancelSave: cancel,
    /** Called after a local change when `mode` is `auto`. */
    edited(rowId: string, values?: Row) {
      note('edit', 'local', rowId, values, transaction + 1);
      failures.delete(rowId);
      if (states.get(rowId) !== 'conflict') states.delete(rowId);
      if (options.mode === 'auto' && !host.invalid(rowId))
        void queue(rowId, controller.signal, ++transaction);
    },
    retryFailed: () => save({ rowIds: [...failures.keys()] }),
    discardFailed() {
      for (const rowId of [...failures.keys()]) {
        store.revertRow(rowId);
        failures.delete(rowId);
        states.delete(rowId);
        note('rollback', 'discarded', rowId);
      }
      host.changed();
    },
    rollbackRow(rowId: string) {
      store.revertRow(rowId);
      failures.delete(rowId);
      conflicts.delete(rowId);
      states.delete(rowId);
      note('rollback', 'reverted', rowId);
      host.changed();
    },
    getRowSyncState: (rowId: string): RowSyncState =>
      states.get(rowId) ?? (changeOf(rowId) ? 'pending' : 'synced'),
    stateOf: (rowId: string) => states.get(rowId),
    getFailures: (): ReadonlyMap<string, string> => failures,
    getConflicts: (): readonly ConflictInfo[] => [...conflicts.values()],
    resolveConflict(rowId: string, resolution: ConflictResolution) {
      if (!resolve(rowId, resolution)) return false;
      if (changeOf(rowId)) void queue(rowId, controller.signal, ++transaction);
      return true;
    },
    getProgress: () => ({ ...progress }),
    getTransactionLog: (): readonly TransactionLogEntry[] => [...log],
    exportTransactionLog: () =>
      JSON.stringify({ schemaVersion: 1, entries: log }, null, 2),
    setLogging(on: boolean) {
      logging = on;
    },
    note,
  };
}

export type ChangeSync = ReturnType<typeof createChangeSync>;
