import { describe, expect, it } from 'vitest';
import {
  createBidirectionalCursors,
  restoreAnchorScroll,
} from './bidirectional-cursors.js';

describe('bidirectional cursors', () => {
  it('keeps independent cursors for each direction', () => {
    const c = createBidirectionalCursors<string>();
    c.start({ rows: ['c', 'd'], previousCursor: 'p1', nextCursor: 'n1' });
    c.prepend({ rows: ['a', 'b'], previousCursor: undefined });
    expect(c.rows()).toEqual(['a', 'b', 'c', 'd']);
    expect(c.cursors()).toEqual({ previous: undefined, next: 'n1' });
    c.append({ rows: ['e'], nextCursor: 'n2' });
    expect(c.cursors().next).toBe('n2');
  });
  it('restores the anchor offset after a prepend', () => {
    const rows = ['a', 'b', 'c', 'd'];
    const before = { key: 'c', offset: 12 };
    expect(restoreAnchorScroll(rows, (r) => r, before, 30)).toBe(48);
    expect(
      restoreAnchorScroll(rows, (r) => r, { key: 'zz', offset: 0 }, 30),
    ).toBeUndefined();
    expect(
      restoreAnchorScroll(rows, (r) => r, { key: 'a', offset: 40 }, 30),
    ).toBe(0);
  });
});
