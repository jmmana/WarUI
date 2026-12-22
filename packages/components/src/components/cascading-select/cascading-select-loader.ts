// Runs work of the code that loads with `loadData`, `remoteSearch` or `resolveValue`.
import { featureModule, loadFeature } from '../../base/features.js';
import type * as Loader from './features/load-data.js';
import type { CascadingSelectHost } from './cascading-select-host.js';

/** Runs `run` at once when the code is there, else when it arrives. */
export function handleWithLoader(host: CascadingSelectHost, run: (loader: typeof Loader) => void): void {
  const loaded = featureModule<typeof Loader>(host, 'loadData');
  if (loaded) run(loaded);
  else void loadFeature<typeof Loader>(host, 'loadData').then((late) => late && run(late));
}
