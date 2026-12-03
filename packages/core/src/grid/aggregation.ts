export type GridAggregator = 'sum' | 'avg' | 'min' | 'max' | 'count';

function compensatedSum(values: readonly number[], scale = 1): number {
  let sum = 0;
  let correction = 0;
  for (const value of values) {
    const term = value / scale;
    const next = sum + term;
    if (!Number.isFinite(next)) return next;
    correction +=
      Math.abs(sum) >= Math.abs(term) ? sum - next + term : term - next + sum;
    sum = next;
  }
  return sum + correction;
}

/** @internal */
export function aggregateGroup<TRow>(
  rows: readonly TRow[],
  aggregate: GridAggregator,
  getValue: (row: TRow) => unknown,
): number | undefined {
  if (aggregate === 'count') return rows.length;
  const values: number[] = [];
  let min = Infinity;
  let max = -Infinity;
  for (const row of rows) {
    const value = getValue(row);
    if (typeof value !== 'number' || !Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
    values.push(value);
  }
  if (!values.length) return undefined;
  if (aggregate === 'min') return min;
  if (aggregate === 'max') return max;
  const divisor = aggregate === 'avg' ? values.length : 1;
  const sum = compensatedSum(values);
  if (Number.isFinite(sum)) return sum / divisor;
  const scale = Math.max(Math.abs(min), Math.abs(max));
  return (compensatedSum(values, scale) / divisor) * scale;
}
