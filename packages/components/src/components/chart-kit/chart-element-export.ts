import 'lit';
import { chartFeatureLoaders, type ChartExportFeature, type WarChartFeature } from './chart-features.js';
import type { ChartElementHost } from './chart-element-host.js';

/** Executes importFeature for WarChartElement. */
export function importFeature(host: ChartElementHost, name: WarChartFeature): Promise<ChartExportFeature> {
  return chartFeatureLoaders[name]();
}

/** Executes loadFeature for WarChartElement. */
export async function loadFeature(host: ChartElementHost, name: WarChartFeature = 'export',): Promise<ChartExportFeature> {
  let pending = host.features.get(name);
  if (!pending) {
    host.featureState = 'loading';
    pending = Promise.resolve().then(() => host.importFeature(name));
    host.features.set(name, pending);
  }
  try {
    const feature = await pending;
    host.loadedFeatureSet.add(name);
    host.featureState = '';
    return feature;
  } catch (error) {
    host.features.delete(name);
    host.loadedFeatureSet.delete(name);
    host.featureState = 'error';
    host.emit('feature-error', { feature: name, message: String(error) });
    throw error;
  }
}

/** Computes loadedFeatures for WarChartElement. */
export function loadedFeatures(host: ChartElementHost): WarChartFeature[] {
  return [...host.loadedFeatureSet];
}
