import { position, type Position } from './select-position.js';
import { SelectQuery } from './select-query.js';

/** Internal layer of `war-select`. */
export abstract class SelectPopup extends SelectQuery {
  private savedScroll = 0;
  protected apply(open: boolean): void {
    if (open === this.shown) return;
    this.shown = open;
    if (open) this.everOpened = true;
    if (!open) {
      this.closePanelState();
      return;
    }
    this.notice = '';
    this.scrolled = 0;
    this.draft = this.multiple && this.confirmSelection ? this.list : undefined;
    if (!this.keepQuery) this.typedQuery = this.appliedQuery = '';
    this.snapshot = this.multiple
      ? this.list
      : this.empty
        ? []
        : [this.getValue()];
    this.computeView();
    this.resetActive(false);
    this.checkAvailability();
    this.setPanelListeners();
    const kept =
      this.loadOnOpen === 'once' &&
      this.loaded !== undefined &&
      !this.loadFailed;
    if (this.loader && !this.warmed && !kept) this.load(this.appliedQuery);
    this.warmed = false;
    if (this.restoreScroll && this.savedScroll)
      void this.updateComplete.then(() => {
        const list =
          this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
        if (list) list.scrollTop = this.savedScroll;
      });
    if (this.searching)
      void this.updateComplete.then(() =>
        this.renderRoot
          .querySelector<HTMLInputElement>('[part=search]')
          ?.focus({ preventScroll: true }),
      );
  }

  /** Saves the scroll position and resets the transient state when the panel closes. */
  private closePanelState() {
    const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
    this.savedScroll =
      this.renderRoot.querySelector<HTMLElement>('[part=listbox]')
        ?.scrollTop ?? 0;
    if (panel?.popover && panel.matches(':popover-open')) panel.hidePopover();
    this.unlisten();
    clearTimeout(this.searchTimer);
    this.composing = false;
    this.draft = undefined;
  }

  /** Listens for outside pointer, blur, resize and scroll events while open. */
  private setPanelListeners() {
    document.addEventListener('pointerdown', this.onOutside, true);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('resize', this.place);
    window.addEventListener('scroll', this.onScroll, true);
    window.addEventListener('wheel', this.onBlockScroll, { passive: false });
    window.addEventListener('touchmove', this.onBlockScroll, {
      passive: false,
    });
  }

  /** Removes the document and window listeners of the open panel. */
  protected unlisten(): void {
    document.removeEventListener('pointerdown', this.onOutside, true);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('resize', this.place);
    window.removeEventListener('scroll', this.onScroll, true);
    window.removeEventListener('wheel', this.onBlockScroll);
    window.removeEventListener('touchmove', this.onBlockScroll);
    this.observer?.disconnect();
    this.observer = undefined;
  }

  protected readonly onOutside = (event: Event): void => {
    const path = event.composedPath();
    if (path.includes(this)) return;
    const ignored = this.outsideIgnore.some((entry) =>
      typeof entry === 'string'
        ? path.some((node) => node instanceof Element && node.matches(entry))
        : path.includes(entry),
    );
    if (!ignored) this.hide('outside');
  };

  protected readonly onScroll = (event: Event): void => {
    if (event.composedPath().includes(this)) return;
    if (this.scrollBehavior === 'close') this.hide('scroll');
    else this.place(event);
  };

  /** Keeps the page still while the list is open and the policy is `block`. */
  protected readonly onBlockScroll = (event: Event): void => {
    if (this.scrollBehavior === 'block' && this.shown)
      if (!event.composedPath().includes(this)) event.preventDefault();
  };

  /** True when a scrolling ancestor or the viewport clips the whole trigger. */
  private triggerClipped(anchor: DOMRect): boolean {
    const view = document.documentElement;
    let top = 0;
    let bottom = view.clientHeight || window.innerHeight;
    for (let node = this.parentElement; node; node = node.parentElement) {
      const { overflowY } = getComputedStyle(node);
      if (overflowY === 'visible' || node === view) continue;
      const box = node.getBoundingClientRect();
      top = Math.max(top, box.top);
      bottom = Math.min(bottom, box.bottom);
    }
    return anchor.bottom < top || anchor.top > bottom;
  }

  /** Recomputes the panel position; call after the layout around it changed. */
  updatePosition(): void {
    this.place();
  }

  protected readonly onWindowBlur = (): void => this.hide('blur');

  /** How the panel is shown: dropdown, or the mobile mode on narrow screens. */
  protected get presentation(): 'dropdown' | 'sheet' | 'fullscreen' {
    const width = this.ownerDocument.defaultView?.innerWidth ?? Infinity;
    return width <= this.mobileBreakpoint ? this.mobileMode : 'dropdown';
  }

  /** Whether the list renders only its visible rows. */
  protected get virtualised(): boolean {
    return (
      (this.virtual ||
        (this.virtualThreshold > 0 &&
          this.view.length > this.virtualThreshold)) &&
      !this.view.some((item) => item.group)
    );
  }

  /** Set once the list has been shown; lazy templates wait for it. */
  protected everOpened = false;

  /** Measured height of each row, by option key. */
  protected measured = new Map<unknown, number>();

  /** Records the real height of rendered rows and keeps the content under the reader still. */
  protected measureRows(): void {
    if (!this.measureItems || !this.virtualised) return;
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    let changed = false;
    let shift = 0;
    let offset = 0;
    const guess = this.estimatedItemHeight || this.rowHeight;
    this.view.forEach((item, index) => {
      const row = this.renderRoot.querySelector<HTMLElement>(
        `#${this.uid}-option-${index}`,
      );
      const known = this.measured.get(item.key) ?? guess;
      const height = row?.offsetHeight ?? 0;
      if (row && height > 0 && height !== known) {
        this.measured.set(item.key, height);
        if (offset + known <= (list?.scrollTop ?? 0)) shift += height - known;
        this.emit('item-measured', { value: item.value, index, height });
        changed = true;
      }
      offset += this.measured.get(item.key) ?? guess;
    });
    if (!changed) return;
    if (list && shift) {
      list.scrollTop += shift;
      this.scrolled = list.scrollTop;
    }
    this.requestUpdate();
  }

  protected get listHeight(): number {
    return (
      this.renderRoot?.querySelector<HTMLElement>('[part=listbox]')
        ?.clientHeight || 256
    );
  }

  /** Places the popup below or above, within the viewport. */
  protected readonly place = (event?: Event): void => {
    if (!this.shown || (event && event.composedPath().includes(this))) return;
    const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    const box = this.renderRoot.querySelector<HTMLElement>('.box');
    if (!panel || !list || !box) return;
    const mode = this.presentation;
    if (mode !== 'dropdown') {
      showPresentedPanel(panel, list);
      return;
    }
    list.style.maxBlockSize = '';
    panel.style.translate = '';
    // The top layer keeps scrolling or clipping ancestors from cutting the list.
    const layered = typeof panel.showPopover === 'function';
    if (layered) {
      panel.popover = 'manual';
      if (!panel.matches(':popover-open')) panel.showPopover();
      const width = `${box.getBoundingClientRect().width}px`;
      panel.style.inlineSize = this.panelWidth === 'auto' ? '' : width;
      panel.style.minInlineSize = width;
    }
    const [side, align] = this.placement.split('-') as [
      'top' | 'bottom',
      'start' | 'end',
    ];
    const view = document.documentElement;
    const anchor = box.getBoundingClientRect();
    if (this.hideWhenClipped && this.triggerClipped(anchor))
      return this.hide('scroll');
    const rtl = this.direction === 'rtl';
    const result = this.computePanelPosition(anchor, panel, view, side, align, rtl);
    this.updatePanelFit(panel, result, list);
    if (!layered) {
      if (result.shift) panel.style.translate = `${result.shift}px 0`;
      return;
    }
    this.setPanelInset(align, rtl, anchor, panel, result);
  };

  /** Computes where the panel sits next to its anchor. */
  private computePanelPosition(anchor: DOMRect, panel: HTMLElement, view: HTMLElement, side: 'top' | 'bottom', align: 'start' | 'end', rtl: boolean) {
    return position({
      anchor,
      panel: { width: panel.offsetWidth, height: panel.offsetHeight },
      viewport: {
        width: view.clientWidth || window.innerWidth,
        height: view.clientHeight || window.innerHeight,
      },
      side,
      align,
      offset: this.panelOffset,
      rtl,
    });
  }

  /** Reports a placement change and limits the list height to the room. */
  private updatePanelFit(panel: HTMLElement, result: Position, list: HTMLElement) {
    if (panel.dataset.side !== result.side) {
      const previous = panel.dataset.side;
      panel.dataset.side = result.side;
      if (previous) this.emit('placement-change', { placement: result.side });
    }
    if (panel.offsetHeight > result.available) {
      const chrome = panel.offsetHeight - list.offsetHeight;
      list.style.maxBlockSize = `${Math.max(48, result.available - chrome)}px`;
    }
  }

  /** Positions the layered panel at its computed inset. */
  private setPanelInset(align: 'start' | 'end', rtl: boolean, anchor: DOMRect, panel: HTMLElement, result: Position) {
    const left = (align === 'start') !== rtl
      ? anchor.left
      : anchor.right - panel.offsetWidth;
    const top = result.side === 'bottom'
      ? anchor.bottom + this.panelOffset
      : anchor.top - this.panelOffset - panel.offsetHeight;
    panel.style.inset = `${top}px auto auto ${left + result.shift}px`;
  }

  /** Text of light-DOM elements referenced by id, which shadow ARIA cannot point at. */
  protected textOf(ids: string | null): string {
    const root = this.getRootNode() as Document | ShadowRoot;
    return (ids ?? '')
      .split(/\s+/)
      .map((id) => (id ? root.getElementById?.(id)?.textContent : ''))
      .join(' ')
      .trim();
  }

  /** Name from aria-label, aria-labelledby, an associated <label>, then `label`. */
  protected get accessibleName(): string {
    const labels = [...(this.internals?.labels ?? [])];
    return (
      this.textOf(this.labelledBy) ||
      this.hostLabel ||
      this.label ||
      labels.map((node) => node.textContent?.trim()).join(' ')
    );
  }
}

/** Shows the panel in the top layer for the non-dropdown presentations. */
function showPresentedPanel(panel: HTMLElement, list: HTMLElement) {
  panel.style.cssText = '';
  list.style.maxBlockSize = '';
  if (typeof panel.showPopover === 'function') {
    panel.popover = 'manual';
    if (!panel.matches(':popover-open')) panel.showPopover();
  }
}
