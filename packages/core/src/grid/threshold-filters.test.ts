import { describe, expect, it } from 'vitest';
import {
  countGridChips,
  matchGridChipFilter,
  matchGridThreshold,
} from './threshold-filters.js';

describe('threshold filters', () => {
  it('chips', () => {
    expect(matchGridChipFilter('open', [])).toBe(true);
    expect(matchGridChipFilter('open', ['closed'])).toBe(false);
    expect(countGridChips(['a', 'b', 'a'])).toEqual({ a: 2, b: 1 });
  });
  it('thresholds', () => {
    expect(matchGridThreshold(5, 5)).toBe(true);
    expect(matchGridThreshold(5, 5, 'gt')).toBe(false);
    expect(matchGridThreshold(4, 5, 'lt')).toBe(true);
  });
});
