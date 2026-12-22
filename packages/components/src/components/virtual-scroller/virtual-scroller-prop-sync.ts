import { VirtualScrollerOverlayPlace } from './virtual-scroller-overlay-place.js';
import type { PropertyValues } from 'lit';

/** Syncs state before a render. */
export abstract class VirtualScrollerPropSync extends VirtualScrollerOverlayPlace {
  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    this.devWillUpdate(changed);
    this.syncLoadState(changed);
    this.syncPropAliases(changed);
    this.syncPaging(changed);
    this.syncDataState(changed);
    this.rebuild();
  }

  /** Loading events, pinned focus and announcements. */
  protected syncLoadState(changed: PropertyValues): void {
    if (changed.has('loading') && !this.fetchRange) {
      if (this.loading) {
        this.loadStartLength = this.list?.length ?? this.totalItems;
        this.loadStarted();
      } else if (changed.get('loading') === true)
        this.loadEnded(
          Math.max(
            0,
            (this.list?.length ?? this.totalItems) - this.loadStartLength,
          ),
        );
    }
    if (
      this.pinFocusedItem === true &&
      this.focusIndex >= 0 &&
      this.focusKey !== undefined &&
      (changed.has('items') || changed.has('getItemKey'))
    ) {
      const at = this.getIndexForKey(this.focusKey);
      if (at >= 0 && at !== this.focusIndex) {
        if (this.activeIndex === this.focusIndex) this.activeIndex = at;
        this.focusIndex = at;
        this.focusAt = at;
      }
    }
    if (changed.has('disableAnnouncements') && this.disableAnnouncements)
      for (const live of this.renderRoot?.querySelectorAll('[data-live]') ?? [])
        live.textContent = '';
  }

  /** Alias props and the default active item. */
  protected syncPropAliases(changed: PropertyValues): void {
    if (changed.has('scrollAxis') || changed.has('writingMode')) {
      const vertical = (this.writingMode as string).startsWith('vertical');
      if (this.scrollAxis)
        this.orientation =
          vertical === (this.scrollAxis === 'block')
            ? 'horizontal'
            : 'vertical';
    }
    if (
      changed.has('indexRailAlphabet') ||
      changed.has('indexRailStrategy') ||
      changed.has('collator') ||
      changed.has('locale') ||
      changed.has('indexRailOther')
    )
      this.applyIndexRail();
    if (changed.has('stressMode') && this.stressMode !== 'off')
      this.pseudoLocale = false;
    if (changed.has('indexRailPosition') && this.indexRailPosition)
      this.indexPosition =
        this.indexRailPosition === 'inline-start' ? 'start' : 'end';
    if (changed.has('focusMode') && this.focusMode)
      this.focusModel = this.focusMode;
    if (changed.has('focusRecoveryStrategy') && this.focusRecoveryStrategy)
      this.focusFallback =
        this.focusRecoveryStrategy === 'container'
          ? 'none'
          : this.focusRecoveryStrategy;
    if (changed.has('reorderKeyboardShortcut') && this.reorderKeyboardShortcut)
      this.grabKey = this.reorderKeyboardShortcut;
    if (!this.didDefault && this.defaultActiveIndex >= 0 && this.totalItems) {
      this.didDefault = true;
      this.quiet = true;
      this.rebuild();
      const at = Math.min(this.defaultActiveIndex, this.totalItems - 1);
      this.activeIndex = at;
      this.focusAt = at;
      this.focusKey = this.keyOf(at);
    }
  }

  /** Paging, pagination mode and header size. */
  protected syncPaging(changed: PropertyValues): void {
    if (
      this.lastBlock !== undefined &&
      (changed.has('fetchRange') ||
        changed.has('blockSize') ||
        changed.has('currentPage') ||
        changed.has('paginationMode'))
    ) {
      this.src.purge('reset');
      this.needKey = '';
      if (this.paged && changed.has('currentPage')) this.pendingScroll = 0;
      if (this.paged && this.totalCount !== null)
        this.src.total = this.knownTotal();
    }
    if (this.lastMode !== undefined && changed.has('paginationMode')) {
      const global = this.lastBase + this.lastFirst;
      if (this.paged)
        this.currentPage = Math.floor(global / Math.max(1, this.pageSize));
      this.pendingScroll =
        Math.max(0, global - this.pageBase) * this.estimate();
    }
    this.lastMode = this.paginationMode;
    this.lastBlock = this.blockSize;
    if (
      changed.has('headerSize') &&
      this.scrollOffset >
        this.padStart -
          (this.headerSize - ((changed.get('headerSize') as number) ?? 0))
    )
      this.pendingScroll =
        this.scrollOffset +
        (this.headerSize -
          ((changed.get('headerSize') as number | undefined) ?? 0));
  }

  /** Rows, source flags and layout changes. */
  protected syncDataState(changed: PropertyValues): void {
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
      this.rowsDirty = true;
    this.syncRows();
    if (changed.has('paused') && !this.paused) this.src.resume();
    if (
      changed.has('items') ||
      changed.has('hasMore') ||
      changed.has('itemCount') ||
      changed.has('loading')
    )
      this.pendingEnd = false;
    if (changed.has('items')) this.pendingStart = false;
    if (changed.has('itemIterator') && this.iterRef !== this.itemIterator) {
      (this.iterRef as { return?: () => unknown } | null)?.return?.();
      this.iterRef = this.itemIterator;
      this.iterDone = false;
      this.pulling = false;
      this.hasMore = true;
    }
    if (
      this.lastLayout &&
      (changed.has('orientation') || changed.has('layout')) &&
      this.lastLayout !== this.layoutKey()
    ) {
      const previous = this.lastLayout;
      this.lastLayout = this.layoutKey();
      this.axisKey = '';
      this.rebuild();
      this.pendingScroll = this.offsetOf(this.lastFirst);
      this.send('layoutchange', { previous, next: this.lastLayout });
    }
  }

  protected abstract devWillUpdate(changed: PropertyValues): void;
  protected abstract applyIndexRail(): void;
  protected abstract syncRows(): void;
}
