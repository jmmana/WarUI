/**
 * WarResizableBox with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarResizableBox } from './war-resizable-box.js';
import * as drag from './features/drag.js';
import * as provider from './features/provider.js';

provideFeatures(WarResizableBox, { drag, provider });

export * from './war-resizable-box.js';
