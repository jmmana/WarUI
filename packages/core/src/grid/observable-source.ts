import { GridConfigError, type GridApi } from './create-grid.js';
import {
  createRowDelta,
  type DeltaMode,
  type DeltaSummary,
} from './row-delta.js';
import {
  createRowTransactions,
  type RowDataTransaction,
  type RowNodeTransaction,
} from './row-transactions.js';

/** What a source emits. Plain objects: no imported types are needed to produce them. */
export type SubscribableEmission<TRow extends object> =
  | { readonly type: 'snapshot'; readonly rows: readonly TRow[] }
  | {
      readonly type: 'transaction';
      readonly transaction: RowDataTransaction<TRow>;
    }
  | { readonly type: 'error'; readonly error?: unknown }
  | { readonly type: 'loading'; readonly loading?: boolean };

/** Observer handed to `subscribe`. It is a function (next) that also carries error and complete. */
export interface SubscribableObserver<T> {
  (value: T): void;
  next(value: T): void;
  error(error: unknown): void;
  complete(): void;
}

type Teardown = (() => void) | { unsubscribe(): void } | void;

/** Any object with `subscribe` that returns an unsubscribe function or `{ unsubscribe }`. */
export interface Subscribable<T> {
  subscribe(observer: SubscribableObserver<T>): Teardown;
}

export type SourceState = 'idle' | 'loading' | 'ready' | 'error' | 'complete';

export interface RowDataSourceOptions<TRow extends object> {
  readonly source?: Subscribable<SubscribableEmission<TRow>>;
  readonly getRowId: (row: TRow, index: number) => string | number;
  /** Comparison used when a snapshot is applied as a delta. Defaults to 'deep'. */
  readonly deltaMode?: DeltaMode;
  readonly rowEquals?: (a: TRow, b: TRow) => boolean;
  /** Loading state is left with an error after this many ms without a first emission. 0 or omitted waits forever. */
  readonly loadingTimeoutMs?: number;
  /** Receives source errors, timeouts and stream errors. Never thrown. */
  readonly onSourceError?: (error: unknown) => void;
  /** Overlay driven by loading emissions. */
  readonly overlay?: { setLoading(loading: boolean): void };
  /** Error overlay driven by error emissions. */
  readonly errorOverlay?: {
    showErrorOverlay(error?: unknown): void;
    dismiss(): void;
  };
  readonly onStateChanged?: (state: SourceState) => void;
  readonly onSnapshotApplied?: (summary: DeltaSummary<TRow>) => void;
  readonly onTransactionApplied?: (result: RowNodeTransaction<TRow>) => void;
  /** Polite live-region text for structural changes. */
  readonly onSummary?: (summary: string) => void;
  readonly onWarning?: (message: string) => void;
}

export interface RowDataSourceBinding<TRow extends object> {
  /** Unsubscribes the previous source (if any) and subscribes to this one. */
  setSource(source: Subscribable<SubscribableEmission<TRow>> | undefined): void;
  getState(): SourceState;
  /** Unsubscribes. No emission is processed afterwards. */
  dispose(): void;
}

function isSubscribable(v: unknown): v is Subscribable<never> {
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof (v as { subscribe?: unknown }).subscribe === 'function'
  );
}

/**
 * Bridges a plain callback registration `(listener) => unsubscribe` to a
 * Subscribable, for sources that are not observable-like.
 */
export function fromCallback<T>(
  register: (listener: (value: T) => void) => (() => void) | void,
): Subscribable<T> {
  return {
    subscribe(observer) {
      return register((v) => observer.next(v));
    },
  };
}

/**
 * Binds a duck-typed observable to a grid. Snapshots are applied as deltas,
 * transactions directly, `loading` drives the overlay and `error` the error
 * overlay. The subscription is released on source change and on dispose.
 */
export function bindRowDataSource<TRow extends object>(
  api: GridApi<TRow>,
  options: RowDataSourceOptions<TRow>,
): RowDataSourceBinding<TRow> {
  if (typeof options?.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const delta = createRowDelta(api, {
    getRowId: options.getRowId,
    deltaMode: options.deltaMode ?? 'deep',
    ...(options.rowEquals ? { rowEquals: options.rowEquals } : {}),
    ...(options.onWarning ? { onWarning: options.onWarning } : {}),
    onRowDataUpdated: (s) => options.onSnapshotApplied?.(s),
  });
  const tx = createRowTransactions(api, {
    getRowId: options.getRowId,
    ...(options.onWarning ? { onWarning: options.onWarning } : {}),
    onTransactionApplied: (r) => options.onTransactionApplied?.(r),
    ...(options.onSummary ? { onSummary: options.onSummary } : {}),
  });

  let generation = 0;
  let state: SourceState = 'idle';
  let teardown: (() => void) | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  const setState = (s: SourceState) => {
    if (s === state) return;
    state = s;
    options.onStateChanged?.(s);
  };
  const clearTimer = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };
  const release = () => {
    generation += 1;
    clearTimer();
    const t = teardown;
    teardown = undefined;
    t?.();
  };
  const fail = (error: unknown) => {
    clearTimer();
    setState('error');
    options.overlay?.setLoading(false);
    options.errorOverlay?.showErrorOverlay(error);
    options.onSourceError?.(error);
  };
  const ready = () => {
    clearTimer();
    options.overlay?.setLoading(false);
    options.errorOverlay?.dismiss();
    setState('ready');
  };

  const subscribe = (source: Subscribable<SubscribableEmission<TRow>>) => {
    const gen = ++generation;
    const live = () => gen === generation && !disposed;
    setState('loading');
    options.overlay?.setLoading(true);
    if (options.loadingTimeoutMs && options.loadingTimeoutMs > 0)
      timer = setTimeout(() => {
        if (live() && state === 'loading')
          fail(new Error('Source did not emit before the timeout'));
      }, options.loadingTimeoutMs);
    const handle = (e: SubscribableEmission<TRow>) => {
      if (!live() || !e || typeof e !== 'object') return;
      try {
        if (e.type === 'snapshot') {
          delta.applySnapshot(e.rows);
          ready();
        } else if (e.type === 'transaction') {
          tx.applyTransaction(e.transaction);
          ready();
        } else if (e.type === 'loading') {
          if (e.loading === false) {
            clearTimer();
            options.overlay?.setLoading(false);
            if (state === 'loading') setState('ready');
          } else {
            setState('loading');
            options.overlay?.setLoading(true);
          }
        } else if (e.type === 'error') fail(e.error);
      } catch (error) {
        fail(error);
      }
    };
    const observer = Object.assign(
      (v: SubscribableEmission<TRow>) => handle(v),
      {
        next: (v: SubscribableEmission<TRow>) => handle(v),
        error: (error: unknown) => {
          if (live()) fail(error);
        },
        complete: () => {
          if (!live()) return;
          clearTimer();
          options.overlay?.setLoading(false);
          if (state !== 'error') setState('complete');
        },
      },
    ) as SubscribableObserver<SubscribableEmission<TRow>>;
    let result: Teardown;
    try {
      result = source.subscribe(observer);
    } catch (error) {
      if (live()) fail(error);
      return;
    }
    const fn =
      typeof result === 'function'
        ? result
        : result && typeof result.unsubscribe === 'function'
          ? () => result.unsubscribe()
          : undefined;
    // Released during a synchronous emission: unsubscribe right away.
    if (!live()) fn?.();
    else teardown = fn;
  };

  const binding: RowDataSourceBinding<TRow> = {
    setSource(source) {
      if (disposed) return;
      release();
      options.errorOverlay?.dismiss();
      if (source === undefined) {
        options.overlay?.setLoading(false);
        setState('idle');
        return;
      }
      if (!isSubscribable(source))
        throw new GridConfigError(
          'source',
          'expected an object with subscribe',
        );
      subscribe(source);
    },
    getState: () => state,
    dispose() {
      if (disposed) return;
      release();
      disposed = true;
      options.overlay?.setLoading(false);
    },
  };
  if (options.source !== undefined) binding.setSource(options.source);
  return binding;
}
