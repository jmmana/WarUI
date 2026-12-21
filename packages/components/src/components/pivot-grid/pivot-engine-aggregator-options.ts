import type { PivotAggregatorOptions } from './pivot-aggregators.js';
import type { WarPivotGridValue } from './pivot-engine-types.js';

/** Aggregator options of a value field, with the layout defaults applied. */
export function getAggregatorOptions(
  v: WarPivotGridValue,
  mode: PivotAggregatorOptions['numericMode'],
  scale: number | undefined,
): PivotAggregatorOptions {
  return {
    ignoreNulls: v.ignoreNulls !== false,
    ...(v.caseSensitive === undefined ? {} : { caseSensitive: v.caseSensitive }),
    ...(v.comparer ? { comparer: v.comparer } : {}),
    ...(v.medianMode ? { medianMode: v.medianMode } : {}),
    ...(v.skipNulls === undefined ? {} : { skipNulls: v.skipNulls }),
    ...(v.orderDirection ? { orderDirection: v.orderDirection } : {}),
    ...(v.zeroWeightResult ? { zeroWeightResult: v.zeroWeightResult } : {}),
    ...(v.excludeNegativeWeights ? { excludeNegativeWeights: true } : {}),
    ...(v.distinctKey ? { distinctKey: v.distinctKey } : {}),
    ...(mode ? { numericMode: mode } : {}),
    ...(scale === undefined ? {} : { decimalScale: scale }),
  };
}
