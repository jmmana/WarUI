import type { PropertyValues } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleReduced } from './virtual-scroller-scroll-animation.js';
import { getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { handleI18nWarn } from './virtual-scroller-dev-diagnostics.js';
import { handleVoice } from './virtual-scroller-announcements.js';
import { setFocus } from './virtual-scroller-focus-state.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';

/** Executes asText for WarVirtualScroller. */
export function handleAsText(host: VirtualScrollerHost): string[] {
  return [`${host.label || 'List'}: ${host.totalItems} items`];
}

/** Returns focus to the item that had it before a re-render. */
function restoreRefocus(host: VirtualScrollerHost): void {
  if (host.refocus < 0) return;
  const at = host.refocus;
  host.refocus = -1;
  const el = host.renderRoot.querySelector<HTMLElement>(`[data-index="${at}"]`);
  if (el && (host.renderRoot as ShadowRoot).activeElement !== el)
    el.focus({ preventScroll: true });
}

/** Applies the motion, scrollbar and rail state attributes and styles. */
function syncScrollbarState(host: VirtualScrollerHost): void {
  host.toggleAttribute(
    'data-reduced-motion',
    handleReduced(host) || host.placeholderAnimation === 'none',
  );
  host.toggleAttribute('data-custom-scrollbar', host.customScrollbar);
  const port = getViewportEl(host);
  if (port) {
    port.style.setProperty('scrollbar-gutter', host.scrollbarGutter);
    const insets = host.getViewportInsets();
    const onBar = host.indexPosition === 'start' ? insets.start : insets.end;
    host.style.setProperty('--war-vs-rail-inset', `${onBar}px`);
  }
}

/** Warns about items that position with left or right in stress mode. */
function warnPhysicalStyles(host: VirtualScrollerHost): void {
  if (host.stressMode === 'off') return;
  for (const item of host.renderRoot.querySelectorAll<HTMLElement>('.item'))
    for (const inner of item.querySelectorAll<HTMLElement>('[style]'))
      if (inner.style.left || inner.style.right)
        handleI18nWarn(host, 'physical-style', 'an item uses left or right instead of logical properties');
}

/** Sizes and moves the custom scrollbar thumb. */
function syncScrollThumb(host: VirtualScrollerHost): void {
  const thumb = host.renderRoot.querySelector<HTMLElement>('.thumb');
  if (!thumb) return;
  const total = Math.max(1, host.getTotalSize());
  const view = host.viewportSize;
  const size = Math.max(host.minTargetSize, (view / total) * view);
  const room = Math.max(0, view - size);
  const max = Math.max(1, total - view);
  thumb.style.setProperty('height', `${Math.min(view, size)}px`);
  thumb.style.setProperty(
    'transform',
    `translateY(${Math.min(1, host.scrollOffset / max) * room}px)`,
  );
}

/** Emits the active index change and announces load errors. */
function emitActiveChanges(host: VirtualScrollerHost, changed: PropertyValues): void {
  if (changed.has('activeIndex')) {
    const previous = changed.get('activeIndex') as number | undefined;
    if (host.quiet) host.quiet = false;
    else if (previous !== undefined && previous !== host.activeIndex)
      host.send('activeindexchange', { index: host.activeIndex, previous });
  }
  if (changed.has('error') && host.error)
    handleVoice(host, host.t('loadError'), true, 0);
}

/** Reports the resolved total once and keeps focus inside a shrunk list. */
function syncTotalAndFocus(host: VirtualScrollerHost): void {
  const total = host.totalItems;
  const aria = handleAriaTotal(host);
  if (host.lastAriaTotal === -1 && aria >= 0) {
    host.send('totalcountresolved', { total: aria });
    if (host.announce && !host.disableAnnouncements)
      handleVoice(host, host.t('totalResolved', { total: aria }), false, host.announceThrottleMs ?? host.announcementDebounceMs);
  }
  host.lastAriaTotal = aria;
  if (host.focusAt >= total && total > 0) {
    setFocus(host, total - 1);
    if (host.focusInside) void host.focusItem(handleKeyOf(host, total - 1));
  }
}

/** Executes a11yUpdated for WarVirtualScroller. */
export function handleA11yUpdated(host: VirtualScrollerHost, changed: PropertyValues): void {
  restoreRefocus(host);
  syncScrollbarState(host);
  warnPhysicalStyles(host);
  host.style.setProperty('--war-vs-target', `${host.minTargetSize}px`);
  syncScrollThumb(host);
  if (!host.didName) {
    host.didName = true;
    if (!handleAccessibleName(host) && !host.labelledBy)
      host.warn(
        'no-accessible-name',
        'the list has no accessible name; set label, labelled-by or aria-label',
      );
  }
  emitActiveChanges(host, changed);
  syncTotalAndFocus(host);
}

/** Executes effectiveRole for WarVirtualScroller. */
export function handleEffectiveRole(host: VirtualScrollerHost): string {
  return host.selectionMode !== 'none' && host.role === 'list'
    ? 'listbox'
    : host.role;
}

/** Executes rowRole for WarVirtualScroller. */
export function handleRowRole(host: VirtualScrollerHost, i: number): string {
  const kind = host.rows?.[i]?.kind;
  if (host.tree) return 'treeitem';
  if (kind === 'header') return 'presentation';
  if (kind === 'footer') return 'presentation';
  if (host.itemRole !== 'listitem') return host.itemRole;
  if (host.role === 'feed') return 'article';
  return host.selectionMode !== 'none' ? 'option' : host.itemRole;
}

/** Executes busy for WarVirtualScroller. */
export function handleBusy(host: VirtualScrollerHost): boolean {
  return host.loadActive > 0 || host.loading;
}

/** Executes ariaTotal for WarVirtualScroller. */
export function handleAriaTotal(host: VirtualScrollerHost): number {
  return host.totalCountMode !== 'known' || !host.totalKnown
    ? -1
    : host.totalItems;
}

/** Executes accessibleName for WarVirtualScroller. */
export function handleAccessibleName(host: VirtualScrollerHost): string {
  return host.label || host.getAttribute('aria-label') || '';
}

/** Executes describedIds for WarVirtualScroller. */
export function formatDescribedIds(host: VirtualScrollerHost): string {
  return [host.showKeyboardHint ? `${host.uid}-hint` : '', host.describedBy]
    .filter(Boolean)
    .join(' ');
}
