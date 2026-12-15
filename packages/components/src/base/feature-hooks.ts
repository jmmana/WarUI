import type {
  featuresLoading,
  featureModule,
  flushFeatures,
  noteFeature,
  noteUnloadedFeatures,
  renderFeature,
  trackFeatureHost,
} from './features.js';

/**
 * The feature runtime, filled in by `base/features` when a component that
 * declares `features` loads it. Components without features never import it,
 * so their bundles do not carry it.
 */
export const featureHooks: {
  run?: {
    featuresLoading: typeof featuresLoading;
    featureModule: typeof featureModule;
    flushFeatures: typeof flushFeatures;
    noteFeature: typeof noteFeature;
    noteUnloadedFeatures: typeof noteUnloadedFeatures;
    renderFeature: typeof renderFeature;
    trackFeatureHost: typeof trackFeatureHost;
  };
} = {};
