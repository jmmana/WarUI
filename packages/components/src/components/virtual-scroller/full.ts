/** WarVirtualScroller with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import * as swipe from './features/swipe.js';

provideFeatures(WarVirtualScroller, { swipe });

export * from './war-virtual-scroller.js';
