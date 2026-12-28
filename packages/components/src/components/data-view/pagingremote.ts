import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import {
  announce,
  getPageInfo,
  pagingState,
  remoteOf,
  setTotal,
  type PagingHost,
  type WarDataViewPageLoadResult,
} from './paging.js';

export const keyOf = (host: PagingHost, page: number, size: number): string =>
  JSON.stringify([
    page,
    size,
    host.sortDescriptors ?? null,
    host.searchText ?? '',
  ]);

function apply(
  host: PagingHost,
  result: WarDataViewPageLoadResult,
  page: number,
  size: number,
): void {
  const options = host.paging!;
  const total =
    result.total ??
    options.totalCount ??
    (page - 1) * size +
      result.items.length +
      (result.items.length >= size ? 1 : 0);
  setTotal(host, total);
  remoteOf(host).known = total;
  host.data = result.items;
}

/** Failures in a row per host, for `onLoadError`. */
const failures = new WeakMap<object, number>();

type PageLoad = { page: number; size: number; signature: string; seq: number; controller: AbortController };

/** Keeps the error of the latest page and says it. */
function handlePageFailure(host: PagingHost, options: NonNullable<PagingHost['paging']>, page: number, error: unknown): void {
  const remote = remoteOf(host);
  remote.loading = false;
  remote.error = error;
  host.removeAttribute('aria-busy');
  const attempt = (failures.get(host) ?? 0) + 1;
  failures.set(host, attempt);
  options.onLoadError?.({ error, attempt });
  host.emit('load-error', { error, page });
  host.requestUpdate();
}

/** Calls the page loader and applies its result or error unless superseded. */
function handlePageLoad(
  host: PagingHost,
  options: NonNullable<PagingHost['paging']>,
  load: PageLoad,
): void {
  const { page, size, signature, seq, controller } = load;
  const remote = remoteOf(host);
  let promise: Promise<WarDataViewPageLoadResult>;
  try {
    promise = Promise.resolve(
      options.load!(
        {
          page,
          pageSize: size,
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
  promise.then(
    (result) => {
      if (seq !== remote.seq || controller.signal.aborted) return;
      remote.loading = false;
      failures.delete(host);
      host.removeAttribute('aria-busy');
      remote.cache.set(signature, result);
      const limit = options.cachePages ?? 5;
      while (remote.cache.size > limit)
        remote.cache.delete(remote.cache.keys().next().value as string);
      apply(host, result, page, size);
      announce(host, `Page ${page} loaded`);
      host.requestUpdate();
    },
    (error: unknown) => {
      if (seq !== remote.seq || controller.signal.aborted) return;
      handlePageFailure(host, options, page, error);
    },
  );
}

/** Runs after each render: loads the page when page, size, sort or filter changed. */
export function syncPaging(host: PagingHost): void {
  const options = host.paging;
  if (!options?.load || (options.mode && options.mode !== 'pager')) return;
  if (options.prefetch) dataViewFeatures.syncPrefetch?.(host as never);
  const remote = remoteOf(host);
  const state = pagingState(host);
  // Before the total is known any requested page is trusted.
  const info = getPageInfo(host);
  const page = remote.known === undefined ? state.page : info.page;
  const size = info.pageSize;
  const signature = keyOf(host, page, size);
  if (signature === remote.signature) return;
  remote.signature = signature;
  const cached = remote.cache.get(signature);
  if (cached) {
    remote.cache.delete(signature);
    remote.cache.set(signature, cached);
    apply(host, cached, page, size);
    host.requestUpdate();
    return;
  }
  remote.controller?.abort();
  const controller = new AbortController();
  remote.controller = controller;
  const seq = ++remote.seq;
  remote.loading = true;
  remote.error = undefined;
  host.setAttribute('aria-busy', 'true');
  announce(host, `Loading page ${page}`);
  handlePageLoad(host, options, { page, size, signature, seq, controller });
}

registerDataViewFeatures({ syncPaging });
