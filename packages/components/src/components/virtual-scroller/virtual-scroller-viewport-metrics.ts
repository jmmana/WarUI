import { virtualScrollerLanguageIsRtl } from './virtual-scroller-a11y.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { virtualScrollerBreakpoint, virtualScrollerColumns } from './virtual-scroller-model.js';
import { handleCheckBreakpoint } from './virtual-scroller-capabilities.js';
import { handleKeepAnchor, handleReestimate } from './virtual-scroller-scroll-anchoring.js';
import { handleSizeOfTarget } from './virtual-scroller-scroll-target.js';

/** Computes vertical for WarVirtualScroller. */
export function getVertical(host: VirtualScrollerHost): boolean {
  return host.orientation !== 'horizontal';
}

/** Computes viewportSize for WarVirtualScroller. */
export function getViewportSize(host: VirtualScrollerHost): number {
  if (host.targetKind !== 'element' && host.targetSize > 0)
    return host.targetSize;
  return getVertical(host) ? host.height : host.width || 400;
}

/** Computes padStart for WarVirtualScroller. */
export function getPadStart(host: VirtualScrollerHost): number {
  return (host.paddingStart ?? host.padding) + host.headerSize;
}

/** Computes padEnd for WarVirtualScroller. */
export function getPadEnd(host: VirtualScrollerHost): number {
  return (host.paddingEnd ?? host.padding) + host.footerSize;
}

/** Computes viewportEl for WarVirtualScroller. */
export function getViewportEl(host: VirtualScrollerHost): HTMLElement | null {
  return host.renderRoot?.querySelector<HTMLElement>('.viewport') ?? null;
}

/** Executes crossExtent for WarVirtualScroller. */
export function handleCrossExtent(host: VirtualScrollerHost): number {
  return getVertical(host)
    ? host.width || getViewportEl(host)?.clientWidth || 400
    : host.height || 400;
}

/** Computes laneCount for WarVirtualScroller. */
export function getLaneCount(host: VirtualScrollerHost): number {
  const extent = handleCrossExtent(host);
  if (host.minItemWidth > 0)
    return virtualScrollerColumns(extent, host.gap, host.minItemWidth);
  if (host.breakpoints)
    return virtualScrollerBreakpoint(extent, host.breakpoints, host.columns);
  return Math.max(1, Math.trunc(host.columns));
}

/** Computes rtl for WarVirtualScroller. */
export function getRtl(host: VirtualScrollerHost): boolean {
  if (host.stressMode === 'expand+rtl') return true;
  if (host.writingMode === 'vertical-rl' && host.scrollAxis === 'block')
    return true;
  const marked = host.closest('[dir]')?.getAttribute('dir');
  if (marked === 'rtl' || marked === 'ltr') return marked === 'rtl';
  if (host.locale && virtualScrollerLanguageIsRtl(host.locale)) return true;
  return getComputedStyle(host).direction === 'rtl';
}

/** Computes resolvedDir for WarVirtualScroller. */
export function getResolvedDir(host: VirtualScrollerHost): 'ltr' | 'rtl' {
  return host.rtl ? 'rtl' : 'ltr';
}

/** Executes notifyContainer for WarVirtualScroller. */
export function handleNotifyContainer(host: VirtualScrollerHost, size: { width: number; height: number }): void {
  const { width, height } = size;
  const previousWidth = host.containerW;
  const previousHeight = host.containerH;
  const visible = width > 0 && height > 0;
  host.containerW = width;
  host.containerH = height;
  if (visible !== host.visible) {
    host.visible = visible;
    host.send('visibilitychange', { visible });
    if (visible) handleReveal(host);
  }
  if (!visible) return;
  if (width === previousWidth && height === previousHeight) return;
  handleCheckBreakpoint(host, width);
  const apply = (): void => {
    host.send('resize', { width, height, previousWidth, previousHeight });
    const run = (): void => {
      if (host.fitContainer) {
        host.height = height;
        if (host.orientation === 'horizontal') host.width = width;
      }
      if (width !== previousWidth && previousWidth)
        handleReestimate(host, previousWidth, width);
    };
    if (host.anchorOnResize) handleKeepAnchor(host, run);
    else run();
  };
  clearTimeout(host.resizeTimer);
  if (host.resizeDebounce > 0)
    host.resizeTimer = setTimeout(apply, host.resizeDebounce);
  else apply();
}

/** Executes reveal for WarVirtualScroller. */
export function handleReveal(host: VirtualScrollerHost): void {
  const jump = host.queuedJump;
  host.queuedJump = null;
  host.requestUpdate();
  if (jump) void host.scrollToIndex(jump.index, jump.options);
}

/** Computes scrollInsetStart for WarVirtualScroller. */
export function getScrollInsetStart(host: VirtualScrollerHost): number {
  return host.scrollPaddingStart;
}

/** Updates scrollInsetStart on WarVirtualScroller. */
export function setScrollInsetStart(host: VirtualScrollerHost, value: number): void {
  host.scrollPaddingStart = handleClampInset(host, value);
}

/** Computes scrollInsetEnd for WarVirtualScroller. */
export function getScrollInsetEnd(host: VirtualScrollerHost): number {
  return host.scrollPaddingEnd;
}

/** Updates scrollInsetEnd on WarVirtualScroller. */
export function setScrollInsetEnd(host: VirtualScrollerHost, value: number): void {
  host.scrollPaddingEnd = handleClampInset(host, value);
}

/** Executes clampInset for WarVirtualScroller. */
export function handleClampInset(host: VirtualScrollerHost, value: number): number {
  if (value >= 0) return value;
  host.send('warning', { code: 'negative-inset', value });
  return 0;
}

/** Computes view for WarVirtualScroller. */
export function getView(host: VirtualScrollerHost): Window & typeof globalThis {
  return (host.environment?.window ??
    host.ownerDocument?.defaultView ??
    (typeof window === 'undefined' ? ({} as Window) : window)) as Window &
    typeof globalThis;
}

/** Handles onViewResize callback for WarVirtualScroller. */
export function handleViewResize(host: VirtualScrollerHost): void {
  const win = getView(host);
  if (host.targetKind === 'window') host.targetSize = handleSizeOfTarget(host, win);
  const orientation =
    (win.innerWidth || 0) >= (win.innerHeight || 0)
      ? 'landscape'
      : 'portrait';
  if (orientation !== host.orientationNow) {
    const first = host.orientationNow === '';
    host.orientationNow = orientation;
    if (!first) {
      handleKeepAnchor(host, () => undefined);
      host.send('orientationchange', { orientation });
    }
  }
  host.requestUpdate();
}

/** Executes getViewportInsets for WarVirtualScroller. */
export function getViewportInsets(host: VirtualScrollerHost): { start: number; end: number; top: number; bottom: number; } {
  const el = getViewportEl(host);
  const bar = el ? Math.max(0, el.offsetWidth - el.clientWidth) : 0;
  const low = el ? Math.max(0, el.offsetHeight - el.clientHeight) : 0;
  const side = getVertical(host) ? (host.rtl ? 'start' : 'end') : 'bottom';
  return {
    start: side === 'start' ? bar : 0,
    end: side === 'end' ? bar : 0,
    top: 0,
    bottom: side === 'bottom' ? low : 0,
  };
}
