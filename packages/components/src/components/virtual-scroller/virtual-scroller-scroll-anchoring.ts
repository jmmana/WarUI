import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleRebuild } from './virtual-scroller-following.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';

/** Executes appendItems for WarVirtualScroller. */
export function handleAppendItems(host: VirtualScrollerHost, added: unknown[]): void {
  let next = [...(host.items ?? []), ...added];
  if (host.maxItems > 0 && next.length > host.maxItems) {
    const cut = next.length - host.maxItems;
    next = next.slice(cut);
    host.firstItemIndex += cut;
  }
  host.items = next;
}

/** Executes prependItems for WarVirtualScroller. */
export function handlePrependItems(host: VirtualScrollerHost, added: unknown[]): void {
  host.firstItemIndex -= added.length;
  host.items = [...added, ...(host.items ?? [])];
}

/** Handles onNet callback for WarVirtualScroller. */
export function handleNet(host: VirtualScrollerHost): void {
  host.offline =
    typeof navigator !== 'undefined' && navigator.onLine === false;
  if (!host.offline) host.src.resume();
  host.requestUpdate();
}

/** Executes groupAnchor for WarVirtualScroller. */
export function handleGroupAnchor(host: VirtualScrollerHost, key: unknown): unknown {
  const header = `h:${String(key)}`;
  handleRebuild(host);
  const rows = host.rows;
  if (!rows) return header;
  const at = host.keysByIndex.indexOf(header);
  if (at < 0) return header;
  let end = at + 1;
  while (end < rows.length && rows[end]?.kind !== 'header') end++;
  const view = handleRangeOf(host).visibleStart;
  if (end <= view && rows[view]) return host.keysByIndex[view];
  return header;
}

/** Executes reestimate for WarVirtualScroller. */
export function handleReestimate(host: VirtualScrollerHost, previous: number, width: number): void {
  const mode = host.reestimateOnResize;
  if (mode === 'none') return;
  if (mode === 'scale-by-width-ratio') {
    const ratio = previous / width;
    for (const [key, size] of [...host.measured]) {
      if (host.staleKeys.has(key)) continue;
      host.measured.set(key, Math.max(1, Math.round(size * ratio)));
      host.staleKeys.add(key);
    }
    host.axisKey = '';
    host.requestUpdate();
    return;
  }
  if (host.measureItems) host.invalidateAll();
}

/** Executes getAnchor for WarVirtualScroller. */
export function getAnchor(host: VirtualScrollerHost): { key: unknown; index: number; offset: number } {
  handleRebuild(host);
  const range = handleRangeOf(host);
  const focused =
    host.anchorStrategy === 'focused' &&
    host.focusIndex >= range.visibleStart &&
    host.focusIndex < range.visibleEnd;
  const index = focused
    ? host.focusIndex
    : host.anchorStrategy === 'center'
      ? Math.floor((range.visibleStart + range.visibleEnd - 1) / 2)
      : range.visibleStart;
  const anchor = {
    key: handleKeyOf(host, index),
    index,
    offset: host.offsetOf(index) - host.scrollOffset,
  };
  if (anchor.key !== host.lastAnchorKey) {
    if (host.lastAnchorKey !== undefined)
      host.send('anchorchange', { key: anchor.key });
    host.lastAnchorKey = anchor.key;
  }
  return anchor;
}

/** Executes keepAnchor for WarVirtualScroller. */
export function handleKeepAnchor(host: VirtualScrollerHost, action: () => void): void {
  const anchor = host.getAnchor();
  action();
  host.axisKey = '';
  handleRebuild(host);
  const index = host.keysByIndex.length
    ? host.keysByIndex.indexOf(anchor.key)
    : anchor.index;
  if (index >= 0) setScroll(host, host.offsetOf(index) - anchor.offset);
  host.requestUpdate();
}
