/**
 * WarCodeView with its find feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCodeView } from './war-code-view.js';
import * as find from './features/find.js';

provideFeatures(WarCodeView, { find });

export * from './war-code-view.js';
