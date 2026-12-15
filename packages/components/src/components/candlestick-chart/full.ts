/**
 * WarCandlestickChart with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCandlestickChart } from './war-candlestick-chart.js';
import * as navigator from './features/navigator.js';
import * as indicators from './features/indicators.js';
import * as drawings from './features/drawings.js';

provideFeatures(WarCandlestickChart, { navigator, indicators, drawings });

export * from './war-candlestick-chart.js';
