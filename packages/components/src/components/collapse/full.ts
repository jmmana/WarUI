/**
 * WarCollapse with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCollapse } from './war-collapse.js';
import * as persist from './features/persist.js';

provideFeatures(WarCollapse, { persist });

export * from './war-collapse.js';
