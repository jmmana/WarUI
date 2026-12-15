/**
 * WarSkeleton with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSkeleton } from './war-skeleton.js';
import * as responsive from './features/responsive.js';

provideFeatures(WarSkeleton, { responsive });

export * from './war-skeleton.js';
