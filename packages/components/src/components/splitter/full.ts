/**
 * WarSplitter with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSplitter } from './war-splitter.js';
import * as dnd from './features/dnd.js';
import * as extras from './features/extras.js';
import * as floating from './features/floating.js';

provideFeatures(WarSplitter, { dnd, extras, floating });

export * from './war-splitter.js';
