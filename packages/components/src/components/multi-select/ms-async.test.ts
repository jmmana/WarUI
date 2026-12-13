import { describe, expect, it } from 'vitest';
import {
  MultiSelectRequestLog,
  multiSelectMapResponse,
  multiSelectThrottledAnnouncer,
  multiSelectTotalText,
} from './ms-async.js';

describe('ms-async', () => {
  it('maps responses', () => {
    expect(multiSelectMapResponse([1, 2]).items).toEqual([1, 2]);
    expect(
      multiSelectMapResponse({ data: [1], n: 9 }, (r) => ({
        items: (r as { data: number[] }).data,
        total: (r as { n: number }).n,
      })),
    ).toEqual({ items: [1], total: 9 });
    expect(multiSelectMapResponse('junk').items).toEqual([]);
  });
  it('formats totals', () => {
    expect(multiSelectTotalText(50, 1240)).toBe('Showing 50 of 1,240');
    expect(multiSelectTotalText(50, undefined)).toBe('');
  });
  it('throttles announcements but lets urgent ones through', () => {
    let t = 0;
    const a = multiSelectThrottledAnnouncer(1000, () => t);
    expect(a('loading')).toBe('loading');
    t = 100;
    expect(a('5 results')).toBeUndefined();
    expect(a('error', true)).toBe('error');
    t = 2000;
    expect(a('5 results')).toBe('5 results');
    expect(a('5 results')).toBeUndefined();
  });
  it('log is bounded', () => {
    const log = new MultiSelectRequestLog(2);
    for (const q of ['a', 'b', 'c'])
      log.add({ phase: 'start', query: q, at: 0 });
    expect(log.entries.map((e) => e.query)).toEqual(['b', 'c']);
  });
});
