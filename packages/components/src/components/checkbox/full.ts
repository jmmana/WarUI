/**
 * WarCheckbox with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCheckbox } from './war-checkbox.js';
import * as feedback from './features/feedback.js';
import * as group from './features/group.js';
import * as persistence from './features/persistence.js';
import * as triState from './features/tri-state.js';

provideFeatures(WarCheckbox, {
  feedback,
  group,
  persistence,
  triState,
});

export * from './war-checkbox.js';
