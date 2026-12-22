import type { WarHeatmapGrid } from './heatmap-data-grid.js';

export { getCorrelationGrid as correlationGrid, getPearson as pearson, getDensityGrid as densityGrid } from './heatmap-data-variants.js';
export { getCluster as cluster, type WarHeatmapLinkage, type WarHeatmapMerge } from './heatmap-data-cluster.js';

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
