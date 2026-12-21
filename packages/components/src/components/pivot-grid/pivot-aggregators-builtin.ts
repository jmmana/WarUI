import type { WarPivotGridAggregator } from './pivot-aggregators-types.js';
import { sumAgg, avgAgg } from './pivot-aggregators-sum.js';
import { countAgg, countNonEmptyAgg, distinctAgg, countRowsAgg } from './pivot-aggregators-count.js';
import { createExtremeAggregator, createCollectorAggregator, computeMedian, computeSampleVariance, computePopulationVariance, computeSquareRoot, createOrderedPickAggregator, weightedAgg } from './pivot-aggregators-statistics.js';

export const builtIns: Record<string, WarPivotGridAggregator> = {
  sum: sumAgg,
  count: countAgg,
  countNonEmpty: countNonEmptyAgg,
  distinctCount: distinctAgg,
  average: avgAgg,
  min: createExtremeAggregator(1),
  max: createExtremeAggregator(-1),
  median: createCollectorAggregator(computeMedian),
  variance: createCollectorAggregator(computeSampleVariance),
  stdev: createCollectorAggregator((xs) => {
    const v = computeSampleVariance(xs);
    return v === null ? null : Math.sqrt(v);
  }),
  varp: createCollectorAggregator(computePopulationVariance),
  stdevp: createCollectorAggregator((xs) => computeSquareRoot(computePopulationVariance(xs))),
  first: createOrderedPickAggregator(false),
  last: createOrderedPickAggregator(true),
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
