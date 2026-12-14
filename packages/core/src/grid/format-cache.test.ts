import { describe, expect, it } from 'vitest';
import { GridFormatCache } from './format-cache.js';

const fmt = (v: number, l: string) => `${l}:${v}`;
describe('format cache', () => {
  it('warms in bounded batches until complete', () => {
    const batches: number[] = [];
    const c = new GridFormatCache<number>('en', fmt, 2, (p) =>
      batches.push(p.batch),
    );
    const entries = Array.from({ length: 10 }, (_, i) => [`r${i}`, i] as const);
    const cur = { i: 0 };
    let t = 0;
    const now = () => t++;
    let done = false;
    while (!done) done = c.warmFormatCache(entries, cur, now);
    expect(Math.max(...batches)).toBeLessThanOrEqual(2);
    expect(cur.i).toBe(10);
  });
  it('locale change invalidates stale values', () => {
    const c = new GridFormatCache<number>('en', fmt);
    expect(c.get('a', 1)).toBe('en:1');
    c.setLocale('de');
    expect(c.get('a', 1)).toBe('de:1');
  });
  it('editing one cell refreshes only that cell', () => {
    const c = new GridFormatCache<number>('en', fmt);
    c.get('a', 1);
    c.get('b', 2);
    c.invalidate('a');
    c.get('a', 9);
    c.get('b', 2);
    expect(c.formats).toBe(3);
  });
});
