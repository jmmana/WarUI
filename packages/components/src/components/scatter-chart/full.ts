/** WarScatterChart with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarScatterChart } from './war-scatter-chart.js';
import * as density from './features/density.js';
import * as overlays from './features/overlays.js';

provideFeatures(WarScatterChart, { density, overlays });

export * from './war-scatter-chart.js';
