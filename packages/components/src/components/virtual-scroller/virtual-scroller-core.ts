/**
 * The headless core (A13). It imports no framework and no DOM global; the
 * scroll element is anything that looks like one, and may be missing.
 */
export { createVirtualizer } from './virtual-scroller-virtualizer-main.js';
export type {
  WarVirtualizerReason,
  WarVirtualizerAlign,
  WarVirtualizerScrollElement,
  WarVirtualizerItem,
  WarRangeChangeDetail,
  WarVisibleItemsDetail,
  WarScrollChangeDetail,
  WarVirtualizerOptions,
  WarVirtualizer,
} from './virtual-scroller-virtualizer-types.js';
