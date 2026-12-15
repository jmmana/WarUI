/** WarPieChart with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarPieChart } from './war-pie-chart.js';
import * as effects from './features/effects.js';
import * as rotate from './features/rotate.js';

provideFeatures(WarPieChart, { effects, rotate });

export * from './war-pie-chart.js';
