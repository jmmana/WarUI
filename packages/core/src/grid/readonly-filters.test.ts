import { describe, expect, it } from 'vitest';
import { createGridReadOnlyFilter } from './readonly-filters.js';

describe('read-only filters', () => {
  it('blocks users but not code', () => {
    const f = createGridReadOnlyFilter('a');
    expect(f.userEdit('b')).toBe(false);
    f.setFilterModel('c');
    expect(f.getFilterReadOnlyState()).toEqual({ readOnly: true, model: 'c' });
    f.setReadOnly(false);
    expect(f.userEdit('d')).toBe(true);
  });
});
