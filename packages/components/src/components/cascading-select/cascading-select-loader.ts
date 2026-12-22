// Runs work of the code that loads with `loadData`, `remoteSearch` or `resolveValue`.
import { featureModule, loadFeature } from '../../base/features.js';
import type * as Loader from './features/load-data.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import { handleIdle } from './cascading-select-loading.js';

/** Reports that the code could not be loaded; the next call tries again. */
function handleLoaderFailure(host: CascadingSelectHost): void {
  const error = new Error('The loading code could not be loaded.');
  host.emit('loaderror', { node: undefined, error });
}

/** Runs `run` at once when the code is there, else when it arrives. */
export function handleWithLoader(host: CascadingSelectHost, run: (loader: typeof Loader) => void): void {
  const loaded = featureModule<typeof Loader>(host, 'loadData');
  if (loaded) return run(loaded);
  void loadFeature<typeof Loader>(host, 'loadData').then((late) =>
    late ? run(late) : handleLoaderFailure(host),
  );
}

/** Searches the server, shown as searching while the code arrives. */
export function handleSearch(host: CascadingSelectHost, text: string): void {
  const internals = getCascadingSelectInternals(host);
  const loaded = featureModule<typeof Loader>(host, 'loadData');
  if (loaded) return void loaded.handleRemote(host, text);
  const aborts = internals.aborts;
  internals.remoteLoading = true;
  host.requestUpdate();
  void loadFeature<typeof Loader>(host, 'loadData').then((late) => {
    const current = aborts === internals.aborts && text === internals.query;
    if (late && current) return void late.handleRemote(host, text);
    internals.remoteLoading = false;
    host.requestUpdate();
    if (!late) handleLoaderFailure(host);
    handleIdle(host);
  });
}
