import { describe, expect, it } from 'vitest';
import { gridDistributeAggregate } from './group-aggregate-distribute.js';

describe('distribute', () => {
  it('uniform with remainder to last', () => {
    const r = gridDistributeAggregate(100, [1, 1, 1], 'uniform');
    expect(r).toEqual([33.33, 33.33, 33.34]);
    expect(Math.round(r.reduce((a, b) => a + b, 0) * 100) / 100).toBe(100);
  });
  it('proportional', () =>
    expect(gridDistributeAggregate(60, [10, 20, 30], 'proportional')).toEqual([
      10, 20, 30,
    ]));
  it('remainder to first', () =>
    expect(
      gridDistributeAggregate(10, [1, 1, 1], 'uniform', {
        decimals: 0,
        remainderTo: 'first',
      }),
    ).toEqual([4, 3, 3]));
  it('overwrite', () =>
    expect(gridDistributeAggregate(5, [1, 2], 'overwrite')).toEqual([5, 5]));
});
