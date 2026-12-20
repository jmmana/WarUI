import type { WarPivotGridAggregator } from './pivot-aggregators-types.js';
import { sumAgg, avgAgg } from './pivot-aggregators-sum.js';
import { countAgg, countNonEmptyAgg, distinctAgg, countRowsAgg } from './pivot-aggregators-count.js';
import { extreme, collector, median, sampleVariance, populationVariance, root, orderedPick, weightedAgg } from './pivot-aggregators-statistics.js';

export const builtIns: Record<string, WarPivotGridAggregator> = {
  sum: sumAgg,
  count: countAgg,
  countNonEmpty: countNonEmptyAgg,
  distinctCount: distinctAgg,
  average: avgAgg,
  min: extreme(1),
  max: extreme(-1),
  median: collector(median),
  variance: collector(sampleVariance),
  stdev: collector((xs) => {
    const v = sampleVariance(xs);
    return v === null ? null : Math.sqrt(v);
  }),
  varp: collector(populationVariance),
  stdevp: collector((xs) => root(populationVariance(xs))),
  first: orderedPick(false),
  last: orderedPick(true),
  weightedAvg: weightedAgg,
  countRows: countRowsAgg,
};

builtIns['var'] = builtIns['variance'] as WarPivotGridAggregator;

builtIns['avg'] = builtIns['average'] as WarPivotGridAggregator;


/** Names of the built-in aggregators, in documentation order. */
export const PIVOT_BUILT_IN_AGGREGATES: readonly string[] = [
  'sum',
  'count',
  'countNonEmpty',
  'distinctCount',
  'average',
  'min',
  'max',
  'median',
  'variance',
  'stdev',
  'varp',
  'stdevp',
  'first',
  'last',
  'weightedAvg',
  'countRows',
];
