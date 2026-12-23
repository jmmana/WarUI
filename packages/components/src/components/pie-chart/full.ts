/** WarPieChart with every feature loaded synchronously. */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { provideFeatures } from '../../base/features.js';
import { WarPieChart } from './war-pie-chart.js';
import * as effects from './features/effects.js';
import * as rotate from './features/rotate.js';
import * as center from './features/center.js';
import * as grouping from './features/grouping.js';
import * as layouts from './features/layouts.js';
import * as labels from './features/labels.js';

provideFeatures(WarPieChart, { center, effects, grouping, labels, layouts, rotate });

setAllChartParts();

export * from './war-pie-chart.js';
