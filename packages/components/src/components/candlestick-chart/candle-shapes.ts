/** Chart types built from other candles. Loaded on demand by the chart. */
import type { WarCandlestickChartCandle } from './candle-data.js';

export function heikinAshi(
  candles: WarCandlestickChartCandle[],
): WarCandlestickChartCandle[] {
  const out: WarCandlestickChartCandle[] = [];
  for (const c of candles) {
    const close = (c.o + c.h + c.l + c.c) / 4;
    const prev = out.at(-1);
    const open = prev ? (prev.o + prev.c) / 2 : (c.o + c.c) / 2;
    out.push({
      ...c,
      o: open,
      c: close,
      h: Math.max(c.h, open, close),
      l: Math.min(c.l, open, close),
    });
  }
  return out;
}

/** Bricks of a fixed size; each opens where the last closed. */
export function renko(
  candles: WarCandlestickChartCandle[],
  size: number,
): WarCandlestickChartCandle[] {
  const out: WarCandlestickChartCandle[] = [];
  let level = candles[0]?.c ?? 0;
  for (const c of candles) {
    while (Math.abs(c.c - level) >= size) {
      const up = c.c > level;
      const next = level + (up ? size : -size);
      out.push({
        t: c.t,
        o: level,
        c: next,
        h: Math.max(level, next),
        l: Math.min(level, next),
        v: 0,
      });
      level = next;
    }
  }
  return out;
}

/** A new bar closes each time price travels `size` from its open. */
export function rangeBars(
  candles: WarCandlestickChartCandle[],
  size: number,
): WarCandlestickChartCandle[] {
  const out: WarCandlestickChartCandle[] = [];
  let bar: WarCandlestickChartCandle | undefined;
  for (const c of candles) {
    for (const price of [c.o, c.h, c.l, c.c]) {
      bar ??= { t: c.t, o: price, h: price, l: price, c: price, v: 0 };
      bar.h = Math.max(bar.h, price);
      bar.l = Math.min(bar.l, price);
      bar.c = price;
      if (bar.h - bar.l >= size) {
        out.push(bar);
        bar = undefined;
      }
    }
    if (bar) bar.v += c.v;
  }
  if (bar) out.push(bar);
  return out;
}

/** Draws a new line only when the close passes the extreme of the last `lines`. */
export function lineBreak(
  candles: WarCandlestickChartCandle[],
  lines = 3,
): WarCandlestickChartCandle[] {
  const out: WarCandlestickChartCandle[] = [];
  for (const c of candles) {
    const last = out.at(-1);
    if (!last) {
      out.push({ ...c, o: c.o, h: Math.max(c.o, c.c), l: Math.min(c.o, c.c) });
      continue;
    }
    const recent = out.slice(-lines);
    const high = Math.max(...recent.map((r) => Math.max(r.o, r.c)));
    const low = Math.min(...recent.map((r) => Math.min(r.o, r.c)));
    const up = last.c >= last.o;
    let open: number | undefined;
    if (c.c > (up ? last.c : last.o) && c.c > last.c)
      open = up ? last.c : last.o;
    else if (c.c < (up ? last.o : last.c) && c.c < last.c)
      open = up ? last.o : last.c;
    if (c.c > high) open = last.c;
    if (c.c < low) open = last.c;
    if (open === undefined) continue;
    out.push({
      t: c.t,
      o: open,
      c: c.c,
      h: Math.max(open, c.c),
      l: Math.min(open, c.c),
      v: c.v,
    });
  }
  return out;
}
