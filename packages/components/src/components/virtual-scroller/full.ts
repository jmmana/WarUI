/** WarVirtualScroller with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import * as reorder from './features/reorder.js';
import * as swipe from './features/swipe.js';

provideFeatures(WarVirtualScroller, { reorder, swipe });

export * from './war-virtual-scroller.js';
