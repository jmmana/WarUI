import { WarAccordionUpdate } from './accordion-list-update.js';
import { WarAccordionItem } from './war-accordion-item.js';
import { loadFeature } from '../../base/features.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as Reorder from './features/reorder.js';

/** Event listeners the constructor adds. */
export abstract class WarAccordionListeners extends WarAccordionUpdate {
  /** Keeps the invalid field count of items. */
  protected setInvalidListeners(): void {
    this.addEventListener(
      'invalid',
      (event) => this.handleInvalid(event),
      true,
    );
    const recount = (event: Event) => {
      const item = (event.target as Element | null)?.closest?.(
        'war-accordion-item',
      ) as WarAccordionItem | null;
      if (item && item.errorCount > 0 && this.getItems().includes(item))
        item.errorCount = this.getInvalidFields(item).length;
    };
    this.addEventListener('input', recount);
    this.addEventListener('change', recount);
  }
  /** Listens for selection, drag, reorder keys, find and intent. */
  protected setRequestListeners(): void {
    this.addEventListener('war-accordion-select', (event) => {
      const item = event.composedPath()[0] as WarAccordionItem;
      if (!this.getItems().includes(item)) return;
      event.stopPropagation();
      const selected = (event as CustomEvent<{ selected: boolean }>).detail
        .selected;
      if (selected) this.selectItem(item.value);
      else this.deselectItem(item.value);
      item.selected = this.selectedIds.includes(item.value);
    });
    this.#setReorderListeners();
    this.addEventListener('war-accordion-item-find', (event) => {
      const item = event.composedPath()[0] as WarAccordionItem;
      if (!this.getItems().includes(item)) return;
      event.stopPropagation();
      if (!item.disabled) this.handleRequest(item, true, 'find');
    });
    for (const name of [
      'pointerover',
      'pointerout',
      'focusin',
      'focusout',
      'touchstart',
    ])
      this.addEventListener(name, this.handleIntent);
  }
  /** Forwards pointer and handle keys to the reorder feature. */
  #setReorderListeners(): void {
    this.addEventListener('pointerdown', (event) => {
      if (!this.reorderable) return;
      const reorder = this.feature<typeof Reorder>('reorder');
      // A drag cannot be replayed once the pointer is up: only fetch the code.
      if (reorder) reorder.handlePointerDown(this, event);
      else void loadFeature(this, 'reorder');
    });
    this.addEventListener('war-accordion-handle-key', (event) => {
      if (!this.reorderable || !this.keyboardReorder) return;
      // The path is empty once dispatch ends: read it before any load.
      const item = event
        .composedPath()
        .find((node) => node instanceof WarAccordionItem);
      const { key } = (event as CustomEvent<{ key: string }>).detail;
      if (item)
        handleFeatureCall<typeof Reorder>(this, 'reorder', (reorder) =>
          reorder.handleGrabKey(this, item, key),
        );
    });
  }
  /** Listens for panels opening and closing. */
  protected setPanelListeners(): void {
    this.addEventListener('war-collapse-end', (event) => {
      const item = event.composedPath()[0];
      if (
        !(item instanceof WarAccordionItem) ||
        !this.getItems().includes(item)
      )
        return;
      if (
        this.evicted.has(item.value) ||
        (this.keepAlive && !this.isCacheable(item))
      ) {
        item.purge();
        this.evicted.delete(item.value);
      }
    });
    this.addEventListener('war-expand-start', (event) => {
      if (
        !this.getItems().includes(event.composedPath()[0] as WarAccordionItem)
      )
        return;
      this.syncPanelObservers();
      if (
        this.animationStrategy !== 'compositor' &&
        (this.measureStrategy === 'once' ||
          typeof ResizeObserver === 'undefined')
      )
        this.remeasure();
    });
    this.addEventListener('war-collapse-end', () => this.syncPanelObservers());
  }
  /** Opens or closes the item whose header was used. */
  protected setToggleListeners(): void {
    this.addEventListener('war-accordion-item-toggle', (event) => {
      const item = event.composedPath()[0] as WarAccordionItem;
      if (!this.getItems().includes(item)) return;
      event.preventDefault();
      event.stopPropagation();
      const wasStuck = this.stuck.has(item.value) && item.expanded;
      this.handleRequest(item, !item.expanded, 'user');
      if (wasStuck)
        void item.updateComplete.then(() =>
          item.scrollIntoView?.({ block: 'start' }),
        );
    });
  }
}
