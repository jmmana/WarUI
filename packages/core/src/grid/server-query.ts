import type { GridApi } from './create-grid.js';
import type { GridFilterController, GridFilterState } from './filter-model.js';
import type { GridPagerSource } from './pager-view.js';
import type { GridSort } from './state.js';

/** What the server needs to produce one page. */
export interface ServerQueryRequest {
  readonly sort: readonly GridSort[];
  readonly filter: GridFilterState;
  readonly pageIndex: number;
  readonly pageSize: number;
  /** Aborted when a newer request or disposal supersedes this one. */
  readonly signal: AbortSignal;
}

export interface ServerQueryOptions<TRow extends object> {
  readonly load: (request: ServerQueryRequest) => Promise<{
    readonly rows: readonly TRow[];
    readonly totalCount: number;
  }>;
  /** A filter model created with `manual: true`. */
  readonly filters?: Pick<GridFilterController, 'getModel' | 'subscribe'>;
  /** Defaults to 25. */
  readonly pageSize?: number;
  /** Page requested first. Defaults to 0. */
  readonly pageIndex?: number;
}

export interface ServerQueryState {
  readonly loading: boolean;
  readonly error: unknown;
  readonly pageIndex: number;
  readonly pageSize: number;
  readonly totalCount: number;
}

export interface ServerQuery extends GridPagerSource {
  getState(): ServerQueryState;
  setPageSize(size: number): void;
  /** Requests the current page again. */
  refresh(): Promise<void>;
  dispose(): void;
}

/**
 * Server-side sorting, filtering and pagination (GRID-A04-F09, F10,
 * A19-F13). Create the grid with `manualSorting: true`. A sort or filter
 * change goes back to the first page; stale responses are ignored.
 */
export function createServerQuery<TRow extends object>(
  api: GridApi<TRow>,
  options: ServerQueryOptions<TRow>,
): ServerQuery {
  const listeners = new Set<() => void>();
  let state: ServerQueryState = {
    loading: false,
    error: undefined,
    pageIndex: options.pageIndex ?? 0,
    pageSize: options.pageSize ?? 25,
    totalCount: 0,
  };
  let abort: AbortController | undefined;
  let disposed = false;
  const update = (patch: Partial<ServerQueryState>) => {
    state = Object.freeze({ ...state, ...patch });
    for (const listener of [...listeners]) listener();
  };
  const pages = () => Math.ceil(state.totalCount / state.pageSize);

  const refresh = async (): Promise<void> => {
    if (disposed || api.isDisposed()) return;
    abort?.abort();
    const controller = new AbortController();
    abort = controller;
    update({ loading: true, error: undefined });
    try {
      const response = await options.load({
        sort: api.getSortModel(),
        filter: options.filters?.getModel() ?? { quick: '', columns: {} },
        pageIndex: state.pageIndex,
        pageSize: state.pageSize,
        signal: controller.signal,
      });
      if (controller.signal.aborted || api.isDisposed()) return;
      api.setRows(response.rows);
      api.flush();
      update({ loading: false, totalCount: response.totalCount });
    } catch (error) {
      if (!controller.signal.aborted) update({ loading: false, error });
    }
  };
  const restart = () => {
    state = { ...state, pageIndex: 0 };
    void refresh();
  };
  const offSort = api.subscribe((s) => s.query.sort, restart);
  const offFilter = options.filters?.subscribe(restart);

  const dispose = () => {
    disposed = true;
    abort?.abort();
    offSort();
    offFilter?.();
    listeners.clear();
  };
  api.onDispose(dispose);
  void refresh();

  return {
    getState: () => state,
    refresh,
    setPageSize(size) {
      state = { ...state, pageSize: Math.max(1, Math.floor(size)) };
      restart();
    },
    goToPage(index) {
      const next = Math.min(Math.max(index, 0), Math.max(0, pages() - 1));
      if (next === state.pageIndex) return;
      state = { ...state, pageIndex: next };
      void refresh();
    },
    getPager() {
      const { pageIndex, pageSize, totalCount } = state;
      const from = totalCount ? pageIndex * pageSize + 1 : 0;
      const to = Math.min(totalCount, (pageIndex + 1) * pageSize);
      const total = pages();
      return {
        rangeLabel: `Rows ${from}–${to} of ${totalCount}`,
        pageLabel: `Page ${total ? pageIndex + 1 : 0} of ${total}`,
        canFirst: pageIndex > 0,
        canPrevious: pageIndex > 0,
        canNext: pageIndex < total - 1,
        canLast: pageIndex < total - 1,
      };
    },
    getPageIndex: () => state.pageIndex,
    getPageCount: pages,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose,
  };
}
