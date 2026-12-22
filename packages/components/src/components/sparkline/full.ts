/**
 * WarSparkline with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSparkline } from './war-sparkline.js';
import * as extras from './features/extras.js';
import * as shapes from './features/shapes.js';
import * as table from './features/table.js';
import * as worker from './features/worker.js';

provideFeatures(WarSparkline, { extras, shapes, table, worker });

export * from './war-sparkline.js';
