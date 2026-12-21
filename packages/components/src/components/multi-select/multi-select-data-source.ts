import type { MultiSelectRequestPhase } from './ms-async.js';
import type { MultiSelectHost } from './multi-select-host.js';
import type { DataSourceFn } from '@warlockcode/warui-core/listbox/async-source';
import { multiSelectMapResponse } from './ms-async.js';
import { multiSelectLoadMoreNeeded, multiSelectQueryAllowed } from './ms-large.js';
import { MultiSelectModuleLoader } from './ms-perf.js';
import { multiSelectWithTimeout } from './ms-safety.js';
import { AsyncSource } from '@warlockcode/warui-core/listbox/async-source';
import { syncForm } from './multi-select-form.js';
import { afterStateChange } from './multi-select-open-state.js';
import { siblingValues } from './multi-select-selection.js';

/** Executes checkLoadMore for WarMultiSelect. */
export function checkLoadMore(host: MultiSelectHost, lastVisible: number): boolean {
  const loaded = host.results.length;
  if (
    !multiSelectLoadMoreNeeded(
      lastVisible,
      loaded,
      host.loadThreshold,
      host.hasMore,
      host.totalCount,
    ) ||
    host.loadedMarker === loaded
  )
    return false;
  host.loadedMarker = loaded;
  host.emit('load-more', { offset: loaded, total: host.totalCount });
  return true;
}

/** Executes retryLoad for WarMultiSelect. */
export function retryLoad(host: MultiSelectHost): void {
  host.loadedMarker = -1;
  host.emit('retry-load', { offset: host.results.length });
}

/** Executes whenReady for WarMultiSelect. */
export function whenReady(host: MultiSelectHost): Promise<void> {
  return host.updateComplete.then(() => undefined);
}

/** Executes loadModule for WarMultiSelect. */
export function loadModule(host: MultiSelectHost, name: string): Promise<unknown> {
  host.moduleLoader ??= new MultiSelectModuleLoader(
    host.modules ?? {},
    (phase, n, error) =>
      host.emit(
        `module-${phase === 'start' ? 'load-start' : phase === 'loaded' ? 'loaded' : 'load-error'}`,
        { name: n, error },
      ),
  );
  return host.moduleLoader.load(name);
}

/** Executes ensureLoaded for WarMultiSelect. */
export function ensureLoaded(host: MultiSelectHost, trigger: 'open' | 'focus'): void {
  if (host.loaded || host.loadOn !== trigger) return;
  host.loaded = true;
  host.requestUpdate('options');
}

/** Executes retryLoadChildren for WarMultiSelect. */
export function retryLoadChildren(host: MultiSelectHost, id: unknown): Promise<boolean> {
  return host.expandNode(id);
}

/** Executes runAsync for WarMultiSelect. */
export function handleRunAsync(host: MultiSelectHost): void {
  if (host.asyncValidators.length === 0) return;
  const values = [...host.model.values];
  host.toggleAttribute('data-pending', true);
  void host.asyncRunner
    .run(host.asyncValidators, values, {
      options: values,
      siblings: siblingValues(host),
    })
    .then((issues) => {
      if (!issues) return;
      host.asyncIssues = issues;
      syncForm(host);
      afterStateChange(host);
    });
}

/** Executes setupSource for WarMultiSelect. */
export function syncSetupSource(host: MultiSelectHost): void {
  teardownSource(host);
  if (!host.dataSource) return;
  const user = host.dataSource;
  const note = (phase: MultiSelectRequestPhase, query: string): void => {
    host.emit('request', { phase, query });
    if (host.debugLog) host.requestLog.add({ phase, query, at: Date.now() });
  };
  const wrapped = wrapDataSource(host, user, note);
  const source = new AsyncSource<unknown>({
    dataSource: wrapped,
    debounceMs: host.debounce,
    fetchOnFocus: host.fetchOn === 'focus',
  });
  host.source = source;
  host.unsubscribeSource = source.subscribe(() => host.requestUpdate());
  if (host.fetchOn === 'mount') source.input('');
}

/** Wraps the user data source with request logging, timeout and response checks. */
export function wrapDataSource(host: MultiSelectHost, user: DataSourceFn<unknown>, note: (phase: MultiSelectRequestPhase, query: string) => void) {
  const wrapped: DataSourceFn<unknown> = (ctx) => {
    const query = (ctx as { query?: string }).query ?? '';
    if (host.offline) return Promise.reject(new Error('offline'));
    if (!multiSelectQueryAllowed(query, host.minQueryLength))
      return Promise.resolve([]);
    note('start', query);
    const aborted = (): boolean =>
      (ctx as { signal?: AbortSignal }).signal?.aborted === true;
    return multiSelectWithTimeout(
      Promise.resolve(user({ ...ctx, params: host.sourceParams })),
      host.requestTimeoutMs,
    ).then(
      (res) => {
        if (aborted()) {
          note('abort', query);
          return [];
        }
        if (host.validateResponse && !host.validateResponse(res)) {
          host.emit('data-warning', {
            warnings: [
              {
                code: 'RESPONSE_REJECTED',
                message: 'validateResponse refused the response',
              },
            ],
          });
          return [];
        }
        const mapped = multiSelectMapResponse(res, host.transformResponse);
        host.serverTotal = mapped.total;
        note('success', query);
        return mapped.items;
      },
      (error: unknown) => {
        note(aborted() ? 'abort' : 'error', query);
        throw error;
      },
    );
  };
  return wrapped;
}

/** Executes teardownSource for WarMultiSelect. */
export function teardownSource(host: MultiSelectHost): void {
  host.unsubscribeSource?.();
  host.unsubscribeSource = undefined;
  host.source?.dispose();
  host.source = undefined;
  host.sourceItems = undefined;
}

export * from './multi-select-option-resolution.js';
