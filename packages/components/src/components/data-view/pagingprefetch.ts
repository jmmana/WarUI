import { registerDataViewFeatures } from './features.js';
import { keyOf } from './pagingremote.js';
import { getPageInfo, remoteOf, type PagingHost } from './paging.js';

export interface WarDataViewPrefetchPlan {
  /** Pages to request, nearest first. */
  fetch: number[];
  /** In-flight pages that are no longer ahead of the user. */
  abort: number[];
}

/**
 * Pages to prefetch ahead of `page` in the scroll direction. Faster scrolling
 * widens the lookahead when velocityAware is on; maxConcurrent caps requests.
 */
export function planPrefetch(input: {
  page: number;
  pageCount: number;
  direction: 1 | -1;
  pages: number;
  velocity?: number;
  velocityAware?: boolean;
  maxConcurrent: number;
  inFlight: readonly number[];
  cached: ReadonlySet<number>;
}): WarDataViewPrefetchPlan {
  const ahead = input.velocityAware
    ? input.pages + Math.floor(Math.abs(input.velocity ?? 0) / 1000)
    : input.pages;
  const wanted: number[] = [];
  for (let step = 1; step <= ahead; step++) {
    const page = input.page + step * input.direction;
    if (page >= 1 && page <= input.pageCount) wanted.push(page);
  }
  const abort = input.inFlight.filter((p) => !wanted.includes(p));
  const active = input.inFlight.filter((p) => wanted.includes(p));
  const room = Math.max(0, input.maxConcurrent - active.length);
  const fetch = wanted
    .filter((p) => !input.cached.has(p) && !active.includes(p))
    .slice(0, room);
  return { fetch, abort };
}

const flights = new WeakMap<object, Map<number, AbortController>>();

/** Requests that failed: not prefetched again, only asked for when the page is needed. */
const failed = new WeakMap<object, Set<string>>();

/** Starts one prefetch request and stores its result in the page cache. */
function handlePrefetchStart(
  host: PagingHost,
  options: NonNullable<PagingHost['paging']>,
  remote: ReturnType<typeof remoteOf>,
  map: Map<number, AbortController>,
  page: number,
  pageSize: number,
): void {
  const controller = new AbortController();
  map.set(page, controller);
  const signature = keyOf(host, page, pageSize);
  Promise.resolve(
    options.load!(
      {
        page,
        pageSize,
        sort: host.sortDescriptors ?? [],
        filter: host.searchText ?? '',
      },
      controller.signal,
    ),
  ).then(
    (result) => {
      if (controller.signal.aborted) return;
      remote.cache.set(signature, result);
      handlePrefetchEnd(map, page, controller);
    },
    () => {
      // A turn back aborted it: nothing failed, and the page may be asked for again.
      if (controller.signal.aborted) return;
      const bad = failed.get(host) ?? new Set<string>();
      failed.set(host, bad.add(signature));
      handlePrefetchEnd(map, page, controller);
    },
  );
}

/** Forgets a request in flight, unless a newer one for the page has taken its place. */
function handlePrefetchEnd(map: Map<number, AbortController>, page: number, controller: AbortController): void {
  if (map.get(page) === controller) map.delete(page);
}

/** Requests upcoming pages into the page cache; outdated ones are aborted. */
export function handlePrefetchPages(
  host: PagingHost,
  direction: 1 | -1,
  velocity = 0,
): WarDataViewPrefetchPlan | undefined {
  const options = host.paging;
  if (!options?.load || !options.prefetch) return undefined;
  const info = getPageInfo(host);
  const remote = remoteOf(host);
  let map = flights.get(host);
  if (!map) flights.set(host, (map = new Map<number, AbortController>()));
  const cached = new Set<number>();
  for (let p = 1; p <= info.pageCount; p++) {
    const signature = keyOf(host, p, info.pageSize);
    if (remote.cache.has(signature) || failed.get(host)?.has(signature))
      cached.add(p);
  }
  const plan = planPrefetch({
    page: info.page,
    pageCount: info.pageCount,
    direction,
    pages: options.prefetch.pages ?? 1,
    velocity,
    velocityAware: options.prefetch.velocityAware,
    maxConcurrent: options.prefetch.maxConcurrent ?? 2,
    inFlight: [...map.keys()],
    cached,
  });
  for (const page of plan.abort) {
    map.get(page)?.abort();
    map.delete(page);
  }
  for (const page of plan.fetch) handlePrefetchStart(host, options, remote, map, page, info.pageSize);
  if (plan.fetch.length) {
    options.onPrefetch?.({ pages: plan.fetch, direction });
    host.emit('prefetch', { pages: plan.fetch, direction });
  }
  return plan;
}

/** The published name. */
export const prefetchPages = handlePrefetchPages;

const watched = new WeakSet<object>();

/** True when the page should not spend requests the user has not asked for. */
const isSaving = (): boolean =>
  document.hidden ||
  !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** With `paging.prefetch`, asks for the pages ahead as the list is scrolled. */
export function syncPrefetch(host: PagingHost): void {
  if (watched.has(host)) return;
  watched.add(host);
  let top = host.scrollTop;
  let at = performance.now();
  host.addEventListener(
    'scroll',
    () => {
      const now = performance.now();
      const delta = host.scrollTop - top;
      if (!delta || now - at < 100) return;
      const velocity = (delta * 1000) / (now - at);
      top = host.scrollTop;
      at = now;
      if (!isSaving()) handlePrefetchPages(host, delta > 0 ? 1 : -1, velocity);
    },
    { passive: true },
  );
}

registerDataViewFeatures({ prefetchPages, planPrefetch, syncPrefetch });
