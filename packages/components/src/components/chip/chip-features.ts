import {
  type WarChipFeature,
  type WarChipFeatureState,
} from './chip-reliability.js';
import { setChipFault } from './chip-faults.js';
import type { WarChipHost } from './chip-host.js';

/** Registers a rarely used feature; loads on first `loadFeature()` call when `lazy` is true. */
export function setChipFeature(
  host: WarChipHost,
  name: string,
  loader: () => Promise<unknown>,
): void {
  host.features.set(name, { loader, state: 'idle', loads: 0 });
  syncChipFeatures(host);
  if (!host.lazy) void loadChipFeature(host, name);
}

/** Loads a registered feature once; concurrent calls share the promise. Resolves true when ready. */
export async function loadChipFeature(
  host: WarChipHost,
  name: string,
): Promise<boolean> {
  const feature = host.features.get(name);
  if (!feature) return false;
  if (feature.state === 'ready') return true;
  if (!feature.promise) {
    feature.state = 'loading';
    feature.loads += 1;
    syncChipFeatures(host);
    feature.promise = Promise.resolve()
      .then(() => feature.loader())
      .then((result) => {
        feature.result = result;
        feature.state = 'ready';
      })
      .catch((error: unknown) => {
        feature.state = 'failed';
        feature.promise = undefined;
        setChipFault(host, `feature:${name}`, error);
      })
      .finally(() => syncChipFeatures(host));
  }
  await feature.promise;
  return (feature.state as WarChipFeatureState) === 'ready';
}

/** Metadata for all registered lazy features. */
export function getChipFeatureList(host: WarChipHost): WarChipFeature[] {
  return [...host.features].map(([name, feature]) => ({
    name,
    state: feature.state,
    loads: feature.loads,
  }));
}

/** Has chip loading feature. */
export function hasChipLoadingFeature(host: WarChipHost): boolean {
  return Object.values(host.featureStates).includes('loading');
}

/** Sync chip features. */
export function syncChipFeatures(host: WarChipHost): void {
  host.featureStates = Object.fromEntries(
    [...host.features].map(([name, feature]) => [name, feature.state]),
  );
}
