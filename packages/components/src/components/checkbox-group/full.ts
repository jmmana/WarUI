/**
 * WarCheckboxGroup with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCheckboxGroup } from './war-checkbox-group.js';
import * as announce from './features/announce.js';
import * as appearance from './features/appearance.js';
import * as panels from './features/panels.js';
import * as navigation from './features/navigation.js';
import * as persistence from './features/persistence.js';
import * as reorder from './features/reorder.js';
import * as validators from './features/validators.js';
import * as truncate from './features/truncate.js';

provideFeatures(WarCheckboxGroup, {
  announce,
  appearance,
  panels,
  navigation,
  persistence,
  reorder,
  validators,
  truncate,
});

export * from './war-checkbox-group.js';
