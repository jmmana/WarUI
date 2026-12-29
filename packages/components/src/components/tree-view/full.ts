/**
 * WarTreeView with every feature loaded synchronously: for preloading and for
 * tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTreeView } from './war-tree-view.js';
import * as checkboxes from './features/checkboxes.js';
import * as filter from './features/filter.js';
import * as virtual from './features/virtual.js';
import * as reorder from './features/reorder.js';
import * as markup from './features/markup.js';
import * as move from './features/move-mode.js';
import * as editing from './features/editing.js';
import * as expansion from './features/expansion.js';

provideFeatures(WarTreeView, {
  checkboxes,
  filter,
  virtual,
  reorder,
  markup,
  move,
  editing,
  expansion,
});

export * from './war-tree-view.js';
