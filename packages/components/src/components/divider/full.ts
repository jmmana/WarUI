/**
 * WarDivider with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarDivider } from './war-divider.js';
import * as resize from './features/resize.js';

provideFeatures(WarDivider, { resize });

export * from './war-divider.js';
