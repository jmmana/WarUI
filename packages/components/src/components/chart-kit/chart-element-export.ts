import { svg } from 'lit';
import { chartFeatureLoaders, type ChartExportFeature, type WarChartFeature } from './chart-features.js';
import type { WarChartExportKind } from './chart-types.js';
import type { ChartElementHost } from './chart-element-host.js';
import type { WarChartElement } from './chart-element.js';

/** Executes toSVG for WarChartElement. */
export async function toSVG(host: ChartElementHost): Promise<string> {
  return (await import('./features/export.js')).toSVG(host as unknown as WarChartElement);
}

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

/** Executes exportTokens for WarChartElement. */
export async function exportTokens(host: ChartElementHost): Promise<string> {
  return (await import('./features/export.js')).exportTokens(host as unknown as WarChartElement);
}

/** Executes toPNG for WarChartElement. */
export async function toPNG(host: ChartElementHost, scale = 2): Promise<Blob> {
  const feature = await host.loadFeature('export');
  return feature.toPng(await host.toSVG(), scale);
}

/** Executes toCSV for WarChartElement. */
export async function toCSV(host: ChartElementHost): Promise<string> {
  return (await import('./features/export.js')).toCSV(host as unknown as WarChartElement);
}

/** Executes download for WarChartElement. */
export async function download(host: ChartElementHost, kind: WarChartExportKind = 'png'): Promise<void> {
  const type = {
    svg: 'image/svg+xml',
    csv: 'text/csv',
    json: 'application/json',
  };
  const feature = await host.loadFeature('export');
  const blob =
    kind === 'png'
      ? await host.toPNG()
      : new Blob(
          [
            kind === 'svg'
              ? await host.toSVG()
              : kind === 'csv'
                ? await host.toCSV()
                : JSON.stringify(host.getItems(), null, 2),
          ],
          { type: type[kind] },
        );
  feature.download(
    blob,
    feature.fileName(
      { fileName: host.exportName },
      host.heading || 'chart',
      kind,
    ),
  );
}

/** Executes print for WarChartElement. */
export function print(host: ChartElementHost): void {
  const title = host.heading || host.text.chart;
  void Promise.all([host.toSVG(), host.loadFeature('export')])
    .then(([svgText, feature]) => feature.printSvg(svgText, title))
    .catch(() => undefined);
}
