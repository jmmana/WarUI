export interface GridColumnAggregate {
  readonly id: string;
  readonly fn: 'sum' | 'avg' | 'min' | 'max' | 'count';
  readonly label: string;
  readonly format?: (n: number) => string;
  readonly placement?: 'group' | 'footer';
}

export interface GridAggregateResult {
  readonly value: number;
  readonly label: string;
  readonly text: string;
}

function gridAggCompute(
  fn: GridColumnAggregate['fn'],
  nums: readonly number[],
): number {
  if (fn === 'count') return nums.length;
  if (nums.length === 0) return 0;
  if (fn === 'sum') return nums.reduce((a, b) => a + b, 0);
  if (fn === 'avg') return nums.reduce((a, b) => a + b, 0) / nums.length;
  return fn === 'min' ? Math.min(...nums) : Math.max(...nums);
}

/** Returns all summaries of a column as one object keyed by summary id. */
export function gridGetAggregates(
  rows: readonly Record<string, unknown>[],
  column: string,
  aggregates: readonly GridColumnAggregate[],
): Record<string, GridAggregateResult> {
  const nums = rows
    .map((r) => r[column])
    .filter((v): v is number => typeof v === 'number');
  const out: Record<string, GridAggregateResult> = {};
  for (const a of aggregates) {
    const value = gridAggCompute(a.fn, nums);
    out[a.id] = {
      value,
      label: a.label,
      text: `${a.label}: ${a.format ? a.format(value) : String(value)}`,
    };
  }
  return out;
}
