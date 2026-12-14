import { describe, expect, it } from 'vitest';
import { createRowSelectionSet } from './selection-set.js';

describe('row selection set', () => {
  it('selects and deselects ids', () => {
    const s = createRowSelectionSet();
    s.select('a');
    s.toggle('b');
    s.toggle('a');
    expect(s.ids()).toEqual(['b']);
    expect(s.count(1000)).toBe(1);
    expect(s.isSelected('b')).toBe(true);
    expect(s.isSelected('a')).toBe(false);
  });
  it('select all covers rows that are not loaded', () => {
    const s = createRowSelectionSet();
    s.selectAll();
    expect(s.isSelected('never-loaded')).toBe(true);
    expect(s.count(1_000_000)).toBe(1_000_000);
    expect(s.ids()).toBeUndefined();
    s.deselect('x');
    s.deselect('y');
    expect(s.count(1_000_000)).toBe(999_998);
    expect(s.excluded()).toEqual(['x', 'y']);
    s.select('x');
    expect(s.excluded()).toEqual(['y']);
    expect(s.toJSON()).toEqual({ mode: 'exclude', ids: ['y'] });
  });
  it('clears back to an empty list', () => {
    const s = createRowSelectionSet();
    s.selectAll();
    s.clear();
    expect(s.mode).toBe('include');
    expect(s.count(10)).toBe(0);
    expect(s.excluded()).toEqual([]);
  });
});
