export interface GridCustomAggregator<S = unknown> {
  init: () => S;
  add: (state: S, value: number) => S;
  remove?: (state: S, value: number) => S;
  merge?: (a: S, b: S) => S;
  result: (state: S) => number;
}

const gridAggregators = new Map<string, GridCustomAggregator<never>>();

export function gridRegisterAggregator<S>(
  name: string,
  agg: GridCustomAggregator<S>,
): void {
  gridAggregators.set(name, agg as unknown as GridCustomAggregator<never>);
}

function gridScan<S>(
  agg: GridCustomAggregator<S>,
  values: readonly number[],
): S {
  return values.reduce((s, v) => agg.add(s, v), agg.init());
}

/** Aggregates child groups: uses merge at the parent level when present, otherwise rescans all values. */
export function gridAggregateTree(
  name: string,
  children: readonly (readonly number[])[],
): { value: number; usedMerge: boolean } {
  const agg = gridAggregators.get(name) as unknown as
    GridCustomAggregator<unknown> | undefined;
  if (!agg) throw new Error(`Unknown aggregator ${name}`);
  if (agg.merge) {
    const merge = agg.merge;
    const state = children
      .map((c) => gridScan(agg, c))
      .reduce((a, b) => merge(a, b));
    return { value: agg.result(state), usedMerge: true };
  }
  return {
    value: agg.result(gridScan(agg, children.flat())),
    usedMerge: false,
  };
}
