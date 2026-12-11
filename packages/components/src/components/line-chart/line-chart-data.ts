/** Input shaping for `war-line-chart`: turns tuples, columns, typed arrays and long-format rows into records. No DOM. */
import {
  readField,
  toNumber,
  type LineIssue,
  type LineSeriesOptions,
} from './line-chart-core.js';

export type LineTransform =
  | {
      type: 'filter';
      fn: (row: Record<string, unknown>, index: number) => boolean;
    }
  | {
      type: 'map';
      fn: (
        row: Record<string, unknown>,
        index: number,
      ) => Record<string, unknown>;
    }
  | { type: 'cumulative'; field: string }
  | { type: 'movingAverage'; field: string; window: number }
  | { type: 'normalize'; field: string };

export interface LineFieldRule {
  type?: 'number' | 'string';
  required?: boolean;
  nullable?: boolean;
  min?: number;
  max?: number;
}

export interface LineDataOptions {
  /** Long-format rows: one series per distinct value of `by`. */
  groupBy?: { by: string; x?: string; y: string };
  /** How text, booleans and locale formatted values become numbers. */
  numbers?: 'strict' | 'loose' | { locale?: string; booleans?: boolean };
  /** Unsorted or repeated categories: sort them, keep input order, or reject the data. */
  xOrder?: 'sort' | 'input' | 'reject';
  /** Keeps only the newest points. */
  maxPoints?: number;
  transforms?: LineTransform[];
  schema?: Record<string, LineFieldRule>;
  /** How a data change is noticed. */
  changeDetection?: 'reference' | 'shallow' | 'version' | 'manual';
  version?: unknown;
  /** Rebase bigint values on their minimum. */
  rebase?: boolean;
  /** Parse x values (ISO text, epoch numbers, Date objects) into ISO date text. */
  time?: { unit?: 'ms' | 's' | 'auto'; withTime?: boolean };
  /** Field that identifies a record across updates. */
  pointKey?: string;
  /** What a source emission does: replace the data or append to it. */
  sourceMode?: 'replace' | 'append';
}

export interface LineInput {
  data: unknown;
  series: LineSeriesOptions[];
  categoryKey: string;
  valueKey: string;
}
export interface LineShaped extends LineInput {
  data: unknown[];
  issues: LineIssue[];
  /** Offsets removed by `rebase`, by field. */
  offsets: Record<string, bigint>;
}

const isTyped = (v: unknown): v is ArrayLike<number | bigint> =>
  ArrayBuffer.isView(v) && !(v instanceof DataView);

/** Numbers from text with a locale's separators, or booleans, per the rule. */
export function lineChartParseNumber(
  raw: unknown,
  rule: LineDataOptions['numbers'] = 'strict',
): number | null {
  if (typeof raw === 'bigint') return Number(raw);
  const plain = toNumber(raw);
  if (plain !== null || rule === 'strict') return plain;
  const opts = typeof rule === 'object' ? rule : {};
  if (typeof raw === 'boolean')
    return opts.booleans || rule === 'loose' ? (raw ? 1 : 0) : null;
  if (typeof raw !== 'string') return null;
  const parts = new Intl.NumberFormat(opts.locale ?? 'en').formatToParts(
    -12345.6,
  );
  const group = parts.find((p) => p.type === 'group')?.value ?? ',';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  const cleaned = raw
    .trim()
    .split(group)
    .join('')
    .replace(decimal, '.')
    .replace(/[^\d.eE+-]/g, '');
  return toNumber(cleaned);
}

function fromColumns(
  cols: Record<string, ArrayLike<unknown>>,
  input: LineInput,
): LineShaped | undefined {
  const names = Object.keys(cols);
  if (!names.length) return undefined;
  const length = Math.max(...names.map((n) => cols[n]!.length));
  const x = names.includes(input.categoryKey) ? input.categoryKey : names[0]!;
  const rows = Array.from({ length }, (_, i) => {
    const row: Record<string, unknown> = {};
    for (const n of names) row[n] = cols[n]![i];
    return row;
  });
  const series = input.series.length
    ? input.series
    : names.filter((n) => n !== x).map((n) => ({ yField: n, name: n }));
  return {
    ...input,
    data: rows,
    series,
    categoryKey: x,
    issues: [],
    offsets: {},
  };
}

function pivot(rows: unknown[], g: NonNullable<LineDataOptions['groupBy']>) {
  const x = g.x;
  const groups = new Map<string, Record<string, unknown>>();
  const keys: string[] = [];
  const names: string[] = [];
  rows.forEach((row, i) => {
    const gv = String(readField(row, g.by));
    if (!names.includes(gv)) names.push(gv);
    const cat = x ? String(readField(row, x)) : String(i);
    let out = groups.get(cat);
    if (!out) {
      out = { __x: x ? readField(row, x) : i };
      groups.set(cat, out);
      keys.push(cat);
    }
    out[`g:${gv}`] = readField(row, g.y);
  });
  return { rows: keys.map((k) => groups.get(k)!), names };
}

function transform(
  rows: Record<string, unknown>[],
  steps: readonly LineTransform[],
): Record<string, unknown>[] {
  let out = rows;
  for (const t of steps) {
    if (t.type === 'filter') out = out.filter(t.fn);
    else if (t.type === 'map') out = out.map(t.fn);
    else {
      const vals = out.map((r) => toNumber(r[t.field]));
      let next: (number | null)[];
      if (t.type === 'cumulative') {
        let sum = 0;
        next = vals.map((v) => (v === null ? null : (sum += v)));
      } else if (t.type === 'movingAverage') {
        next = vals.map((_, i) => {
          const win = vals
            .slice(Math.max(0, i - t.window + 1), i + 1)
            .filter((v): v is number => v !== null);
          return win.length
            ? win.reduce((a, b) => a + b, 0) / win.length
            : null;
        });
      } else {
        const nums = vals.filter((v): v is number => v !== null);
        const lo = Math.min(...nums);
        const span = Math.max(...nums) - lo;
        next = vals.map((v) =>
          v === null ? null : span === 0 ? 0 : (v - lo) / span,
        );
      }
      out = out.map((r, i) => ({ ...r, [t.field]: next[i] }));
    }
  }
  return out;
}

/** Validates records against a schema; one issue per violated rule and field. */
export function lineChartValidate(
  rows: readonly unknown[],
  schema: Record<string, LineFieldRule>,
): LineIssue[] {
  const issues: LineIssue[] = [];
  for (const [field, rule] of Object.entries(schema)) {
    const found = new Set<string>();
    const add = (code: string, message: string) => {
      if (found.has(code)) return;
      found.add(code);
      issues.push({ code: code as LineIssue['code'], message, series: field });
    };
    for (const row of rows) {
      const v = readField(row, field);
      if (v === undefined || v === null) {
        if (rule.required) add('schema-required', `"${field}" is required`);
        else if (v === null && rule.nullable === false)
          add('schema-null', `"${field}" must not be null`);
        continue;
      }
      if (rule.type === 'number' && toNumber(v) === null)
        add('schema-type', `"${field}" must be a number`);
      if (rule.type === 'string' && typeof v !== 'string')
        add('schema-type', `"${field}" must be a string`);
      const n = toNumber(v);
      if (n !== null && rule.min !== undefined && n < rule.min)
        add('schema-range', `"${field}" is below ${rule.min}`);
      if (n !== null && rule.max !== undefined && n > rule.max)
        add('schema-range', `"${field}" is above ${rule.max}`);
    }
  }
  return issues;
}

/** An ISO text (UTC) for an ISO string, epoch number or Date; undefined when it is none of them. */
export function lineChartParseTime(
  raw: unknown,
  time: NonNullable<LineDataOptions['time']> = {},
): string | undefined {
  let ms: number;
  if (raw instanceof Date) ms = raw.getTime();
  else if (typeof raw === 'number') {
    const unit = time.unit ?? 'auto';
    ms =
      unit === 's' || (unit === 'auto' && Math.abs(raw) < 1e11)
        ? raw * 1000
        : raw;
  } else if (typeof raw === 'string') {
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00Z` : raw;
    ms = Date.parse(
      /(Z|[+-]\d{2}:?\d{2})$/.test(iso) || !iso.includes('T') ? iso : `${iso}Z`,
    );
  } else return undefined;
  if (!Number.isFinite(ms)) return undefined;
  const text = new Date(ms).toISOString();
  return time.withTime ? text : text.slice(0, 10);
}

/** Reports values that are not finite or not numbers, once per series and kind. */
function inspect(shaped: LineShaped, issues: LineIssue[]): void {
  const fields = shaped.series.length
    ? shaped.series.map((s) => s.yField ?? s.key ?? shaped.valueKey)
    : [shaped.valueKey];
  for (const f of fields) {
    let nonFinite = false;
    let bad = false;
    for (const r of shaped.data) {
      const v = readField(r, f);
      if (typeof v === 'number' && !Number.isFinite(v)) nonFinite = true;
      else if (typeof v === 'string' && v.trim() !== '' && toNumber(v) === null)
        bad = true;
    }
    if (nonFinite)
      issues.push({
        code: 'non-finite',
        series: f,
        message: `"${f}" has NaN or Infinity values`,
      });
    if (bad)
      issues.push({
        code: 'unparseable',
        series: f,
        message: `"${f}" has text that is not a number`,
      });
  }
}

/** Turns any accepted input shape into records plus series. Never mutates the input. */
export function lineChartShape(
  input: LineInput,
  options: LineDataOptions = {},
): LineShaped {
  const issues: LineIssue[] = [];
  const offsets: Record<string, bigint> = {};
  let shaped: LineShaped = { ...input, data: [], issues, offsets };
  const d = input.data;
  if (
    isTyped(d) ||
    (Array.isArray(d) &&
      d.length &&
      d.every((v) => typeof v === 'number' || typeof v === 'bigint'))
  ) {
    const list = Array.from<number | bigint>(d);
    shaped = {
      ...input,
      data: list.map((value, index) => ({ index, value })),
      categoryKey: 'index',
      valueKey: 'value',
      issues,
      offsets,
    };
  } else if (
    Array.isArray(d) &&
    d.length &&
    d.every((t) => Array.isArray(t) || isTyped(t))
  ) {
    shaped = {
      ...input,
      data: (d as ArrayLike<unknown>[]).map((t) => ({ x: t[0], y: t[1] })),
      categoryKey: 'x',
      valueKey: 'y',
      issues,
      offsets,
    };
  } else if (Array.isArray(d)) {
    shaped = { ...input, data: d, issues, offsets };
  } else if (d !== null && typeof d === 'object') {
    const cols = d as Record<string, unknown>;
    const ok = Object.values(cols).every((c) => Array.isArray(c) || isTyped(c));
    shaped =
      (ok && fromColumns(cols as Record<string, ArrayLike<unknown>>, input)) ||
      shaped;
  }
  if (options.groupBy && shaped.data.length) {
    const p = pivot(shaped.data, options.groupBy);
    shaped = {
      ...shaped,
      data: p.rows,
      categoryKey: '__x',
      series: p.names.map((n) => ({ id: n, name: n, yField: `g:${n}` })),
      issues,
      offsets,
    };
  }
  if (options.transforms?.length)
    shaped.data = transform(
      shaped.data as Record<string, unknown>[],
      options.transforms,
    );
  if (options.rebase) {
    const fields = shaped.series.length
      ? shaped.series.map((s) => s.yField ?? s.key ?? shaped.valueKey)
      : [shaped.valueKey];
    for (const f of [...fields, shaped.categoryKey]) {
      const big = shaped.data
        .map((r) => readField(r, f))
        .filter((v): v is bigint => typeof v === 'bigint');
      if (!big.length) continue;
      const base = big.reduce((a, b) => (b < a ? b : a));
      offsets[f] = base;
      shaped.data = shaped.data.map((r) => {
        const v = readField(r, f);
        return typeof v === 'bigint'
          ? { ...(r as object), [f]: Number(v - base) }
          : r;
      });
    }
  }
  if (options.numbers && options.numbers !== 'strict') {
    const fields = new Set(
      shaped.series.length
        ? shaped.series.map((s) => s.yField ?? s.key ?? shaped.valueKey)
        : [shaped.valueKey],
    );
    shaped.data = shaped.data.map((r) => {
      if (r === null || typeof r !== 'object') return r;
      const copy = { ...(r as Record<string, unknown>) };
      for (const f of fields)
        if (f in copy) copy[f] = lineChartParseNumber(copy[f], options.numbers);
      return copy;
    });
  }
  if (options.time) {
    const field = shaped.categoryKey;
    let bad = false;
    shaped.data = shaped.data.map((r) => {
      if (r === null || typeof r !== 'object') return r;
      const text = lineChartParseTime(readField(r, field), options.time);
      if (text === undefined) bad = true;
      return { ...r, [field]: text };
    });
    if (bad)
      issues.push({
        code: 'bad-time',
        message: 'Some x values are not valid times',
      });
  }
  inspect(shaped, issues);
  if (options.maxPoints !== undefined && shaped.data.length > options.maxPoints)
    shaped.data = shaped.data.slice(shaped.data.length - options.maxPoints);
  if (options.xOrder && options.xOrder !== 'input') {
    const seen = new Set<string>();
    let unsorted = false;
    let prev: number | string | undefined;
    for (const r of shaped.data) {
      const x = readField(r, shaped.categoryKey);
      const key = String(x);
      if (seen.has(key))
        issues.push({ code: 'duplicate-x', message: `x "${key}" repeats` });
      seen.add(key);
      const cur = typeof x === 'number' ? x : String(x);
      if (prev !== undefined && cur < prev) unsorted = true;
      prev = cur;
    }
    if (unsorted && options.xOrder === 'sort')
      shaped.data = [...shaped.data].sort((a, b) => {
        const xa = readField(a, shaped.categoryKey);
        const xb = readField(b, shaped.categoryKey);
        return typeof xa === 'number' && typeof xb === 'number'
          ? xa - xb
          : String(xa).localeCompare(String(xb), undefined, { numeric: true });
      });
    if (unsorted && options.xOrder === 'reject') {
      issues.push({
        code: 'unsorted-x',
        message: 'x values are not sorted; data rejected',
      });
      shaped.data = [];
    }
  }
  if (options.schema)
    issues.push(...lineChartValidate(shaped.data, options.schema));
  return shaped;
}

/** Whether `next` counts as new data under the chosen strategy. */
export function lineChartChanged(
  prev: { data: unknown; version?: unknown },
  next: { data: unknown; version?: unknown },
  mode: LineDataOptions['changeDetection'] = 'reference',
): boolean {
  if (mode === 'manual') return false;
  if (mode === 'version') return prev.version !== next.version;
  if (prev.data === next.data) return false;
  if (mode === 'shallow') {
    const a = prev.data;
    const b = next.data;
    return !(
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((v, i) => v === b[i])
    );
  }
  return true;
}

/** Rows as CSV text; quotes cells that need it. */
export function lineChartToCsv(
  columns: readonly string[],
  rows: readonly (readonly unknown[])[],
): string {
  const cell = (v: unknown) => {
    const s =
      typeof v === 'string'
        ? v
        : typeof v === 'number' || typeof v === 'boolean'
          ? String(v)
          : '';
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [columns, ...rows].map((r) => r.map(cell).join(',')).join('\n');
}
