/**
 * WarGridGroupPanel with its panel loaded synchronously: for server rendering,
 * preloading, and a first paint with no flash when `grid` is set before it connects.
 */
import { provideFeatures } from '../../base/features.js';
import { WarGridGroupPanel } from './war-grid-group-panel.js';
import * as grid from './features/grid.js';

provideFeatures(WarGridGroupPanel, { grid });

export * from './war-grid-group-panel.js';
