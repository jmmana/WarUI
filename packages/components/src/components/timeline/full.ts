/**
 * WarTimeline with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTimeline } from './war-timeline.js';
import * as authoring from './features/authoring.js';
import * as links from './features/links.js';
import * as menu from './features/menu.js';
import * as overview from './features/overview.js';
import * as scaled from './features/scaled.js';
import * as table from './features/table.js';

provideFeatures(WarTimeline, { authoring, links, menu, overview, scaled, table });

export * from './war-timeline.js';
