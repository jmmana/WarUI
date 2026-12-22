/**
 * WarPropertyGrid with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarPropertyGrid } from './war-property-grid.js';
import * as grid from './features/grid.js';
import * as editors from './features/editors.js';
import * as collections from './features/collections.js';
import * as toolbar from './features/toolbar.js';

provideFeatures(WarPropertyGrid, { grid, editors, collections, toolbar });

export * from './war-property-grid.js';
