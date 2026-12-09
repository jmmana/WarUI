/** Price series transforms of the candlestick chart. */
import { field, toNumber } from '../chart-kit/chart-element.js';

export interface WarCandlestickChartCandle {
  /** Start of the candle, in milliseconds. */
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

export type WarCandlestickChartFields = Record<
  't' | 'o' | 'h' | 'l' | 'c' | 'v',
  string
>;

export const defaultFields: WarCandlestickChartFields = {
  t: 'time',
  o: 'open',
  h: 'high',
  l: 'low',
  c: 'close',
  v: 'volume',
};

/** Reads records or `[time, open, high, low, close, volume]` rows. */
export function readCandles(
  records: unknown[],
  fields: WarCandlestickChartFields,
  warnings: string[],
): WarCandlestickChartCandle[] {
  const out: WarCandlestickChartCandle[] = [];
  records.forEach((raw, i) => {
    const get = (k: keyof WarCandlestickChartFields, at: number): unknown =>
      Array.isArray(raw) ? raw[at] : field(raw, fields[k]);
    const time = get('t', 0);
    const t = typeof time === 'number' ? time : Date.parse(String(time));
    const nums = (['o', 'h', 'l', 'c'] as const).map((k, n) =>
      toNumber(get(k, n + 1)),
    );
    const [o, h, l, c] = nums;
    if (
      !Number.isFinite(t) ||
      o === null ||
      h === null ||
      l === null ||
      c === null ||
      o === undefined ||
      h === undefined ||
      l === undefined ||
      c === undefined
    ) {
      warnings.push(`record ${i + 1}: missing time or price`);
      return;
    }
    out.push({ t, o, h, l, c, v: toNumber(get('v', 5)) ?? 0 });
  });
  return out;
}

/** Sorts, removes duplicates and, with `repair`, fixes impossible prices. */
export function validate(
  candles: WarCandlestickChartCandle[],
  repair: boolean,
  warnings: string[],
): WarCandlestickChartCandle[] {
  const sorted = [...candles].sort((a, b) => a.t - b.t);
  const out: WarCandlestickChartCandle[] = [];
  for (const candle of sorted) {
    if (out.at(-1)?.t === candle.t) {
      warnings.push(`${new Date(candle.t).toISOString()}: duplicate time`);
      continue;
    }
    const high = Math.max(candle.o, candle.c, candle.h, candle.l);
    const low = Math.min(candle.o, candle.c, candle.h, candle.l);
    if (high !== candle.h || low !== candle.l) {
      warnings.push(
        `${new Date(candle.t).toISOString()}: high or low does not contain open and close`,
      );
      if (!repair) continue;
      out.push({ ...candle, h: high, l: low });
      continue;
    }
    if (candle.v < 0) {
      warnings.push(`${new Date(candle.t).toISOString()}: negative volume`);
      if (!repair) continue;
      out.push({ ...candle, v: 0 });
      continue;
    }
    out.push(candle);
  }
  return out;
}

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

function bucketStart(t: number, b: WarCandleBucket): number {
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
export function resample(
  candles: WarCandlestickChartCandle[],
  b: WarCandleBucket,
): WarCandlestickChartCandle[] {
  if (b.frame === 'raw' || !b.frame) return candles;
  const out: WarCandlestickChartCandle[] = [];
  for (const c of candles) {
    const t = bucketStart(c.t, b);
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
export function merge(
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
export function adjust(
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

export function fromTrades(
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
