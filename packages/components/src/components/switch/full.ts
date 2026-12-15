/**
 * WarSwitch with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSwitch } from './war-switch.js';
import * as persistence from './features/persistence.js';

provideFeatures(WarSwitch, {
  persistence,
});

export * from './war-switch.js';
