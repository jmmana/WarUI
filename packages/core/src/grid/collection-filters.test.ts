import { describe, expect, it } from 'vitest';
import { matchGridCollection } from './collection-filters.js';

describe('collection filters', () => {
  it('matches membership operators', () => {
    expect(matchGridCollection(['a', 'b'], 'containsAny', ['b', 'z'])).toBe(
      true,
    );
    expect(matchGridCollection(['a', 'b'], 'containsAll', ['a', 'z'])).toBe(
      false,
    );
    expect(matchGridCollection(['a'], 'containsNone', ['z'])).toBe(true);
  });
  it('handles empty and missing collections', () => {
    expect(matchGridCollection(null, 'isEmpty')).toBe(true);
    expect(matchGridCollection([], 'containsAny', ['a'])).toBe(false);
    expect(matchGridCollection(['x'], 'isNotEmpty')).toBe(true);
  });
});
