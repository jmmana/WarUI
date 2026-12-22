/**
 * WarScrollArea with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarScrollArea } from './war-scroll-area.js';
import * as gesture from './features/gesture.js';
import * as theme from './features/theme.js';

provideFeatures(WarScrollArea, { gesture, theme });

export * from './war-scroll-area.js';
