import { type LineIssue, readField, toNumber } from './line-chart-core.js';
import {
  type LineDataOptions,
  type LineFieldRule,
  type LineShaped,
} from './line-chart-data-types.js';

/** True for a typed array. */
export const isTyped = (v: unknown): v is ArrayLike<number | bigint> =>
  ArrayBuffer.isView(v) && !(v instanceof DataView);

/** Numbers from text with a locale's separators, or booleans, per the rule. */
export function parseLineChartNumber(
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

/** Validates records against a schema; one issue per violated rule and field. */
export function getLineChartIssues(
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
export function parseLineChartTime(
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
export function getDataIssues(shaped: LineShaped, issues: LineIssue[]): void {
  const fields = shaped.series.length
    ? shaped.series.map((s) => s.yField ?? s.key ?? shaped.valueKey)
    : [shaped.valueKey];
  for (const f of fields) {
    let isNonFinite = false;
    let isBad = false;
    for (const r of shaped.data) {
      const v = readField(r, f);
      if (typeof v === 'number' && !Number.isFinite(v)) isNonFinite = true;
      else if (typeof v === 'string' && v.trim() !== '' && toNumber(v) === null)
        isBad = true;
    }
    if (isNonFinite)
      issues.push({
        code: 'non-finite',
        series: f,
        message: `"${f}" has NaN or Infinity values`,
      });
    if (isBad)
      issues.push({
        code: 'unparseable',
        series: f,
        message: `"${f}" has text that is not a number`,
      });
  }
}

export { parseLineChartNumber as lineChartParseNumber };

export { getLineChartIssues as lineChartValidate };

export { parseLineChartTime as lineChartParseTime };
