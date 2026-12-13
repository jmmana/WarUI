import { describe, expect, it } from 'vitest';
import { gridArgAggregate } from './agg-arg-min-max.js';

const rows = [
  { n: 'a', s: 5 },
  { n: 'b', s: 9 },
  { n: 'c', s: 9 },
  { n: 'd', s: 1 },
];
describe('arg aggregates', () => {
  it('maxBy', () =>
    expect(gridArgAggregate(rows, 'n', { type: 'maxBy', by: 's' })).toBe('b'));
  it('minBy', () =>
    expect(gridArgAggregate(rows, 'n', { type: 'minBy', by: 's' })).toBe('d'));
  it('ties rule', () =>
    expect(
      gridArgAggregate(rows, 'n', { type: 'maxBy', by: 's', ties: 'last' }),
    ).toBe('c'));
});
