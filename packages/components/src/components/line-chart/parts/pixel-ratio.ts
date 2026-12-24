/** Redraws a chart when its screen changes density: browser zoom, or another monitor. */
import type { LineChartHost } from '../line-chart-host.js';

const watched = new WeakSet<LineChartHost>();

/** Listens once for the next change of `devicePixelRatio`. */
export function applyPixelRatioWatch(chart: LineChartHost): void {
  if (watched.has(chart)) return;
  const ratio = globalThis.devicePixelRatio || 1;
  const query = globalThis.matchMedia?.(`(resolution: ${ratio}dppx)`);
  if (!query) return;
  watched.add(chart);
  query.addEventListener(
    'change',
    () => {
      watched.delete(chart);
      if (chart.isConnected) chart.requestUpdate('linePart', 0);
    },
    { once: true },
  );
}
