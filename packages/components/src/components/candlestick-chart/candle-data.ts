/** Price series transforms of the candlestick chart. */
import { field, toNumber } from '../chart-kit/chart-fields.js';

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
