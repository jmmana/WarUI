/** Optional heavy parts load on first use, once; failures are reported and can be retried. */
export type HeatmapModuleName = 'crunch' | 'tiles';

const loaders: Record<HeatmapModuleName, () => Promise<unknown>> = {
  crunch: () => import('./heatmap-crunch.js'),
  tiles: () => import('./heatmap-tiles.js'),
};

const cache = new Map<HeatmapModuleName, Promise<unknown>>();
let requests = 0;

export function loadHeatmapModule<T = unknown>(
  name: HeatmapModuleName,
): Promise<T> {
  let found = cache.get(name);
  if (!found) {
    requests++;
    found = loaders[name]().catch((error: unknown) => {
      cache.delete(name);
      throw error;
    });
    cache.set(name, found);
  }
  return found as Promise<T>;
}

/** Names of the modules already requested. */
export const loadedHeatmapModules = (): HeatmapModuleName[] => [
  ...cache.keys(),
];
/** How many real loads happened (repeated calls reuse the first). */
export const heatmapModuleRequests = (): number => requests;
/** Test hook: forget what was loaded. */
export const resetHeatmapModules = (): void => {
  cache.clear();
  requests = 0;
};
/** Replaces a loader, for example to simulate a failing network. */
export function setHeatmapModuleLoader(
  name: HeatmapModuleName,
  loader: () => Promise<unknown>,
): void {
  loaders[name] = loader;
  cache.delete(name);
}
