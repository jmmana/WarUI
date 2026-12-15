/**
 * WarMasonry with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarMasonry } from './war-masonry.js';
import * as worker from './features/worker.js';

provideFeatures(WarMasonry, { worker });

export * from './war-masonry.js';
