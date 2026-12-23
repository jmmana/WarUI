/**
 * WarTimeline with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTimeline } from './war-timeline.js';
import * as authoring from './features/authoring.js';
import * as dragging from './features/dragging.js';
import * as links from './features/links.js';
import * as menu from './features/menu.js';
import * as overview from './features/overview.js';
import * as scaled from './features/scaled.js';
import * as table from './features/table.js';
import * as theming from './features/theming.js';

provideFeatures(WarTimeline, {
  authoring,
  dragging,
  links,
  menu,
  overview,
  scaled,
  table,
  theming,
});

export * from './war-timeline.js';
