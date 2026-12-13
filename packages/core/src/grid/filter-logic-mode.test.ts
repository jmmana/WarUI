import { describe, expect, it } from 'vitest';
import { createGridFilterLogic } from './filter-logic-mode.js';

describe('filter logic mode', () => {
  const rows = [
    { a: 1, b: 1 },
    { a: 1, b: 2 },
    { a: 2, b: 2 },
  ];
  const tests = [
    (r: { a: number }) => r.a === 1,
    (r: { b: number }) => r.b === 2,
  ];
  it('and then or', () => {
    const seen: string[] = [];
    const f = createGridFilterLogic('and', (l) => seen.push(l));
    expect(f.apply(rows, tests)).toHaveLength(1);
    f.setFilterLogic('or');
    f.setFilterLogic('or');
    expect(f.apply(rows, tests)).toHaveLength(3);
    expect(seen).toEqual(['or']);
  });
});
