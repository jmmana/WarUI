import type { WarBarChartRow } from './bar-chart-types.js';

export type AggregationMethod = 'sum' | 'mean' | 'max' | 'min' | 'count';

/** Zoom-out aggregation of large datasets. */
export interface WarBarChartAggregation {
  enabled?: boolean;
  method?: AggregationMethod;
  /** Raw bars are shown once each gets at least this many pixels. Default 4. */
  minPixelsPerBar?: number;
}

/** Windowed rendering of large datasets. */
export interface WarBarChartVirtualization {
  enabled?: boolean;
  /** Extra rows kept beyond the window; only counted in `renderedBound`. Default 0. */
  buffer?: number;
}

export interface AggregationResult {
  rows: WarBarChartRow[];
  /** Raw rows merged into each bucket (1 when untouched). */
  size: number;
  method: AggregationMethod;
  aggregated: boolean;
}

function reduce(values: number[], method: AggregationMethod): number | null {
  if (method === 'count') return values.length;
  if (!values.length) return null;
  const sum = values.reduce((a, b) => a + b, 0);
  if (method === 'sum') return sum;
  if (method === 'mean') return sum / values.length;
  return method === 'max' ? Math.max(...values) : Math.min(...values);
}

/** Merges runs of rows so each bucket keeps at least `minPixelsPerBar`. */
export function aggregateRows(
  rows: WarBarChartRow[],
  plotPx: number,
  options: WarBarChartAggregation | undefined,
): AggregationResult {
  const method = options?.method ?? 'max';
  const min = Math.max(0.1, options?.minPixelsPerBar ?? 4);
  const slots = Math.max(1, Math.floor(plotPx / min));
  if (!options?.enabled || rows.length <= slots)
    return { rows, size: 1, method, aggregated: false };
  const size = Math.ceil(rows.length / slots);
  const out: WarBarChartRow[] = [];
  for (let i = 0; i < rows.length; i += size) {
    const run = rows.slice(i, i + size);
    const first = run[0]!.category;
    const last = run.at(-1)!.category;
    const width = run[0]!.values.length;
    out.push({
      category: run.length > 1 ? `${first} – ${last}` : first,
      datum: {
        aggregated: run.length > 1,
        method,
        from: first,
        to: last,
        count: run.length,
      },
      values: Array.from({ length: width }, (_, k) =>
        reduce(
          run.map((r) => r.values[k]).filter((v): v is number => v !== null),
          method,
        ),
      ),
    });
  }
  return { rows: out, size, method, aggregated: true };
}

/** Rows a windowed render draws: the window plus the buffer. */
export function renderedBound(visible: number, buffer = 0): number {
  return visible + 2 * Math.max(0, buffer);
}
