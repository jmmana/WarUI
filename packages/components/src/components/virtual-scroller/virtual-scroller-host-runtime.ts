/** Private fields of WarVirtualScroller. */
export interface VirtualScrollerHostRuntime {
  fullRows: Set<number>;
  sizeBlock: Float64Array<ArrayBufferLike> | null;
  listenerCache: Map<string, EventListenerObject>;
}
