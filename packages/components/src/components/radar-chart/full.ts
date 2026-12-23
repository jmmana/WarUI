/**
 * WarRadarChart with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { provideFeatures } from '../../base/features.js';
import { WarRadarChart } from './war-radar-chart.js';
import * as zoomcontrols from './features/zoomcontrols.js';
import * as overlays from './features/overlays.js';
import * as editable from './features/editable.js';

provideFeatures(WarRadarChart, { editable, zoomcontrols, overlays });

setAllChartParts();

export * from './war-radar-chart.js';
