import { describe, expect, it } from 'vitest';
import {
  gridAutoAggregationMap,
  gridResolveAutoAggregation,
} from './agg-auto-type.js';

describe('auto aggregation', () => {
  it('default mapping applied', () => {
    expect(gridResolveAutoAggregation('number')).toBe('sum');
    expect(gridResolveAutoAggregation('date')).toBe('max');
    expect(Object.keys(gridAutoAggregationMap).length).toBeGreaterThan(4);
  });
  it('overrides take precedence', () =>
    expect(gridResolveAutoAggregation('number', { number: 'avg' })).toBe(
      'avg',
    ));
  it('unknown uses count', () =>
    expect(gridResolveAutoAggregation('geometry')).toBe('count'));
});
