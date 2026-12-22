/**
 * WarComboBox with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarComboBox } from './war-combo-box.js';
import * as grid from './features/grid.js';
import * as tree from './features/tree.js';
import * as async from './features/async.js';
import * as groups from './features/groups.js';
import * as multiple from './features/multiple.js';
import * as fastFilter from './features/fast-filter.js';
import * as validation from './features/validation.js';

provideFeatures(WarComboBox, {
  grid,
  tree,
  async,
  groups,
  multiple,
  fastFilter,
  validation,
});

export * from './war-combo-box.js';
