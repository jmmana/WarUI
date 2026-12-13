import { describe, expect, it } from 'vitest';
import { gridStatAggregate } from './group-stat-aggregates.js';

const d = [2, 4, 4, 4, 5, 5, 7, 9, null];
describe('stat aggregates', () => {
  it('median and quartiles', () => {
    expect(gridStatAggregate(d, 'median')).toBe(4.5);
    expect(gridStatAggregate(d, 'q1')).toBe(4);
    expect(gridStatAggregate(d, 'q3')).toBe(5.5);
  });
  it('population stdev / variance', () => {
    expect(gridStatAggregate(d, 'varp')).toBe(4);
    expect(gridStatAggregate(d, 'stdevp')).toBe(2);
  });
  it('sample variance ignores nulls', () => {
    expect(gridStatAggregate([1, 3, null], 'var')).toBe(2);
    expect(gridStatAggregate([1], 'stdev')).toBeNull();
  });
});
