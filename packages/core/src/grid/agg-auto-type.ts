export type GridColumnType =
  'number' | 'currency' | 'percent' | 'date' | 'boolean' | 'string' | string;

export const gridAutoAggregationMap: Readonly<Record<string, string>> = {
  number: 'sum',
  currency: 'sum',
  percent: 'avg',
  date: 'max',
  boolean: 'any',
  string: 'distinctCount',
};

/** Resolves aggFunc 'auto' from the column type; overrides win and unknown types use count. */
export function gridResolveAutoAggregation(
  type: GridColumnType,
  overrides: Readonly<Record<string, string>> = {},
): string {
  return overrides[type] ?? gridAutoAggregationMap[type] ?? 'count';
}
