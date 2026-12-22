/**
 * WarAlertDialog with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAlertDialog } from './war-alert-dialog.js';
import { decisions } from './alert-dialog-decisions.js';
import * as coordination from './features/coordination.js';
import * as confirmFlows from './alert-dialog-confirm-flows.js';
import * as details from './features/details.js';
import * as guards from './features/guards.js';
import * as motion from './features/motion.js';
import * as surfaces from './features/surfaces.js';
import * as timers from './features/timers.js';

provideFeatures(WarAlertDialog, {
  coordination,
  details,
  guards,
  motion,
  surfaces,
  timers,
});

decisions.module = confirmFlows;

export * from './war-alert-dialog.js';
