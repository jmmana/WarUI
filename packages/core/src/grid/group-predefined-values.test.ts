import { describe, expect, it } from 'vitest';
import { gridPredefinedGroups } from './group-predefined-values.js';

const rows = [
  { s: 'done', v: 5 },
  { s: 'new', v: 1 },
  { s: 'weird', v: 9 },
];
describe('predefined groups', () => {
  it('follows order and keeps empty groups', () => {
    const g = gridPredefinedGroups(rows, 's', 'v', {
      groupValues: ['new', 'doing', 'done'],
    });
    expect(g.map((x) => x.key)).toEqual(['new', 'doing', 'done', 'Other']);
    expect(g[1]).toEqual({ key: 'doing', count: 0, sum: null });
  });
  it('hides other', () => {
    expect(
      gridPredefinedGroups(rows, 's', 'v', {
        groupValues: () => ['new'],
        otherGroup: 'hide',
      }).map((x) => x.key),
    ).toEqual(['new']);
  });
});
