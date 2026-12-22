/** The chart's lazy parts: which change the picture, how to reach them, and the Retry note. */
import { html, nothing } from 'lit';
import { featureModule, loadFeature } from '../../base/features.js';
import { formatText } from './bar-chart-series-text.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Features that change what the chart draws, so a paint must not run without them. */
export const PAINT_FEATURES = ['annotations', 'encoding', 'drill', 'editing', 'controls', 'canvas', 'zoom'];

type Element = Parameters<typeof loadFeature>[0];

/** Reads the loaded module of a feature, or undefined while it is missing. */
export function getChartPart<T>(chart: object, name: string): T | undefined {
  return featureModule<T>(chart as Element, name);
}

/** Loads a feature for a call that needs it now; undefined when the load failed. */
export function loadChartPart<T>(chart: object, name: string): Promise<T | undefined> {
  return loadFeature<T>(chart as Element, name);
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
