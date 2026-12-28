import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { PagingHost, WarDataViewPageLoadResult } from './paging.js';

type Item = Record<string, unknown>;

interface MoreState {
  items: Item[];
  total?: number;
  loading: boolean;
  error?: unknown;
  done: boolean;
  signature: string;
  seq: number;
  controller?: AbortController;
  announcement: string;
  focusFrom?: number;
  started: boolean;
  autoBatches: number;
}

const states = new WeakMap<object, MoreState>();
export const moreStateOf = (host: object): MoreState => {
  let state = states.get(host);
  if (!state)
    states.set(
      host,
      (state = {
        items: [],
        loading: false,
        done: false,
        signature: '',
        seq: 0,
        announcement: '',
        started: false,
        autoBatches: 0,
      }),
    );
  return state;
};

const batchOf = (host: PagingHost): number =>
  Math.max(
    1,
    Math.floor(host.paging?.batchSize ?? host.paging?.pageSize ?? 24),
  );

const signatureOf = (host: PagingHost): string =>
  JSON.stringify([host.sortDescriptors ?? null, host.searchText ?? '']);

export const hasMore = (host: PagingHost): boolean => {
  const state = moreStateOf(host);
  return !state.done;
};

/** Fetches the next batch and appends it; ignored while one is in flight. */
export function loadMore(host: PagingHost): void {
  const options = host.paging;
  const state = moreStateOf(host);
  if (!options?.load || state.loading || state.done) return;
  const controller = new AbortController();
  state.controller = controller;
  const seq = ++state.seq;
  state.loading = true;
  state.error = undefined;
  const size = batchOf(host);
  const offset = state.items.length;
  host.requestUpdate();
  let promise: ReturnType<NonNullable<typeof options.load>>;
  try {
    promise = Promise.resolve(
      options.load(
        {
          page: Math.floor(offset / size) + 1,
          pageSize: size,
          offset,
          sort: host.sortDescriptors ?? [],
          filter: host.searchText ?? '',
        },
        controller.signal,
      ),
    );
  } catch (error) {
    promise = Promise.reject(
      error instanceof Error ? error : new Error(String(error)),
    );
  }
  emitLoadMore(promise, seq, state, controller, offset, size, host);
}

/** Emits load more for loadMore. */
function emitLoadMore(promise: Promise<WarDataViewPageLoadResult>, seq: number, state: MoreState, controller: AbortController, offset: number, size: number, host: PagingHost) {
  promise.then(
    (result) => {
      if (seq !== state.seq || controller.signal.aborted) return;
      state.loading = false;
      if (typeof result.total === 'number') state.total = result.total;
      state.focusFrom = result.items.length ? offset : undefined;
      state.items = [...state.items, ...result.items];
      state.done =
        state.total !== undefined
          ? state.items.length >= state.total
          : result.items.length < size;
      if (!result.items.length && !state.done) state.autoBatches++;
      state.announcement = `Loaded ${result.items.length} more items, ${state.items.length}${state.total !== undefined ? ` of ${state.total}` : ''} shown`;
      host.data = state.items;
      const detail = { loaded: result.items.length, shown: state.items.length, total: state.total };
      host.paging?.onLoadMore?.(detail);
      host.emit('load-more', detail);
      host.requestUpdate();
    },
    (error: unknown) => {
      if (seq !== state.seq || controller.signal.aborted) return;
      state.loading = false;
      state.error = error;
      host.emit('load-error', { error });
      dataViewFeatures.onBatchFailure?.(host, error, () => loadMore(host));
      host.requestUpdate();
    }
  );
}

/** First load and reset when sort or filter change. */
export function syncLoadMore(host: PagingHost): void {
  if (host.paging?.mode !== 'loadMore' || !host.paging.load) return;
  const state = moreStateOf(host);
  const signature = signatureOf(host);
  if (state.started && signature === state.signature) {
    if (state.focusFrom !== undefined) {
      const index = state.focusFrom;
      state.focusFrom = undefined;
      const keyField = (host as unknown as { keyField?: string }).keyField;
      const item = state.items[index];
      const key = keyField && item ? String(item[keyField]) : undefined;
      const row =
        key !== undefined
          ? host.shadowRoot?.querySelector<HTMLElement>(
              `[data-war-row][data-key="${key}"]`,
            )
          : null;
      // The reader stays where they were: the focus moves, the list does not scroll.
      row?.focus?.({ preventScroll: true });
    }
    return;
  }
  state.controller?.abort();
  state.seq++;
  Object.assign(state, {
    started: true,
    signature,
    items: [],
    done: false,
    loading: false,
    error: undefined,
    total: undefined,
    autoBatches: 0,
  });
  host.data = [];
  loadMore(host);
}

export function renderLoadMore(
  host: PagingHost,
): TemplateResult | typeof nothing {
  const state = moreStateOf(host);
  const options = host.paging!;
  const size = batchOf(host);
  if (state.done)
    return state.items.length
      ? html`<p part="load-more-end" role="status">All items loaded</p>`
      : nothing;
  const remaining =
    state.total !== undefined ? state.total - state.items.length : undefined;
  const count = remaining === undefined ? size : Math.min(size, remaining);
  const label = (
    options.loadMoreLabel ?? 'Load {count} more ({remaining} remaining)'
  )
    .replace('{count}', String(count))
    .replace('{remaining}', String(remaining ?? '?'))
    .replace('{loaded}', String(state.items.length))
    .replace('{total}', String(state.total ?? '?'));
  return html`<div part="load-more">
    <button
      type="button"
      ?disabled=${state.loading}
      aria-busy=${String(state.loading)}
      aria-label=${state.error ? 'Retry loading more items' : label}
      @click=${() => loadMore(host)}
    >
      ${state.error ? 'Retry' : label}
    </button>
    <span role="status" aria-live="polite">${state.announcement}</span>
  </div>`;
}

registerDataViewFeatures({ loadMore, syncLoadMore, renderLoadMore, hasMore });
