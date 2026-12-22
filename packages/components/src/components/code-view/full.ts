/**
 * WarCodeView with its language engine and find bar loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCodeView } from './war-code-view.js';
import * as engine from './features/engine.js';
import * as find from './features/find.js';

provideFeatures(WarCodeView, { engine, find });

export * from './war-code-view.js';
