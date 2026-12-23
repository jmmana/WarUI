import type { WarChartState } from '../chart-kit/chart-types.js';
import type { CandleWorkerReply, CandleWorkerRequest } from './candle-worker-core.js';

export type WarCandlestickChartType =
  | 'candles'
  | 'hollow'
  | 'ohlc'
  | 'hlc'
  | 'heikin'
  | 'renko'
  | 'range'
  | 'linebreak'
  | 'line'
  | 'area'
  | 'baseline';

export type WarCandlestickChartScale = 'linear' | 'log' | 'percent' | 'indexed';

export type WarCandlestickChartTool =
  'none' | 'trend' | 'hline' | 'vline' | 'fib' | 'zone' | 'note' | 'measure';

export interface WarCandlestickChartDrawing {
  id: string;
  type: Exclude<WarCandlestickChartTool, 'none'>;
  points: { time: number; price: number }[];
  text?: string;
  locked?: boolean;
  hidden?: boolean;
}

export interface WarCandlestickChartMarker {
  time: string | number;
  text: string;
  position?: 'above' | 'below';
}

export interface WarCandlestickChartOrder {
  price: number;
  side: 'buy' | 'sell';
  label?: string;
}

export interface WarCandlestickChartAlert {
  id: string;
  /** Indicator id, or `price`. */
  source: string;
  condition: 'above' | 'below' | 'crosses-above' | 'crosses-below';
  level: number;
}

export interface WarCandlestickChartSession {
  /** Local start and end, such as `09:30`. */
  start: string;
  end: string;
  /** Dates (`YYYY-MM-DD`) when the market is closed. */
  holidays?: string[];
  weekends?: boolean;
}

export interface WarCandlestickChartSeries {
  name: string;
  data: unknown[];
}

export interface WarCandlestickChartView extends WarChartState {
  offset: number;
  count: number;
}

/** The smallest part of a worker the chart relies on. */
export interface CandleWorkerLike {
  postMessage(message: CandleWorkerRequest): void;
  addEventListener(
    type: 'message',
    listener: (event: { data: CandleWorkerReply }) => void,
  ): void;
  terminate?(): void;
}
