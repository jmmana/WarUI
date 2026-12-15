/**
 * WarOrgChart with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarOrgChart } from './war-org-chart.js';
import * as minimap from './features/minimap.js';
import * as controls from './features/controls.js';

provideFeatures(WarOrgChart, { minimap, controls });

export * from './war-org-chart.js';
