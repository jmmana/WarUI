import type { LineIssue } from './line-chart-core-types.js';
import { readField, toNumber } from './line-chart-fields.js';
import type { LineShaped } from './line-chart-data-types.js';

/** True for a typed array. */
export const isTyped = (v: unknown): v is ArrayLike<number | bigint> =>
  ArrayBuffer.isView(v) && !(v instanceof DataView);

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
