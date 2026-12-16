/**
 * WarGauge with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarGauge } from './gauge-element.js';
import * as interact from './features/interact.js';

provideFeatures(WarGauge, { interact });

export * from './gauge-element.js';
