import type { LineChartHost } from './line-chart-host.js';
import { applyLinePart } from './line-chart-parts.js';

/** Runs the `source` (retry after an error, or a new view) once its code is here. */
export async function loadSource(chart: LineChartHost): Promise<void> {
  const wasConnected = chart.isConnected;
  if (chart.source !== undefined && chart.source !== null)
    chart.sourceState = { status: 'loading' };
  let work: Promise<void> | undefined;
  await applyLinePart(chart, 'source', (part) => {
    // A chart removed meanwhile must not subscribe: nothing would unsubscribe it.
    if (!wasConnected || chart.isConnected) work = part.loadChartData(chart);
  });
  await work;
}

/** The Retry button: loads the source again, or redraws after a failed download. */
export function applyRetry(chart: LineChartHost): void {
  const failed = chart.isPartFailed;
  chart.isPartFailed = false;
  if (chart.source !== undefined && chart.source !== null)
    return void loadSource(chart);
  if (!failed) return;
  chart.sourceState = { status: 'idle' };
  chart.isResolveForced = true;
  chart.requestUpdate('data');
}
