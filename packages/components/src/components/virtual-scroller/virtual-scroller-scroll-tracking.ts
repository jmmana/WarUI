import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { getVertical, getView, getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { formatToRaw, parseFromRaw } from './virtual-scroller-scroll-restoration.js';
import { handleCheckReach } from './virtual-scroller-capabilities.js';
import { handleJumpEdges } from './virtual-scroller-jump-controls.js';
import { handleTrackSticky } from './virtual-scroller-sticky-headers.js';
import { handlePositionSettle } from './virtual-scroller-search.js';
import { applyClassHooks } from './virtual-scroller-theming.js';

/** Computes isScrolling for WarVirtualScroller. */
export function isScrolling(host: VirtualScrollerHost): boolean {
  return host.scrolling;
}

/** Handles onWindowScroll callback for WarVirtualScroller. */
export function handleWindowScroll(host: VirtualScrollerHost): void {
  const top = host.getBoundingClientRect();
  handleTrack(host, getVertical(host) ? -top.top : -top.left);
}

/** Handles onScroll callback for WarVirtualScroller. */
export function handleScroll(host: VirtualScrollerHost, event: Event): void {
  const el = event.currentTarget as HTMLElement;
  if (host.layout === 'grid') host.scrollCross = parseFromRaw(host, el.scrollLeft);
  handleTrack(host, getVertical(host) || host.layout === 'grid'
      ? el.scrollTop
      : parseFromRaw(host, el.scrollLeft));
}

/** Computes atBottom for WarVirtualScroller. */
export function getAtBottom(host: VirtualScrollerHost): boolean {
  return (
    host.getTotalSize() - host.viewportSize - host.scrollOffset <=
    host.stickThreshold
  );
}

/** Executes edges for WarVirtualScroller. */
export function handleEdges(host: VirtualScrollerHost): void {
  handleCheckReach(host);
  const bottom = host.atBottom;
  if (host.followOutput !== 'off') {
    if (bottom) host.attach();
    else if (!host.active) host.detach();
  }
  handleJumpEdges(host);
  handleTrackSticky(host);
  if (bottom !== host.bottomState) {
    host.bottomState = bottom;
    host.send('bottomchange', { atBottom: bottom });
    host.send('stickchange', { pinned: bottom });
  }
  const atStart = host.scrollOffset <= host.stickThreshold;
  if (atStart && !host.startState && !host.loadingStart && host.totalItems)
    host.send('startreached', { firstItemIndex: host.firstItemIndex });
  if (
    atStart &&
    host.infinite &&
    host.hasMoreBefore &&
    !host.pendingStart &&
    host.totalItems
  ) {
    host.pendingStart = true;
    host.send('loadmorebefore', { firstItemIndex: host.firstItemIndex });
  }
  host.startState = atStart;
}

/** Executes track for WarVirtualScroller. */
export function handleTrack(host: VirtualScrollerHost, offset: number): void {
  host.perfEvents++;
  host.hydrated = true;
  if (!host.renderBatching) return handleTrackNow(host, offset);
  host.queuedOffset = offset;
  if (host.frameCancel) return;
  const run = (): void => {
    host.frameCancel = null;
    host.perfFrames++;
    const started = performance.now();
    const latest = host.queuedOffset;
    host.queuedOffset = null;
    if (latest !== null) handleTrackNow(host, latest);
    host.perfMaxFrame = Math.max(
      host.perfMaxFrame,
      performance.now() - started,
    );
  };
  const schedule =
    host.scheduler ??
    ((cb: () => void) => {
      if (typeof requestAnimationFrame === 'function') {
        const id = requestAnimationFrame(cb);
        return () => cancelAnimationFrame(id);
      }
      const id = setTimeout(cb, 16);
      return () => clearTimeout(id);
    });
  host.frameCancel = schedule(run);
}

/** Executes trackNow for WarVirtualScroller. */
export function handleTrackNow(host: VirtualScrollerHost, offset: number): void {
  if (offset !== host.lastScroll)
    host.scrollDir = offset > host.lastScroll ? 1 : -1;
  const now = host.clock ? host.clock() : Date.now();
  const elapsed = Math.max(1, now - host.lastTime);
  const speed = Math.abs(offset - host.lastScroll) / elapsed;
  host.lastSpeed = speed;
  host.lastScroll = offset;
  host.lastTime = now;
  host.scrollOffset = offset;
  if (host.deferCorrections) {
    host.scrolling = true;
    clearTimeout(host.settleTimer);
    host.settleTimer = setTimeout(() => {
      host.scrolling = false;
      if (host.deferred) {
        const delta = host.deferred;
        host.deferred = 0;
        setScroll(host, host.scrollOffset + delta);
        host.send('anchoradjust', { delta, cause: 'deferred' });
      }
    }, 60);
  }
  if (host.velocityOverscan && speed > host.fastScrollThreshold) {
    host.boost = Math.min(4, 1 + speed / host.fastScrollThreshold);
    host.scrolling = true;
    clearTimeout(host.settleTimer);
    host.settleTimer = setTimeout(() => {
      host.boost = 1;
      host.scrolling = false;
    }, 120);
  }
  host.send('scroll', { offset });
  handleMarkScrolling(host);
  handlePositionSettle(host);
  handleEdges(host);
  if (host.restoreKey) {
    clearTimeout(host.saveTimer);
    host.saveTimer = setTimeout(() => host.saveScroll(), 150);
  }
  host.requestUpdate();
}

/** Handles onWheel callback for WarVirtualScroller. */
export function handleWheel(host: VirtualScrollerHost, event: WheelEvent): void {
  host.interrupt();
  if (
    !host.wheelToHorizontal ||
    getVertical(host) ||
    event.shiftKey ||
    Math.abs(event.deltaX) >= Math.abs(event.deltaY)
  )
    return;
  event.preventDefault();
  setScroll(host, host.scrollOffset + event.deltaY);
}

/** Executes markScrolling for WarVirtualScroller. */
export function handleMarkScrolling(host: VirtualScrollerHost): void {
  host.flagScrolling = true;
  host.toggleAttribute('data-scrolling', true);
  clearTimeout(host.flagTimer);
  host.flagTimer = undefined;
  host.flagTimer = setTimeout(
    () => handleEndScroll(host),
    host.nativeScrollEnd === 'on'
      ? 1000
      : Math.max(0, host.scrollSettleDelay),
  );
  applyClassHooks(host);
}

/** Executes endScroll for WarVirtualScroller. */
export function handleEndScroll(host: VirtualScrollerHost): void {
  clearTimeout(host.flagTimer);
  host.flagTimer = undefined;
  if (!host.flagScrolling) return;
  host.flagScrolling = false;
  host.scrollDir = 0;
  host.fullRows.clear();
  host.toggleAttribute('data-scrolling', false);
  applyClassHooks(host);
  host.send('scrollend', { offset: host.scrollOffset });
  host.requestUpdate();
}

/** Handles onScrollEnd callback for WarVirtualScroller. */
export function handleScrollEnd(host: VirtualScrollerHost): void {
  if (host.nativeScrollEnd !== 'off') handleEndScroll(host);
}

/** Executes getLastBulkMs for WarVirtualScroller. */
export function getLastBulkMs(host: VirtualScrollerHost): number {
  return host.lastBulkMs;
}

/** Handles onTransitionStart callback for WarVirtualScroller. */
export function handleTransitionStart(host: VirtualScrollerHost): void {
  if (host.animatedResizeMode !== 'settle-on-transitionend') return;
  host.transitions++;
  clearTimeout(host.transitionFallback);
  host.transitionFallback = setTimeout(
    () => handleFlushHeld(host),
    Math.max(0, host.transitionTimeout),
  );
}

/** Handles onTransitionEnd callback for WarVirtualScroller. */
export function handleTransitionEnd(host: VirtualScrollerHost): void {
  if (host.animatedResizeMode !== 'settle-on-transitionend') return;
  host.transitions = Math.max(0, host.transitions - 1);
  if (host.transitions === 0) handleFlushHeld(host);
}

/** Executes flushHeld for WarVirtualScroller. */
export function handleFlushHeld(host: VirtualScrollerHost): void {
  clearTimeout(host.transitionFallback);
  host.transitionFallback = undefined;
  host.transitions = 0;
  if (!host.heldResizes.size) return;
  const batch = [...host.heldResizes];
  host.heldResizes.clear();
  host.measureBatch(batch);
}

/** Executes setScroll for WarVirtualScroller. */
export function setScroll(host: VirtualScrollerHost, offset: number): void {
  const el = getViewportEl(host);
  const max = Math.max(0, host.getTotalSize() - host.viewportSize);
  const value = Math.max(0, Math.min(max, offset));
  const previous = host.scrollOffset;
  host.scrollOffset = value;
  host.scrollWrites++;
  if (host.targetKind === 'window') {
    const win = getView(host);
    win.scrollTo?.(0, (win.scrollY || 0) + value - previous);
  } else if (host.targetKind === 'parent' && host.targetEl) {
    host.targetEl.scrollTop += value - previous;
  } else if (el) {
    if (getVertical(host)) el.scrollTop = value;
    else el.scrollLeft = formatToRaw(host, value);
  }
  host.requestUpdate();
}
