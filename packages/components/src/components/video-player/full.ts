/**
 * WarVideoPlayer with every feature loaded synchronously: for server rendering,
 * preloading and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import * as adapter from './features/adapter.js';
import * as captions from './features/captions.js';
import * as controls from './features/controls.js';
import { WarVideoPlayer } from './war-video-player.js';

provideFeatures(WarVideoPlayer, { controls, captions, adapter });

export * from './war-video-player.js';
