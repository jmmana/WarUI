/**
 * Tells a failed feature load from a pending one, so a component can draw a
 * stand-in or a Retry notice instead of leaving a blank.
 * Used by pagination, data-pager, popover, mega-menu, empty-state,
 * image-comparer, pie-chart and sparkline.
 */
import {
  featureModule,
  featuresLoading,
  isFeatureDefault,
  type WarFeatures,
} from './features.js';

type FeatureHost = HTMLElement & {
  requestUpdate(name?: PropertyKey, oldValue?: unknown): void;
  /** Per feature: false while one wait runs, true once failed. */
  warFailed?: Record<string, boolean> | undefined;
};

/** Waits for the host's loads, then records the feature as failed if it never arrived. */
async function handleFeatureLoad(
  host: FeatureHost,
  name: string,
  state: Record<string, boolean>,
): Promise<void> {
  // At least one turn: loads for properties set during this update start after the render.
  do await featuresLoading(host);
  while (featuresLoading(host));
  if (featureModule(host, name)) return;
  state[name] = true;
  host.requestUpdate('', 0);
}

/**
 * True once a feature the host asked for has failed to load; false while it is
 * pending or loaded. Call it only for a feature the host's properties ask for.
 */
export function hasFeatureFailed(host: FeatureHost, name: string): boolean {
  if (featureModule(host, name)) return false;
  const state = (host.warFailed ??= {});
  return (state[name] ??= (void handleFeatureLoad(host, name, state), false));
}

/** True when a property of the host differs from the feature's declared default. */
export function isFeatureRequested(host: FeatureHost, name: string): boolean {
  const { features } = host.constructor as unknown as { features: WarFeatures };
  const values = host as unknown as Record<string, unknown>;
  return Object.entries(features[name]!.props).some(
    ([prop, initial]) => !isFeatureDefault(values[prop], initial),
  );
}

/** Forgets the failures of a host and loads again what its properties ask for. */
export function loadFailedFeatures(host: FeatureHost): void {
  host.warFailed = undefined;
  host.requestUpdate();
}
