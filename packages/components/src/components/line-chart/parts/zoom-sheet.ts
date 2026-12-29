/** Adds the styles of one zoom feature to the chart, once. */
import type { CSSResult } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';

/** Adopts `styles` in the shadow root unless they are there. */
export function applySheet(chart: LineChartHost, styles: CSSResult): void {
  const root = chart.renderRoot as ShadowRoot;
  const sheet = styles.styleSheet;
  if (sheet && !root.adoptedStyleSheets.includes(sheet))
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}
