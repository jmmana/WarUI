/** Data pipeline of `war-bar-chart`: any supported shape in, one row per category out. */
import {
  createRows,
  computeTopRows,
  computeRecords,
  computeNormalizedRows,
  computeRows,
  computeSortedRows,
} from './bar-chart-data-rows.js';
import { computeTotal } from './bar-chart-data-values.js';
import { readPath } from './bar-chart-layout.js';

export { computeTotal as rowTotal };
import type {
  WarBarChartAccessor,
  WarBarChartFilterRule,
  WarBarChartRow,
  WarBarChartSort,
  WarBarChartTopN,
} from './bar-chart-types.js';

export interface DataSeries {
  key: WarBarChartAccessor;
  label?: string;
  color?: string;
  stack?: string;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Turns arrays, `{category: value}` maps, `Map`s and column objects into records. */
export function toRecords(
  data: unknown,
  categoryKey: WarBarChartAccessor,
  valueKey: WarBarChartAccessor,
): unknown[] {
  if (Array.isArray(data)) return data;
  const name = typeof categoryKey === 'function' ? 'category' : categoryKey;
  const value = typeof valueKey === 'function' ? 'value' : valueKey;
  if (data instanceof Map)
    return [...(data as Map<unknown, unknown>)].map(([k, v]) => ({
      [name]: k,
      [value]: v,
    }));
  if (!isObject(data)) return [];
  const columns = Object.entries(data);
  if (columns.length && columns.every(([, v]) => Array.isArray(v))) {
    const length = Math.max(...columns.map(([, v]) => (v as unknown[]).length));
    return Array.from({ length }, (_, i) =>
      Object.fromEntries(columns.map(([k, v]) => [k, (v as unknown[])[i]])),
    );
  }
  return columns.map(([k, v]) => ({ [name]: k, [value]: v }));
}

function matches(datum: unknown, rule: WarBarChartFilterRule): boolean {
  const actual = readPath(datum, rule.field);
  const { op, value } = rule;
  if (op === 'eq') return actual === value;
  if (op === 'neq') return actual !== value;
  if (op === 'in') return Array.isArray(value) && value.includes(actual);
  if (op === 'contains') return String(actual).includes(String(value));
  const a = Number(actual);
  const b = Number(value);
  if (op === 'gt') return a > b;
  if (op === 'gte') return a >= b;
  return op === 'lt' ? a < b : a <= b;
}

export type WarBarChartCoerce =
  'strict' | 'number' | ((raw: unknown) => number | null);

export interface DataDiagnostic {
  rowIndex: number;
  field: string;
  raw: unknown;
  reason: 'not-a-number' | 'infinite' | 'not-numeric' | 'string-rejected';
  action: 'gap' | 'zero' | 'drop';
}

export interface PipelineInput {
  data: unknown;
  categoryKey: WarBarChartAccessor;
  valueKey: WarBarChartAccessor;
  series: readonly DataSeries[];
  seriesField?: string;
  valueFields?: readonly string[];
  categories?: readonly string[];
  categoryOrder?:
    'data' | 'asc' | 'desc' | 'reverse' | ((a: string, b: string) => number);
  filter?: ((datum: unknown) => boolean) | readonly WarBarChartFilterRule[];
  aggregate?: 'sum' | 'mean' | 'count' | 'min' | 'max';
  nullPolicy?: 'gap' | 'zero' | 'drop';
  invalidValueMode?: 'gap' | 'zero' | 'drop' | 'throw';
  coerce?: WarBarChartCoerce;
  sort?: WarBarChartSort;
  topN?: WarBarChartTopN;
  normalize?: 'none' | 'percentOfTotal' | 'percentOfCategory';
}

function seriesOf(input: PipelineInput, records: unknown[]): DataSeries[] {
  const { seriesField } = input;
  if (seriesField) {
    const names = input.series.length
      ? input.series.map((s) => String(s.key))
      : [...new Set(records.map((d) => String(readPath(d, seriesField))))];
    return names.map((name, i) => ({ ...input.series[i], key: name }));
  }
  if (input.series.length) return [...input.series];
  if (input.valueFields?.length)
    return input.valueFields.map((key) => ({ key, label: key }));
  return [{ key: input.valueKey, label: 'Value' }];
}

/** Turns raw data into rows of values per category and series. */
export function computeData(input: PipelineInput) {
  const warnings: { category: string; series: string; value: unknown }[] = [];
  const diagnostics: DataDiagnostic[] = [];
  const sink = { warnings, diagnostics, dropped: new Set<WarBarChartRow>() };
  let records = toRecords(input.data, input.categoryKey, input.valueKey);
  const { filter } = input;
  if (typeof filter === 'function') records = records.filter(filter);
  else if (filter?.length)
    records = records.filter((d) => filter.every((rule) => matches(d, rule)));

  const series = seriesOf(input, records);
  const nameOf = (s: number) => series[s]!.label ?? String(series[s]!.key);
  let rows = createRows(
    computeRecords(records, series, input),
    input,
    sink,
    nameOf,
  );
  if (input.nullPolicy === 'drop')
    rows = rows.filter((row) => row.values.every((v) => v !== null));
  rows = computeRows(rows, series, input);
  computeSortedRows(rows, series, input, nameOf);
  rows = computeNormalizedRows(computeTopRows(rows, series, input), input);
  return { rows, series, warnings, diagnostics };
}

export { computeData as processData };
