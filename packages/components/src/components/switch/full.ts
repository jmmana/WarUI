/**
 * WarSwitch with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSwitch } from './war-switch.js';
import * as conflict from './features/conflict.js';
import * as schedule from './features/schedule.js';
import * as persistence from './features/persistence.js';

provideFeatures(WarSwitch, {
  conflict,
  persistence,
  schedule,
});

export * from './war-switch.js';
