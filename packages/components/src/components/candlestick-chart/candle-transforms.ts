/** Optional transforms of the price series: buckets, merging, adjustments and trades. */
import type { WarCandlestickChartCandle } from './candle-data.js';
import type { CandlestickChartHost } from './candlestick-host.js';

export const frameMs: Record<string, number> = {
  '1m': 6e4,
  '5m': 3e5,
  '15m': 9e5,
  '1h': 36e5,
  '4h': 144e5,
  '1d': 864e5,
};

export interface WarCandleBucket {
  frame: string;
  /** 0 is Sunday. */
  weekStart: number;
  /** Month, from 1, in which the fiscal year starts. */
  fiscalStart: number;
}

function getBucketStart(t: number, b: WarCandleBucket): number {
  const ms = frameMs[b.frame];
  if (ms) return Math.floor(t / ms) * ms;
  const d = new Date(t);
  if (b.frame === 'week') {
    const day = Math.floor(t / 864e5) * 864e5;
    return day - ((new Date(day).getUTCDay() - b.weekStart + 7) % 7) * 864e5;
  }
  const month = d.getUTCMonth();
  if (b.frame === 'month') return Date.UTC(d.getUTCFullYear(), month, 1);
  // Quarter of the fiscal year.
  const shifted = (month - (b.fiscalStart - 1) + 12) % 12;
  const start = month - (shifted % 3);
  return Date.UTC(d.getUTCFullYear(), start, 1);
}

/** Combines candles into larger ones. */
export function getResampledCandles(
  candles: WarCandlestickChartCandle[],
  b: WarCandleBucket,
): WarCandlestickChartCandle[] {
  if (b.frame === 'raw' || !b.frame) return candles;
  const out: WarCandlestickChartCandle[] = [];
  for (const c of candles) {
    const t = getBucketStart(c.t, b);
    const last = out.at(-1);
    if (last?.t === t) {
      last.h = Math.max(last.h, c.h);
      last.l = Math.min(last.l, c.l);
      last.c = c.c;
      last.v += c.v;
    } else out.push({ ...c, t });
  }
  return out;
}

/** Groups every `size` candles; used when many are shown. */
export function getMergedCandles(
  candles: WarCandlestickChartCandle[],
  size: number,
): WarCandlestickChartCandle[] {
  const out: WarCandlestickChartCandle[] = [];
  for (let i = 0; i < candles.length; i += size) {
    const part = candles.slice(i, i + size);
    out.push({
      t: part[0]!.t,
      o: part[0]!.o,
      h: Math.max(...part.map((c) => c.h)),
      l: Math.min(...part.map((c) => c.l)),
      c: part.at(-1)!.c,
      v: part.reduce((s, c) => s + c.v, 0),
    });
  }
  return out;
}

export interface WarCandlestickChartAdjustment {
  time: string | number;
  /** Split ratio: 2 means two new shares for one old. */
  split?: number;
  dividend?: number;
}

/** Back-adjusts earlier prices for splits and dividends. */
export function getAdjustedCandles(
  candles: WarCandlestickChartCandle[],
  events: WarCandlestickChartAdjustment[],
): WarCandlestickChartCandle[] {
  const list = events
    .map((e) => ({
      ...e,
      at: typeof e.time === 'number' ? e.time : Date.parse(e.time),
    }))
    .sort((a, b) => b.at - a.at);
  return candles.map((c) => {
    let factor = 1;
    let minus = 0;
    for (const e of list) {
      if (c.t >= e.at) continue;
      factor /= e.split ?? 1;
      minus += (e.dividend ?? 0) * factor;
    }
    const f = (p: number) => p * factor - minus;
    return {
      ...c,
      o: f(c.o),
      h: f(c.h),
      l: f(c.l),
      c: f(c.c),
      v: c.v / factor,
    };
  });
}

/** Buckets single trades into candles of the frame. */
export function getTradeBuckets(
  trades: { time: string | number; price: number; size?: number }[],
  frame: string,
): WarCandlestickChartCandle[] {
  const ticks = trades
    .map((t) => ({
      t: typeof t.time === 'number' ? t.time : Date.parse(t.time),
      price: t.price,
      size: t.size ?? 1,
    }))
    .sort((a, b) => a.t - b.t);
  const out: WarCandlestickChartCandle[] = [];
  const ms = frameMs[frame] ?? 6e4;
  for (const tick of ticks) {
    const t = Math.floor(tick.t / ms) * ms;
    const last = out.at(-1);
    if (last?.t === t) {
      last.h = Math.max(last.h, tick.price);
      last.l = Math.min(last.l, tick.price);
      last.c = tick.price;
      last.v += tick.size;
    } else
      out.push({
        t,
        o: tick.price,
        h: tick.price,
        l: tick.price,
        c: tick.price,
        v: tick.size,
      });
  }
  return out;
}

/** True when a time falls inside the trading session. */
export function isInSession(host: CandlestickChartHost, t: number): boolean {
  const s = host.session;
  if (!s) return true;
  const l = host.local(t);
  const at = (v: string) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3));
  if (s.holidays?.includes(l.day)) return false;
  if (s.weekends !== false && (l.weekday === 0 || l.weekday === 6))
    return false;
  return l.minutes >= at(s.start) && l.minutes < at(s.end);
}
