import { describe, expect, it } from 'vitest';
import { presentGridFilterRow } from './filter-row-mode.js';

describe('filter row mode', () => {
  it('full mode shows all inputs and flags filled ones', () => {
    const r = presentGridFilterRow(['a', 'b'], { a: 'x' });
    expect(r.cells.map((c) => c.showInput)).toEqual([true, true]);
    expect(r.summary).toBe('1 of 2 filters active');
  });
  it('compact mode only expands filled cells', () => {
    expect(
      presentGridFilterRow(['a', 'b'], { a: 'x', b: '' }, 'compact').cells.map(
        (c) => c.showInput,
      ),
    ).toEqual([true, false]);
  });
});
