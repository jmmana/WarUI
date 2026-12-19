import { svg } from 'lit';
import { exportTokens, themes } from '@warlockcode/warui-themes';
import { scale } from './scatter-math.js';
import type { ChartExportFeature } from '../chart-kit/chart-features.js';
import { contrast } from './scatter-constants.js';
import type { ScatterChartHost } from './scatter-host.js';
import type { WarScatterChart } from './war-scatter-chart.js';

/** Executes importFeature for WarScatterChart. */
export function importFeature(host: ScatterChartHost): Promise<ChartExportFeature> {
  return import('../bar-chart/bar-chart-export.js');
}

/** Handles down callback for WarScatterChart. */
export function down(host: ScatterChartHost, event: PointerEvent) {
  const target = event.target as Element;
  if (!target.closest?.('svg')) return;
  const key = target.closest<SVGElement>('.mark')?.dataset['key'];
  if (!(host.zoomable || host.brush || (host.editablePoints && key))) return;
  host.gesture = {
    start: host.at(event),
    key,
    view: { x: host.frameBox.xDomain, y: host.frameBox.yDomain },
    dragged: false,
  };
}

/** Handles move callback for WarScatterChart. */
export function move(host: ScatterChartHost, event: PointerEvent) {
  if (!(event.target as Element).closest?.('svg')) return;
  const here = host.at(event);
  if (host.crosshair) host.cursor = here;
  const g = host.gesture;
  if (!g || !(event.buttons & 1)) return;
  const [x0, y0] = g.start;
  if (Math.hypot(here[0] - x0, here[1] - y0) > 4) g.dragged = true;
  if (!g.dragged) return;
  const f = host.frameBox;
  if (host.editablePoints && g.key) return;
  if (host.brush === 'box')
    host.band = [g.start, [here[0], y0], here, [x0, here[1]]];
  else if (host.brush === 'lasso')
    host.band = [...(host.band ?? [g.start]), here];
  else if (host.zoomable && g.view) {
    const from = scale(host.xType, g.view.x!, [f.left, f.right]);
    const up = scale(host.yType, g.view.y!, [f.bottom, f.top]);
    const dx = here[0] - x0;
    const dy = here[1] - y0;
    host.setView({
      x: [from.from(f.left - dx), from.from(f.right - dx)],
      y: [up.from(f.bottom - dy), up.from(f.top - dy)],
    });
  }
}

/** Handles release callback for WarScatterChart. */
export function release(host: ScatterChartHost, event: PointerEvent) {
  const g = host.gesture;
  if (!g?.dragged) return;
  if (host.editablePoints && g.key) {
    const [x, y] = host.at(event);
    const round = (v: number) => Math.round(v * 10) / 10;
    host.movePoint(
      g.key,
      round(host.frameBox.x.from(x)),
      round(host.frameBox.y.from(y)),
    );
  } else if (host.band) host.selectWithin(host.band, event.shiftKey);
  host.band = null;
}

/** Handles swallow callback for WarScatterChart. */
export function swallow(host: ScatterChartHost, event: Event) {
  // The click that ends a drag must not also select the point under it.
  if (host.gesture?.dragged) event.stopPropagation();
  host.gesture = null;
}

/** Handles wheel callback for WarScatterChart. */
export function wheel(host: ScatterChartHost, event: WheelEvent) {
  if (!host.zoomable || !(event.target as Element).closest?.('svg')) return;
  event.preventDefault();
  host.zoom(event.deltaY < 0 ? 1.2 : 1 / 1.2, host.at(event));
}

/** Handles keys callback for WarScatterChart. */
export function keys(host: ScatterChartHost, event: KeyboardEvent) {
  if (host.zoomable && ['+', '-', '0'].includes(event.key)) {
    event.preventDefault();
    if (event.key === '0') host.resetView();
    else host.zoom(event.key === '+' ? 1.25 : 0.8);
  }
}

/** Executes exportTokens for WarScatterChart. */
export function handleExportTokens(host: ScatterChartHost, scope = ':root'): Promise<string> {
  const dark = host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-color-scheme: dark)',
  ).matches;
  const name =
    host.theme === 'auto' || !host.theme
      ? dark
        ? 'dark'
        : 'light'
      : host.theme;
  const css = exportTokens(name, scope);
  const palette =
    (themes as Record<string, Record<string, string>>)[name] ?? {};
  const ratio = contrast(palette['on-surface'], palette['surface']);
  return Promise.resolve(
    ratio
      ? `/* contrast on-surface on surface: ${ratio.toFixed(2)}:1 */\n${css}`
      : css,
  );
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
