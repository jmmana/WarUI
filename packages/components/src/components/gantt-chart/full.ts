/**
 * WarGanttChart with every feature loaded synchronously: for preloading
 * and for tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarGanttChart } from './war-gantt-chart.js';
import * as baseline from './features/baseline.js';
import * as edit from './features/edit.js';
import * as links from './features/links.js';
import * as schedule from './features/schedule.js';
import * as text from './features/text.js';

provideFeatures(WarGanttChart, { links, schedule, baseline, edit, text });

export * from './war-gantt-chart.js';
