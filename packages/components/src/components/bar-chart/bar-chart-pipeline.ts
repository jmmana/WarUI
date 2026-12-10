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
