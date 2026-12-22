/** WarScatterChart with every feature loaded synchronously. */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { provideFeatures } from '../../base/features.js';
import { WarScatterChart } from './war-scatter-chart.js';
import * as density from './features/density.js';
import * as overlays from './features/overlays.js';
import * as zoomable from './features/zoomable.js';

provideFeatures(WarScatterChart, { density, overlays, zoomable });

setAllChartParts();

export * from './war-scatter-chart.js';
