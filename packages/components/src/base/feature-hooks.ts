import type {
  featuresLoading,
  featureModule,
  flushFeatures,
  noteFeature,
  noteFeatureListener,
  noteUnloadedFeatures,
  renderFeature,
  trackFeatureHost,
  updateFeatureControllers,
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
    noteFeatureListener: typeof noteFeatureListener;
    noteUnloadedFeatures: typeof noteUnloadedFeatures;
    renderFeature: typeof renderFeature;
    trackFeatureHost: typeof trackFeatureHost;
    updateFeatureControllers: typeof updateFeatureControllers;
  };
} = {};
