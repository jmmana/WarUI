import { WarAccordionSearchBox } from './accordion-list-search-box.js';
import type {
  WarAccordionEvent,
  WarAccordionEventDetail,
  WarAccordionEventName,
} from './accordion-events.js';
import type { WarAccordionExpandMode } from './accordion-list-types.js';
import type { WarAccordion } from './war-accordion.js';
import type { Persist } from './accordion-list-types.js';

/** Saved state, URL hash and event listeners. */
export abstract class WarAccordionPersistence extends WarAccordionSearchBox {
  declare readonly instanceId: string;
  /** Snapshot of the open values and the item values. */
  getState(): { expanded: string[]; items: string[] } {
    return {
      expanded: this.getExpanded(),
      items: this.getItems().map((item) => item.value),
    };
  }
  /**
   * Sets the open values at once. `silent` skips the events. In `diff` mode
   * only the changed items report; otherwise every item does.
   */
  setState(
    values: readonly string[],
    options: { silent?: boolean } = {},
  ): void {
    const known = this.getItems().map((item) => item.value);
    const next = values.filter((value) => known.includes(value));
    const kept = this.expandMode === 'multiple' ? next : next.slice(0, 1);
    if (options.silent) {
      for (const item of this.getItems())
        item.expanded = kept.includes(item.value);
      this.updateRememberedState();
      this.updateLockedState();
      return;
    }
    this.applyExpanded(kept, 'api');
    this.emit('expanded-change', {
      value: '',
      index: -1,
      expanded: kept.length > 0,
      source: 'api',
      values: this.getExpanded(),
    });
  }
  /** Reads the DOM again after content changed outside Lit. */
  refresh(): void {
    this.syncItems();
    this.emit('refresh', { items: this.getItems().length });
  }
  /** Subscribes to a `war-` event by its short name; returns the unsubscribe. */
  on<K extends WarAccordionEventName>(
    name: K,
    handler: (event: WarAccordionEvent<WarAccordionEventDetail<K>>) => void,
    options: { once?: boolean } = {},
  ): () => void {
    const listener = ((event: CustomEvent<{ instanceId?: string }>) => {
      if (
        event.detail?.instanceId !== undefined &&
        event.detail.instanceId !== this.instanceId
      )
        return;
      (handler as (event: CustomEvent) => void)(event);
    }) as EventListener;
    this.#listeners.set(handler, listener);
    this.addEventListener(`war-${name}`, listener, options);
    return () => this.removeEventListener(`war-${name}`, listener);
  }
  readonly #listeners = new WeakMap<object, EventListener>();
  off<K extends WarAccordionEventName>(
    name: K,
    handler: (event: WarAccordionEvent<WarAccordionEventDetail<K>>) => void,
  ): void {
    this.removeEventListener(
      `war-${name}`,
      this.#listeners.get(handler) ?? (handler as EventListener),
    );
  }
  once<K extends WarAccordionEventName>(
    name: K,
    handler: (event: WarAccordionEvent<WarAccordionEventDetail<K>>) => void,
  ): () => void {
    return this.on(name, handler, { once: true });
  }
  /** Plain description of the accordion, safe to serialize. */
  toJSON(): {
    expandMode: WarAccordionExpandMode;
    expanded: string[];
    items: {
      value: string;
      header: string;
      expanded: boolean;
      disabled: boolean;
    }[];
  } {
    return {
      expandMode: this.expandMode,
      expanded: this.getExpanded(),
      items: this.getItems().map((item) => ({
        value: item.value,
        header: item.header,
        expanded: item.expanded,
        disabled: item.disabled,
      })),
    };
  }
  protected handleHashChange = (): void => {
    if (!this.hashSync && !this.hashLinking) return;
    let paths: string[][];
    try {
      paths = location.hash
        .slice(1)
        .split(',')
        .filter(Boolean)
        .map((value) => value.split('/').map(decodeURIComponent));
    } catch {
      return;
    }
    const reveal = async (
      list: WarAccordion,
      path: string[],
    ): Promise<void> => {
      const item = list.getItemByValue(path[0] ?? '');
      if (!item) return;
      const result = list.handleRequest(item, true, 'hash');
      if (result.status === 'pending') await list.pendingGuards.get(item);
      if (!item.expanded) return;
      await item.updateComplete;
      if (path.length === 1 && list.scrollOnHashOpen) {
        item.style.scrollMarginTop = `${list.scrollMarginTop}px`;
        const reduced = window.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        item.scrollIntoView?.({
          block: 'nearest',
          behavior: reduced ? 'auto' : 'smooth',
        });
      } else if (path.length > 1)
        for (const nested of item.querySelectorAll<WarAccordion>(
          'war-accordion-list',
        )) {
          if (nested.parentElement?.closest('war-accordion-item') === item) {
            await nested.updateComplete;
            await reveal(nested, path.slice(1));
          }
        }
    };
    if (!this.getItemPath().length)
      for (const path of paths)
        void reveal(this as unknown as WarAccordion, path);
  };
  protected async loadPersistedState(): Promise<void> {
    if ((this.hashSync || this.hashLinking) && location.hash.length > 1)
      return this.handleHashChange();
    let saved: string[] | null = null;
    try {
      if (this.persistence) saved = await this.persistence.load();
      else if (this.persistKey) {
        // The persist feature loads with `persistKey`; wait for it.
        if (!this.feature('persist')) await this.updateComplete;
        saved =
          this.feature<Persist>('persist')?.load(
            this.persistStorage,
            this.getStorageKey(),
          ) ?? null;
      }
    } catch {
      saved = null;
    }
    if (!Array.isArray(saved)) return;
    const known = this.getItems().map((item) => item.value);
    const next = saved.filter((value) => known.includes(value));
    this.applyExpanded(
      this.expandMode === 'multiple' ? next : next.slice(0, 1),
      'storage',
    );
  }
  protected override updateRememberedState(): void {
    const open = this.getExpanded();
    this.appliedOrder = [
      ...this.appliedOrder.filter((value) => open.includes(value)),
      ...open.filter((value) => !this.appliedOrder.includes(value)),
    ];
  }
  protected override updateLockedState(): void {
    const open = this.getExpanded();
    for (const item of this.getItems())
      item.locked = !this.collapsible && item.expanded && open.length === 1;
  }
}
