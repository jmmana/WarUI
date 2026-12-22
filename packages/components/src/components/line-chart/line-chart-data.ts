/** Input shaping for `war-line-chart`: turns tuples, columns, typed arrays and long-format rows into records. No DOM. */
import type { LineIssue } from './line-chart-core-types.js';
import {
  type LineDataOptions,
  type LineInput,
  type LineShaped,
} from './line-chart-data-types.js';
import { lineChartValidate } from './line-chart-data-parse.js';
import { getDataIssues } from './line-chart-data-issues.js';
import { getPivotedRows, applyTransform } from './line-chart-data-transform.js';
import {
  applyParsedValues,
  applyRebase,
  applyXOrder,
  getInputShape,
} from './line-chart-data-shape.js';
export {
  lineChartParseNumber,
  lineChartValidate,
  lineChartParseTime,
} from './line-chart-data-parse.js';
export type {
  LineTransform,
  LineFieldRule,
  LineDataOptions,
  LineInput,
  LineShaped,
} from './line-chart-data-types.js';

/** Turns any accepted input shape into records plus series. Never mutates the input. */
export function getLineChartShape(
  input: LineInput,
  options: LineDataOptions = {},
): LineShaped {
  const issues: LineIssue[] = [];
  const offsets: Record<string, bigint> = {};
  let shaped = getInputShape(input, issues, offsets);
  if (options.groupBy && shaped.data.length) {
    const p = getPivotedRows(shaped.data, options.groupBy);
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
    shaped.data = applyTransform(
      shaped.data as Record<string, unknown>[],
      options.transforms,
    );
  if (options.rebase) applyRebase(shaped, offsets);
  applyParsedValues(shaped, options, issues);
  getDataIssues(shaped, issues);
  if (options.maxPoints !== undefined && shaped.data.length > options.maxPoints)
    shaped.data = shaped.data.slice(shaped.data.length - options.maxPoints);
  if (options.xOrder && options.xOrder !== 'input')
    applyXOrder(shaped, options, issues);
  if (options.schema)
    issues.push(...lineChartValidate(shaped.data, options.schema));
  return shaped;
}

export { lineChartChanged } from './line-chart-data-changes.js';
export { lineChartToCsv } from './line-chart-csv.js';

export { getLineChartShape as lineChartShape };
