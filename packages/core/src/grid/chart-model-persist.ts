import type { GridChartModel } from './chart-adapter-interface.js';

export interface GridSavedChart {
  readonly id: string;
  readonly model: GridChartModel;
  readonly columns: readonly string[];
}

/** Models are JSON serialisable. */
export function gridGetChartModels(charts: readonly GridSavedChart[]): string {
  return JSON.stringify(charts);
}

/** Restores charts; missing columns produce a warning instead of a crash. */
export function gridRestoreCharts(
  json: string,
  availableColumns: readonly string[],
): { charts: GridSavedChart[]; warnings: string[] } {
  const warnings: string[] = [];
  const parsed = JSON.parse(json) as GridSavedChart[];
  const charts = parsed.map((c) => {
    const missing = c.columns.filter((col) => !availableColumns.includes(col));
    if (missing.length)
      warnings.push(`Chart ${c.id}: missing columns ${missing.join(', ')}`);
    return {
      ...c,
      columns: c.columns.filter((col) => availableColumns.includes(col)),
    };
  });
  return { charts, warnings };
}
