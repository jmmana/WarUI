export interface GridArgAggSpec {
  readonly type: 'maxBy' | 'minBy';
  readonly by: string;
  readonly ties?: 'first' | 'last';
}

/** Value of `field` from the row with the min or max of `by`; ties use the first row unless ties is 'last'. */
export function gridArgAggregate(
  rows: readonly Record<string, unknown>[],
  field: string,
  spec: GridArgAggSpec,
): unknown {
  let best: Record<string, unknown> | undefined;
  for (const r of rows) {
    const k = r[spec.by];
    if (typeof k !== 'number') continue;
    if (!best) {
      best = r;
      continue;
    }
    const b = best[spec.by] as number;
    const better = spec.type === 'maxBy' ? k > b : k < b;
    const tie = k === b;
    if (better || (tie && spec.ties === 'last')) best = r;
  }
  return best?.[field];
}
