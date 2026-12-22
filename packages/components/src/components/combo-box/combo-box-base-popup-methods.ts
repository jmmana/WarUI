import {
  applyMobileStyle,
  applyPopupSize,
  applySpot,
  isOutside,
  openInTopLayer,
  placePopup,
  getViewBounds,
  getVisibleHeight,
} from './combo-popup.js';
import { getFieldValue } from './combo-box-values.js';
import { ComboBoxValueMethods } from './combo-box-base-value-methods.js';

/** Opening, scrolling and positioning the popup list. */
export abstract class ComboBoxPopupMethods extends ComboBoxValueMethods {
  protected abstract keptQuery: string;
  protected abstract viewportHeight(): number;
  public abstract get sheetSnap(): number;
  protected abstract get sheetMode(): boolean;

  protected readonly resolved = new Map<unknown, unknown>();

  protected readonly asked = new Set<unknown>();

  protected cleanupPopup: (() => void) | undefined;

  protected lastScroll = 0;

  protected wasOpen = false;

  protected override setOpen(open: boolean): void {
    if (open === this.open) return;
    const asked = this.reduce(this.action ?? (open ? 'open' : 'close'), {
      open,
    });
    if (asked.open !== undefined && asked.open === this.open) return;
    if (this.pipeline.length) {
      const ctx = this.through('open', open, undefined, () => undefined);
      if (ctx.stopped) return;
    }
    if (
      !this.emit(
        open ? 'before-open' : 'before-close',
        {},
        { cancelable: true },
      )
    )
      return;
    if (this.popupOpen !== undefined && open !== this.popupOpen) {
      this.emit('open-request', { open });
      return;
    }
    if (!open && this.keepFilter && this.typed)
      this.keptQuery = this.inputValue;
    super.setOpen(open);
    if (open && this.keepFilter && this.keptQuery) {
      this.typed = true;
      this.model.setInputValue(this.keptQuery, { emitEvent: false });
      this.requestUpdate();
    }
  }

  /** Scrolls the list so the option with this value is visible and active. */
  scrollToItem(value: unknown): boolean {
    const at = this.results.findIndex((o) => o.value === value);
    if (at < 0) return false;
    this.setOpen(true);
    this.tracker.setActiveIndex(at);
    this.requestUpdate();
    void this.updateComplete.then(() => this.showActive());
    return true;
  }

  /** Fetches the current query again, or recomputes a local list. */
  refresh(): void {
    this.source?.refresh();
    this.requestUpdate();
  }

  protected showActive(): void {
    this.revealActive();
    this.renderRoot
      .querySelector('[part~=option-active]')
      ?.scrollIntoView?.({ block: 'nearest' });
  }

  protected override move(direction: 1 | -1): void {
    const before = this.currentState();
    super.move(direction);
    if (this.stateReducer || this.devtools) {
      const proposed = this.tracker.index;
      const final = this.reduce(
        'highlight',
        { highlightedIndex: proposed },
        before,
      );
      if (
        final.highlightedIndex !== undefined &&
        final.highlightedIndex !== proposed
      )
        this.tracker.setActiveIndex(final.highlightedIndex);
    }
    void this.updateComplete.then(() => this.showActive());
  }

  protected onListScroll(list: HTMLElement): void {
    if (
      this.infiniteScroll &&
      list.getAttribute?.('part') === 'listbox' &&
      list.scrollTop + list.clientHeight >= list.scrollHeight - 40 &&
      this.source?.hasMore &&
      !this.source.loadingMoreItems
    )
      this.source.loadMore();
  }

  protected resolveMissing(): void {
    if (!this.resolveLabels) return;
    const values = this.multiple
      ? this.selectedValues
      : this.selectedValue == null
        ? []
        : [this.selectedValue];
    const missing = values.filter(
      (v) => !this.optionModel.find(v) && !this.asked.has(v),
    );
    if (!missing.length) return;
    for (const value of missing) this.asked.add(value);
    void this.resolveLabels(missing).then((items) => {
      items.forEach((item, i) =>
        this.resolved.set(missing[i], getFieldValue(item, this.textField) ?? item),
      );
      if (!this.multiple && this.resolved.has(this.selectedValue))
        this.model.setInputValue(
          String(this.resolved.get(this.selectedValue)),
          { emitEvent: false },
        );
      this.requestUpdate();
    });
  }

  protected positionSheet(list: HTMLElement): void {
    const height = this.viewportHeight();
    this.toggleAttribute('data-sheet', true);
    Object.assign(list.style, {
      position: 'fixed',
      left: '0',
      right: '0',
      bottom: '0',
      top: 'auto',
      width: 'auto',
      margin: '0',
      maxHeight: `${Math.round(height * this.sheetSnap)}px`,
      blockSize: `${Math.round(height * this.sheetSnap)}px`,
    });
  }

  protected positionPopup(): void {
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    const base = this.renderRoot.querySelector<HTMLElement>('[part=base]');
    const view = this.ownerDocument.defaultView;
    if (!list || !base || !view || !this.open) return;
    if (this.sheetMode) {
      this.positionSheet(list);
      return;
    }
    const mode =
      this.mobilePopupPlacement === 'fullscreen-sheet'
        ? 'fullscreen'
        : this.mobileMode;
    const small = mode !== 'popup' && view.innerWidth < this.mobileBreakpoint;
    const viewport = getVisibleHeight(view, this.keyboardInset);
    openInTopLayer(list, this.strategy, view);
    this.toggleAttribute('data-mobile', small);
    if (small) {
      applyMobileStyle(list.style, mode, viewport, this.keyboardInset);
      return;
    }
    applyPopupSize(list.style, base, this.popupWidth, this.popupMaxHeight);
    const anchor = base.getBoundingClientRect();
    const bounds =
      this.boundary?.getBoundingClientRect() ?? getViewBounds(view, viewport);
    if (this.closeWhenHidden && isOutside(anchor, bounds)) {
      this.setOpen(false);
      return;
    }
    const natural = list.offsetHeight;
    const spot = placePopup(
      anchor,
      { width: list.offsetWidth, height: natural },
      bounds,
      {
        side:
          this.mobilePopupPlacement === 'above' &&
          view.innerWidth < this.mobileBreakpoint
            ? 'top'
            : this.placement,
        align: this.align,
        offset: this.offset,
        flip: !this.noFlip,
        shift: !this.noShift,
        rtl: this.direction === 'rtl',
      },
    );
    const host = this.getBoundingClientRect();
    applySpot(list, spot, natural, host, this.strategy !== 'inline');
  }

  protected watchPopup(): void {
    const view = this.ownerDocument.defaultView;
    if (!this.open || !view) {
      this.cleanupPopup?.();
      return;
    }
    this.positionPopup();
    if (this.cleanupPopup) return;
    const again = () => this.positionPopup();
    view.addEventListener('scroll', again, true);
    view.addEventListener('resize', again);
    view.visualViewport?.addEventListener('resize', again);
    const watcher =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(again)
        : undefined;
    watcher?.observe(this);
    const stop = () => {
      view.removeEventListener('scroll', again, true);
      view.removeEventListener('resize', again);
      view.visualViewport?.removeEventListener('resize', again);
      watcher?.disconnect();
      this.disposables.delete(stop);
      this.cleanupPopup = undefined;
    };
    this.cleanupPopup = stop;
    this.disposables.add(stop);
  }

  protected keepScroll(): void {
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!list || this.open === this.wasOpen) return;
    this.wasOpen = this.open;
    if (this.open && this.restoreScroll) list.scrollTop = this.lastScroll;
  }
}
