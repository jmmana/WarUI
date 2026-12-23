import 'lit';
import type { ChartExportFeature } from '../chart-kit/chart-features.js';
import type { ScatterChartHost } from './scatter-host.js';

/** Executes importFeature for WarScatterChart. */
export function importFeature(): Promise<ChartExportFeature> {
  return import('../bar-chart/bar-chart-export.js');
}

/** Handles keys callback for WarScatterChart. */
export function keys(host: ScatterChartHost, event: KeyboardEvent) {
  if (host.zoomable && ['+', '-', '0'].includes(event.key)) {
    event.preventDefault();
    if (event.key === '0') host.resetView();
    else host.zoom(event.key === '+' ? 1.25 : 0.8);
  }
}

/** Executes styleReport for WarScatterChart. */
export function styleReport(host: ScatterChartHost): { styleElements: number; adoptedSheets: number; styleAttributes: number; nonce: string; } {
  const root = host.renderRoot as ShadowRoot;
  return {
    styleElements: root.querySelectorAll('style').length,
    adoptedSheets: root.adoptedStyleSheets?.length ?? 0,
    styleAttributes: root.querySelectorAll('[style]').length,
    nonce: host.nonce,
  };
}

/** Executes updated for WarScatterChart. */
export function updated(host: ScatterChartHost): void {
  const node = host.renderRoot.querySelector<SVGSVGElement>('svg');
  if (node)
    node.style.touchAction =
      host.zoomable || host.brush || host.editablePoints ? 'none' : '';
  // Only the text parts follow the mode: the plot keeps its geometry so
  // it is never cut off.
  const mode = host.writingMode === 'horizontal-tb' ? '' : host.writingMode;
  for (const part of host.renderRoot.querySelectorAll<HTMLElement>(
    'figure > :not(.body), button, table, [part="legend"]',
  ))
    part.style.writingMode = mode;
  host.style.lineHeight = host.textLineHeight;
  if (node) node.style.writingMode = 'horizontal-tb';
  for (const style of host.renderRoot.querySelectorAll('style'))
    if (host.nonce) style.setAttribute('nonce', host.nonce);
}
