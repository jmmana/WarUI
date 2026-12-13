import { gridPivotKeyOf } from './pivot-value-zone.js';
import type { GridChartModel } from './chart-adapter-interface.js';

export interface GridRangeSelection {
  readonly columns: readonly string[];
  readonly rows: readonly Readonly<Record<string, unknown>>[];
}

export interface GridRangeChartOptions {
  readonly type: 'bar' | 'line' | 'pie';
  readonly categoryColumn?: string;
  readonly headers?: Readonly<Record<string, string>>;
}

export interface GridRangeChartResult {
  readonly model?: GridChartModel;
  readonly notice?: string;
  readonly error?: string;
}

/** Category column: explicit, otherwise the first non-numeric column in the selection. */
export function gridInferCategoryColumn(
  sel: GridRangeSelection,
): string | undefined {
  return sel.columns.find((c) =>
    sel.rows.some((r) => typeof r[c] !== 'number'),
  );
}

/** Builds a chart model from a cell selection; series names come from headers; pie uses the first series with a notice. */
export function gridCreateRangeChart(
  sel: GridRangeSelection,
  opts: GridRangeChartOptions,
): GridRangeChartResult {
  const category = opts.categoryColumn ?? gridInferCategoryColumn(sel);
  const numeric = sel.columns.filter(
    (c) => c !== category && sel.rows.every((r) => typeof r[c] === 'number'),
  );
  if (numeric.length === 0)
    return { error: 'The selection has no numeric columns to chart' };
  let series = numeric.map((c) => ({
    name: opts.headers?.[c] ?? c,
    values: sel.rows.map((r) => (typeof r[c] === 'number' ? r[c] : null)),
  }));
  let notice: string | undefined;
  if (opts.type === 'pie' && series.length > 1) {
    series = series.slice(0, 1);
    notice = 'Pie charts show only the first series';
  }
  const model: GridChartModel = {
    version: 1,
    type: opts.type,
    categories: sel.rows.map((r, i) =>
      category ? gridPivotKeyOf(r[category]) : String(i + 1),
    ),
    series,
    axisTitles: {},
  };
  return notice ? { model, notice } : { model };
}

/** Multi-range selections combine when their shapes are compatible. */
export function gridCombineRanges(
  ranges: readonly GridRangeSelection[],
): GridRangeSelection | { error: string } {
  const first = ranges[0];
  if (!first) return { error: 'No ranges selected' };
  if (ranges.some((r) => r.columns.join('|') !== first.columns.join('|')))
    return {
      error: 'Selected ranges have different columns and cannot be combined',
    };
  return { columns: first.columns, rows: ranges.flatMap((r) => r.rows) };
}
