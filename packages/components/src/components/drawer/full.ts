/**
 * WarDrawer with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarDrawer } from './war-drawer.js';
import * as layout from './features/layout.js';
import * as resize from './features/resize.js';
import * as routing from './features/routing.js';
import * as status from './features/status.js';
import * as swipe from './features/swipe.js';

provideFeatures(WarDrawer, {
  layout,
  resize,
  routing,
  status,
  swipe,
});

export * from './war-drawer.js';
