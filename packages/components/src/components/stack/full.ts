/**
 * WarStack with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarStack } from './war-stack.js';
import * as roving from './features/roving-focus.js';

provideFeatures(WarStack, { roving });

export * from './war-stack.js';
