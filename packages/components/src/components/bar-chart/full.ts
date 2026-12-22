/**
 * WarBarChart with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarBarChart } from './war-bar-chart.js';
import * as table from './features/table.js';
import * as annotations from './features/annotations.js';
import * as encoding from './features/encoding.js';
import * as drill from './features/drill.js';
import * as editing from './features/editing.js';

provideFeatures(WarBarChart, { table, annotations, encoding, drill, editing });

export * from './war-bar-chart.js';
