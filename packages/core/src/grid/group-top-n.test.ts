import { describe, expect, it } from 'vitest';
import { gridTopN } from './group-top-n.js';

const groups = [
  { key: 'a', value: 5 },
  { key: 'b', value: 50 },
  { key: 'c', value: 20 },
  { key: 'd', value: 1 },
];
describe('top n', () => {
  it('N groups plus Others summing merged', () => {
    const r = gridTopN(groups, { n: 2 });
    expect(r.groups.map((g) => g.key)).toEqual(['b', 'c', 'Others']);
    expect(r.groups[2]?.value).toBe(6);
    expect(r.groups[2]?.merged).toEqual(['a', 'd']);
  });
  it('grand total unchanged', () =>
    expect(gridTopN(groups, { n: 1 }).total).toBe(76));
  it('hide others / bottom N', () => {
    expect(gridTopN(groups, { n: 2, showOthers: false }).groups).toHaveLength(
      2,
    );
    expect(
      gridTopN(groups, {
        n: 1,
        direction: 'asc',
        othersLabel: 'Rest',
      }).groups.map((g) => g.key),
    ).toEqual(['d', 'Rest']);
  });
});
