/**
 * WarStat with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarStat } from './war-stat.js';
import * as delta from './features/delta.js';
import * as loading from './features/loading.js';

provideFeatures(WarStat, { delta, loading });

export * from './war-stat.js';
