import { describe, expect, it } from 'vitest';
import { gridJoinDistinct } from './agg-join-distinct.js';

describe('join aggregate', () => {
  it('distinct and sorted', () =>
    expect(gridJoinDistinct(['b', 'a', 'b', null])).toBe('a, b'));
  it('cuts with +N more', () =>
    expect(gridJoinDistinct(['a', 'b', 'c', 'd'], { joinMaxLength: 2 })).toBe(
      'a, b, +2 more',
    ));
  it('custom separator', () =>
    expect(gridJoinDistinct(['a', 'b'], { joinSeparator: ' | ' })).toBe(
      'a | b',
    ));
});
