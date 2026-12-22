/**
 * WarCollapse with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCollapse } from './war-collapse.js';
import * as persist from './features/persist.js';
import * as options from './features/options.js';

provideFeatures(WarCollapse, { persist, options });

export * from './war-collapse.js';
