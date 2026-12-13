import { describe, expect, it } from 'vitest';
import { applyGridFilterWithExceptions } from './filter-exceptions.js';

describe('filter exceptions', () => {
  const rows = [1, 2, 3, 4];
  it('keeps selected rows that fail the filter', () => {
    const out = applyGridFilterWithExceptions(rows, (n) => n > 2, {
      keepSelectedVisible: true,
      isSelected: (n) => n === 1,
    });
    expect(out.map((o) => o.row)).toEqual([1, 3, 4]);
    expect(out[0]?.exception).toBe(true);
  });
  it('flags are required', () => {
    expect(
      applyGridFilterWithExceptions(rows, (n) => n > 2, {
        isSelected: (n) => n === 1,
      }),
    ).toHaveLength(2);
    expect(
      applyGridFilterWithExceptions(rows, (n) => n > 2, {
        keepPinnedVisible: true,
        isPinned: (n) => n === 2,
      }).map((o) => o.row),
    ).toEqual([2, 3, 4]);
  });
});
