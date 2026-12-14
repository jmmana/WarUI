import { describe, expect, it } from 'vitest';
import { createSolidGrid } from './solid-adapter.js';

describe('solid adapter', () => {
  it('a cell update does not notify the sort subscriber', () => {
    const g = createSolidGrid({
      cells: { AAPL: 1 },
      sort: 'name',
    });
    let cellCalls = 0;
    let sortCalls = 0;
    g.useGridSlice('cells', () => cellCalls++);
    g.useGridSlice('sort', () => sortCalls++);
    g.set('cells', { AAPL: 2 });
    expect([cellCalls, sortCalls]).toEqual([1, 0]);
  });
  it('sort updates without remounting', () => {
    const g = createSolidGrid({ order: ['b', 'a'] });
    let seen: string[] = [];
    g.useGridSlice('order', (v) => (seen = v));
    g.set('order', ['a', 'b']);
    expect(seen).toEqual(['a', 'b']);
    expect(g.roots).toBe(1);
  });
  it('dispose releases roots', () => {
    const g = createSolidGrid({ a: 1, b: 2 });
    g.useGridSlice('a', () => undefined);
    g.useGridSlice('b', () => undefined);
    g.dispose();
    expect(g.roots).toBe(0);
  });
});
