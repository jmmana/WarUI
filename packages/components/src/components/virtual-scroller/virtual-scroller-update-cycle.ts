import type { PropertyValues } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleDevWillUpdate, handleDevUpdated } from './virtual-scroller-dev-diagnostics.js';
import { getList, handleRebuild } from './virtual-scroller-following.js';
import { loadStarted, loadEnded, getPaged, handleKnownTotal, getPageBase } from './virtual-scroller-data-source.js';
import { getIndexForKey, applyInitial } from './virtual-scroller-scroll-commands.js';
import { applyIndexRail } from './virtual-scroller-index-rail.js';
import { handleKeyOf, handleEstimate } from './virtual-scroller-physical-offsets.js';
import { syncRows } from './virtual-scroller-groups-tree.js';
import { handleLayoutKey, handleObserveItems, handleFeed } from './virtual-scroller-layout-feed.js';
import { render } from './virtual-scroller-rendering-shell.js';
import { handleEnvUpdated } from './virtual-scroller-environment.js';
import { syncListenerLog } from './virtual-scroller-listeners.js';
import { syncSampler } from './virtual-scroller-measure-phases.js';
import { getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';
import { handleThemeUpdated } from './virtual-scroller-theming.js';
import { handleJumpEdges } from './virtual-scroller-jump-controls.js';
import { handleTrackSticky } from './virtual-scroller-sticky-headers.js';
import { handlePlaceInteraction } from './virtual-scroller-interaction-placement.js';
import { handleA11yUpdated } from './virtual-scroller-a11y-roles.js';
import { getTotalSize, handleRangeOf } from './virtual-scroller-size-layout.js';
import { handlePlaceGrid } from './virtual-scroller-grid-table.js';

/** Syncs the loading length, the pinned focus row and the scroll axis. */
export function syncLoadingAndPinnedFocus(host: VirtualScrollerHost, changed: PropertyValues): void {
  handleDevWillUpdate(host, changed);
  if (changed.has('loading') && !host.fetchRange) {
      if (host.loading) {
        host.loadStartLength = getList(host)?.length ?? host.totalItems;
        loadStarted(host);
      } else if (changed.get('loading') === true)
        loadEnded(host, Math.max(
            0,
            (getList(host)?.length ?? host.totalItems) - host.loadStartLength,
          ));
    }
  if (
      host.pinFocusedItem === true &&
      host.focusIndex >= 0 &&
      host.focusKey !== undefined &&
      (changed.has('items') || changed.has('getItemKey'))
    ) {
      const at = host.getIndexForKey(host.focusKey);
      if (at >= 0 && at !== host.focusIndex) {
        if (host.activeIndex === host.focusIndex) host.activeIndex = at;
        host.focusIndex = at;
        host.focusAt = at;
      }
    }
  if (changed.has('disableAnnouncements') && host.disableAnnouncements)
      for (const live of host.renderRoot?.querySelectorAll('[data-live]') ?? [])
        live.textContent = '';
  if (changed.has('scrollAxis') || changed.has('writingMode')) {
      const vertical = (host.writingMode as string).startsWith('vertical');
      if (host.scrollAxis)
        host.orientation =
          vertical === (host.scrollAxis === 'block')
            ? 'horizontal'
            : 'vertical';
    }
}

/** Derives the index rail, stress, focus and reorder modes from their settings. */
export function applyDerivedModes(host: VirtualScrollerHost, changed: PropertyValues): void {
  if (
      changed.has('indexRailAlphabet') ||
      changed.has('indexRailStrategy') ||
      changed.has('collator') ||
      changed.has('locale') ||
      changed.has('indexRailOther')
    )
      applyIndexRail(host);
  if (changed.has('stressMode') && host.stressMode !== 'off')
      host.pseudoLocale = false;
  if (changed.has('indexRailPosition') && host.indexRailPosition)
      host.indexPosition =
        host.indexRailPosition === 'inline-start' ? 'start' : 'end';
  if (changed.has('focusMode') && host.focusMode)
      host.focusModel = host.focusMode;
  if (changed.has('focusRecoveryStrategy') && host.focusRecoveryStrategy)
      host.focusFallback =
        host.focusRecoveryStrategy === 'container'
          ? 'none'
          : host.focusRecoveryStrategy;
  if (changed.has('reorderKeyboardShortcut') && host.reorderKeyboardShortcut)
      host.grabKey = host.reorderKeyboardShortcut;
}

/** Syncs the default active row, the fetch window and the pagination mode. */
export function syncPaginationState(host: VirtualScrollerHost, changed: PropertyValues): void {
  if (!host.didDefault && host.defaultActiveIndex >= 0 && host.totalItems) {
      host.didDefault = true;
      host.quiet = true;
      handleRebuild(host);
      const at = Math.min(host.defaultActiveIndex, host.totalItems - 1);
      host.activeIndex = at;
      host.focusAt = at;
      host.focusKey = handleKeyOf(host, at);
    }
  if (
      host.lastBlock !== undefined &&
      (changed.has('fetchRange') ||
        changed.has('blockSize') ||
        changed.has('currentPage') ||
        changed.has('paginationMode'))
    ) {
      host.src.purge('reset');
      host.needKey = '';
      if (getPaged(host) && changed.has('currentPage')) host.pendingScroll = 0;
      if (getPaged(host) && host.totalCount !== null)
        host.src.total = handleKnownTotal(host);
    }
  if (host.lastMode !== undefined && changed.has('paginationMode')) {
      const global = host.lastBase + host.lastFirst;
      if (getPaged(host))
        host.currentPage = Math.floor(global / Math.max(1, host.pageSize));
      host.pendingScroll =
        Math.max(0, global - getPageBase(host)) * handleEstimate(host);
    }
  host.lastMode = host.paginationMode;
  host.lastBlock = host.blockSize;
}

/** Syncs the pending scroll, the row model and the end-of-list flags. */
export function syncRowsAndScroll(host: VirtualScrollerHost, changed: PropertyValues): void {
  if (
      changed.has('headerSize') &&
      host.scrollOffset >
        host.padStart -
          (host.headerSize - ((changed.get('headerSize') as number) ?? 0))
    )
      host.pendingScroll =
        host.scrollOffset +
        (host.headerSize -
          ((changed.get('headerSize') as number | undefined) ?? 0));
  if (
      [
        'items',
        'groupBy',
        'groupSort',
        'itemSort',
        'showGroupFooters',
        'tree',
        'getChildren',
        'hasChildren',
        'collapsedGroups',
        'expandedNodes',
        'trackBy',
      ].some((name) => changed.has(name))
    )
      host.rowsDirty = true;
  syncRows(host);
  if (changed.has('paused') && !host.paused) host.src.resume();
  if (
      changed.has('items') ||
      changed.has('hasMore') ||
      changed.has('itemCount') ||
      changed.has('loading')
    )
      host.pendingEnd = false;
  if (changed.has('items')) host.pendingStart = false;
}

/** Syncs the item iterator and rebuilds the model when the layout changed. */
export function syncIteratorAndLayout(host: VirtualScrollerHost, changed: PropertyValues): void {
  if (changed.has('itemIterator') && host.iterRef !== host.itemIterator) {
      (host.iterRef as { return?: () => unknown } | null)?.return?.();
      host.iterRef = host.itemIterator;
      host.iterDone = false;
      host.pulling = false;
      host.hasMore = true;
    }
  if (
      host.lastLayout &&
      (changed.has('orientation') || changed.has('layout')) &&
      host.lastLayout !== handleLayoutKey(host)
    ) {
      const previous = host.lastLayout;
      host.lastLayout = handleLayoutKey(host);
      host.axisKey = '';
      handleRebuild(host);
      host.pendingScroll = host.offsetOf(host.lastFirst);
      host.send('layoutchange', { previous, next: host.lastLayout });
    }
  handleRebuild(host);
}

/** Counts the render, checks the options and updates the diagnostics. */
export function syncRenderDiagnostics(host: VirtualScrollerHost, changed: PropertyValues): void {
  host.perfRenders++;
  host.phase = 'idle';
  if (host.perfFrames || host.renderBatching)
      host.perfFrameTimes.push(performance.now());
  if (!host.perfFirst && host.perfBorn)
      host.perfFirst = performance.now() - host.perfBorn;
  handleEnvUpdated(host, changed);
  handleDevUpdated(host, changed);
  syncListenerLog(host);
  syncSampler(host);
  if (changed.has('passiveListeners') && !host.passiveListeners)
      host.send('warning', { code: 'non-passive-listeners' });
  if (
      changed.has('overscan') &&
      (host.overscan < 0 || !Number.isInteger(host.overscan))
    )
      host.send('warning', { code: 'overscan-clamped' });
}

/** Applies the pending scroll, the first layout and the theme after a render. */
export function syncViewportReady(host: VirtualScrollerHost, changed: PropertyValues): void {
  const el = getViewportEl(host);
  if (el && host.pendingScroll !== null) {
      const target = host.pendingScroll;
      host.pendingScroll = null;
      setScroll(host, target);
    }
  if (el && !host.didReady) {
      host.didReady = true;
      applyInitial(host);
      host.send('ready', { offset: host.scrollOffset });
    }
  handleThemeUpdated(host, changed);
  if (changed.has('items') && host.measured.size && getList(host))
      for (const key of [...host.measured.keys()])
        if (host.getIndexForKey(key) < 0) host.measured.delete(key);
  handleJumpEdges(host);
  handleTrackSticky(host);
  handlePlaceInteraction(host, changed);
  handleA11yUpdated(host, changed);
}

/** Follows the end of the list and places the mounted items. */
export function syncFollowAndPlacement(host: VirtualScrollerHost, changed: PropertyValues): void {
  const el = getViewportEl(host);
  if (host.followSmooth) {
      host.followSmooth = false;
      host.followAdjusts++;
      void host.scrollToEnd({ behavior: 'smooth' });
    }
  if (host.inverted && !host.didInitial && host.totalItems && el) {
      host.didInitial = true;
      setScroll(host, Number.MAX_SAFE_INTEGER);
    }
  if (el && host.layout !== 'grid') {
      const max = Math.max(0, host.getTotalSize() - host.viewportSize);
      if (host.scrollOffset > max) setScroll(host, max);
    }
  if (el) {
      if (host.layout === 'grid') handlePlaceGrid(host, el);
      else host.place(el);
    }
}

/** Emits the size, column and range events and feeds the next block. */
export function syncRangeAndTotals(host: VirtualScrollerHost, changed: PropertyValues): void {
  const el = getViewportEl(host);
  const total = host.getTotalSize();
  if (total !== host.lastTotal) {
      if (host.lastTotal >= 0) host.send('totalsizechange', { total });
      host.lastTotal = total;
    }
  if (host.lastLanes !== host.laneCount) {
      const previous = host.lastLanes;
      host.lastLanes = host.laneCount;
      if (previous) host.send('columnschange', { columns: host.lastLanes });
    }
  host.lastLayout ||= handleLayoutKey(host);
  const range = handleRangeOf(host);
  host.lastFirst = range.visibleStart;
  host.lastBase = getPageBase(host);
  const key = `${range.start}:${range.end}:${range.visibleStart}:${range.visibleEnd}`;
  if (key !== host.lastRange) {
      host.lastRange = key;
      host.send('rangechange', range);
    }
  if (
      host.measureItems &&
      host.renderMode !== 'static' &&
      typeof ResizeObserver !== 'undefined'
    )
      handleObserveItems(host, el);
  handleFeed(host, range);
}
