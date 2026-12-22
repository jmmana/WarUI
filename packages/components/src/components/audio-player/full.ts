/**
 * WarAudioPlayer with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as extras from './features/extras.js';
import * as memory from './features/memory.js';
import * as panels from './features/panels.js';
import * as playlist from './features/playlist.js';
import * as transcript from './features/transcript.js';
import * as variant from './features/variant.js';
import * as visualizer from './features/visualizer.js';
import { WarAudioPlayer } from './war-audio-player.js';

provideFeatures(WarAudioPlayer, {
  transcript,
  playlist,
  visualizer,
  panels,
  variant,
  extras,
  memory,
});

export * from './war-audio-player.js';
