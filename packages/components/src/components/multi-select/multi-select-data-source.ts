import type { MultiSelectHost } from './multi-select-host.js';

type SourceModule = typeof import('./features/source.js');
import { multiSelectLoadMoreNeeded } from './ms-large.js';
import { MultiSelectModuleLoader } from './ms-perf.js';
import type { AsyncSource } from '@warlockcode/warui-core/listbox/async-source';
import { featureModule, loadFeature } from '../../base/features.js';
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

/** Connects the data source, through a stand-in while its code is on the way. */
export function syncSetupSource(host: MultiSelectHost): void {
  teardownSource(host);
  if (!host.dataSource) return;
  const module = featureModule<SourceModule>(host, 'source');
  if (module) module.syncNewSource(host);
  else host.source = createPendingSource(host) as unknown as AsyncSource<unknown>;
}

/** Stands in for the source: loading, then an error whose Retry loads again. */
function createPendingSource(host: MultiSelectHost) {
  let query: string | undefined;
  const pending = {
    state: 'loading' as 'loading' | 'error',
    results: [] as readonly unknown[],
    input(text: string): void {
      query = text;
    },
    retry(): void {
      // Retry asks for results, so fetch once the source is there.
      query ??= host.query;
      pending.state = 'loading';
      host.requestUpdate();
      void load();
    },
    dispose(): void {},
  };
  const load = async (): Promise<void> => {
    const module = await loadFeature<SourceModule>(host, 'source');
    // Replaced or removed meanwhile: nothing to take over.
    if ((host.source as unknown) !== pending) return;
    if (module) {
      module.syncNewSource(host);
      if (query !== undefined) (host.source as AsyncSource<unknown> | undefined)?.input(query);
    } else pending.state = 'error';
    host.requestUpdate();
  };
  void load();
  return pending;
}

/** Executes teardownSource for WarMultiSelect. */
export function teardownSource(host: MultiSelectHost): void {
  host.unsubscribeSource?.();
  host.unsubscribeSource = undefined;
  host.source?.dispose();
  host.source = undefined;
  host.sourceItems = undefined;
}

export { getWrappedDataSource as wrapDataSource } from './features/source.js';
export * from './multi-select-option-resolution.js';
