/**
 * WarGanttChart with every feature loaded synchronously: for preloading
 * and for tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarGanttChart } from './war-gantt-chart.js';
import * as baseline from './features/baseline.js';
import * as edit from './features/edit.js';
import * as keyboard from './features/keyboard.js';
import * as pane from './features/pane.js';
import * as selection from './features/selection.js';
import * as toolbar from './features/toolbar.js';
import * as zoom from './features/zoom.js';
import * as links from './features/links.js';
import * as schedule from './features/schedule.js';
import * as text from './features/text.js';

provideFeatures(WarGanttChart, {
  links,
  schedule,
  baseline,
  edit,
  text,
  keyboard,
  selection,
  toolbar,
  pane,
  zoom,
});

export * from './war-gantt-chart.js';
