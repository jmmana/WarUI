/**
 * WarTreemap with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { provideFeatures } from '../../base/features.js';
import { WarTreemap } from './war-treemap.js';
import * as extras from '../chart-kit/features/extras.js';
import * as gestures from '../chart-kit/features/gestures.js';
import * as tiles from './features/tiles.js';

provideFeatures(WarTreemap, { extras, gestures, tiles });

setAllChartParts();

export * from './war-treemap.js';
