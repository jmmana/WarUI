/**
 * WarComboBox with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarComboBox } from './war-combo-box.js';
import * as grid from './features/grid.js';
import * as tree from './features/tree.js';

provideFeatures(WarComboBox, { grid, tree });

export * from './war-combo-box.js';
