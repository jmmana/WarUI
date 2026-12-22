/**
 * WarRadarChart with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarRadarChart } from './war-radar-chart.js';
import * as zoomcontrols from './features/zoomcontrols.js';
import * as overlays from './features/overlays.js';

provideFeatures(WarRadarChart, { zoomcontrols, overlays });

export * from './war-radar-chart.js';
