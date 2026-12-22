import { VirtualScrollerMessages } from './virtual-scroller-messages.js';

/** Loading announcements and position speech. */
export abstract class VirtualScrollerStatusSpeech extends VirtualScrollerMessages {
  protected loadStarted(): void {
    if (this.loadActive === 0 && this.liveTimer === undefined)
      this.loadedSince = 0;
    this.loadActive++;
    if (this.announce && !this.disableAnnouncements)
      this.voice(
        this.t('loadStart'),
        false,
        this.announceThrottleMs ?? this.announcementDebounceMs,
      );
    this.requestUpdate();
  }

  protected loadEnded(count: number): void {
    this.loadActive = Math.max(0, this.loadActive - 1);
    this.loadedSince += count;
    if (this.loadActive === 0 && this.announce && !this.disableAnnouncements)
      this.voice(
        this.t('loadDone', {
          count: this.loadedSince,
          total: this.totalItems,
        }),
        false,
        this.announceThrottleMs ?? this.announcementDebounceMs,
      );
    this.requestUpdate();
  }

  protected loadFailed(): void {
    this.loadActive = Math.max(0, this.loadActive - 1);
    if (this.announce && !this.disableAnnouncements)
      this.voice(this.t('loadError'), true, 0);
    this.requestUpdate();
  }

  protected busy(): boolean {
    return this.loadActive > 0 || this.loading;
  }

  protected ariaTotal(): number {
    return this.totalCountMode !== 'known' || !this.totalKnown
      ? -1
      : this.totalItems;
  }

  protected accessibleName(): string {
    return this.label || this.getAttribute('aria-label') || '';
  }

  protected describedIds(): string {
    return [this.showKeyboardHint ? `${this.uid}-hint` : '', this.describedBy]
      .filter(Boolean)
      .join(' ');
  }

  protected keyAlign(): 'auto' | 'center' | 'start' {
    return this.scrollAlignment === 'nearest' ? 'auto' : this.scrollAlignment;
  }

  protected matchesShortcut(event: KeyboardEvent): boolean {
    const parts = (this.positionShortcut ?? '').toLowerCase().split('+');
    const key = parts.pop()?.trim();
    return (
      !!key &&
      event.key.toLowerCase() === key &&
      event.ctrlKey === parts.includes('ctrl') &&
      event.shiftKey === parts.includes('shift') &&
      event.altKey === parts.includes('alt') &&
      event.metaKey === (parts.includes('meta') || parts.includes('cmd'))
    );
  }

  protected speakPosition(): void {
    const total = this.totalItems;
    const at =
      this.activeIndex >= 0 ? this.activeIndex : this.rangeOf().visibleStart;
    this.voice(
      this.t('positionNow', {
        index: this.pageBase + at + 1,
        total: this.knownTotal() ?? total,
        percent: Math.round(((at + 1) / Math.max(1, total)) * 100),
      }),
      false,
      0,
    );
  }

  protected positionSettle(): void {
    if (this.announcePosition !== 'on-settle') return;
    clearTimeout(this.positionTimer);
    this.positionTimer = setTimeout(() => {
      const r = this.rangeOf();
      this.voice(
        this.t('positionRange', {
          from: this.pageBase + r.visibleStart + 1,
          to: this.pageBase + r.visibleEnd,
          total: this.knownTotal() ?? this.totalItems,
        }),
        false,
        0,
      );
    }, this.positionSettleMs);
  }

  protected collated(c: Intl.Collator, text: string, query: string): boolean {
    if (this.typeaheadMatchMode === 'startsWith')
      return c.compare(text.slice(0, query.length), query) === 0;
    for (let i = 0; i + query.length <= text.length; i++)
      if (c.compare(text.slice(i, i + query.length), query) === 0) return true;
    return false;
  }

  /** Moves focus to the first control after (1) or before (-1) the feed. */
  protected leaveFeed(direction: 1 | -1): void {
    const found = [
      ...this.ownerDocument.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]',
      ),
    ].filter((el) => !this.contains(el) && el.tabIndex >= 0);
    const side =
      direction > 0
        ? Node.DOCUMENT_POSITION_FOLLOWING
        : Node.DOCUMENT_POSITION_PRECEDING;
    const hits = found.filter((el) => this.compareDocumentPosition(el) & side);
    (direction > 0 ? hits[0] : hits.at(-1))?.focus();
  }
}
