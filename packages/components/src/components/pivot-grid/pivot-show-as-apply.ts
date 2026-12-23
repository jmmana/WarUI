import type { PivotShowAsInput, PivotShowAsOutput } from './pivot-show-as-types.js';
import { num, splitKey } from './pivot-show-as-keys.js';
import { createShowAsContext, parentPathOf, rawAt } from './pivot-show-as-context.js';
import type { ShowAsContext } from './pivot-show-as-context.js';
import { baseFieldShowAs } from './pivot-show-as-base-field.js';

/** Divides, or undefined when either side is missing or the divisor is zero. */
const divide = (n: number | undefined, d: number | undefined) =>
  n === undefined || d === undefined || d === 0 ? undefined : n / d;

/** Percent of a parent total: row, column or both. */
function percentOfParent(
  ctx: ShowAsContext,
  x: number | undefined,
  rp: string[],
  cp: string[],
): number | undefined {
  const mode = ctx.input.config.mode;
  const parentRow = rp.length ? parentPathOf(ctx, rp, ctx.rows) : rp;
  const parentColumn = cp.length ? parentPathOf(ctx, cp, ctx.cols) : cp;
  if (mode === 'percentOfParentRowTotal')
    return divide(x, rawAt(ctx, parentRow, cp));
  if (mode === 'percentOfParentColumnTotal')
    return divide(x, rawAt(ctx, rp, parentColumn));
  return divide(x, rawAt(ctx, parentRow, parentColumn));
}

/** Index: the cell against its row and column share of the grand total. */
function indexShowAs(
  ctx: ShowAsContext,
  x: number | undefined,
  rp: string[],
  cp: string[],
): number | undefined {
  if (!ctx.input.additive || x === undefined) return undefined;
  const g = rawAt(ctx, [], []);
  const r = rawAt(ctx, rp, []);
  const c = rawAt(ctx, [], cp);
  if (!g || !r || !c) return undefined;
  if (g < 0 || r < 0 || c < 0) {
    if (!ctx.diagnostics.includes('index is empty for negative totals'))
      ctx.diagnostics.push('index is empty for negative totals');
    return undefined;
  }
  return (x * g) / (r * c);
}

/** Transformed value of one raw cell. */
function showAsValue(
  ctx: ShowAsContext,
  x: number | undefined,
  rp: string[],
  cp: string[],
): number | undefined {
  switch (ctx.input.config.mode) {
    case 'none':
      return x;
    case 'percentOfGrandTotal':
      return divide(x, rawAt(ctx, [], []));
    case 'percentOfRowTotal':
      return divide(x, rawAt(ctx, rp, []));
    case 'percentOfColumnTotal':
      return divide(x, rawAt(ctx, [], cp));
    case 'percentOfParentRowTotal':
    case 'percentOfParentColumnTotal':
    case 'percentOfParentTotal':
      return percentOfParent(ctx, x, rp, cp);
    case 'index':
      return indexShowAs(ctx, x, rp, cp);
    default:
      return baseFieldShowAs(ctx, x, rp, cp);
  }
}

/** Applies a show-values-as transform to every raw aggregate. */
export function applyShowValuesAs(input: PivotShowAsInput): PivotShowAsOutput {
  const ctx = createShowAsContext(input);
  const out = new Map<string, number | undefined>();
  for (const [k, v] of input.raw) {
    const [rp, cp] = splitKey(k);
    out.set(k, showAsValue(ctx, num(v), rp, cp));
  }
  return { values: out, diagnostics: ctx.diagnostics };
}
