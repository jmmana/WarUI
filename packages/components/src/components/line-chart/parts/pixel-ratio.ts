/** Redraws a chart when its screen changes density: browser zoom, or another monitor. */
import type { ReactiveControllerHost } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';

const watched = new WeakSet<LineChartHost>();

const getRatio = (): number => globalThis.devicePixelRatio || 1;

/**
 * Watches `devicePixelRatio` while the chart is on the page. Back on the page,
 * a chart whose screen changed meanwhile is drawn again.
 */
export function applyPixelRatioWatch(chart: LineChartHost): void {
  if (watched.has(chart) || !globalThis.matchMedia) return;
  watched.add(chart);
  let ratio = getRatio();
  let query: MediaQueryList | undefined;
  const stop = () => query?.removeEventListener('change', handleChange);
  const listen = () => {
    ratio = getRatio();
    query = globalThis.matchMedia(`(resolution: ${ratio}dppx)`);
    query.addEventListener('change', handleChange);
  };
  function handleChange(): void {
    stop();
    listen();
    chart.requestUpdate('linePart', 0);
  }
  // Added from here, so a plain chart carries none of this.
  (chart as unknown as ReactiveControllerHost).addController({
    hostConnected: () => {
      stop();
      if (getRatio() !== ratio) handleChange();
      else listen();
    },
    hostDisconnected: stop,
  });
  // A chart that is off the page when first drawn waits to be connected.
  if (!chart.isConnected) stop();
}
