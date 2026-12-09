/**
 * What a worker does for the chart: one indicator over the candles it is sent.
 * Separate from the worker file so it can be tested, and used, on any thread.
 */
import type { WarCandlestickChartCandle } from './candle-data.js';
import {
  computeIndicator,
  type WarCandlestickChartIndicator,
  type WarCandlestickChartIndicatorResult,
} from './candle-indicators.js';

export interface CandleWorkerRequest {
  id: number;
  indicator: Omit<WarCandlestickChartIndicator, 'compute'>;
  candles: WarCandlestickChartCandle[];
}

export type CandleWorkerReply =
  | { id: number; result: WarCandlestickChartIndicatorResult }
  | { id: number; error: string };

/** An indicator that can be sent to a worker: it has no function in it. */
export const isTransferable = (i: WarCandlestickChartIndicator): boolean =>
  i.type !== 'custom' && !i.compute;

export function runRequest(request: CandleWorkerRequest): CandleWorkerReply {
  try {
    return {
      id: request.id,
      result: computeIndicator(request.indicator, request.candles),
    };
  } catch (error) {
    return { id: request.id, error: String(error) };
  }
}
