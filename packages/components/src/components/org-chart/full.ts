/**
 * WarOrgChart with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarOrgChart } from './war-org-chart.js';
import * as minimap from './features/minimap.js';
import * as controls from './features/controls.js';
import * as table from './features/table.js';

provideFeatures(WarOrgChart, { minimap, controls, table });

export * from './war-org-chart.js';
