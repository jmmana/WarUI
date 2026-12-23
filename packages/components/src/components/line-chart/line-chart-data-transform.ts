import { getExtent } from '../../base/get-extent.js';
import { readField, toNumber } from './line-chart-fields.js';
import {
  type LineDataOptions,
  type LineInput,
  type LineShaped,
  type LineTransform,
} from './line-chart-data-types.js';

/** Turns column arrays into row records. */
export function getColumnRows(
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

/** Pivots long-format rows into one row per x with a column per group. */
export function getPivotedRows(
  rows: unknown[],
  g: NonNullable<LineDataOptions['groupBy']>,
) {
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

/** Applies filter, sort, derive and other transforms to the rows in order. */
export function applyTransform(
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
        const [lo, hi] = getExtent(nums);
        const span = hi - lo;
        next = vals.map((v) =>
          v === null ? null : span === 0 ? 0 : (v - lo) / span,
        );
      }
      out = out.map((r, i) => ({ ...r, [t.field]: next[i] }));
    }
  }
  return out;
}
