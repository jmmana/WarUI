/**
 * WarSwitch with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSwitch } from './war-switch.js';
import * as conflict from './features/conflict.js';
import * as schedule from './features/schedule.js';
import * as persistence from './features/persistence.js';
import * as appearance from './features/appearance.js';
import * as confirmation from './features/confirmation.js';
import * as theming from './features/theming.js';

provideFeatures(WarSwitch, {
  appearance,
  confirmation,
  conflict,
  persistence,
  schedule,
  theming,
});

export * from './war-switch.js';
