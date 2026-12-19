import { ScrollAreaBaseLifecycle } from './scroll-area-base-lifecycle.js';
import type { WarScrollAreaAxis } from './scroll-area-core.js';
import type { WarScrollAreaMessages } from './scroll-area-messages.js';
import { type WarScrollAreaVisibility, type WarScrollAreaVariant, type WarScrollAreaShadows, type WarScrollAreaEdge, type WarScrollAreaCommand, type WarScrollAreaScrollOptions, type WarScrollAreaElementOptions, type WarScrollAreaMetrics, type WarScrollAreaScrollState } from './scroll-area-types.js';
import { getScrollAreaHost } from './scroll-area-host.js';
import { pinned, release, observe, bindWheel } from './scroll-area-lifecycle.js';
import { config, resolvedVariant, resolvedVisibility, resolvedShadows, isNative, reducedMotion, resolvedLocale, text, formatNumber, isolate, applyStyles, applyTheme, items, contentChanged, offsetOf, jumpToBottom } from './scroll-area-layout.js';
import { trackLength, schedule, recalculate, drawThumbs, drawEdges, getMetrics, getScrollState, hasOverflow, scrollProgressX, thumbSize } from './scroll-area-metrics.js';
import { scrollTop, setScrollTop, scrollLeft, setScrollLeft, scrollTo, scrollBy, scrollToElement, scrollToTop, scrollToBottom, scrollToStart, scrollToEnd, saveScrollState, restoreScrollState, storage, restoreScroll, setVirtualSize, lockScroll, unlockScroll, completeRefresh, zoomTo, startAutoScroll, stopAutoScroll, announce } from './scroll-area-navigation.js';
import { setPinned, setActivity, onScrollEnd, checkEdges, showEdge, shift, run, followHash, tipText } from './scroll-area-activity.js';
import { repeat } from './scroll-area-input.js';

/** API pública de métricas, navegación programática, zoom, persistencia y auto-scroll. */
export class ScrollAreaBaseApi extends ScrollAreaBaseLifecycle {
  private release(): void { release(getScrollAreaHost(this)); }

  private observe(): void { observe(getScrollAreaHost(this)); }

  private bindWheel(): void { bindWheel(getScrollAreaHost(this)); }

  private get config() { return config(getScrollAreaHost(this)); }

  private get resolvedVariant(): WarScrollAreaVariant { return resolvedVariant(getScrollAreaHost(this)); }

  private get resolvedVisibility(): WarScrollAreaVisibility { return resolvedVisibility(getScrollAreaHost(this)); }

  private get resolvedShadows(): WarScrollAreaShadows { return resolvedShadows(getScrollAreaHost(this)); }

  private get isNative(): boolean { return isNative(getScrollAreaHost(this)); }

  private get reducedMotion(): boolean { return reducedMotion(getScrollAreaHost(this)); }

  private get resolvedLocale(): string { return resolvedLocale(getScrollAreaHost(this)); }

  private get text(): WarScrollAreaMessages { return text(getScrollAreaHost(this)); }

  private formatNumber(value: number, options: Intl.NumberFormatOptions = {},): string { return formatNumber(getScrollAreaHost(this), value, options); }

  private isolate(value: string): string { return isolate(getScrollAreaHost(this), value); }

  private applyStyles(): void { applyStyles(getScrollAreaHost(this)); }

  private applyTheme(): void { applyTheme(getScrollAreaHost(this)); }

  private items(): HTMLElement[] { return items(getScrollAreaHost(this)); }

  private contentChanged(): void { contentChanged(getScrollAreaHost(this)); }

  private offsetOf(node: Element): number { return offsetOf(getScrollAreaHost(this), node); }

  private jumpToBottom(): void { jumpToBottom(getScrollAreaHost(this)); }

  private trackLength(axis: WarScrollAreaAxis): number { return trackLength(getScrollAreaHost(this), axis); }

  private schedule(resized = false): void { schedule(getScrollAreaHost(this), resized); }

  /** Re-reads sizes and refreshes thumbs, state attributes and edge cues now. */
  recalculate(): void { recalculate(getScrollAreaHost(this)); }

  private drawThumbs(state: WarScrollAreaScrollState, metrics: WarScrollAreaMetrics,): void { drawThumbs(getScrollAreaHost(this), state, metrics); }

  private drawEdges(state: WarScrollAreaScrollState): void { drawEdges(getScrollAreaHost(this), state); }

  getMetrics(): WarScrollAreaMetrics { return getMetrics(getScrollAreaHost(this)); }

  getScrollState(): WarScrollAreaScrollState { return getScrollState(getScrollAreaHost(this)); }

  get hasOverflow(): boolean { return hasOverflow(getScrollAreaHost(this)); }

  get scrollProgressX(): number { return scrollProgressX(getScrollAreaHost(this)); }

  /** Thumb length in pixels. */
  thumbSize(axis: WarScrollAreaAxis = 'y'): number { return thumbSize(getScrollAreaHost(this), axis); }

  override get scrollTop(): number { return scrollTop(getScrollAreaHost(this)); }

  override set scrollTop(value: number) { setScrollTop(getScrollAreaHost(this), value); }

  override get scrollLeft(): number { return scrollLeft(getScrollAreaHost(this)); }

  override set scrollLeft(value: number) { setScrollLeft(getScrollAreaHost(this), value); }

  override scrollTo(options?: WarScrollAreaScrollOptions | number, y?: number,): void { scrollTo(getScrollAreaHost(this), options, y); }

  override scrollBy(options?: WarScrollAreaScrollOptions | number, y?: number,): void { scrollBy(getScrollAreaHost(this), options, y); }

  scrollToElement(target: Element | string, options: WarScrollAreaElementOptions = {},): boolean { return scrollToElement(getScrollAreaHost(this), target, options); }

  scrollToTop(): void { scrollToTop(getScrollAreaHost(this)); }

  scrollToBottom(): void { scrollToBottom(getScrollAreaHost(this)); }

  scrollToStart(): void { scrollToStart(getScrollAreaHost(this)); }

  scrollToEnd(): void { scrollToEnd(getScrollAreaHost(this)); }

  saveScrollState(): { top: number; left: number } { return saveScrollState(getScrollAreaHost(this)); }

  restoreScrollState(state: { top?: number; left?: number }): void { restoreScrollState(getScrollAreaHost(this), state); }

  private get storage(): Storage | undefined { return storage(getScrollAreaHost(this)); }

  /** Applies the position saved under `persistKey`. */
  restoreScroll(): boolean { return restoreScroll(getScrollAreaHost(this)); }

  setVirtualSize(size: number): void { setVirtualSize(getScrollAreaHost(this), size); }

  lockScroll(): void { lockScroll(getScrollAreaHost(this)); }

  unlockScroll(): void { unlockScroll(getScrollAreaHost(this)); }

  completeRefresh(): void { completeRefresh(getScrollAreaHost(this)); }

  zoomTo(zoom: number, origin?: { x: number; y: number }): void { zoomTo(getScrollAreaHost(this), zoom, origin); }

  startAutoScroll(x = 0, y = getScrollAreaHost(this).autoScrollSpeed): void { startAutoScroll(getScrollAreaHost(this), x, y); }

  stopAutoScroll(): void { stopAutoScroll(getScrollAreaHost(this)); }

  /** Sends a polite message to screen readers. */
  announce(message: string): void { announce(getScrollAreaHost(this), message); }

  private setPinned(pinned: boolean): void { setPinned(getScrollAreaHost(this), pinned); }

  private setActivity(): void { setActivity(getScrollAreaHost(this)); }

  private onScrollEnd(): void { onScrollEnd(getScrollAreaHost(this)); }

  private checkEdges(state: WarScrollAreaScrollState): void { checkEdges(getScrollAreaHost(this), state); }

  private showEdge(edge: WarScrollAreaEdge): void { showEdge(getScrollAreaHost(this), edge); }

  private shift(pixels: number): void { shift(getScrollAreaHost(this), pixels); }

  private run(command: WarScrollAreaCommand): void { run(getScrollAreaHost(this), command); }

  private followHash(hash: string): boolean { return followHash(getScrollAreaHost(this), hash); }

  private tipText(state: WarScrollAreaScrollState): string { return tipText(getScrollAreaHost(this), state); }

  private repeat(step: () => boolean): void { repeat(getScrollAreaHost(this), step); }
}
