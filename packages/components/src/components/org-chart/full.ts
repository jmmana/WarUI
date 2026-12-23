/**
 * WarOrgChart with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { provideFeatures } from '../../base/features.js';
import { WarOrgChart } from './war-org-chart.js';
import * as minimap from './features/minimap.js';
import * as controls from './features/controls.js';
import * as table from './features/table.js';
import * as panels from './features/panels.js';
import * as decorations from './features/decorations.js';
import * as editing from './features/editing.js';

provideFeatures(WarOrgChart, {
  minimap,
  controls,
  table,
  panels,
  decorations,
  editing,
});

setAllChartParts();

export * from './war-org-chart.js';
