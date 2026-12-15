/**
 * WarResizableBox with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarResizableBox } from './war-resizable-box.js';
import * as storage from './features/storage.js';

provideFeatures(WarResizableBox, { storage });

export * from './war-resizable-box.js';
