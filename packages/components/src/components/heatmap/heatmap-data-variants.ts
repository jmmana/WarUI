import { field, toNumber } from '../chart-kit/chart-element.js';
import type { WarHeatmapGrid } from './heatmap-data-grid.js';

/** Pearson correlation between every pair of numeric fields. */
export function getCorrelationGrid(records: unknown[]): WarHeatmapGrid {
  const names = Object.entries((records[0] ?? {}) as Record<string, unknown>)
    .filter(([, v]) => typeof v === 'number')
    .map(([k]) => k);
  const series = names.map((n) =>
    records.map((r) => toNumber(field(r, n)) ?? 0),
  );
  return {
    rows: names,
    columns: names,
    values: series.map((a) => series.map((b) => getPearson(a, b))),
    second: [],
    warnings: [],
  };
}

/** Pearson correlation of two series. */
export function getPearson(a: number[], b: number[]): number | null {
  const mean = (v: number[]) => v.reduce((s, n) => s + n, 0) / v.length;
  const ma = mean(a);
  const mb = mean(b);
  let top = 0;
  let da = 0;
  let db = 0;
  a.forEach((v, i) => {
    top += (v - ma) * (b[i]! - mb);
    da += (v - ma) ** 2;
    db += (b[i]! - mb) ** 2;
  });
  return da && db ? top / Math.sqrt(da * db) : null;
}

/** Smooths points onto a grid with a Gaussian kernel; coordinates are 0 to 100. */
export function getDensityGrid(
  points: unknown[],
  xField: string,
  yField: string,
  weightField: string,
  radius: number,
  cells = 30,
): WarHeatmapGrid {
  const values = Array.from({ length: cells }, (_, row) =>
    Array.from({ length: cells }, (_, column) => {
      const x = ((column + 0.5) / cells) * 100;
      const y = ((row + 0.5) / cells) * 100;
      const total = points.reduce<number>((sum, p) => {
        const dx = (toNumber(field(p, xField)) ?? 0) - x;
        const dy = (toNumber(field(p, yField)) ?? 0) - y;
        const weight = weightField ? (toNumber(field(p, weightField)) ?? 0) : 1;
        return (
          sum + weight * Math.exp(-(dx * dx + dy * dy) / (2 * radius * radius))
        );
      }, 0);
      return total < 0.05 ? null : Math.round(total * 100) / 100;
    }),
  );
  const labels = Array.from({ length: cells }, (_, i) =>
    String(Math.round((i / cells) * 100)),
  );
  return {
    rows: labels,
    columns: labels,
    values,
    second: [],
    warnings: [],
  };
}

/** Two-dimensional histogram of `{x, y}` points. */
export function getBinGrid(
  points: unknown[],
  xField: string,
  yField: string,
  binsX: number | number[],
  binsY: number | number[],
): WarHeatmapGrid {
  const read = points
    .map((p) => [toNumber(field(p, xField)), toNumber(field(p, yField))])
    .filter((p): p is [number, number] => p[0] !== null && p[1] !== null);
  const edges = (values: number[], bins: number | number[]) => {
    if (Array.isArray(bins)) return bins;
    const low = Math.min(...values);
    const step = (Math.max(...values) - low) / bins || 1;
    return Array.from({ length: bins + 1 }, (_, i) => low + i * step);
  };
  const ex = edges(
    read.map((p) => p[0]),
    binsX,
  );
  const ey = edges(
    read.map((p) => p[1]),
    binsY,
  );
  // A point on an edge belongs to the upper bin, except on the last edge.
  const find = (e: number[], v: number) =>
    v === e.at(-1)
      ? e.length - 2
      : e.findIndex((from, i) => v >= from && v < e[i + 1]!);
  const values = ey.slice(1).map(() => ex.slice(1).map(() => 0));
  for (const [x, y] of read) {
    const i = find(ex, x);
    const j = find(ey, y);
    if (i >= 0 && j >= 0) values[j]![i]!++;
  }
  const label = (e: number[]) =>
    e.slice(1).map((to, i) => `${Math.round(e[i]!)}–${Math.round(to)}`);
  return {
    rows: label(ey),
    columns: label(ex),
    values,
    second: [],
    warnings: [],
  };
}
