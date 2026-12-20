import type { WarVirtualScroller } from './war-virtual-scroller.js';
import type { VirtualScrollerHostState } from './virtual-scroller-host-state.js';
import type { VirtualScrollerHostRuntime } from './virtual-scroller-host-runtime.js';
import type { VirtualScrollerHostGetters } from './virtual-scroller-host-getters.js';
import type { VirtualScrollerHostMethods } from './virtual-scroller-host-methods.js';

/** Private members of WarVirtualScroller that the split files use. */
export interface VirtualScrollerInternals extends VirtualScrollerHostState, VirtualScrollerHostRuntime, VirtualScrollerHostGetters, VirtualScrollerHostMethods {}

/** WarVirtualScroller as the split files see it: its public members plus VirtualScrollerInternals. */
export type VirtualScrollerHost = Pick<WarVirtualScroller, keyof WarVirtualScroller> & VirtualScrollerInternals;

/** Gives the split files typed access to the element's private members. */
export function getVirtualScrollerHost(element: object): VirtualScrollerHost {
  return element as unknown as VirtualScrollerHost;
}
