/** Holds a paint until the features its properties ask for have loaded, and offers Retry when one fails. */
import { html, nothing } from 'lit';
import { featureModule, isFeatureDefault, loadFeature, type WarFeatures } from '../../base/features.js';
import { formatText } from './bar-chart-series-text.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Features that change what the chart draws, so a paint must not run without them. */
const PAINT_FEATURES = ['annotations', 'encoding', 'drill', 'editing', 'controls', 'canvas', 'zoom'];

type Element = Parameters<typeof loadFeature>[0];

/** Reads the loaded module of a feature, or undefined while it is missing. */
export function getChartPart<T>(chart: object, name: string): T | undefined {
  return featureModule<T>(chart as Element, name);
}

/** Loads a feature for a call that needs it now; undefined when the load failed. */
export function loadChartPart<T>(chart: object, name: string): Promise<T | undefined> {
  return loadFeature<T>(chart as Element, name);
}

/** Lists the paint features that the current properties ask for and are not loaded. */
export function listPendingFeatures(chart: BarChartHost): string[] {
  const features = (chart.constructor as { features?: WarFeatures }).features;
  const values = chart as unknown as Record<string, unknown>;
  return PAINT_FEATURES.filter((name) => {
    const props = features?.[name]?.props;
    if (!props || getChartPart(chart, name) || chart.failedParts.has(name)) return false;
    return Object.entries(props).some(([prop, preset]) => !isFeatureDefault(values[prop], preset));
  });
}

/** Loads the given features and remembers the ones that failed, so the paint goes on. */
export async function loadPaintFeatures(chart: BarChartHost, names: string[]): Promise<void> {
  await Promise.all(
    names.map(async (name) => {
      if (!(await loadFeature(chart as unknown as Element, name))) chart.failedParts.add(name);
    }),
  );
}

/** Renders the failure note with its Retry button; it needs no lazy code. */
export function renderPartFailure(chart: BarChartHost) {
  if (![...chart.failedParts].some((name) => !getChartPart(chart, name))) return nothing;
  const retry = () => {
    chart.failedParts.clear();
    chart.requestUpdate();
  };
  return html`<p class="validation" role="alert">
    ${formatText(chart, 'partFailed')}
    <button type="button" class="retry" @click=${retry}>${formatText(chart, 'retry')}</button>
  </p>`;
}
