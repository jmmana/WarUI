/**
 * WarTreemap with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTreemap } from './war-treemap.js';
import * as extras from '../chart-kit/features/extras.js';

provideFeatures(WarTreemap, { extras });

export * from './war-treemap.js';
