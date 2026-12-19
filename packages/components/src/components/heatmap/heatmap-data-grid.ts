import { field, toNumber } from '../chart-kit/chart-element.js';

export interface WarHeatmapGrid {
  rows: string[];
  columns: string[];
  /** `null` means no data; it is never drawn or counted as zero. */
  values: (number | null)[][];
  /** Second measure, when `secondaryField` is set. */
  second: (number | null)[][];
  warnings: string[];
}

export type WarHeatmapCombine =
  'sum' | 'mean' | 'count' | 'min' | 'max' | 'median';

export type WarHeatmapCombineFn = (values: number[]) => number;

export type WarHeatmapTimeBucket = 'weekday-hour' | 'day' | 'month';

/** Executes combineValues. */
export function combineValues(
  values: number[],
  how: WarHeatmapCombine | WarHeatmapCombineFn,
): number | null {
  if (typeof how === 'function') return how(values);
  if (how === 'count') return values.length;
  if (!values.length) return null;
  const sum = values.reduce((a, b) => a + b, 0);
  if (how === 'sum') return sum;
  if (how === 'mean') return sum / values.length;
  if (how === 'min') return Math.min(...values);
  if (how === 'max') return Math.max(...values);
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[mid]!
    : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/** Executes matrixGrid. */
export function matrixGrid(
  data: unknown[][],
  rows: string[] | undefined,
  columns: string[] | undefined,
): WarHeatmapGrid {
  const width = Math.max(0, ...data.map((r) => r.length));
  const warnings: string[] = [];
  const values = data.map((row, y) => {
    if (row.length !== width)
      warnings.push(`row ${y + 1}: ${row.length} of ${width} values`);
    return Array.from({ length: width }, (_, x) => {
      const raw = row[x];
      const value = toNumber(raw);
      if (value === null && raw !== null && raw !== undefined)
        warnings.push(
          `row ${y + 1}, column ${x + 1}: "${JSON.stringify(raw)}" is not a number`,
        );
      return value;
    });
  });
  return {
    rows: values.map((_, i) => rows?.[i] ?? String(i + 1)),
    columns: Array.from(
      { length: width },
      (_, i) => columns?.[i] ?? String(i + 1),
    ),
    values,
    second: [],
    warnings,
  };
}

export interface WarHeatmapPivot {
  x: string;
  y: string;
  value: string;
  second: string;
  combine: WarHeatmapCombine | WarHeatmapCombineFn;
  rows?: string[] | undefined;
  columns?: string[] | undefined;
}

/** Pivots flat records; labels keep the order of first appearance. */
export function pivotGrid(
  records: unknown[],
  p: WarHeatmapPivot,
): WarHeatmapGrid {
  const rows = [...(p.rows ?? [])];
  const columns = [...(p.columns ?? [])];
  const cells = new Map<string, [number[], number[]]>();
  const warnings: string[] = [];
  let missing = 0;
  for (const record of records) {
    const x = field(record, p.x) as string | undefined;
    const y = field(record, p.y) as string | undefined;
    if (x === undefined || y === undefined) {
      missing++;
      continue;
    }
    const column = String(x);
    const row = String(y);
    if (!columns.includes(column)) columns.push(column);
    if (!rows.includes(row)) rows.push(row);
    const key = `${row}\n${column}`;
    const cell = cells.get(key) ?? [[], []];
    const value = toNumber(field(record, p.value));
    if (value !== null) cell[0].push(value);
    const second = p.second ? toNumber(field(record, p.second)) : null;
    if (second !== null) cell[1].push(second);
    cells.set(key, cell);
  }
  if (missing)
    warnings.push(`${missing} records have no "${p.x}" or "${p.y}" field`);
  const read = (i: 0 | 1) =>
    rows.map((row) =>
      columns.map((column) => {
        const cell = cells.get(`${row}\n${column}`);
        return cell?.[i].length ? combineValues(cell[i], p.combine) : null;
      }),
    );
  return {
    rows,
    columns,
    values: read(0),
    second: p.second ? read(1) : [],
    warnings,
  };
}

/** Two-dimensional histogram of `{x, y}` points. */
export function binGrid(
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
