/** WarVirtualScroller with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import { setVirtualScrollerBuiltInTexts } from './virtual-scroller-a11y.js';
import * as fallback from './features/fallback.js';
import * as source from './features/source.js';
import * as grid from './features/grid.js';
import * as rail from './features/rail.js';
import * as reorder from './features/reorder.js';
import * as swipe from './features/swipe.js';
import * as translations from './features/translations.js';

setVirtualScrollerBuiltInTexts(translations.texts);
provideFeatures(WarVirtualScroller, {
  fallback,
  grid,
  rail,
  reorder,
  source,
  swipe,
  translations,
});

export * from './war-virtual-scroller.js';
