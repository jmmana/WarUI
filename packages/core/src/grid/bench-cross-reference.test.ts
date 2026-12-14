import { describe, expect, it } from 'vitest';
import {
  canPublishHeadline,
  visibleIdsEquivalent,
} from './bench-cross-reference.js';

describe('cross-reference', () => {
  it('compares visible ids', () => {
    expect(visibleIdsEquivalent(['1', '2'], ['1', '2'])).toBe(true);
    expect(visibleIdsEquivalent(['1', '2'], ['2', '1'])).toBe(false);
  });
  it('blocks headlines until all items pass', () => {
    const list = [
      { operation: 'sort', confirmed: true },
      { operation: 'filter', confirmed: false },
    ];
    expect(canPublishHeadline(list, true)).toEqual({
      ok: false,
      blockers: ['filter'],
    });
    expect(canPublishHeadline([list[0]!], false).blockers).toEqual([
      'output equivalence',
    ]);
    expect(canPublishHeadline([list[0]!], true).ok).toBe(true);
  });
});
