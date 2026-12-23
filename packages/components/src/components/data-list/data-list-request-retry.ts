import type { DataListHost } from './data-list-host.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListState } from './types.js';
import { failure } from './data-list-loading-pages.js';
import { featureModule, loadFeature } from '../../base/features.js';
import type * as Provider from './features/provider.js';

/** Runs one attempt of a request, once the request code is there. */
export async function loadAttempt(host: DataListHost, run: RequestRun, attempt: number): Promise<void> {
  if (!host.runs.has(run)) return;
  // No await once loaded: the source is called in the same task.
  const feature =
    featureModule<typeof Provider>(host, 'provider') ??
    (await loadFeature<typeof Provider>(host, 'provider'));
  // Not an `Error`: the error view then shows its own text.
  if (!feature) failure(host, run, { code: 'load-failed' }, attempt);
  else await feature.handleAttempt(host, run, attempt);
}

/** Executes state for WarDataList. */
export function state(host: DataListHost, state: WarDataListState): void {
  if (host.dataState === state) return;
  const previous = host.dataState;
  host.dataState = state;
  host.event('dataStateChange', { previous, state });
  host.requestUpdate();
}
