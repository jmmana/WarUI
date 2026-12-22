import { devWarn } from './dev-warn.js';
import { loadFeature } from './features.js';
import { featureHooks } from './feature-hooks.js';

/**
 * Runs a task with a feature's module: at once when it has loaded, otherwise
 * after it loads (and, when asked, after the host rendered). Only for methods
 * whose effect is not read synchronously (focus, scroll); a method whose result
 * or events callers read on the next line must stay synchronous in the core.
 * A failed load or a throwing task is reported with `devWarn`, never lost silently.
 */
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
