/**
 * WarRating with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarRating } from './war-rating.js';
import * as announce from './features/announce.js';
import * as readout from './features/readout.js';
import * as unstyled from './features/unstyled.js';

provideFeatures(WarRating, { announce, readout, unstyled });

export * from './war-rating.js';
