import { field, toNumber } from '../chart-kit/chart-element.js';
import type { WarHeatmapGrid } from './heatmap-data-grid.js';

/** Pearson correlation between every pair of numeric fields. */
export function correlationGrid(records: unknown[]): WarHeatmapGrid {
  const names = Object.entries((records[0] ?? {}) as Record<string, unknown>)
    .filter(([, v]) => typeof v === 'number')
    .map(([k]) => k);
  const series = names.map((n) =>
    records.map((r) => toNumber(field(r, n)) ?? 0),
  );
  return {
    rows: names,
    columns: names,
    values: series.map((a) => series.map((b) => pearson(a, b))),
    second: [],
    warnings: [],
  };
}

/** Executes pearson. */
export function pearson(a: number[], b: number[]): number | null {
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
export function densityGrid(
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

export type WarHeatmapLinkage = 'average' | 'single' | 'complete';

export interface WarHeatmapMerge {
  a: number;
  b: number;
  distance: number;
}

/** Agglomerative clustering; returns the leaf order and the merges. */
export function cluster(
  vectors: (number | null)[][],
  linkage: WarHeatmapLinkage,
  distance: 'euclidean' | 'correlation',
): { order: number[]; merges: WarHeatmapMerge[] } {
  const clean = vectors.map((v) => v.map((n) => n ?? 0));
  const between = (i: number, j: number) =>
    distance === 'correlation'
      ? 1 - (pearson(clean[i]!, clean[j]!) ?? 0)
      : Math.hypot(...clean[i]!.map((v, k) => v - clean[j]![k]!));
  const groups = clean.map((_, i) => ({ id: i, leaves: [i] }));
  const merges: WarHeatmapMerge[] = [];
  while (groups.length > 1) {
    let best = { i: 0, j: 1, d: Infinity };
    for (let i = 0; i < groups.length; i++)
      for (let j = i + 1; j < groups.length; j++) {
        const all = groups[i]!.leaves.flatMap((a) =>
          groups[j]!.leaves.map((b) => between(a, b)),
        );
        const d =
          linkage === 'single'
            ? Math.min(...all)
            : linkage === 'complete'
              ? Math.max(...all)
              : all.reduce((s, n) => s + n, 0) / all.length;
        if (d < best.d) best = { i, j, d };
      }
    const a = groups[best.i]!;
    const b = groups[best.j]!;
    merges.push({ a: a.id, b: b.id, distance: best.d });
    groups.splice(best.j, 1);
    groups[best.i] = {
      id: clean.length + merges.length - 1,
      leaves: [...a.leaves, ...b.leaves],
    };
  }
  return { order: groups[0]?.leaves ?? [], merges };
}

/** Block means of `factor` x `factor` cells, with the first label of each block: a coarse first picture. */
export function coarsen(grid: WarHeatmapGrid, factor: number): WarHeatmapGrid {
  const f = Math.max(1, Math.floor(factor));
  if (f === 1) return grid;
  const rows: string[] = [];
  const columns: string[] = [];
  for (let r = 0; r < grid.rows.length; r += f) rows.push(grid.rows[r]!);
  for (let c = 0; c < grid.columns.length; c += f)
    columns.push(grid.columns[c]!);
  const block = (source: (number | null)[][], r0: number, c0: number) => {
    let sum = 0;
    let n = 0;
    for (let r = r0; r < Math.min(source.length, r0 + f); r++)
      for (let c = c0; c < Math.min(source[r]?.length ?? 0, c0 + f); c++) {
        const v = source[r]![c];
        if (v !== null && v !== undefined) {
          sum += v;
          n++;
        }
      }
    return n ? sum / n : null;
  };
  const values = rows.map((_, ri) =>
    columns.map((_, ci) => block(grid.values, ri * f, ci * f)),
  );
  return { ...grid, rows, columns, values, second: [] };
}
