import type {
  featuresLoading,
  featureModule,
  loadChangedFeatures,
  noteFeature,
  loadListenerFeatures,
  noteUnloadedFeatures,
  renderFeature,
  syncFeatureHost,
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
    loadChangedFeatures: typeof loadChangedFeatures;
    noteFeature: typeof noteFeature;
    loadListenerFeatures: typeof loadListenerFeatures;
    noteUnloadedFeatures: typeof noteUnloadedFeatures;
    renderFeature: typeof renderFeature;
    syncFeatureHost: typeof syncFeatureHost;
    updateFeatureControllers: typeof updateFeatureControllers;
  };
} = {};
