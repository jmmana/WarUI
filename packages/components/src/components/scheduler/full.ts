/**
 * WarScheduler with every feature loaded synchronously: for preloading, server
 * rendering and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarScheduler } from './war-scheduler.js';
import * as agenda from './features/agenda.js';
import * as drag from './features/drag.js';
import * as month from './features/month.js';
import * as recurrence from './features/recurrence.js';
import * as resources from './features/resources.js';

provideFeatures(WarScheduler, {
  recurrence,
  resources,
  month,
  agenda,
  drag,
});

export * from './war-scheduler.js';
