/**
 * WarAlert with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAlert } from './war-alert.js';
import * as actions from './features/actions.js';
import * as display from './features/display.js';
import * as monitoring from './features/monitoring.js';
import * as placement from './features/placement.js';
import * as timing from './features/timing.js';
import * as rules from './features/rules.js';

provideFeatures(WarAlert, { actions, display, monitoring, placement, rules, timing });

export * from './war-alert.js';
