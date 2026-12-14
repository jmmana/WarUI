import { describe, expect, it } from 'vitest';
import {
  getGridMatchScore,
  rankGridSearchResults,
} from './relevance-ranking.js';

describe('relevance ranking', () => {
  it('orders match kinds', () => {
    const s = (t: string) => getGridMatchScore(t, 'ann');
    expect(s('ann')).toBeGreaterThan(s('annabel'));
    expect(s('annabel')).toBeGreaterThan(s('mary ann'));
    expect(s('mary ann')).toBeGreaterThan(s('joanna'));
    expect(s('zzz')).toBe(0);
  });
  it('ranks rows and drops misses', () => {
    const rows = [
      { n: 'joanna' },
      { n: 'ann' },
      { n: 'zed' },
      { n: 'annabel' },
    ];
    expect(rankGridSearchResults(rows, 'ann', ['n']).map((r) => r.n)).toEqual([
      'ann',
      'annabel',
      'joanna',
    ]);
  });
});
