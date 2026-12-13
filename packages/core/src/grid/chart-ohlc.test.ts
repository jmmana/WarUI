import { describe, expect, it } from 'vitest';
import { gridOhlcBars, gridOhlcClass } from './chart-ohlc.js';

const map = { open: 'o', high: 'h', low: 'l', close: 'c' };
const rows = [
  { d: '2024-01-01', o: 10, h: 12, l: 9, c: 11 },
  { d: '2024-01-01', o: 11, h: 15, l: 10, c: 14 },
  { d: '2024-02-01', o: 14, h: 14, l: 8, c: 9 },
];
describe('ohlc', () => {
  it('first, high, low, last per bucket', () => {
    const bars = gridOhlcBars(rows, (r) => String(r.d), map);
    expect(bars[0]).toMatchObject({
      open: 10,
      high: 15,
      low: 9,
      close: 14,
      direction: 'up',
    });
    expect(bars[1]?.direction).toBe('down');
  });
  it('bucket change regroups', () =>
    expect(gridOhlcBars(rows, () => 'all', map)).toHaveLength(1));
  it('distinct classes', () =>
    expect(
      gridOhlcClass({
        bucket: 'x',
        open: 1,
        high: 1,
        low: 1,
        close: 0,
        direction: 'down',
      }),
    ).toBe('ohlc-down'));
});
