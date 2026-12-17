import type { LineChartHost } from './line-chart-host.js';
import type { WarLineChartResizeDetail } from './line-chart-types.js';
import {
  lineChartDrawMarkers,
  lineChartResolveColor,
} from './line-chart-markers.js';

/** Observe for the line chart. */
export function applyResizeObserver(chart: LineChartHost): void {
  applyResizeUnobserve(chart);
  if (!chart.autoResize || typeof ResizeObserver === 'undefined') return;
  chart.observer = new ResizeObserver((entries) => {
    const box = entries[entries.length - 1]?.contentRect;
    if (box) applySize(chart, Math.round(box.width), Math.round(box.height));
  });
  chart.observer.observe(chart);
  // Re-enabling applies the current size without waiting for the next change.
  const now = chart.getBoundingClientRect();
  if (now.width)
    applySize(chart, Math.round(now.width), Math.round(now.height));
}

/** Unobserve for the line chart. */
export function applyResizeUnobserve(chart: LineChartHost): void {
  chart.observer?.disconnect();
  chart.observer = undefined;
}

/** Apply size for the line chart. */
export function applySize(
  chart: LineChartHost,
  width: number,
  height: number,
): void {
  const old = chart.measured;
  if (width === old.width && height === old.height) return;
  chart.measured = { width, height };
  chart.emit<WarLineChartResizeDetail>('resize', {
    oldSize: old,
    size: { width, height },
  });
}

/** Draw canvas for the line chart. */
export function renderCanvas(chart: LineChartHost): void {
  const cv =
    chart.renderRoot.querySelector<HTMLCanvasElement>('.marker-canvas');
  const ctx = cv?.getContext?.('2d');
  if (!cv || !ctx) return;
  ctx.clearRect(0, 0, cv.width, cv.height);
  lineChartDrawMarkers(
    ctx,
    chart.markPos,
    (c) => lineChartResolveColor(chart, c),
    chart.selectedKeys,
  );
}
