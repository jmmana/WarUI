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

export {
  frameMs,
  getAdjustedCandles as adjust,
  getMergedCandles as merge,
  getResampledCandles as resample,
  getTradeBuckets as fromTrades,
  type WarCandleBucket,
  type WarCandlestickChartAdjustment,
} from './candle-transforms.js';
