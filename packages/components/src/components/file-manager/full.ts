/**
 * WarFileManager with every feature loaded synchronously: for preloading,
 * server rendering and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarFileManager } from './war-file-manager.js';
import * as grid from './features/grid.js';
import * as tree from './features/tree.js';
import * as actions from './features/actions.js';
import * as details from './features/details.js';
import * as dialogs from './features/dialogs.js';
import * as menu from './features/menu.js';
import * as upload from './features/upload.js';
import * as virtual from './features/virtual.js';

provideFeatures(WarFileManager, {
  grid,
  tree,
  actions,
  details,
  dialogs,
  menu,
  upload,
  virtual,
});

export * from './war-file-manager.js';
