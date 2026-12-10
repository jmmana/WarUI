import { describe, expect, it } from 'vitest';
import { createProgressivePageLoader } from './progressive-page-loader.js';

describe('progressive page loader', () => {
  it('walks cursors and reports progress', () => {
    const l = createProgressivePageLoader<number>();
    const g = l.begin(4);
    expect(l.accept(g, { rows: [1, 2], nextCursor: 'c2' })).toBe('c2');
    expect(l.progress().fraction).toBe(0.5);
    expect(l.accept(g, { rows: [3, 4] })).toBeUndefined();
    expect(l.progress()).toEqual({
      loaded: 4,
      total: 4,
      done: true,
      fraction: 1,
    });
  });
  it('drops batches of an older generation', () => {
    const l = createProgressivePageLoader<number>();
    const old = l.begin();
    const g = l.begin();
    expect(l.accept(old, { rows: [9], nextCursor: 'x' })).toBeUndefined();
    l.accept(g, { rows: [1], nextCursor: 'n' });
    expect(l.rows()).toEqual([1]);
    expect(l.progress().fraction).toBeUndefined();
  });
  it('stops after cancel', () => {
    const l = createProgressivePageLoader<number>();
    const g = l.begin(10);
    l.accept(g, { rows: [1], nextCursor: 'n' });
    l.cancel();
    expect(l.accept(g, { rows: [2], nextCursor: 'm' })).toBeUndefined();
    expect(l.rows()).toEqual([1]);
  });
});
