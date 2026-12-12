/** Types for code that talks to the chart from TypeScript, in any framework. */
import type { WarChartItemDetail } from '../chart-kit/chart-types.js';
import type { WarCandlestickChartIndicatorType } from './candle-indicators.js';

/**
 * A record of the data set. `T` is the shape of your own record: fields the
 * chart does not read are kept and returned in events and exports.
 */
export type CandleRecord<T extends object = object> = T & {
  time?: string | number | Date;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
  volume?: number;
};

/** The inputs each indicator type accepts. */
export interface IndicatorInputs {
  sma: { period?: number };
  ema: { period?: number };
  bollinger: { period?: number; deviations?: number };
  rsi: { period?: number };
  macd: { fast?: number; slow?: number; signal?: number };
  vwap: Record<string, never>;
  [type: string]: object;
}

/** An indicator for the `indicators` property, checked against its inputs. */
export type TypedIndicator<K extends WarCandlestickChartIndicatorType> = {
  type: K;
  id?: string;
  frame?: string;
} & (K extends keyof IndicatorInputs ? IndicatorInputs[K] : object);

/** Details of the events the chart raises, by event name. */
export interface WarCandlestickChartEventMap {
  'war-item-click': WarChartItemDetail;
  'war-item-hover': WarChartItemDetail;
  'war-item-menu': WarChartItemDetail;
  'war-selection-change': { selected: string[] };
  'war-range-change': { count: number; offset: number };
  'war-drawing-add': { id: string; type: string };
  'war-drawing-change': { id: string; removed?: boolean };
  'war-alert': { id: string };
  'war-lod-change': { merge: number };
  'war-data-warning': { warnings: string[] };
  'war-data-error': { message: string };
  'war-load': { count: number };
  'war-theme-change': { theme: string };
  'war-progress': { done: number; total: number; cancelled?: boolean };
  'war-module-loaded': { name: string };
}

/** The names of those events. */
export const candlestickEvents = [
  'war-item-click',
  'war-item-hover',
  'war-item-menu',
  'war-selection-change',
  'war-range-change',
  'war-drawing-add',
  'war-drawing-change',
  'war-alert',
  'war-lod-change',
  'war-data-warning',
  'war-data-error',
  'war-load',
  'war-theme-change',
  'war-progress',
  'war-module-loaded',
] as const satisfies readonly (keyof WarCandlestickChartEventMap)[];
