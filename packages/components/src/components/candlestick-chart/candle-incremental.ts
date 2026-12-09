/**
 * Updating indicators from the last bar. When a tick changes the newest candle
 * or adds one, moving averages and bands need only the new value: the rest of
 * the line cannot change. Other indicators are computed in full.
 */
import type { WarCandlestickChartCandle } from './candle-data.js';
import type {
  WarCandlestickChartIndicator,
  WarCandlestickChartIndicatorResult,
} from './candle-indicators.js';

/** The kinds that can be updated from the last bar. */
export const incrementalTypes = new Set(['sma', 'ema', 'bollinger']);

/** True when `next` is `prev` with a changed last candle or one more candle. */
export function isTailChange(
  prev: WarCandlestickChartCandle[],
  next: WarCandlestickChartCandle[],
): boolean {
  if (!prev.length) return false;
  if (next.length !== prev.length && next.length !== prev.length + 1)
    return false;
  // The candle before the last one of `prev` is the anchor that must be intact.
  const at = prev.length - 2;
  if (at >= 0) {
    const a = prev[at]!;
    const b = next[at]!;
    if (a.t !== b.t || a.o !== b.o || a.h !== b.h || a.l !== b.l || a.c !== b.c)
      return false;
  }
  return prev[prev.length - 1]!.t === next[prev.length - 1]!.t;
}

/** True when both lists hold the same candles. */
export function sameCandles(
  a: WarCandlestickChartCandle[],
  b: WarCandlestickChartCandle[],
): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i]!;
    const y = b[i]!;
    if (
      x.t !== y.t ||
      x.o !== y.o ||
      x.h !== y.h ||
      x.l !== y.l ||
      x.c !== y.c ||
      x.v !== y.v
    )
      return false;
  }
  return true;
}

const mean = (c: WarCandlestickChartCandle[], end: number, n: number) => {
  let sum = 0;
  for (let k = end - n + 1; k <= end; k++) sum += c[k]!.c;
  return sum / n;
};

/**
 * Returns the result for `next`, built from the result for `prev`, or `null`
 * when this indicator or this change needs a full computation.
 */
export function updateTail(
  indicator: WarCandlestickChartIndicator,
  prev: WarCandlestickChartCandle[],
  next: WarCandlestickChartCandle[],
  result: WarCandlestickChartIndicatorResult,
): WarCandlestickChartIndicatorResult | null {
  if (!incrementalTypes.has(indicator.type) || indicator.frame) return null;
  if (!isTailChange(prev, next)) return null;
  const last = next.length - 1;
  const n = indicator.period ?? 20;
  const grow = (values: (number | null)[]) => {
    const out = values.slice(0, last);
    out.length = next.length;
    return out;
  };
  const lines = result.lines.map((l) => ({ ...l, values: grow(l.values) }));
  const set = (line: number, value: number | null) => {
    lines[line]!.values[last] = value;
  };
  if (indicator.type === 'sma') {
    set(0, last >= n - 1 ? mean(next, last, n) : null);
  } else if (indicator.type === 'ema') {
    const k = 2 / (n + 1);
    const before = last > 0 ? result.lines[0]!.values[last - 1] : null;
    if (last < n - 1) set(0, null);
    else if (before === null || before === undefined)
      set(0, mean(next, n - 1, n));
    else set(0, next[last]!.c * k + before * (1 - k));
  } else {
    // Bollinger: upper, middle, lower.
    if (last < n - 1) {
      set(0, null);
      set(1, null);
      set(2, null);
    } else {
      const m = mean(next, last, n);
      let sq = 0;
      for (let k = last - n + 1; k <= last; k++) sq += (next[k]!.c - m) ** 2;
      const sd = Math.sqrt(sq / n) * (indicator.deviations ?? 2);
      set(0, m + sd);
      set(1, m);
      set(2, m - sd);
    }
  }
  const out: WarCandlestickChartIndicatorResult = { ...result, lines };
  if (indicator.type === 'bollinger')
    out.cloud = { a: lines[0]!.values, b: lines[2]!.values };
  return out;
}
