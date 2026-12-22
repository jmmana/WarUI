/** Trades, adjustments, sessions, timeframes and merging of the candlestick chart. */
import type { WarCandlestickChartCandle } from '../candle-data.js';
import {
  getAdjustedCandles,
  getMergedCandles,
  getResampledCandles,
  getTradeBuckets,
} from '../candle-transforms.js';
import type { CandlestickChartHost } from '../candlestick-host.js';

export { getMergedCandles as mergeCandles };

/** Candles built from `trades`. */
export function getTradeCandles(host: CandlestickChartHost): WarCandlestickChartCandle[] {
  return getTradeBuckets(host.trades!, host.tradeFrame);
}

/** True when a time falls inside the trading session. */
function isInSession(host: CandlestickChartHost, t: number): boolean {
  const s = host.session!;
  const l = host.local(t);
  const at = (v: string) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3));
  if (s.holidays?.includes(l.day)) return false;
  if (s.weekends !== false && (l.weekday === 0 || l.weekday === 6))
    return false;
  return l.minutes >= at(s.start) && l.minutes < at(s.end);
}

/** Applies adjustments, the session filter and the timeframe, in that order. */
export function getTransformedCandles(host: CandlestickChartHost, list: WarCandlestickChartCandle[]): WarCandlestickChartCandle[] {
  let candles = list;
  if (host.adjustments) candles = getAdjustedCandles(candles, host.adjustments);
  if (host.session) candles = candles.filter((c) => isInSession(host, c.t));
  return getResampledCandles(candles, {
    frame: host.timeframe,
    weekStart: host.weekStart,
    fiscalStart: host.fiscalStart,
  });
}
