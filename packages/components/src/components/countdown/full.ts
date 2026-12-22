/**
 * WarCountdown with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCountdown } from './war-countdown.js';
import * as persist from './features/persist.js';
import * as segments from './features/segments.js';

provideFeatures(WarCountdown, { persist, segments });

export * from './war-countdown.js';
