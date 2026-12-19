import { svg } from 'lit';
import { niceTicks } from '../bar-chart/bar-chart-layout.js';
import { correlation, fit, inside, mean, type WarScatterScale, type XY } from './scatter-math.js';
import type { WarScatterView, WarScatterStats, Frame } from './scatter-types.js';
import { quantile } from './scatter-constants.js';
import type { ScatterChartHost } from './scatter-host.js';
import type { WarScatterChart } from './war-scatter-chart.js';

/** Executes stats for WarScatterChart. */
export function stats(host: ScatterChartHost, keys?: readonly string[]): WarScatterStats {
  const marks = host.visible().filter((m) => !keys || keys.includes(m.key));
  const ys = marks.map((m) => m.y!).sort((a, b) => a - b);
  return {
    count: marks.length,
    meanX: mean(marks.map((m) => m.x!)),
    meanY: mean(ys),
    correlation: correlation(marks.map((m) => [m.x!, m.y!])),
    quartilesY: [quantile(ys, 0.25), quantile(ys, 0.5), quantile(ys, 0.75)],
  };
}

/** Executes getFit for WarScatterChart. */
export function getFit(host: ScatterChartHost) {
  return fit(
    host.visible().map((m) => [m.x!, m.y!]),
    host.trend || 'linear',
  );
}

/** Executes getOutliers for WarScatterChart. */
export function getOutliers(host: ScatterChartHost, deviations = host.outliers || 2): string[] {
  const marks = host.visible();
  const line = fit(
    marks.map((m) => [m.x!, m.y!]),
    'linear',
  );
  if (!line) return [];
  const left = marks.map((m) => m.y! - line.predict(m.x!));
  const spread = Math.sqrt(mean(left.map((v) => v * v)));
  return marks
    .filter((_, i) => spread && Math.abs(left[i]!) > deviations * spread)
    .map((m) => m.key);
}

/** Executes zoom for WarScatterChart. */
export function zoom(host: ScatterChartHost, factor: number, at?: XY): void {
  const f = host.frameBox;
  if (!f) return;
  const [cx, cy] = at ?? [(f.left + f.right) / 2, (f.top + f.bottom) / 2];
  const around = (px: number, c: number) => c + (px - c) / factor;
  const range = (s: Frame['x'], a: number, b: number, c: number): XY => {
    const values = [s.from(around(a, c)), s.from(around(b, c))];
    return [Math.min(...values), Math.max(...values)];
  };
  host.setView({
    x: range(f.x, f.left, f.right, cx),
    y: range(f.y, f.top, f.bottom, cy),
  });
}

/** Executes resetView for WarScatterChart. */
export function resetView(host: ScatterChartHost): void {
  host.setView(undefined);
}

/** Executes setView for WarScatterChart. */
export function setView(host: ScatterChartHost, view: WarScatterView | undefined): void {
  host.view = view;
  host.emit('view-change', { view });
}

/** Executes domain for WarScatterChart. */
export function domain(host: ScatterChartHost, values: number[], own: XY | undefined, view: XY | undefined, type: WarScatterScale,): XY {
  if (view) return view;
  if (own) return own;
  if (type === 'category') return [-0.5, host.categories.length - 0.5];
  const low = Math.min(...values);
  const high = Math.max(...values);
  if (!values.length) return [0, 1];
  if (type === 'log') return [low / 1.2, high * 1.2];
  const pad = (high - low || Math.abs(high) || 1) * 0.06;
  if (type === 'time') return [low - pad, high + pad];
  const ticks = niceTicks(low - pad, high + pad, 5);
  return [
    Math.min(low - pad, ticks[0]!),
    Math.max(high + pad, ticks.at(-1)!),
  ];
}

/** Executes ticks for WarScatterChart. */
export function ticks(host: ScatterChartHost, type: WarScatterScale, [low, high]: XY, count: number,): number[] {
  let ticks: number[];
  if (type === 'category') ticks = host.categories.map((_, i) => i);
  else if (type === 'log') {
    ticks = [];
    for (let e = Math.floor(Math.log10(low)); 10 ** e <= high; e++)
      ticks.push(10 ** e);
  } else if (type === 'time')
    ticks = Array.from(
      { length: count },
      (_, i) => low + ((high - low) * (i + 0.5)) / count,
    );
  else ticks = niceTicks(low, high, count);
  return ticks.filter((t) => t >= low && t <= high);
}

/** Executes at for WarScatterChart. */
export function at(host: ScatterChartHost, event: MouseEvent): XY {
  const box = host.renderRoot.querySelector('svg')!.getBoundingClientRect();
  return [event.clientX - box.x, event.clientY - box.y];
}

/** Executes selectWithin for WarScatterChart. */
export function selectWithin(host: ScatterChartHost, polygon: XY[], add = false): void {
  const f = host.frameBox;
  if (!f || host.selectionMode === 'none') return;
  const found = host.visible()
    .filter((m) => inside([f.x.to(m.x!), f.y.to(m.y!)], polygon))
    .map((m) => m.key);
  host.setSelection(add ? [...new Set([...host.selected, ...found])] : found);
}

/** Executes selectRange for WarScatterChart. */
export function selectRange(host: ScatterChartHost, x: XY, y: XY): void {
  host.setSelection(
    host.visible()
      .filter(
        (m) => m.x! >= x[0] && m.x! <= x[1] && m.y! >= y[0] && m.y! <= y[1],
      )
      .map((m) => m.key),
  );
}
