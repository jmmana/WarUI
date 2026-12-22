/**
 * WarEmptyState with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarEmptyState } from './war-empty-state.js';
import * as persist from './features/persist.js';
import * as guidance from './features/guidance.js';

provideFeatures(WarEmptyState, { persist, guidance });

export * from './war-empty-state.js';
