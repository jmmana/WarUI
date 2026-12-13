export type GridDistribution =
  | 'uniform'
  | 'proportional'
  | 'overwrite'
  | ((target: number, values: readonly number[]) => number[]);

export interface GridDistributionRounding {
  readonly decimals: number;
  readonly remainderTo: 'first' | 'last';
}

/** Distributes an edited aggregate value across children so the children sum equals the target exactly. */
export function gridDistributeAggregate(
  target: number,
  values: readonly number[],
  strategy: GridDistribution,
  rounding: GridDistributionRounding = { decimals: 2, remainderTo: 'last' },
): number[] {
  const n = values.length;
  if (n === 0) return [];
  const f = 10 ** rounding.decimals;
  let raw: number[];
  if (typeof strategy === 'function') raw = strategy(target, values);
  else if (strategy === 'overwrite') raw = values.map(() => target);
  else if (strategy === 'proportional') {
    const sum = values.reduce((a, b) => a + b, 0);
    raw =
      sum === 0
        ? values.map(() => target / n)
        : values.map((v) => (target * v) / sum);
  } else raw = values.map(() => target / n);
  if (strategy === 'overwrite') return raw;
  const out = raw.map((v) => Math.round(v * f) / f);
  const diff = Math.round((target - out.reduce((a, b) => a + b, 0)) * f) / f;
  const i = rounding.remainderTo === 'first' ? 0 : n - 1;
  out[i] = Math.round(((out[i] ?? 0) + diff) * f) / f;
  return out;
}
