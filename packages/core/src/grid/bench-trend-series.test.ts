import { describe, expect, it } from 'vitest';
import {
  smoothTrend,
  trendSegments,
  trendToCsv,
} from './bench-trend-series.js';

const pts = ['1', '2', '3', '4'].map((v, i) => ({
  version: v,
  value: 10 + i,
  resultFile: `r${v}.json`,
  commit: `c${v}`,
}));
describe('trend series', () => {
  it('breaks lines at infrastructure changes', () => {
    const s = trendSegments(pts, [
      { afterVersion: '2', text: 'new runner', breaksLine: true },
    ]);
    expect(s.map((x) => x.length)).toEqual([2, 2]);
  });
  it('smooths without losing the raw array', () => {
    const raw = [10, 20, 30];
    expect(smoothTrend(raw, 2)).toEqual([10, 15, 25]);
    expect(raw).toEqual([10, 20, 30]);
  });
  it('exports csv', () => {
    expect(trendToCsv(pts).split('\n')).toHaveLength(5);
    expect(trendToCsv(pts)).toContain('r1.json,c1');
  });
});
