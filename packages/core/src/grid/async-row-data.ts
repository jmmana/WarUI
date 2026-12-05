import { isDevelopment } from '../listbox/dev.js';
import { GridConfigError, type GridApi } from './create-grid.js';
import type { GridOverlay } from './overlay.js';

export type RowDataResult<TRow extends object> =
  readonly TRow[] | PromiseLike<readonly TRow[]>;

export interface RowDataLoadStart {
  readonly requestId: number;
}

export interface RowDataLoaded {
  readonly requestId: number;
  readonly rowCount: number;
}

export interface RowDataLoadError {
  readonly requestId: number;
  readonly error: unknown;
}

export interface RowDataLoadCancelled {
  readonly requestId: number;
}

export interface RowDataLoaderOptions<TRow extends object> {
  /** A promise (or array) bound as soon as it resolves. */
  readonly rowData?: RowDataResult<TRow>;
  /** Called for each load. Its signal aborts when a newer load supersedes it. */
  readonly rowDataLoader?: (signal: AbortSignal) => RowDataResult<TRow>;
  readonly onRowDataLoadStart?: (event: RowDataLoadStart) => void;
  readonly onRowDataLoaded?: (event: RowDataLoaded) => void;
  readonly onRowDataLoadError?: (event: RowDataLoadError) => void;
  /** Fires for a superseded request. Not part of the success path. */
  readonly onRowDataLoadCancelled?: (event: RowDataLoadCancelled) => void;
  /** Optional overlay driven by the load lifecycle. */
  readonly overlay?: GridOverlay;
  readonly development?: boolean;
  readonly onWarning?: (message: string) => void;
}

export interface RowDataLoadState {
  readonly loading: boolean;
  readonly error: unknown;
  /** True when the latest load rejected, even with an undefined reason. */
  readonly failed: boolean;
  readonly requestId: number;
}

export interface RowDataLoader<TRow extends object> {
  /** Runs the loader again. Supersedes any request in flight. */
  reload(): void;
  /** Binds a promise or array. The same in-flight promise is ignored. */
  setRowData(rowData: RowDataResult<TRow>): void;
  getState(): RowDataLoadState;
  /** Notifies after every load state change (start, success, failure). */
  subscribe(listener: (state: RowDataLoadState) => void): () => void;
  /** True while a request is in flight (for aria-busy). */
  isBusy(): boolean;
  dispose(): void;
}

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as { then?: unknown }).then === 'function';

/** Manages async row data with latest-wins semantics. Stale responses are ignored. */
export function createRowDataLoader<TRow extends object>(
  api: GridApi<TRow>,
  options: RowDataLoaderOptions<TRow> = {},
): RowDataLoader<TRow> {
  if (
    options.rowDataLoader !== undefined &&
    typeof options.rowDataLoader !== 'function'
  )
    throw new GridConfigError('rowDataLoader', 'expected a function');
  const development = options.development ?? isDevelopment();
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  let seq = 0;
  let inflight: { id: number; controller: AbortController } | undefined;
  let currentPromise: unknown;
  let disposed = false;
  let state: RowDataLoadState = {
    loading: false,
    error: undefined,
    failed: false,
    requestId: 0,
  };

  const listeners = new Set<(state: RowDataLoadState) => void>();
  const notify = () => {
    for (const listener of [...listeners]) call(listener, { ...state });
  };
  const call = <T>(fn: ((event: T) => void) | undefined, event: T) => {
    try {
      fn?.(event);
    } catch (error) {
      console.error(error);
    }
  };
  const cancel = () => {
    if (!inflight) return;
    const { id, controller } = inflight;
    inflight = undefined;
    controller.abort();
    call(options.onRowDataLoadCancelled, { requestId: id });
  };

  function start(run: (signal: AbortSignal) => unknown): void {
    cancel();
    const id = ++seq;
    const controller = new AbortController();
    const entry = { id, controller };
    inflight = entry;
    state = { loading: true, error: undefined, failed: false, requestId: id };
    options.overlay?.setLoading(true);
    notify();
    call(options.onRowDataLoadStart, { requestId: id });
    const stale = () =>
      disposed || inflight !== entry || controller.signal.aborted;
    const fail = (error: unknown) => {
      if (stale()) return;
      inflight = undefined;
      state = { loading: false, error, failed: true, requestId: id };
      options.overlay?.setLoading(false);
      notify();
      call(options.onRowDataLoadError, { requestId: id, error });
    };
    const done = (value: unknown) => {
      if (stale()) return;
      let rows: readonly TRow[];
      if (Array.isArray(value)) rows = value as readonly TRow[];
      else {
        if (development)
          warn(
            'Row data must be an array. A non-array value is treated as empty.',
          );
        rows = [];
      }
      try {
        api.setRows(rows);
      } catch (error) {
        fail(error);
        return;
      }
      inflight = undefined;
      state = {
        loading: false,
        error: undefined,
        failed: false,
        requestId: id,
      };
      options.overlay?.setLoading(false);
      notify();
      call(options.onRowDataLoaded, { requestId: id, rowCount: rows.length });
    };
    let result: unknown;
    try {
      result = run(controller.signal);
    } catch (error) {
      fail(error);
      return;
    }
    if (isThenable(result)) result.then(done, fail);
    else done(result);
  }

  const live = () => {
    if (disposed)
      throw new GridConfigError('rowDataLoader', 'already disposed');
  };
  const loader = options.rowDataLoader;
  const controller: RowDataLoader<TRow> = {
    reload() {
      live();
      if (!loader)
        throw new GridConfigError('rowDataLoader', 'no loader is set');
      currentPromise = undefined;
      start(loader);
    },
    setRowData(rowData) {
      live();
      if (inflight && isThenable(rowData) && rowData === currentPromise) return;
      currentPromise = rowData;
      start(() => rowData);
    },
    getState: () => ({ ...state }),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isBusy: () => inflight !== undefined,
    dispose() {
      if (disposed) return;
      disposed = true;
      listeners.clear();
      const current = inflight;
      inflight = undefined;
      current?.controller.abort();
    },
  };
  api.onDispose(() => controller.dispose());
  if (options.rowData !== undefined) controller.setRowData(options.rowData);
  else if (loader) controller.reload();
  return controller;
}
