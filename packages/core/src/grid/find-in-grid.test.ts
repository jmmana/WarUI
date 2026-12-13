import { describe, expect, it } from 'vitest';
import { createGridFinder } from './find-in-grid.js';

describe('find in grid', () => {
  const rows = [
    { a: 'foo', b: 'bar' },
    { a: 'xfoo', b: 'foo' },
    { a: 'z', b: 'z' },
  ];
  it('finds and cycles without hiding rows', () => {
    const f = createGridFinder(rows, ['a', 'b']);
    expect(f.findInGrid('FOO')).toBe(3);
    expect(f.active).toEqual({ row: 0, column: 'a' });
    f.nextMatch();
    f.nextMatch();
    expect(f.nextMatch()).toBe(0);
    expect(f.previousMatch()).toBe(2);
    expect(f.visibleRowCount).toBe(3);
  });
  it('no matches', () => {
    const f = createGridFinder(rows, ['a']);
    expect(f.findInGrid('nope')).toBe(0);
    expect(f.active).toBeUndefined();
  });
});
