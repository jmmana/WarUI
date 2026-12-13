import { describe, expect, it } from 'vitest';
import { getGridTester } from './grid-tester.js';

describe('grid tester', () => {
  it('sorts, edits and reads', () => {
    const t = getGridTester({
      rows: [
        { id: 'a', n: 'b' },
        { id: 'b', n: 'a' },
      ],
      getKey: (r) => String(r.id),
    });
    t.sortBy('n');
    expect(t.getVisibleRows()).toEqual(['b', 'a']);
    t.editCell('a', 'n', 'z');
    expect(t.getCell('a', 'n')).toBe('z');
  });
});
