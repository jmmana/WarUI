import { defaultStore } from './virtual-scroller-constants.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerSnapshot, WarVirtualScrollerState } from './virtual-scroller-public-types.js';
import { virtualScrollerStorageStore } from './virtual-scroller-scroll.js';
import type { WarVirtualScrollerStore } from './virtual-scroller-scroll.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { handleRebuild } from './virtual-scroller-following.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { syncRows } from './virtual-scroller-groups-tree.js';

/** Executes restoreScroll for WarVirtualScroller. */
export function handleRestoreScroll(host: VirtualScrollerHost, snapshot: WarVirtualScrollerSnapshot): { strategy: 'anchor' | 'offset' | 'failed'; } {
  let strategy: 'anchor' | 'offset' | 'failed' = 'failed';
  if (snapshot && snapshot.version === 1) {
    handleRebuild(host);
    if (Array.isArray(snapshot.sizes)) {
      for (const [key, size] of snapshot.sizes)
        if (host.getIndexForKey(key) >= 0) host.measured.set(key, size);
      host.axisKey = '';
      handleRebuild(host);
    }
    const at = host.getIndexForKey(snapshot.anchorKey);
    if (at >= 0) {
      setScroll(host, host.offsetOf(at) - snapshot.anchorOffset);
      strategy = 'anchor';
    } else if (typeof snapshot.offset === 'number' && host.totalItems) {
      setScroll(host, snapshot.offset);
      strategy = 'offset';
    }
  }
  host.send('restore', { strategy, restored: strategy !== 'failed' });
  return { strategy };
}

/** Executes saveScroll for WarVirtualScroller. */
export function handleSaveScroll(host: VirtualScrollerHost): void {
  if (!host.restoreKey || !host.totalItems) return;
  (host.scrollStore ?? defaultStore).set(
    host.restoreKey,
    host.captureScroll(),
  );
}

/** Executes clearSavedScroll for WarVirtualScroller. */
export function handleClearSavedScroll(host: VirtualScrollerHost): void {
  if (host.restoreKey)
    (host.scrollStore ?? defaultStore).delete(host.restoreKey);
}

/** Computes scrollPosition for WarVirtualScroller. */
export function getScrollPosition(host: VirtualScrollerHost): number {
  return host.scrollOffset;
}

/** Executes getScrollState for WarVirtualScroller. */
export function getScrollState(host: VirtualScrollerHost): WarVirtualScrollerState {
  handleRebuild(host);
  const index = handleRangeOf(host).visibleStart;
  return {
    offset: host.scrollOffset,
    index,
    key: handleKeyOf(host, index),
    within: host.scrollOffset - host.offsetOf(index),
  };
}

/** Executes restoreScrollState for WarVirtualScroller. */
export function handleRestoreScrollState(host: VirtualScrollerHost, state: WarVirtualScrollerState): void {
  handleRebuild(host);
  let index = state.index;
  if (host.getItemKey && host.items) {
    const found = host.keysByIndex.indexOf(state.key);
    index = found >= 0 ? found : state.index;
  }
  setScroll(host, host.offsetOf(Math.min(index, Math.max(0, host.totalItems - 1))) +
      state.within);
}

/** Executes rememberInner for WarVirtualScroller. */
export function handleRememberInner(host: VirtualScrollerHost, key: unknown, state: WarVirtualScrollerState): void {
  host.inner.delete(key);
  host.inner.set(key, state);
  while (host.inner.size > Math.max(1, host.maxInnerStates)) {
    const oldest = host.inner.keys().next().value;
    host.inner.delete(oldest);
    host.send('innerevict', { key: oldest });
  }
}

/** Executes recallInner for WarVirtualScroller. */
export function handleRecallInner(host: VirtualScrollerHost, key: unknown): WarVirtualScrollerState | undefined {
  const state = host.inner.get(key);
  if (state) {
    host.inner.delete(key);
    host.inner.set(key, state);
  }
  return state;
}

/** Executes viewStore for WarVirtualScroller. */
export function handleViewStore(host: VirtualScrollerHost): WarVirtualScrollerStore | null {
  if (!host.persistKey || typeof sessionStorage === 'undefined') return null;
  return virtualScrollerStorageStore(sessionStorage);
}

/** Executes getViewState for WarVirtualScroller. */
export function getViewState(host: VirtualScrollerHost): { version: 1; collapsed: unknown[]; expanded: unknown[]; scroll: WarVirtualScrollerSnapshot; } {
  return {
    version: 1,
    collapsed: [...host.collapsed],
    expanded: [...host.expanded],
    scroll: host.captureScroll(),
  };
}

/** Executes restoreViewState for WarVirtualScroller. */
export function handleRestoreViewState(host: VirtualScrollerHost, state: ReturnType<WarVirtualScroller['getViewState']>,): void {
  if (!state || state.version !== 1) return;
  host.collapsed = new Set(state.collapsed);
  host.expanded = new Set(state.expanded);
  host.rowsDirty = true;
  syncRows(host);
  host.axisKey = '';
  handleRebuild(host);
  host.restoreScroll(state.scroll);
  host.requestUpdate();
}

/** Executes saveView for WarVirtualScroller. */
export function handleSaveView(host: VirtualScrollerHost): void {
  handleViewStore(host)?.set(host.persistKey, host.getViewState());
}

/** Executes captureScroll for WarVirtualScroller. */
export function handleCaptureScroll(host: VirtualScrollerHost, options: { includeMeasurements?: boolean } = {},): WarVirtualScrollerSnapshot {
  const anchor = host.getAnchor();
  return {
    version: 1,
    anchorKey: anchor.key,
    anchorOffset: anchor.offset,
    offset: host.scrollOffset,
    ...(options.includeMeasurements ? { sizes: [...host.measured] } : {}),
  };
}

/** Executes fromRaw for WarVirtualScroller. */
export function parseFromRaw(host: VirtualScrollerHost, raw: number): number {
  if (!host.rtl) return raw;
  const max = Math.max(0, host.getTotalSize() - host.viewportSize);
  const model = host.rawModel();
  return model === 'negative' ? -raw : model === 'reverse' ? raw : max - raw;
}

/** Executes toRaw for WarVirtualScroller. */
export function formatToRaw(host: VirtualScrollerHost, logical: number): number {
  if (!host.rtl) return logical;
  const max = Math.max(0, host.getTotalSize() - host.viewportSize);
  const model = host.rawModel();
  return model === 'negative'
    ? -logical
    : model === 'reverse'
      ? logical
      : max - logical;
}

/** Executes getSnapshot for WarVirtualScroller. */
export function getSnapshot(host: VirtualScrollerHost): { version: 2; index: number; offset: number; key: unknown } {
  handleRebuild(host);
  const index = handleRangeOf(host).visibleStart;
  return {
    version: 2,
    index,
    offset: host.scrollOffset - host.offsetOf(index),
    key: handleKeyOf(host, index),
  };
}

/** Executes restoreSnapshot for WarVirtualScroller. */
export function handleRestoreSnapshot(host: VirtualScrollerHost, snapshot: { version: number; index: number; offset: number; key?: unknown; }): { accuracy: 'exact' | 'item' | 'rejected' } {
  if (!snapshot || snapshot.version !== 2) {
    host.send('restored', { accuracy: 'rejected' });
    return { accuracy: 'rejected' };
  }
  handleRebuild(host);
  let at = host.getItemKey ? host.getIndexForKey(snapshot.key) : -1;
  const moved = at >= 0 && at !== snapshot.index;
  if (at < 0) at = Math.min(snapshot.index, Math.max(0, host.totalItems - 1));
  setScroll(host, host.offsetOf(at) + snapshot.offset);
  const accuracy = moved ? 'item' : 'exact';
  host.send('restored', { accuracy });
  return { accuracy };
}
