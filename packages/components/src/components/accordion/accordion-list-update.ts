import type { WarAccordion } from './war-accordion.js';
import type * as Sticky from './features/sticky.js';
import { WarAccordionSync } from './accordion-list-sync.js';
import { html, nothing, type PropertyValues } from 'lit';
import { accordionCollator, accordionSort } from './accordion-intl.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { devWarn } from '../../base/dev-warn.js';
import type { WarAccordionData } from './accordion-list-types.js';
import type { Theme } from './accordion-list-types.js';

/** Lit update steps and the template. */
export abstract class WarAccordionUpdate extends WarAccordionSync {
  #sortCache: WarAccordionData[] = [];
  #isSorted = false;
  #restoreFocus?: string;
  #isHydrated = false;
  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('defaultValue') && this.defaultValue !== undefined)
      this.defaultExpanded = Array.isArray(this.defaultValue)
        ? this.defaultValue
        : [this.defaultValue];
    if (changed.has('value')) this.#syncControlledValue(changed);
    const sortChanged = this.#hasSortChange(changed);
    if (sortChanged) this.#updateSortCache();
    this.#handleDirectionWarnings();
    this.feature<Theme>('theme')?.resolveTheme(this as unknown as WarAccordion);
    if (sortChanged) this.#updateEntryIndices();
    if (changed.has('expandedIds')) this.expanded = this.expandedIds;
    if (changed.has('searchQuery') && changed.get('searchQuery') !== undefined)
      this.activeMatchIndex = 0;
  }
  /** Follows `value`, warning when it switches between controlled and not. */
  #syncControlledValue(changed: PropertyValues): void {
    const before = changed.get('value') as unknown;
    if (
      this.hasUpdated &&
      (before === undefined || before === null) !==
        (this.value === undefined || this.value === null)
    )
      devWarn(
        'war-accordion-list',
        'value switched between controlled and uncontrolled.',
      );
    this.expanded =
      this.value === undefined || this.value === null
        ? undefined
        : Array.isArray(this.value)
          ? this.value
          : [this.value];
  }
  #hasSortChange(changed: PropertyValues): boolean {
    return [
      'items',
      'sortBy',
      'sortDirection',
      'sortLocale',
      'locale',
      'sortCollatorOptions',
      'sortCompare',
    ].some((key) => changed.has(key));
  }
  #updateSortCache(): void {
    this.#sortCache = accordionSort(
      (this.items ?? []).filter(
        (entry): entry is WarAccordionData => entry !== null,
      ),
      this.sortBy,
      this.sortDirection,
      accordionCollator(
        this.sortLocale || this.locale || 'en',
        this.sortCollatorOptions,
      ),
      this.sortCompare,
    );
    this.#isSorted = true;
  }
  /** Warns when server and client directions cannot agree. */
  #handleDirectionWarnings(): void {
    if (!this.#isHydrated && !this.ssrDirHint && this.dir === 'rtl')
      devWarn(
        'war-accordion-list',
        'For RTL hydration provide ssrDirHint on server and client.',
      );
    if (this.ssrDirHint && this.dir && this.dir !== this.ssrDirHint)
      devWarn(
        'war-accordion-list',
        'Server/client direction mismatch; align dir and ssrDirHint.',
      );
    if (this.ssrDirHint && !this.dir) this.dir = this.ssrDirHint;
  }
  /** Rebuilds the value to index map and keeps the focused item. */
  #updateEntryIndices(): void {
    const focused =
      this.focusOwner &&
      (this.ownerDocument.activeElement === this ||
        this.contains(this.ownerDocument.activeElement))
        ? this.focusOwner
        : undefined;
    if (focused) this.#restoreFocus = focused.value;
    this.indices.clear();
    this.#sortCache.forEach((entry, index) => {
      if (entry) this.indices.set(this.getEntryKey(entry, index), index);
    });
  }
  protected override updated(changed: PropertyValues): void {
    this.createItemsFromDetails();
    this.feature<typeof Sticky>('sticky')?.sync(this, changed);
    this.syncTestIds();
    if (changed.has('idSeed') && this.idSeed)
      this.idPrefix = `war-accordion-${this.idSeed}`;
    if (this.focusMode === 'roving' && !this.arrowNavigation) {
      devWarn(
        'war-accordion-list',
        'Roving focus requires arrowNavigation; enabling it.',
      );
      this.arrowNavigation = true;
    }
    this.#emitSort(changed);
    this.syncMotion();
    if (
      changed.get('expandMode') === 'multiple' &&
      this.expandMode === 'single' &&
      !this.expanded
    )
      this.applyExpandModeChange();
    if (changed.has('items') && this.items)
      this.emit('items-change', { items: this.items });
    if (changed.has('searchQuery') && changed.get('searchQuery') !== undefined)
      this.emit('search-change', { query: this.searchQuery });
    if (changed.has('filterPredicate')) this.force = 'predicate';
    this.syncItems();
    this.applyFilter();
    this.syncPanelObservers();
    this.measureVirtualRows();
    if (!this.#isHydrated) {
      this.#isHydrated = true;
      this.emit('hydrated', {});
    }
    if (this.#restoreFocus) this.#focusAfterSort();
    if (changed.has('deferMount') || changed.has('deferMountTimeout'))
      void this.updateComplete.then(() => this.applyScheduledMounts());
  }
  #emitSort(changed: PropertyValues): void {
    if (!this.#hasSortChange(changed) || !(this.sortBy || this.sortCompare))
      return;
    const detail = {
      field: this.sortBy,
      direction: this.sortDirection,
      locale: accordionCollator(
        this.sortLocale || this.locale || 'en',
        this.sortCollatorOptions,
      ).resolvedOptions().locale,
    };
    this.emit('sort', detail);
    this.dispatchEvent(
      new CustomEvent('sort', { detail, bubbles: true, composed: true }),
    );
  }
  /** Focuses the item that had focus before the entries were reordered. */
  #focusAfterSort(): void {
    const key = this.#restoreFocus;
    this.#restoreFocus = undefined;
    const items = this.getItems();
    const target =
      items.find((item) => item.value === key) ??
      (this.focusOnRemove === 'container'
        ? undefined
        : items[
            Math.min(
              items.length - 1,
              Math.max(
                0,
                this.focusedIndex - (this.focusOnRemove === 'previous' ? 1 : 0),
              ),
            )
          ]);
    if (target) void target.updateComplete.then(() => target.focus());
    else {
      this.tabIndex = -1;
      this.focus();
    }
  }
  override render() {
    const all = this.#isSorted ? this.#sortCache : (this.items ?? []);
    if (this.virtualize)
      for (const item of this.getItems()) {
        if (item.expanded) this.virtualOpen.add(item.value);
        else this.virtualOpen.delete(item.value);
      }
    const data = this.getRenderIndices(all.length).flatMap((index) =>
      all[index] ? [{ entry: all[index], index }] : [],
    );
    const units = this.getUnits(data);
    const messages = this.localizedMessages;
    return html`${this.renderFeature('theme')}${this.renderBulkControls()}
      <div
        class="sr-only"
        lang=${this.locale || 'en'}
        aria-live="polite"
        aria-atomic="true"
      >
        ${this.stateAnnouncement}
      </div>
      ${this.renderSearch()}${this.renderBulkBar()}${this.renderPrintToc()}<slot
        @slotchange=${this.handleSlotChange}
      ></slot>
      ${unsafeHTML(`<style>${this.getVirtualRules(data, all.length)}</style>`)}
      ${this.renderList(units, all)} ${this.renderSkeletons()}
      ${
        this.count === 0
          ? html`<div class="empty" lang=${this.resolveMessage('empty').locale}>
              <slot name="empty"
                >${this.emptyText === 'No items' ? messages.empty : this.emptyText}</slot
              >
            </div>`
          : nothing
      }`;
  }
}
