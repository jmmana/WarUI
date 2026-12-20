/**
 * WarAlert with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAlert } from './war-alert.js';
import * as actions from './features/actions.js';
import * as indicator from './features/indicator.js';
import * as monitoring from './features/monitoring.js';
import * as placement from './features/placement.js';
import * as queueing from './features/queueing.js';
import * as timing from './features/timing.js';
import * as virtual from './features/virtual.js';
import * as rules from './features/rules.js';

provideFeatures(WarAlert, { actions, indicator, monitoring, placement, queueing, rules, timing, virtual });

export * from './war-alert.js';
