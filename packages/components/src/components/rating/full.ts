/**
 * WarRating with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarRating } from './war-rating.js';
import * as readout from './features/readout.js';

provideFeatures(WarRating, { readout });

export * from './war-rating.js';
