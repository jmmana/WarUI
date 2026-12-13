import { describe, expect, it } from 'vitest';
import { windowSeries } from './window-lag-lead.js';

const rows = [10, 20, 40].map((v, i) => ({ t: i, v, g: 'a' }));
const base = { field: 'v', orderBy: 't' };
describe('window series', () => {
  it('lags and leads with defaults', () => {
    expect(windowSeries(rows, { ...base, fn: 'lag', default: 0 })).toEqual([
      0, 10, 20,
    ]);
    expect(windowSeries(rows, { ...base, fn: 'lead' })).toEqual([
      20,
      40,
      undefined,
    ]);
  });
  it('diff and rate', () => {
    expect(windowSeries(rows, { ...base, fn: 'diff', default: 0 })).toEqual([
      0, 10, 20,
    ]);
    expect(windowSeries(rows, { ...base, fn: 'rate' })).toEqual([
      undefined,
      1,
      1,
    ]);
  });
  it('ema matches the reference', () => {
    expect(windowSeries(rows, { ...base, fn: 'ema', alpha: 0.5 })).toEqual([
      10, 15, 27.5,
    ]);
  });
});
