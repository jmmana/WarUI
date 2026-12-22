/**
 * WarAvatar with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAvatar } from './war-avatar.js';
import * as image from './features/to-image.js';
import * as ringColor from './features/ring-color.js';

provideFeatures(WarAvatar, { image, ringColor });

export * from './war-avatar.js';
