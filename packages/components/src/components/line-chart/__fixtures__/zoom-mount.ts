import '../war-line-chart.js';
import '../full.js';
import type { WarLineChart } from '../war-line-chart.js';
import type { WarLineChartZoomMethods } from '../line-chart-zoom-types.js';

export type ZoomChart = WarLineChart & WarLineChartZoomMethods;

/** A chart of 101 categories with a zoom, rendered. */
export async function mountZoom(
  zoom: object,
  props: object = {},
): Promise<ZoomChart> {
  const data = Array.from({ length: 101 }, (_, i) => ({
    category: `c${i}`,
    value: i % 10,
  }));
  const chart = document.createElement('war-line-chart') as ZoomChart;
  Object.assign(chart, { label: 'Sales', width: 600, data, zoom, ...props });
  document.body.append(chart);
  await settle(chart);
  return chart;
}

export async function settle(chart: WarLineChart): Promise<void> {
  await chart.updateComplete;
  await Promise.resolve();
  await chart.updateComplete;
}
