import { describe, expect, it } from 'vitest';
import { createRowHiding } from './row-hiding.js';

const rows = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));
describe('GRID-A19-F31 hide and unhide rows', () => {
  it('excludes hidden rows from display and keeps them for aggregates', () => {
    const h = createRowHiding();
    h.hideRows(['b', 'c']);
    expect(h.display(rows).map((r) => r.id)).toEqual(['a', 'd', 'e']);
    expect(h.forAggregates(rows)).toHaveLength(5);
    expect(
      createRowHiding({ aggregateHidden: false }).forAggregates(rows),
    ).toHaveLength(5);
    expect(h.isRowHidden('b')).toBe(true);
  });
  it('lets beforeRowHide cancel and reports hidden and shown rows once', () => {
    const log: string[] = [];
    const h = createRowHiding({
      beforeRowHide: (ids) => !ids.includes('a'),
      onRowHidden: (i) => void log.push('hide ' + i.join()),
      onRowShown: (i) => void log.push('show ' + i.join()),
    });
    expect(h.hideRows(['a'])).toEqual([]);
    h.hideRows(['b']);
    h.hideRows(['b']);
    h.showRows(['b']);
    expect(log).toEqual(['hide b', 'show b']);
  });
  it('skips hidden rows in copy and export unless configured, and marks where rows are hidden', () => {
    const h = createRowHiding();
    h.hideRows(['b', 'c', 'e']);
    expect(h.forCopy(rows).map((r) => r.id)).toEqual(['a', 'd']);
    expect(
      createRowHiding({ copyHiddenRows: true }).forCopy(rows),
    ).toHaveLength(5);
    expect(h.indicators(rows)).toEqual([
      { afterIndex: 0, ids: ['b', 'c'] },
      { afterIndex: 1, ids: ['e'] },
    ]);
    expect(h.selectable(['a', 'b'])).toEqual(['a']);
  });
  it('persists in saved state', () => {
    const h = createRowHiding();
    h.hideRows(['d']);
    const again = createRowHiding();
    again.restore(h.save());
    expect(again.isRowHidden('d')).toBe(true);
  });
});
