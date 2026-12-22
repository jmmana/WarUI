/**
 * WarCandlestickChart with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { provideFeatures } from '../../base/features.js';
import { WarCandlestickChart } from './war-candlestick-chart.js';
import * as navigator from './features/navigator.js';
import * as indicators from './features/indicators.js';
import * as drawings from './features/drawings.js';
import * as annotations from './features/annotations.js';
import * as transforms from './features/transforms.js';

provideFeatures(WarCandlestickChart, {
  navigator,
  indicators,
  drawings,
  annotations,
  transforms,
});

setAllChartParts();

export * from './war-candlestick-chart.js';
