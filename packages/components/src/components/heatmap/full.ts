/**
 * WarHeatmap with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { provideFeatures } from '../../base/features.js';
import { WarHeatmap } from './war-heatmap.js';
import * as cluster from './features/cluster.js';
import * as variant from './features/variant.js';

provideFeatures(WarHeatmap, { cluster, variant });

setAllChartParts();

export * from './war-heatmap.js';
