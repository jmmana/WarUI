/**
 * WarEmptyState with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarEmptyState } from './war-empty-state.js';
import * as persist from './features/persist.js';
import * as guidance from './features/guidance.js';
import * as timers from './features/timers.js';
import * as binding from './features/binding.js';
import * as animation from './features/animation.js';
import * as resize from './features/resize.js';

provideFeatures(WarEmptyState, { persist, guidance, timers, binding, animation, resize });

export * from './war-empty-state.js';
