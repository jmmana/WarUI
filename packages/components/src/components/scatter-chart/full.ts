/** WarScatterChart with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarScatterChart } from './war-scatter-chart.js';
import * as density from './features/density.js';

provideFeatures(WarScatterChart, { density });

export * from './war-scatter-chart.js';
