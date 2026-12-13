import { describe, expect, it } from 'vitest';
import { partitionRanks, topNPerGroup } from './window-row-number.js';

const rows = [
  { g: 'a', s: 90 },
  { g: 'a', s: 80 },
  { g: 'a', s: 80 },
  { g: 'b', s: 70 },
];
const o = { orderBy: 's', partitionBy: 'g', direction: 'desc' as const };
describe('partition ranks', () => {
  it('starts at 1 per partition', () => {
    expect(partitionRanks(rows, { ...o, fn: 'rowNumber' })).toEqual([
      1, 2, 3, 1,
    ]);
  });
  it('handles ties', () => {
    expect(partitionRanks(rows, { ...o, fn: 'rank' })).toEqual([1, 2, 2, 1]);
    expect(partitionRanks(rows, { ...o, fn: 'denseRank' })).toEqual([
      1, 2, 2, 1,
    ]);
    const t = [{ s: 3 }, { s: 3 }, { s: 2 }];
    expect(
      partitionRanks(t, { orderBy: 's', direction: 'desc', fn: 'rank' }),
    ).toEqual([1, 1, 3]);
    expect(
      partitionRanks(t, { orderBy: 's', direction: 'desc', fn: 'denseRank' }),
    ).toEqual([1, 1, 2]);
  });
  it('picks top N per group', () => {
    expect(
      topNPerGroup(partitionRanks(rows, { ...o, fn: 'rowNumber' }), 1),
    ).toEqual([0, 3]);
  });
});
