export type GridAggFn =
  | 'sum'
  | 'avg'
  | 'min'
  | 'max'
  | 'count'
  | ((values: readonly number[]) => number);

export interface GridAggregationRequest {
  readonly rows: readonly Record<string, unknown>[];
  readonly columns: readonly string[];
  readonly fns: Readonly<Record<string, GridAggFn>>;
}

function gridApplyAgg(fn: GridAggFn, nums: readonly number[]): number {
  if (typeof fn === 'function') return fn(nums);
  if (fn === 'count') return nums.length;
  if (nums.length === 0) return 0;
  const sum = nums.reduce((a, b) => a + b, 0);
  if (fn === 'sum') return sum;
  if (fn === 'avg') return sum / nums.length;
  return fn === 'min' ? Math.min(...nums) : Math.max(...nums);
}

/** Aggregates any row subset on demand; works without grouping and supports built-in and custom aggregators. */
export function gridGetAggregationValue(
  req: GridAggregationRequest,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const c of req.columns) {
    const nums = req.rows
      .map((r) => r[c])
      .filter((v): v is number => typeof v === 'number');
    out[c] = gridApplyAgg(req.fns[c] ?? 'sum', nums);
  }
  return out;
}
