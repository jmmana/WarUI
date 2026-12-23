import type { LineIssue } from './line-chart-core-types.js';
import { readField } from './line-chart-fields.js';
import {
  type LineDataOptions,
  type LineInput,
  type LineShaped,
} from './line-chart-data-types.js';
import {
  isTyped,
  lineChartParseNumber,
  lineChartParseTime,
} from './line-chart-data-parse.js';
import { getColumnRows } from './line-chart-data-transform.js';

/** Picks the records, category key and value key out of any accepted input shape. */
export function getInputShape(
  input: LineInput,
  issues: LineIssue[],
  offsets: Record<string, bigint>,
): LineShaped {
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
      (ok &&
        getColumnRows(cols as Record<string, ArrayLike<unknown>>, input)) ||
      shaped;
  }
  return shaped;
}

/** Moves bigint values of the series and category fields to a base, keeping the base as an offset. */
export function applyRebase(
  shaped: LineShaped,
  offsets: Record<string, bigint>,
): void {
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

/** Parses the numeric series values and the time category as the options ask. */
export function applyParsedValues(
  shaped: LineShaped,
  options: LineDataOptions,
  issues: LineIssue[],
): void {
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
    let isBad = false;
    shaped.data = shaped.data.map((r) => {
      if (r === null || typeof r !== 'object') return r;
      const text = lineChartParseTime(readField(r, field), options.time);
      if (text === undefined) isBad = true;
      return { ...r, [field]: text };
    });
    if (isBad)
      issues.push({
        code: 'bad-time',
        message: 'Some x values are not valid times',
      });
  }
}

/** Reports repeated x values and sorts or rejects unsorted data as the options ask. */
export function applyXOrder(
  shaped: LineShaped,
  options: LineDataOptions,
  issues: LineIssue[],
): void {
  const seen = new Set<string>();
  let isUnsorted = false;
  let prev: number | string | undefined;
  for (const r of shaped.data) {
    const x = readField(r, shaped.categoryKey);
    const key = String(x);
    if (seen.has(key))
      issues.push({ code: 'duplicate-x', message: `x "${key}" repeats` });
    seen.add(key);
    const cur = typeof x === 'number' ? x : String(x);
    if (prev !== undefined && cur < prev) isUnsorted = true;
    prev = cur;
  }
  if (isUnsorted && options.xOrder === 'sort')
    shaped.data = [...shaped.data].sort((a, b) => {
      const xa = readField(a, shaped.categoryKey);
      const xb = readField(b, shaped.categoryKey);
      return typeof xa === 'number' && typeof xb === 'number'
        ? xa - xb
        : String(xa).localeCompare(String(xb), undefined, { numeric: true });
    });
  if (isUnsorted && options.xOrder === 'reject') {
    issues.push({
      code: 'unsorted-x',
      message: 'x values are not sorted; data rejected',
    });
    shaped.data = [];
  }
}
