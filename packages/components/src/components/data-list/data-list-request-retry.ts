import type { DataListHost } from './data-list-host.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListProvider,WarDataListSource,WarDataListState } from './types.js';
import { applyAcceptMore, validateResponse, failure } from './data-list-loading-pages.js';
import { applyAutoMode, finish, loadCachedResponse } from './data-list-requests-mutations.js';
import { featureModule, loadFeature } from '../../base/features.js';
import type * as Streaming from './features/streaming.js';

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

/** Executes attempt for WarDataList. */
export async function loadAttempt(host: DataListHost, run: RequestRun, attempt: number): Promise<void> {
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

/** Executes state for WarDataList. */
export function state(host: DataListHost, state: WarDataListState): void {
  if (host.dataState === state) return;
  const previous = host.dataState;
  host.dataState = state;
  host.event('dataStateChange', { previous, state });
  host.requestUpdate();
}
