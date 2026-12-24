import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { PagingHost, WarDataViewCursorResult, WarDataViewPagingOptions } from './paging.js';

type Item = Record<string, unknown>;

interface CursorState {
  items: Item[];
  seen: Set<unknown>;
  cursor: string | null;
  done: boolean;
  loading: boolean;
  seq: number;
  controller?: AbortController;
  started: boolean;
  signature: string;
  cursors: Set<string>;
  error?: unknown;
  /** Number of automatic fills in a row, to avoid infinite loops. */
  fills: number;
}

const states = new WeakMap<object, CursorState>();
export const cursorStateOf = (host: object): CursorState => {
  let state = states.get(host);
  if (!state)
    states.set(
      host,
      (state = {
        items: [],
        seen: new Set(),
        cursor: null,
        done: false,
        loading: false,
        seq: 0,
        started: false,
        signature: '',
        cursors: new Set(),
        fills: 0,
      }),
    );
  return state;
};

export interface WarDataViewScrollMetrics {
  scrollTop: number;
  clientHeight: number;
  scrollHeight: number;
  itemHeight?: number;
}

/** Distance in px between the viewport bottom and the content end. */
export const distanceToEnd = (m: WarDataViewScrollMetrics): number =>
  m.scrollHeight - m.scrollTop - m.clientHeight;

/** Threshold converted to px for the configured unit. */
export function thresholdPx(
  value: number,
  unit: 'px' | 'items' | 'viewport',
  metrics: WarDataViewScrollMetrics,
): number {
  if (unit === 'items') return value * (metrics.itemHeight ?? 40);
  if (unit === 'viewport') return value * metrics.clientHeight;
  return value;
}

/** True when the trigger line has entered the viewport or content is too short. */
export function shouldLoad(
  host: PagingHost,
  metrics: WarDataViewScrollMetrics,
): boolean {
  const options = host.paging;
  const threshold = thresholdPx(
    options?.threshold ?? 5,
    options?.thresholdUnit ?? 'items',
    metrics,
  );
  return (
    metrics.scrollHeight <= metrics.clientHeight ||
    distanceToEnd(metrics) <= threshold
  );
}

const metricsOf = (host: PagingHost): WarDataViewScrollMetrics => ({
  scrollTop: host.scrollTop,
  clientHeight: host.clientHeight,
  scrollHeight: host.scrollHeight,
});

/** Fetches the next batch with the latest cursor; one request in flight. */
export function loadNextCursor(host: PagingHost): void {
  const options = host.paging;
  const state = cursorStateOf(host);
  if (!options?.loadCursor || state.loading || state.done) return;
  const controller = new AbortController();
  state.controller = controller;
  const seq = ++state.seq;
  state.loading = true;
  state.error = undefined;
  host.setAttribute('aria-busy', 'true');
  const requested = state.cursor;
  let promise: Promise<WarDataViewCursorResult>;
  try {
    promise = Promise.resolve(
      options.loadCursor(
        {
          cursor: requested,
          direction: 'forward',
          towards: 'after',
          limit: options.limit ?? 30,
        },
        controller.signal,
      ),
    );
  } catch (error) {
    promise = Promise.reject(
      error instanceof Error ? error : new Error(String(error)),
    );
  }
  emitReachEnd(promise, seq, state, controller, host, requested, options);
}

const listening = new WeakSet<object>();

/** Emits reach end for loadNextCursor. */
function emitReachEnd(promise: Promise<WarDataViewCursorResult>, seq: number, state: CursorState, controller: AbortController, host: PagingHost, requested: string | null, options: WarDataViewPagingOptions) {
  promise.then(
    (result) => {
      if (seq !== state.seq || controller.signal.aborted) return;
      state.loading = false;
      host.removeAttribute('aria-busy');
      const keyField = (host as unknown as { keyField?: string; }).keyField;
      const fresh = result.items.filter((item) => {
        if (!keyField) return true;
        const key = item[keyField];
        if (state.seen.has(key)) return false;
        state.seen.add(key);
        return true;
      });
      state.items = [...state.items, ...fresh];
      host.data = state.items;
      const next = result.nextCursor;
      if (next !== null && (next === requested || state.cursors.has(next))) {
        console.warn(
          `[war-data-view] the server repeated cursor "${next}", loading stopped`
        );
        state.done = true;
      } else if (next === null) {
        state.done = true;
        options.onReachEnd?.();
        host.emit('reach-end', { loaded: state.items.length });
      } else {
        state.cursor = next;
        state.cursors.add(next);
      }
      state.fills = fresh.length ? state.fills : state.fills + 1;
      host.requestUpdate();
    },
    (error: unknown) => {
      if (seq !== state.seq || controller.signal.aborted) return;
      state.loading = false;
      state.error = error;
      host.removeAttribute('aria-busy');
      host.emit('load-error', { error });
      dataViewFeatures.onBatchFailure?.(host, error, () => loadNextCursor(host)
      );
      host.requestUpdate();
    }
  );
}

/** After each render: first load, reset on sort/filter, auto-fill and scroll hook. */
export function syncCursor(host: PagingHost): void {
  if (host.paging?.mode !== 'infinite' || !host.paging.loadCursor) return;
  if (host.paging.direction === 'both') return;
  const state = cursorStateOf(host);
  const signature = JSON.stringify([
    host.sortDescriptors ?? null,
    host.searchText ?? '',
  ]);
  if (!listening.has(host)) {
    listening.add(host);
    const check = (): void => {
      if (shouldLoad(host, metricsOf(host))) loadNextCursor(host);
    };
    host.addEventListener('scroll', check, { passive: true });
    host.addEventListener('focusin', check);
  }
  if (!state.started || signature !== state.signature) {
    state.controller?.abort();
    Object.assign(state, {
      started: true,
      signature,
      items: [],
      seen: new Set(),
      cursor: null,
      done: false,
      loading: false,
      cursors: new Set(),
      fills: 0,
    });
    host.data = [];
    loadNextCursor(host);
    return;
  }
  if (!state.loading && !state.done && state.fills < 20)
    if (shouldLoad(host, metricsOf(host))) loadNextCursor(host);
}

/** ARIA attributes of a feed article; the set size is -1 when unknown. */
export function feedArticleAttributes(
  host: object,
  index: number,
): Record<string, string> {
  const state = cursorStateOf(host);
  return {
    role: 'article',
    'aria-posinset': String(index + 1),
    'aria-setsize': state.done ? String(state.items.length) : '-1',
  };
}

registerDataViewFeatures({
  syncCursor,
  loadNextCursor,
  feedArticleAttributes,
});
