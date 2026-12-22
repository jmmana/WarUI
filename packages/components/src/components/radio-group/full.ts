/**
 * WarRadioGroup with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarRadioGroup } from './war-radio-group.js';
import * as appearance from './features/appearance.js';
import * as controls from './features/controls.js';
import * as other from './features/other.js';
import * as preview from './features/preview.js';
import * as persistence from './features/persistence.js';
import * as remote from './features/remote.js';
import * as save from './features/save.js';

provideFeatures(WarRadioGroup, {
  appearance,
  controls,
  other,
  persistence,
  preview,
  remote,
  save,
});

export * from './war-radio-group.js';
