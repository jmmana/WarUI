/**
 * WarDockManager with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarDockManager } from './war-dock-manager.js';
import * as floating from './features/floating.js';
import * as menu from './features/menu.js';
import * as resize from './features/resize.js';

provideFeatures(WarDockManager, { floating, menu, resize });

export * from './war-dock-manager.js';
