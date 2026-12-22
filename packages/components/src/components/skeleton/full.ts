/**
 * WarSkeleton with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSkeleton } from './war-skeleton.js';
import * as group from './features/group.js';
import * as responsive from './features/responsive.js';
import * as unstyled from './features/unstyled.js';

provideFeatures(WarSkeleton, { responsive, unstyled, group });

export * from './war-skeleton.js';
