/**
 * WarResizableBox with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarResizableBox } from './war-resizable-box.js';
import * as badge from './features/badge.js';
import * as drag from './features/drag.js';

provideFeatures(WarResizableBox, { drag, badge });

export * from './war-resizable-box.js';
