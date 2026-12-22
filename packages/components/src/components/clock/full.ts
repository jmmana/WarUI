/**
 * WarClock with the analog face loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarClock } from './war-clock.js';
import * as analog from './features/analog.js';

provideFeatures(WarClock, { analog });

export * from './war-clock.js';
