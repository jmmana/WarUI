/** Composable data transforms, typed categories and schema checks of `war-bar-chart`. */
export type WarBarChartTransform = { enabled?: boolean } & (
  | {
      type: 'filter';
      field: string;
      op?: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte';
      value: unknown;
    }
  | { type: 'sort'; field: string; order?: 'asc' | 'desc' }
  | { type: 'topN'; n: number; field: string }
  | {
      type: 'pivot';
      rowField: string;
      columnField: string;
      valueField: string;
      aggregate?: 'sum' | 'mean' | 'count' | 'max' | 'min';
      fill?: number | null;
    }
  | {
      type: 'unpivot';
      fields: string[];
      as?: [string, string];
      keep?: string[];
    }
);

export interface TransformResult {
  data: Record<string, unknown>[];
  stages: Record<string, unknown>[][];
  error?: { stage: number; type: string; message: string };
}

type Rec = Record<string, unknown>;
import type { DataIssue } from './bar-chart-pipeline-dates.js';
export type { DataIssue, TypedCategories } from './bar-chart-pipeline-dates.js';
export {
  formatDate,
  computeTypeCategories as typeCategories,
} from './bar-chart-pipeline-dates.js';

const compare = (a: unknown, b: unknown): number =>
  typeof a === 'number' && typeof b === 'number'
    ? a - b
    : String(a).localeCompare(String(b), undefined, { numeric: true });

export function pivot(
  data: Rec[],
  step: Extract<WarBarChartTransform, { type: 'pivot' }>,
): Rec[] {
  const columns: string[] = [];
  const rows = new Map<string, { row: Rec; cells: Map<string, number[]> }>();
  for (const record of data) {
    const rowKey = String(record[step.rowField]);
    const column = String(record[step.columnField]);
    if (!columns.includes(column)) columns.push(column);
    let entry = rows.get(rowKey);
    if (!entry)
      rows.set(
        rowKey,
        (entry = {
          row: { [step.rowField]: record[step.rowField] },
          cells: new Map(),
        }),
      );
    const list = entry.cells.get(column) ?? [];
    list.push(Number(record[step.valueField]));
    entry.cells.set(column, list);
  }
  const reduce = (values: number[]): number => {
    const how = step.aggregate ?? 'sum';
    if (how === 'count') return values.length;
    if (how === 'max') return Math.max(...values);
    if (how === 'min') return Math.min(...values);
    const total = values.reduce((a, b) => a + b, 0);
    return how === 'mean' ? total / values.length : total;
  };
  return [...rows.values()].map(({ row, cells }) => {
    for (const column of columns) {
      const values = cells.get(column);
      row[column] = values ? reduce(values) : (step.fill ?? null);
    }
    return row;
  });
}

export function unpivot(
  data: Rec[],
  step: Extract<WarBarChartTransform, { type: 'unpivot' }>,
): Rec[] {
  const [nameKey, valueKey] = step.as ?? ['series', 'value'];
  return data.flatMap((record) => {
    const base: Rec = {};
    for (const [key, value] of Object.entries(record))
      if (!step.fields.includes(key) && (!step.keep || step.keep.includes(key)))
        base[key] = value;
    return step.fields.map((field) => ({
      ...base,
      [nameKey]: field,
      [valueKey]: record[field],
    }));
  });
}

function apply(data: Rec[], step: WarBarChartTransform): Rec[] {
  switch (step.type) {
    case 'filter': {
      const op = step.op ?? 'eq';
      return data.filter((r) => {
        const a = r[step.field];
        if (op === 'eq') return a === step.value;
        if (op === 'neq') return a !== step.value;
        const c = compare(a, step.value);
        return op === 'gt'
          ? c > 0
          : op === 'gte'
            ? c >= 0
            : op === 'lt'
              ? c < 0
              : c <= 0;
      });
    }
    case 'sort': {
      const sign = step.order === 'desc' ? -1 : 1;
      return [...data].sort(
        (a, b) => sign * compare(a[step.field], b[step.field]),
      );
    }
    case 'topN':
      return [...data]
        .sort((a, b) => Number(b[step.field]) - Number(a[step.field]))
        .slice(0, Math.max(0, step.n));
    case 'pivot':
      return pivot(data, step);
    case 'unpivot':
      return unpivot(data, step);
    default:
      throw new Error(`Unknown transform ${(step as { type: string }).type}`);
  }
}

/** Runs the steps in array order; a failing step keeps the last good output. */
export function runTransforms(
  data: Rec[],
  steps: WarBarChartTransform[] | undefined,
): TransformResult {
  const stages: Rec[][] = [data];
  let current = data;
  for (const [index, step] of (steps ?? []).entries()) {
    if (step.enabled === false) {
      stages.push(current);
      continue;
    }
    try {
      current = apply(current, step);
      stages.push(current);
    } catch (error) {
      return {
        data: current,
        stages,
        error: {
          stage: index,
          type: step.type,
          message: String((error as Error).message ?? error),
        },
      };
    }
  }
  return { data: current, stages };
}

export interface WarBarChartSchema {
  fields: Record<string, { type: 'string' | 'number'; required?: boolean }>;
  /** Field whose values must be unique. */
  key?: string;
}

/** Checks rows against a schema; issues are deduplicated per kind, field and row. */
export function validateRows(
  data: Rec[],
  schema: WarBarChartSchema | undefined,
): DataIssue[] {
  if (!schema) return [];
  const issues = new Map<string, DataIssue>();
  const add = (issue: DataIssue) =>
    issues.set(`${issue.reason}|${issue.field}|${issue.rowIndex}`, issue);
  const seen = new Set<unknown>();
  data.forEach((record, rowIndex) => {
    for (const [field, rule] of Object.entries(schema.fields)) {
      const raw = record[field];
      if (raw === undefined || raw === null) {
        if (rule.required !== false)
          add({
            rowIndex,
            field,
            raw,
            reason: 'missing field',
            action: 'report',
          });
      } else if (typeof raw !== rule.type)
        add({ rowIndex, field, raw, reason: 'wrong type', action: 'report' });
    }
    if (schema.key) {
      const key = record[schema.key];
      if (seen.has(key))
        add({
          rowIndex,
          field: schema.key,
          raw: key,
          reason: 'duplicate key',
          action: 'report',
        });
      seen.add(key);
    }
  });
  return [...issues.values()];
}

export type ThinningStrategy = 'max' | 'min-max' | 'average';

/**
 * Merges runs of records so no bar is narrower than `minPx`.
 * `max` keeps the largest of each run, `min-max` keeps its smallest and
 * largest, `average` replaces the run by its mean.
 */
export function thinRecords(
  data: Rec[],
  categoryKey: string,
  valueKey: string,
  plotPx: number,
  minPx: number,
  strategy: ThinningStrategy = 'max',
): Rec[] {
  const slots = Math.max(1, Math.floor(plotPx / Math.max(0.1, minPx)));
  if (data.length <= slots) return data;
  const size = Math.ceil(data.length / slots);
  const out: Rec[] = [];
  for (let i = 0; i < data.length; i += size) {
    const run = data.slice(i, i + size);
    const value = (r: Rec) => Number(r[valueKey]);
    const sorted = [...run].sort((a, b) => value(a) - value(b));
    if (strategy === 'average') {
      const mean = run.reduce((s, r) => s + value(r), 0) / run.length;
      out.push({
        ...run[0]!,
        [categoryKey]: run[0]![categoryKey],
        [valueKey]: mean,
      });
    } else if (strategy === 'min-max' && run.length > 1) {
      const lo = sorted[0]!;
      const hi = sorted.at(-1)!;
      out.push(...(run.indexOf(lo) < run.indexOf(hi) ? [lo, hi] : [hi, lo]));
    } else out.push(sorted.at(-1)!);
  }
  return out;
}
