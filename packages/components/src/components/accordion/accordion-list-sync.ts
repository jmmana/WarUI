import { WarAccordionSticky } from './accordion-list-sticky.js';
import {
  accordionTemplate,
  type WarAccordionMessages,
} from './accordion-messages.js';
import { WarAccordionItem } from './war-accordion-item.js';

let generated = 0;

/** Keeps the items in step with the list. */
export abstract class WarAccordionSync extends WarAccordionSticky {
  protected abstract getHeadingLevel(): number;
  readonly #seen = new WeakSet<WarAccordionItem>();
  /** Gives new items a value and their initial state, then enforces the mode. */
  #messageKey = '';
  #sharedMessages?: {
    messages: WarAccordionMessages;
    locales: Record<string, string>;
  };
  protected override syncItems = (): void => {
    const items = this.getItems();
    const count = this.virtualize ? (this.items?.length ?? 0) : items.length;
    // Deferred: setting reactive state inside updated() makes Lit warn about a change after the update.
    if (count !== this.count) queueMicrotask(() => (this.count = count));
    this.#updateSharedMessages();
    for (const item of items) {
      // Shared references keep untouched items from re-rendering on every toggle.
      item.messages = this.#sharedMessages!.messages;
      item.messageLocales = this.#sharedMessages!.locales;
      this.#syncItemHeader(item, items, count);
      this.#syncItemContent(item);
      this.#syncItemBehaviour(item);
      this.#syncItemOpen(item);
    }
    this.#syncExpanded(items);
    this.updateTabStops();
    this.updateRememberedState();
    this.updateLockedState();
    if (!this.#isRestored && items.length > 0) {
      this.#isRestored = true;
      void this.loadPersistedState();
    }
  };
  /** Keeps one shared messages object until a text changes. */
  #updateSharedMessages(): void {
    const messages = this.localizedMessages;
    const locales = Object.fromEntries(
      ['loading', 'error', 'retry', 'itemCount'].map((key) => [
        key,
        this.resolveMessage(key).locale,
      ]),
    );
    const messageKey = JSON.stringify([messages, locales]);
    if (messageKey !== this.#messageKey) {
      this.#messageKey = messageKey;
      this.#sharedMessages = { messages, locales };
    }
  }
  /** Header layout and the accessible labels of one item. */
  #syncItemHeader(
    item: WarAccordionItem,
    items: WarAccordionItem[],
    count: number,
  ): void {
    item.headerWrap = this.headerWrap;
    item.headerTextOverflow = this.headerTextOverflow;
    item.headerMaxLines = this.headerMaxLines;
    item.setAttribute('data-orientation', this.orientation);
    item.toggleAttribute('data-writing-mode-aware', this.writingModeAware);
    item.regionRole = this.regionRole && count <= 6;
    item.regionLabel =
      this.regionLabelTemplate || this.ariaMessages.region
        ? accordionTemplate(
            this.regionLabelTemplate ?? this.ariaMessages.region!,
            {
              title: item.header,
              index: this.indices.get(item.value) ?? items.indexOf(item),
              count: this.count,
            },
          )
        : '';
    item.toggleLabel =
      this.toggleLabelTemplate || this.ariaMessages.toggle
        ? accordionTemplate(
            this.toggleLabelTemplate ?? this.ariaMessages.toggle!,
            {
              title: item.header,
              index: this.indices.get(item.value) ?? items.indexOf(item),
              count: this.count,
            },
          )
        : '';
    if (!item.hasAttribute('heading-level'))
      item.headingLevel = this.getHeadingLevel();
  }
  /** Mounting, renderers and test ids of one item. */
  #syncItemContent(item: WarAccordionItem): void {
    if (this.mountStrategy) item.mount = this.mountStrategy;
    item.hiddenUntilFound = this.hiddenUntilFound;
    if (item.parentNode === this)
      item.disabled =
        item.hasAttribute('disabled') ||
        this.disabledItems.includes(item.value);
    if (this.renderHeader) item.renderHeader = this.renderHeader;
    if (this.renderIndicator) item.renderIndicator = this.renderIndicator;
    item.instant = this.testMode;
    item.testIdsEnabled = this.hasTestIds();
    item.testIdPrefix = this.testIdPrefix;
    if (!item.hasAttribute('data-orientation'))
      item.setAttribute('data-orientation', this.orientation);
  }
  /** Selection, dragging and motion of one item. */
  #syncItemBehaviour(item: WarAccordionItem): void {
    item.sticky = this.stickyHeaders;
    item.selectionMode = this.selectionMode;
    item.selectionPosition = this.selectionPosition;
    item.selected = this.selectedIds.includes(item.value);
    if (!item.hasAttribute('selectable'))
      item.selectable = this.getEntryById(item.value)?.selectable !== false;
    item.style.setProperty(
      '--war-accordion-sticky-offset',
      this.getItemOffset(),
    );
    item.dragHandle =
      this.reorderable &&
      (this.dragHandle === 'handle' || this.keyboardReorder);
    item.keepMounted = this.keepMounted;
    item.animationStrategy = this.animationStrategy;
    item.scrollIntoViewOnExpand = this.scrollIntoViewOnExpand;
    item.toggleAttribute('data-scroll-anchoring', this.scrollAnchoring);
    item.toggleAttribute(
      'data-instant-height',
      this.heightTransition === 'instant',
    );
    if (this.contentRendering) item.contentRendering = this.contentRendering;
    if (this.keepAlive)
      item.mount = this.isCacheable(item) ? 'lazy' : 'unmount';
  }
  /** Gives an item its value and the open state it starts with. */
  #syncItemOpen(item: WarAccordionItem): void {
    item.value ||= `war-accordion-${++generated}`;
    if (this.virtualize && this.virtualOpen.has(item.value))
      item.expanded = true;
    if (this.#seen.has(item)) return;
    this.#seen.add(item);
    if (this.disableInitialAnimation) {
      item.setAttribute('data-no-animation', '');
      requestAnimationFrame(() =>
        requestAnimationFrame(() => item.removeAttribute('data-no-animation')),
      );
    }
    if (item.defaultOpen || (this.defaultExpanded ?? []).includes(item.value))
      item.expanded = true;
  }
  /** Applies the controlled value, the expand mode and collapsibility. */
  #syncExpanded(items: WarAccordionItem[]): void {
    if (this.printState) {
      // The print layout keeps every panel open until afterprint.
    } else if (this.expanded) {
      for (const item of items)
        item.expanded = this.expanded.includes(item.value);
    } else if (this.expandMode !== 'multiple') {
      const open = items.filter((item) => item.expanded);
      for (const item of open.slice(1)) item.expanded = false;
    }
    if (!this.collapsible && !items.some((item) => item.expanded)) {
      const first = items.find((item) => !item.disabled);
      if (first && !this.expanded) first.expanded = true;
    }
  }
  protected handleSlotChange = (): void => {
    this.syncItems();
    this.applyFilter();
  };
  #isRestored = false;
  protected applyExpandModeChange(): void {
    const open = this.getExpanded();
    if (open.length < 2) return;
    const focused = this.getItems().find((item) =>
      item.matches(':focus-within'),
    )?.value;
    const keep = {
      'keep-first': open[0],
      'keep-last-opened': this.appliedOrder.at(-1),
      'keep-focused': focused ?? open[0],
      'collapse-all': this.collapsible ? undefined : open[0],
    }[this.modeChangeStrategy];
    this.applyExpanded(keep ? [keep] : [], 'mode-change');
  }
}
