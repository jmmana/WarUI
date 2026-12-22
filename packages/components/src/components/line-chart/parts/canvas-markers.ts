import type { LineChartHost } from '../line-chart-host.js';
import {
  renderLineMarkers,
  resolveLineMarkerColor,
} from '../line-chart-marker-canvas.js';

/** Draws the markers on the canvas element of the chart. */
export function renderMarkerCanvas(chart: LineChartHost): void {
  const cv =
    chart.renderRoot.querySelector<HTMLCanvasElement>('.marker-canvas');
  const ctx = cv?.getContext?.('2d');
  if (!cv || !ctx) return;
  ctx.clearRect(0, 0, cv.width, cv.height);
  renderLineMarkers(
    ctx,
    chart.markPos,
    (c) => resolveLineMarkerColor(chart, c),
    chart.selectedKeys,
  );
}
