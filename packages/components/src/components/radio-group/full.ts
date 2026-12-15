/**
 * WarRadioGroup with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarRadioGroup } from './war-radio-group.js';
import * as persistence from './features/persistence.js';

provideFeatures(WarRadioGroup, {
  persistence,
});

export * from './war-radio-group.js';
