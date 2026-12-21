import { devWarn } from './dev-warn.js';
import { loadFeature } from './features.js';
import { featureHooks } from './feature-hooks.js';

/** Runs a task with a feature's module, at once when loaded, else after it loads; failures go to `devWarn`. */
export function handleFeatureCall<T>(
  host: Parameters<typeof loadFeature>[0] & { updateComplete: Promise<unknown>; localName?: string },
  name: string,
  task: (feature: T) => void,
  shouldWaitForRender = false,
): void {
  const loaded = featureHooks.run!.featureModule<T>(host, name);
  if (loaded) return task(loaded);
  void loadFeature<T>(host, name)
    .then(async (feature) => {
      if (shouldWaitForRender) await host.updateComplete;
      if (feature) task(feature);
    })
    .catch((error: unknown) => {
      devWarn(host.localName ?? 'war-element', `feature "${name}" call failed: ${String(error)}`);
    });
}
