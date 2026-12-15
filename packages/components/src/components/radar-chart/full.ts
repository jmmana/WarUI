/**
 * WarRadarChart with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarRadarChart } from './war-radar-chart.js';
import * as zoomcontrols from './features/zoomcontrols.js';

provideFeatures(WarRadarChart, { zoomcontrols });

export * from './war-radar-chart.js';
