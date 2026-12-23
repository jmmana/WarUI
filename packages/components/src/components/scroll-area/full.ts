/**
 * WarScrollArea with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarScrollArea } from './war-scroll-area.js';
import * as gesture from './features/gesture.js';
import * as theme from './features/theme.js';
import * as links from './features/links.js';
import * as settle from './features/settle.js';

provideFeatures(WarScrollArea, { gesture, theme, links, settle });

export * from './war-scroll-area.js';
