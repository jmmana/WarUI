import { describe, expect, it } from 'vitest';
import { createPinnedGhosts } from './pinned-ghost.js';

const rows = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
describe('GRID-A19-F33 pinned ghost rows', () => {
  it('keeps a read-only copy in the body and removes it on unpin', () => {
    const g = createPinnedGhosts<{ id: string }>();
    g.pin('c');
    expect(g.body(rows).map((r) => [r.id, r.ghost])).toEqual([
      ['a', false],
      ['b', false],
      ['c', true],
      ['d', false],
    ]);
    g.unpin('c');
    expect(g.body(rows).every((r) => !r.ghost)).toBe(true);
    const off = createPinnedGhosts<{ id: string }>({ ghost: false });
    off.pin('c');
    expect(off.body(rows).map((r) => r.id)).toEqual(['a', 'b', 'd']);
  });
  it('shares selection through the row id', () => {
    const g = createPinnedGhosts<{ id: string }>();
    g.pin('b');
    g.select('b');
    expect(g.isSelected('b')).toBe(true);
    expect(g.body(rows).find((r) => r.id === 'b')?.ghost).toBe(true);
  });
  it('jumps to the copy, switches pages and explains a filtered-out copy', () => {
    const g = createPinnedGhosts<{ id: string }>();
    g.pin('d');
    expect(g.scrollToRowCopy('d', rows, 2)).toEqual({
      found: true,
      index: 3,
      page: 1,
      highlight: 'd',
    });
    expect(g.scrollToRowCopy('d', rows.slice(0, 2))).toMatchObject({
      found: false,
      message: 'The row is not in the current view.',
    });
  });
});
