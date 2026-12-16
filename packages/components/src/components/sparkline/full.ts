/**
 * WarSparkline with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSparkline } from './war-sparkline.js';
import * as table from './features/table.js';

provideFeatures(WarSparkline, { table });

export * from './war-sparkline.js';
