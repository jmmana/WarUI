/**
 * WarMindMap with every feature loaded synchronously: for preloading and for
 * tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import * as details from './features/details.js';
import * as editing from './features/editing.js';
import * as interaction from './features/interaction.js';
import * as io from './features/io.js';
import { WarMindMap } from './war-mind-map.js';

provideFeatures(WarMindMap, { interaction, editing, details, io });

export * from './war-mind-map.js';
