/**
 * WarBarChart with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarBarChart } from './war-bar-chart.js';
import * as table from './features/table.js';
import * as annotations from './features/annotations.js';

provideFeatures(WarBarChart, { table, annotations });

export * from './war-bar-chart.js';
