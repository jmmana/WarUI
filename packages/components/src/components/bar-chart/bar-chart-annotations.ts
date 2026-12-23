/** Draws grid lines, reference lines, bands, statistics and annotations. */
import { svg } from 'lit';
import type {
  WarBarChartStatBand,
  WarBarChartStatLine,
} from './bar-chart-annotation-types.js';

import { computeAcross } from './bar-chart-annotations-style.js';

import type { BarShape } from './bar-chart-layout.js';

import { deviation, mean, percentile } from './bar-chart-stats.js';

export interface Geometry {
  plot: { x: number; y: number; width: number; height: number };
  horizontal: boolean;
  scale: (value: number) => number;
  low: number;
  high: number;
  ticks: number[];
  /** Axes of `valueAxes` that series are bound to. */
  axes?: {
    id: string;
    scale: (value: number) => number;
    low: number;
    high: number;
  }[];
  band: number;
  bandStart: (category: number) => number;
  categories: string[];
  shapes: BarShape[];
  /** Values per category and series, including missing ones. */
  rows: (number | null)[][];
  seriesNames: string[];
  seriesColors: string[];
  stacked: boolean;
}

export {
  renderBands,
  renderReferenceLines,
} from './bar-chart-annotations-bands.js';
export { getOf as axisOf } from './bar-chart-annotation-values.js';
export type { Handlers } from './bar-chart-annotations-bands.js';
export {
  renderGrid,
  computeValues as minorValues,
} from './bar-chart-annotations-grid.js';
export {
  computePoint as anchorPoint,
  resolveCollisions as avoidCollisions,
  renderAnnotations,
} from './bar-chart-annotations-notes.js';
export {
  getOf as dashOf,
  severityColors,
} from './bar-chart-annotations-style.js';

export interface Statistic {
  type: string;
  series: number | undefined;
  value: number;
  label: string;
}

/** Computes every statistic line, per series or on stack totals if asked. */
export function statistics(g: Geometry, lines: WarBarChartStatLine[]) {
  const result: Statistic[] = [];
  for (const line of lines) {
    const read = (values: (number | null)[]) =>
      values.flatMap((v) =>
        v === null ? (line.ignoreNulls === false ? [0] : []) : [v],
      );
    const wanted = line.series ? g.seriesNames.indexOf(line.series) : -1;
    const columns = g.seriesNames.map((_, i) => i);
    const groups: [number | undefined, number[]][] =
      line.scope === 'stack'
        ? [
            [
              undefined,
              g.rows.map((r) => r.reduce<number>((s, v) => s + (v ?? 0), 0)),
            ],
          ]
        : line.scope === 'series'
          ? columns.map((i) => [i, read(g.rows.map((r) => r[i] ?? null))])
          : wanted >= 0
            ? [[wanted, read(g.rows.map((r) => r[wanted] ?? null))]]
            : [[undefined, read(g.rows.flat())]];
    for (const [series, values] of groups) {
      if (!values.length) continue;
      const value =
        line.type === 'mean'
          ? mean(values)
          : percentile(
              values,
              line.type === 'median' ? 50 : (line.p ?? 90),
              line.interpolation,
            );
      const name =
        line.label ??
        (line.type === 'percentile' ? `P${line.p ?? 90}` : line.type);
      result.push({
        type: line.type,
        series,
        value,
        label:
          line.scope === 'series' ? `${name} ${g.seriesNames[series!]}` : name,
      });
    }
  }
  return result;
}

/** Renders the stat lines. */
export function renderStatLines(
  g: Geometry,
  stats: Statistic[],
  lines: WarBarChartStatLine[],
  format: (v: number) => string,
) {
  const inherit = lines.some((l) => l.inheritSeriesColor);
  return stats.map((stat) => {
    const color =
      inherit && stat.series !== undefined
        ? g.seriesColors[stat.series]!
        : 'var(--war-color-on-surface)';
    const at = g.scale(stat.value);
    return svg`<g class="stat" data-stat=${stat.type}>
      ${computeAcross(g, at, 'stat-line', `stroke:${color}`)}
      <text class="annotation-text" x=${g.horizontal ? at + 4 : g.plot.x + 4}
        y=${g.horizontal ? g.plot.y + 12 : at - 4}>${stat.label}: ${format(stat.value)}</text>
    </g>`;
  });
}

/** Limits of the standard deviation band over every value. */
export function deviationRange(g: Geometry, band: WarBarChartStatBand) {
  const values = g.rows.flat().filter((v): v is number => v !== null);
  const spread = (band.k ?? 1) * deviation(values, band.population ?? true);
  return { from: mean(values) - spread, to: mean(values) + spread };
}
