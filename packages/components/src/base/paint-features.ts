/**
 * Features that change what a component draws: the first paint waits for them,
 * so it is never drawn wrong and then redrawn; a later one never blocks a repaint.
 * Only components that import this file carry it.
 */
import { featureModule, isFeatureDefault, loadFeature, type WarFeatures } from './features.js';

type Host = Parameters<typeof loadFeature>[0] & { hasUpdated: boolean };

/** Painted hosts that already wait for a repaint, so further updates add no waiting. */
const waiting = new WeakSet<Host>();

/** Lists the features of `names` that the properties ask for, are not loaded and have not failed. */
export function getPendingFeatures(
  host: Host,
  names: readonly string[],
  failed: ReadonlySet<string>,
): string[] {
  const features = (host.constructor as { features?: WarFeatures }).features;
  const values = host as unknown as Record<string, unknown>;
  return names.filter((name) => {
    const props = features?.[name]?.props;
    if (!props || featureModule(host, name) || failed.has(name)) return false;
    return Object.entries(props).some(([prop, preset]) => !isFeatureDefault(values[prop], preset));
  });
}

/**
 * Loads what `getPendingFeatures` lists and adds each failure to `failed`; clear it to retry.
 * Before the first paint, returns the promise to wait for. After it, returns
 * undefined and asks the host to repaint once the features settle.
 */
export function loadPaintFeatures(
  host: Host,
  names: readonly string[],
  failed: Set<string>,
): Promise<unknown> | undefined {
  const pending = getPendingFeatures(host, names, failed);
  // One wait per painted host: what is asked for meanwhile is picked up by its repaint.
  if (!pending.length || waiting.has(host)) return undefined;
  const done = Promise.all(
    pending.map(async (name) => {
      if (!(await loadFeature(host, name))) failed.add(name);
    }),
  );
  if (!host.hasUpdated) return done;
  waiting.add(host);
  void done.then(() => {
    waiting.delete(host);
    host.requestUpdate();
  });
  return undefined;
}
