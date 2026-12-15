/**
 * WarSplitter with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSplitter } from './war-splitter.js';
import * as dnd from './features/dnd.js';
import * as floating from './features/floating.js';
import * as history from './features/history.js';

provideFeatures(WarSplitter, { dnd, floating, history });

export * from './war-splitter.js';
