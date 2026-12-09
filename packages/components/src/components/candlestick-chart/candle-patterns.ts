/** Candle pattern detection. Loaded on demand by the chart. */
import type { WarCandlestickChartCandle } from './candle-data.js';

export type WarCandlestickChartPattern = 'doji' | 'hammer' | 'engulfing';

export function detectPatterns(
  candles: WarCandlestickChartCandle[],
): { index: number; pattern: WarCandlestickChartPattern }[] {
  const out: { index: number; pattern: WarCandlestickChartPattern }[] = [];
  candles.forEach((c, i) => {
    const body = Math.abs(c.c - c.o);
    const range = c.h - c.l || 1e-9;
    const lower = Math.min(c.o, c.c) - c.l;
    if (body / range < 0.1) out.push({ index: i, pattern: 'doji' });
    else if (lower > body * 2 && c.h - Math.max(c.o, c.c) < body * 0.5)
      out.push({ index: i, pattern: 'hammer' });
    const p = candles[i - 1];
    if (
      p &&
      Math.sign(p.c - p.o) !== Math.sign(c.c - c.o) &&
      Math.abs(c.c - c.o) > Math.abs(p.c - p.o) &&
      Math.min(c.o, c.c) <= Math.min(p.o, p.c) &&
      Math.max(c.o, c.c) >= Math.max(p.o, p.c)
    )
      out.push({ index: i, pattern: 'engulfing' });
  });
  return out;
}
