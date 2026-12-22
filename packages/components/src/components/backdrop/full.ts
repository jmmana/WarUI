/**
 * WarBackdrop with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarBackdrop } from './war-backdrop.js';
import * as extras from './features/extras.js';
import * as formatting from './features/formatting.js';
import * as portal from './features/portal.js';
import * as spotlight from './features/spotlight.js';
import * as status from './features/status.js';
import * as tour from './features/tour.js';

provideFeatures(WarBackdrop, {
  extras,
  formatting,
  portal,
  spotlight,
  status,
  tour,
});

export * from './war-backdrop.js';
