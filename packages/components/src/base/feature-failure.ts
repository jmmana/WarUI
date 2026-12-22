/**
 * Tells a failed feature load from a pending one, so a component can draw a
 * stand-in or a Retry notice instead of leaving a blank.
 * Used by pagination, data-pager, popover, mega-menu and empty-state.
 */
import { featureModule, featuresLoading } from './features.js';

type FeatureHost = HTMLElement & {
  requestUpdate(name?: PropertyKey, oldValue?: unknown): void;
};

const failures = new WeakMap<HTMLElement, Set<string>>();

/** Waits for the host's loads, then records the feature as failed if it never arrived. */
async function watchFeatureLoad(host: FeatureHost, name: string): Promise<void> {
  // At least one turn: loads for properties set during this update start after the render.
  do await featuresLoading(host);
  while (featuresLoading(host));
  if (featureModule(host, name)) return;
  failures.set(host, (failures.get(host) ?? new Set()).add(name));
  host.requestUpdate('warFailed', 0);
}

/**
 * True once a feature the host asked for has failed to load; false while it is
 * pending or loaded. Call it only for a feature the host's properties ask for.
 */
export function hasFeatureFailed(host: FeatureHost, name: string): boolean {
  if (featureModule(host, name)) return false;
  if (failures.get(host)?.has(name)) return true;
  void watchFeatureLoad(host, name);
  return false;
}

/** Forgets the failures of a host and loads again what its properties ask for. */
export function retryFeatures(host: FeatureHost): void {
  failures.delete(host);
  host.requestUpdate();
}
