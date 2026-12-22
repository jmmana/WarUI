/** Runs a data source or provider request: loaded with `dataSource` or `dataProvider`. */
import { WarDataListCache } from '../cache.js';
import type { DataListHost } from '../data-list-host.js';
import type { RequestRun } from '../data-list-types.js';
import type { WarDataListProvider,WarDataListRequest,WarDataListResponse,WarDataListSource } from '../types.js';
import { validateResponse, failure } from '../data-list-loading-pages.js';
import { finish } from '../data-list-requests-mutations.js';
import { handleSetItems } from '../data-list-items-source.js';
import { setMode } from '../data-list-reconcile-mode.js';
import { featureModule, loadFeature } from '../../../base/features.js';
import type * as Streaming from './streaming.js';

/** Executes decideMode for WarDataList. */
function applyAutoMode(host: DataListHost, response: WarDataListResponse, run: RequestRun): boolean {
  if (host.mode !== 'auto' || host.modeSettled) return false;
  host.modeSettled = true;
  const client =
    response.total !== undefined && response.total <= host.autoThreshold;
  setMode(host, client ? 'client' : 'server', 'auto');
  if (client && response.items.length < response.total!) {
    host.total = response.total;
    finish(host, run);
    host.load();
    return true;
  }
  return false;
}

/** Executes cached for WarDataList. */
async function loadCachedResponse(host: DataListHost, run: RequestRun, provider: WarDataListProvider, request: WarDataListRequest,): Promise<WarDataListResponse> {
  const store = host.cacheStore!;
  const result = await store.get(provider, request);
  if (result.status !== 'miss')
    host.event('cacheHit', {
      request,
      stale: result.status === 'stale',
      hits: store.hits,
      misses: store.misses,
    });
  if (result.revalidation) {
    host.revalidating = true;
    void result.revalidation.then((fresh) => {
      host.revalidating = false;
      if (
        fresh &&
        host.latestRun === run &&
        !host.runs.has(run) &&
        !run.append &&
        host.cacheStore === store
      ) {
        host.total = fresh.total;
        host.nextCursor = fresh.nextCursor;
        host.hasMore = fresh.hasMore;
        host.applySource(fresh.items);
        host.event('dataLoad', {
          request,
          response: fresh,
          attempt: 1,
          revalidated: true,
        });
      }
      host.requestUpdate();
    });
  }
  return result.response;
}

/** Executes acceptMore for WarDataList. */
function applyAcceptMore(host: DataListHost, response: WarDataListResponse, request: WarDataListRequest,): void {
  const known = new Set(
    host.rawItems.map((item, index) => host.getKey(item, index)),
  );
  const fresh = response.items.filter((item, index) => {
    const key = host.getKey(item, host.rawItems.length + index);
    if (host.itemKey !== undefined && known.has(key)) {
      console.warn(
        `WarDataList skipped an already loaded key: ${String(key)}`,
      );
      return false;
    }
    return true;
  });
  host.loadingMore = false;
  host.moreFailed = false;
  host.hasMore =
    response.hasMore ??
    (response.total !== undefined
      ? host.rawItems.length + fresh.length < response.total
      : response.items.length >= request.count);
  if (response.items.length === 0) host.hasMore = false;
  handleSetItems(host, [...host.rawItems, ...fresh]);
  host.state('ready');
  host.moreAnnouncement = `${fresh.length} more items loaded`;
  host.announcement = host.moreAnnouncement;
}

/** Tells whether the source is a stream (observable or async iterable). */
function isStreamSource(run: RequestRun): boolean {
  const source = run.source;
  return (
    !run.provider &&
    !!source &&
    typeof source === 'object' &&
    ('subscribe' in source || Symbol.asyncIterator in source)
  );
}

/** Calls the source or provider and applies the optional request timeout. */
function loadResult(host: DataListHost, run: RequestRun): unknown {
  const source = run.source;
  const request = run.request!;
  let result: unknown;
  if (run.provider) {
    const provider = source as WarDataListProvider;
    if (host.cache) host.cacheStore ??= new WarDataListCache(host.cache);
    result = host.cacheStore
      ? loadCachedResponse(host, run, provider, request)
      : typeof provider === 'function'
        ? provider(request)
        : provider.getData(request);
  } else result = typeof source === 'function' ? source(request) : source;
  if (host.timeout > 0)
    result = Promise.race([
      Promise.resolve(result),
      new Promise((_, reject) => {
        const timer = setTimeout(
          () => reject(new Error('WarDataList request timeout')),
          host.timeout,
        );
        run.cleanups.add(() => clearTimeout(timer));
      }),
    ]);
  return result;
}

/** Accepts a settled result; returns true when the mode decision ends the run. */
function applyAcceptResult(host: DataListHost, run: RequestRun, result: unknown, attempt: number): boolean {
  const request = run.request!;
  if (run.provider) {
    const response = validateResponse(host, result, request.count);
    host.total = response.total;
    if (applyAutoMode(host, response, run)) return true;
    host.nextCursor = response.nextCursor;
    host.hasMore = response.hasMore;
    if (run.append) applyAcceptMore(host, response, request);
    else host.applySource(response.items);
    host.event('dataLoad', { request, response, attempt });
  } else {
    host.applySource(result);
    host.event('dataLoad', {
      request,
      response: { items: result },
      attempt,
    });
  }
  return false;
}

/** Runs one attempt of a request and applies or reports its outcome. */
export async function handleAttempt(host: DataListHost, run: RequestRun, attempt: number): Promise<void> {
  if (!host.runs.has(run)) return;
  try {
    if (isStreamSource(run)) {
      const source = run.source as WarDataListSource;
      // No await once loaded: the subscription starts in the same task.
      const feature =
        featureModule<typeof Streaming>(host, 'streaming') ??
        (await loadFeature<typeof Streaming>(host, 'streaming'));
      // Not an `Error`: the error view then shows its own text.
      if (!feature) failure(host, run, { code: 'load-failed' }, attempt);
      else feature.loadStream(host, run, source, attempt, { failure, finish });
      return;
    }
    host.event('dataRequest', { request: run.request!, attempt });
    const result = await loadResult(host, run);
    if (!host.runs.has(run)) return;
    if (applyAcceptResult(host, run, result, attempt)) return;
    finish(host, run);
  } catch (error) {
    failure(host, run, error, attempt);
  }
}
