/** Trades, adjustments, sessions, timeframes and merging of the candlestick chart. */
import type { WarCandlestickChartCandle } from '../candle-data.js';
import {
  getAdjustedCandles,
  getMergedCandles,
  getResampledCandles,
  getTradeBuckets,
  isInSession,
} from '../candle-transforms.js';
import type { CandlestickChartHost } from '../candlestick-host.js';

export { getMergedCandles as mergeCandles };

/** Candles built from `trades`. */
export function getTradeCandles(host: CandlestickChartHost): WarCandlestickChartCandle[] {
  return getTradeBuckets(host.trades!, host.tradeFrame);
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
