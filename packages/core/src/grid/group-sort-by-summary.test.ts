import { describe, expect, it } from 'vitest';
import { gridSortGroups } from './group-sort-by-summary.js';

const g = [
  { key: 'a', count: 3, aggregates: { total: 10 } },
  { key: 'b', count: 1, aggregates: { total: 50 } },
  { key: 'c', count: 2, aggregates: { total: 30 } },
];
describe('group sort', () => {
  it('by aggregate desc', () =>
    expect(
      gridSortGroups(g, { level: 0, by: 'total', direction: 'desc' }).map(
        (x) => x.key,
      ),
    ).toEqual(['b', 'c', 'a']));
  it('by count asc', () =>
    expect(
      gridSortGroups(g, { level: 0, by: 'count', direction: 'asc' }).map(
        (x) => x.key,
      ),
    ).toEqual(['b', 'c', 'a']));
  it('reorders when aggregates change', () => {
    const changed = g.map((x) =>
      x.key === 'a' ? { ...x, aggregates: { total: 99 } } : x,
    );
    expect(
      gridSortGroups(changed, { level: 0, by: 'total', direction: 'desc' })[0]
        ?.key,
    ).toBe('a');
  });
});
