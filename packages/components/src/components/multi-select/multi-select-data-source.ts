import type { MultiSelectHost } from './multi-select-host.js';

type SourceModule = typeof import('./features/source.js');
import { multiSelectLoadMoreNeeded } from './ms-large.js';
import { MultiSelectModuleLoader } from './ms-perf.js';
import type { AsyncSource } from '@warlockcode/warui-core/listbox/async-source';
import { featureModule, loadFeature } from '../../base/features.js';
import { getErrorText, getValidationContext } from './multi-select-validation.js';
import { syncForm } from './multi-select-form.js';
import { handleStateChange } from './multi-select-open-state.js';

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

/** Runs the async validators once the other rules pass, after asyncDebounce. */
export function handleRunAsync(host: MultiSelectHost): void {
  // Validators taken away while a check runs must not leave it pending.
  const isIdle = !host.asyncRunner.pending && !host.asyncIssues.length;
  if (host.asyncValidators.length === 0 && isIdle) return;
  clearTimeout(host.asyncTimer);
  host.asyncRunner.cancel();
  host.asyncIssues = [];
  const isDecided =
    !host.asyncValidators.length ||
    host.errors.some((issue) => !host.serverIssues.includes(issue));
  if (isDecided) {
    renderPending(host, false);
    return syncForm(host);
  }
  host.asyncRunner.pending = true;
  renderPending(host, true);
  syncForm(host);
  if (host.asyncDebounce > 0)
    host.asyncTimer = setTimeout(() => handleStartAsync(host), host.asyncDebounce);
  else handleStartAsync(host);
}

/** Marks the field busy while a check is waiting or running. */
function renderPending(host: MultiSelectHost, pending: boolean): void {
  host.toggleAttribute('data-pending', pending);
  if (pending) host.setAttribute('aria-busy', 'true');
  else host.removeAttribute('aria-busy');
  host.requestUpdate();
}

/** Calls the async validators and applies the newest answer only. */
function handleStartAsync(host: MultiSelectHost): void {
  const values = [...host.model.values];
  host.emit('validationstart', { value: values });
  void host.asyncRunner
    .run(host.asyncValidators, values, getValidationContext(host, values))
    .then((issues) => {
      if (!issues) return;
      host.asyncIssues = issues;
      renderPending(host, false);
      syncForm(host);
      handleStateChange(host);
      host.emit('validationend', {
        value: values,
        errors: issues.map((issue) =>
          issue.message ? issue : { ...issue, message: getErrorText(host, issue.key) },
        ),
      });
    });
}

/** Drops a waiting or running check when the field leaves the page. */
export function handleStopAsync(host: MultiSelectHost): void {
  if (!host.asyncRunner.pending) return;
  clearTimeout(host.asyncTimer);
  host.asyncRunner.cancel();
  host.isAsyncStopped = true;
  renderPending(host, false);
}

/** Runs the dropped check again once the field is back. */
export function handleResumeAsync(host: MultiSelectHost): void {
  if (!host.isAsyncStopped) return;
  host.isAsyncStopped = false;
  handleRunAsync(host);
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
      if (query !== undefined) host.source?.input(query);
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
