import { describe, expect, it } from 'vitest';
import { createGridValueListFilter } from './value-list-mode.js';

describe('value list mode', () => {
  it('include and exclude', () => {
    const f = createGridValueListFilter('include');
    f.toggle('a');
    expect([f.test('a'), f.test('b')]).toEqual([true, false]);
    const g = createGridValueListFilter('exclude');
    g.toggle('a');
    expect([g.test('a'), g.test('b')]).toEqual([false, true]);
  });
  it('round-trips through persistence', () => {
    const f = createGridValueListFilter('exclude');
    f.toggle('x');
    const g = createGridValueListFilter();
    g.restore(f.serialize());
    expect(g.test('x')).toBe(false);
    expect(g.test('y')).toBe(true);
  });
});
