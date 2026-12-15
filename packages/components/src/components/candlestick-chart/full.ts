/**
 * WarCandlestickChart with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCandlestickChart } from './war-candlestick-chart.js';
import * as drawings from './features/drawings.js';
import * as indicators from './features/indicators.js';
import * as navigator from './features/navigator.js';

provideFeatures(WarCandlestickChart, { drawings, indicators, navigator });

export * from './war-candlestick-chart.js';
