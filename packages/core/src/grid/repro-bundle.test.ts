import { describe, expect, it } from 'vitest';
import { exportGridRepro, isGridReproBundle } from './repro-bundle.js';

describe('repro bundle', () => {
  it('caps rows and validates', () => {
    const b = exportGridRepro({ a: 1 }, [1, 2, 3], { browser: 'x' }, 'n', 2);
    expect(b.rows).toEqual([1, 2]);
    expect(isGridReproBundle(JSON.parse(JSON.stringify(b)))).toBe(true);
    expect(isGridReproBundle({ schema: 'other' })).toBe(false);
  });
});
