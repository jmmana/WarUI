/**
 * WarScrollArea with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarScrollArea } from './war-scroll-area.js';
import * as gesture from './features/gesture.js';
import * as motion from './features/motion.js';

provideFeatures(WarScrollArea, { gesture, motion });

export * from './war-scroll-area.js';
