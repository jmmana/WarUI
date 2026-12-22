import { nothing, html, type PropertyValues } from 'lit';
import { toList } from './select-multi.js';
import { devWarn } from '../../base/dev-warn.js';
import { SelectBehaviourInput } from './select-behaviour-input.js';


/** One page of a `pageLoader`. */
export interface WarSelectPage {
  items: readonly unknown[];
  hasMore: boolean;
  total?: number;
}


/** Loads the options page by page; pages start at 1. */
export type WarSelectPageLoader = (
  query: string,
  context: { page: number; signal: AbortSignal },
) => Promise<WarSelectPage>;


let locks = 0;

let overflowBefore = '';

let gutterBefore = '';


function lockScroll(on: boolean): void {
  const root = document.documentElement;
  if (on && locks++ === 0) {
    overflowBefore = root.style.overflow;
    gutterBefore = root.style.scrollbarGutter;
    root.style.scrollbarGutter = 'stable';
    root.style.overflow = 'hidden';
  } else if (!on && --locks === 0) {
    root.style.overflow = overflowBefore;
    root.style.scrollbarGutter = gutterBefore;
  }
}

/** Keyboard options, paging, serialisation and server errors. */
export abstract class SelectBehaviour extends SelectBehaviourInput {

  /** Clears external errors on change and tracks pointer presses. */
  constructor() {
    super();
    this.addEventListener('war-change', () => {
      if (!this.keepExternalErrors && this.externalErrors.length)
        this.externalErrors = [];
    });
    this.addEventListener('pointerdown', () => {
      this.pointerDown = true;
      setTimeout(() => (this.pointerDown = false), 300);
    });
    this.addEventListener('focusin', (event) => {
      this.maybeOpen(event);
      if (this.preload === 'focus' || this.preload === 'intent') this.warm(0);
    });
    this.addEventListener('pointerenter', () => {
      if (this.preload === 'hover' || this.preload === 'intent')
        this.warm(this.preloadDelay);
    });
    this.addEventListener('pointerleave', () => clearTimeout(this.warmTimer));
  }


  protected override groupKey(event: KeyboardEvent): boolean {
    if (this.pageLoader && event.key === 'ArrowDown')
      if (this.next(this.active, 1, false) === this.active)
        void this.loadMore();
    if (this.pageLoader && event.key === 'End') void this.loadMore();
    return super.groupKey(event);
  }


  /** Whether more values are selected than `maxSelected` allows. */
  private get over(): boolean {
    return (
      this.multiple &&
      this.maxSelected > 0 &&
      this.list.length > this.maxSelected
    );
  }


  /** Error text from external errors, the maximum or validation. */
  protected override get problem(): string {
    if (this.externalErrors.length && !this.error)
      return this.externalErrors.join(' ');
    if (this.over) return this.text('maxReached', this.maxSelected);
    return super.problem;
  }


  protected override validityFlags(): ValidityStateFlags {
    if (this.over) return { rangeOverflow: true };
    if (
      this.multiple &&
      !this.error &&
      !this.externalErrors.length &&
      this.list.length < this.minSelected
    )
      return { rangeUnderflow: true };
    return super.validityFlags();
  }


  protected override get cap(): number {
    return this.maxBehavior === 'invalid' ? 0 : this.maxSelected;
  }


  /* Paging */

  /** Fetches and appends the next page. */
  async loadMore(): Promise<void> {
    const loader = this.pageLoader;
    if (!loader || !this.more || this.loadingMore || this.pending) return;
    const query = this.appliedQuery;
    const signal = (this.paging = new AbortController()).signal;
    this.loadingMore = true;
    try {
      const result = await loader(query, { page: this.pageNumber + 1, signal });
      if (signal.aborted) return;
      this.pageNumber++;
      this.more = result.hasMore;
      this.total = result.total ?? this.total;
      const seen = new Set(this.items.map((item) => item.value));
      const fresh = result.items.filter(
        (option) => !seen.has((option as { value?: unknown }).value ?? option),
      );
      this.loaded = [...(this.loaded ?? []), ...fresh];
      this.emit('load-more', { page: this.pageNumber, count: fresh.length });
    } catch (error) {
      if (!signal.aborted) this.emit('load-error', { query, error });
    } finally {
      if (this.paging?.signal === signal) this.loadingMore = false;
    }
  }


  protected override onListScroll(list: HTMLElement): void {
    super.onListScroll(list);
    if (list.scrollHeight - list.scrollTop - list.clientHeight < 40)
      void this.loadMore();
  }


  private installPager(): void {
    const pager = this.pageLoader;
    if (!pager) return;
    this.loader = async (query, { signal }) => {
      this.paging?.abort();
      this.loadingMore = false;
      const result = await pager(query, { page: 1, signal });
      this.pageNumber = 1;
      this.more = result.hasMore;
      this.total = result.total;
      return result.items;
    };
  }


  /** Renders the loaded count and the load-more control of paged lists. */
  protected override renderListEnd(): unknown {
    if (!this.pageLoader || this.pending || !this.items.length) return nothing;
    const count =
      this.total === undefined
        ? this.text('loadedCount', this.items.length)
        : this.text('loadedOf', this.items.length).replace(
            '{total}',
            String(this.total),
          );
    return [
      this.loadingMore
        ? html`<div part="more-loading">${this.text('loading')}</div>`
        : this.more
          ? html`<button
              part="load-more"
              type="button"
              tabindex="-1"
              @mousedown=${(event: Event) => event.preventDefault()}
              @click=${() => void this.loadMore()}
            >
              ${this.text('loadMore')}
            </button>`
          : this.showEndOfList
            ? html`<div part="list-end">${this.text('endOfList')}</div>`
            : nothing,
      this.showTotal ? html`<div part="total">${count}</div>` : nothing,
    ];
  }


  /* Lifecycle */

  /** Installs the pager and converts the value when `multiple` changes. */
  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('pageLoader')) this.installPager();
    if (changed.has('multiple') && this.hasUpdated) {
      const value = this.value;
      this.value = this.multiple
        ? toList(value)
        : Array.isArray(value)
          ? ((value as unknown[])[0] ?? null)
          : value;
    }
    if (this.maxSelected > 0 && this.minSelected > this.maxSelected)
      devWarn('war-select', 'min-selected is greater than max-selected.');
    super.willUpdate(changed);
  }


  protected override apply(open: boolean): void {
    const was = this.shown;
    super.apply(open);
    if (was === open) return;
    this.armed = undefined;
    const lock = open && this.lockBodyScroll;
    if (lock !== this.locking) lockScroll((this.locking = lock));
  }


  /** Aborts any handoff in progress when the element disconnects. */
  override disconnectedCallback(): void {
    if (this.locking) lockScroll((this.locking = false));
    this.paging?.abort();
    super.disconnectedCallback();
  }
}

