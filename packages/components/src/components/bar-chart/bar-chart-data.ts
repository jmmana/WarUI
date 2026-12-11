/** Data pipeline of `war-bar-chart`: any supported shape in, one row per category out. */
import { readPath } from './bar-chart-layout.js';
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

const emptyRaw = (raw: unknown) =>
  raw === null || raw === undefined || raw === '';

/** Why a raw value is not a usable number, or `null` when it is. */
function invalidReason(
  raw: unknown,
  coerce: WarBarChartCoerce | undefined,
): { value: number | null; reason?: DataDiagnostic['reason'] } {
  if (emptyRaw(raw)) return { value: null };
  if (typeof coerce === 'function') {
    const value = coerce(raw);
    return value !== null && Number.isFinite(value)
      ? { value }
      : { value: null, reason: 'not-numeric' };
  }
  if (typeof raw === 'string') {
    if (coerce === 'strict') return { value: null, reason: 'string-rejected' };
    const text = coerce === 'number' ? raw.replace(/[,\s_]/g, '') : raw;
    if (!text.trim()) return { value: null, reason: 'not-numeric' };
    const value = Number(text);
    if (Number.isNaN(value)) return { value: null, reason: 'not-numeric' };
    if (!Number.isFinite(value)) return { value: null, reason: 'infinite' };
    return { value };
  }
  const value = Number(raw);
  if (Number.isNaN(value)) return { value: null, reason: 'not-a-number' };
  if (!Number.isFinite(value)) return { value: null, reason: 'infinite' };
  return { value };
}

const toCategory = (raw: unknown): string => {
  if (raw instanceof Date) return raw.toISOString().slice(0, 10);
  return typeof raw === 'string' || typeof raw === 'number' ? `${raw}` : '';
};

const compareText = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true });

export const rowTotal = (row: WarBarChartRow): number =>
  row.values.reduce<number>((sum, v) => sum + (v ?? 0), 0);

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

function reduce(values: number[], how: PipelineInput['aggregate']): number {
  if (how === 'count') return values.length;
  if (how === 'min') return Math.min(...values);
  if (how === 'max') return Math.max(...values);
  const sum = values.reduce((a, b) => a + b, 0);
  return how === 'mean' ? sum / values.length : sum;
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

export function processData(input: PipelineInput) {
  const warnings: { category: string; series: string; value: unknown }[] = [];
  const diagnostics: DataDiagnostic[] = [];
  const dropped = new Set<WarBarChartRow>();
  let records = toRecords(input.data, input.categoryKey, input.valueKey);
  const { filter, seriesField } = input;
  if (typeof filter === 'function') records = records.filter(filter);
  else if (filter?.length)
    records = records.filter((d) => filter.every((rule) => matches(d, rule)));

  const series = seriesOf(input, records);
  const nameOf = (s: number) => series[s]!.label ?? String(series[s]!.key);
  const grouped = new Map<
    string,
    { datum: unknown; cells: unknown[][]; at: number[][] }
  >();
  records.forEach((datum, index) => {
    // Without a long format or an aggregation every datum keeps its own band.
    const id =
      seriesField || input.aggregate
        ? toCategory(readPath(datum, input.categoryKey))
        : `${index}`;
    let group = grouped.get(id);
    if (!group) {
      group = {
        datum,
        cells: series.map(() => []),
        at: series.map(() => []),
      };
      grouped.set(id, group);
    }
    const cells = group.cells;
    series.forEach((item, s) => {
      if (!seriesField) {
        cells[s]!.push(readPath(datum, item.key));
        group.at[s]!.push(index);
      } else if (String(readPath(datum, seriesField)) === String(item.key)) {
        cells[s]!.push(readPath(datum, input.valueKey));
        group.at[s]!.push(index);
      }
    });
  });

  let rows: WarBarChartRow[] = [...grouped.values()].map(
    ({ datum, cells, at }) => {
      const category = toCategory(readPath(datum, input.categoryKey));
      let drop = false;
      const values = cells.map((list, s) => {
        const numbers: number[] = [];
        list.forEach((raw, k) => {
          const { value, reason } = invalidReason(raw, input.coerce);
          if (value !== null) numbers.push(value);
          else if (reason) {
            const mode = input.invalidValueMode ?? 'gap';
            const rowIndex = at[s]![k]!;
            const field = nameOf(s);
            warnings.push({ category, series: field, value: raw });
            if (mode === 'throw')
              throw new TypeError(
                `Invalid bar value at row ${rowIndex}, field "${field}": ${JSON.stringify(String(raw))}`,
              );
            diagnostics.push({ rowIndex, field, raw, reason, action: mode });
            if (mode === 'zero') numbers.push(0);
            if (mode === 'drop') drop = true;
          }
        });
        if (numbers.length) return reduce(numbers, input.aggregate);
        return input.nullPolicy === 'zero' ? 0 : null;
      });
      const row = { category, datum, values };
      if (drop) dropped.add(row);
      return row;
    },
  );
  if (dropped.size) rows = rows.filter((row) => !dropped.has(row));

  if (input.nullPolicy === 'drop')
    rows = rows.filter((row) => row.values.every((v) => v !== null));

  if (input.categories?.length) {
    const byName = new Map(rows.map((row) => [row.category, row]));
    rows = input.categories.map(
      (category) =>
        byName.get(category) ?? {
          category,
          datum: {},
          values: series.map(() => null),
        },
    );
  }
  const order = input.categoryOrder;
  if (typeof order === 'function')
    rows.sort((a, b) => order(a.category, b.category));
  else if (order === 'asc' || order === 'desc')
    rows.sort(
      (a, b) =>
        compareText(a.category, b.category) * (order === 'asc' ? 1 : -1),
    );
  else if (order === 'reverse') rows.reverse();

  const { sort, topN } = input;
  if (sort) {
    const at = series.findIndex((_, s) => nameOf(s) === sort.by);
    const measure = (row: WarBarChartRow) =>
      at < 0 ? rowTotal(row) : (row.values[at] ?? 0);
    rows.sort((a, b) => {
      const result =
        sort.by === 'category'
          ? compareText(a.category, b.category)
          : measure(a) - measure(b);
      return sort.direction === 'desc' ? -result : result;
    });
  }

  if (topN && topN.count > 0 && rows.length > topN.count) {
    const keep = new Set(
      [...rows].sort((a, b) => rowTotal(b) - rowTotal(a)).slice(0, topN.count),
    );
    const rest = rows.filter((row) => !keep.has(row));
    rows = rows.filter((row) => keep.has(row));
    rows.push({
      category: topN.otherLabel ?? 'Other',
      datum: { members: rest.map((row) => row.datum) },
      values: series.map((_, s) => {
        const numbers = rest.flatMap((row) => row.values[s] ?? []);
        return numbers.length ? reduce(numbers, topN.otherAggregate) : null;
      }),
    });
  }

  if (input.normalize && input.normalize !== 'none') {
    const grand = rows.reduce((sum, row) => sum + rowTotal(row), 0);
    rows = rows.map((row) => {
      const total =
        input.normalize === 'percentOfTotal' ? grand : rowTotal(row);
      return {
        ...row,
        values: row.values.map((v) =>
          v === null || !total ? null : v / total,
        ),
      };
    });
  }
  return { rows, series, warnings, diagnostics };
}
