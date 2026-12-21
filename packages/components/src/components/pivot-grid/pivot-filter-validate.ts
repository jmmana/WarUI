import type { PivotFilterKind, WarPivotGridFilter } from './pivot-filter-types.js';

/** Filters that look at member aggregates. */
export const AGGREGATE_FILTERS: readonly PivotFilterKind[] = [
  'value',
  'topN',
  'topPercent',
  'topSum',
];

/** Tells whether a filter works on aggregated values. */
export const isAggregateFilter = (f: WarPivotGridFilter): boolean =>
  AGGREGATE_FILTERS.includes(f.type);


/** An error message when the filter is malformed. */
export function getFilterError(f: unknown): string | undefined {
  if (!f || typeof f !== 'object') return 'a filter must be an object';
  const x = f as Record<string, unknown>;
  switch (x['type']) {
    case 'members':
      return undefined;
    case 'label':
      return typeof x['operator'] === 'string' && typeof x['value'] === 'string'
        ? undefined
        : 'a label filter needs an operator and a value';
    case 'value':
      return typeof x['operator'] === 'string' && typeof x['value'] === 'number'
        ? undefined
        : 'a value filter needs an operator and a numeric value';
    case 'topN':
      return typeof x['count'] === 'number' && x['count'] >= 0
        ? undefined
        : 'topN needs a non-negative count';
    case 'topPercent':
      return typeof x['percent'] === 'number' &&
        x['percent'] > 0 &&
        x['percent'] <= 100
        ? undefined
        : 'percent must be in the range (0, 100]';
    case 'topSum':
      return typeof x['threshold'] === 'number'
        ? undefined
        : 'topSum needs a numeric threshold';
    case 'date':
      return undefined;
    default:
      return `unknown filter type "${String(x['type'])}"`;
  }
}
