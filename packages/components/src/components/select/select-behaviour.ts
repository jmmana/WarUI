import { html, nothing, type PropertyDeclarations } from 'lit';
import type { PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { str } from './select-model.js';
import { toList } from './select-multi.js';
import { SelectDisplay } from './select-display.js';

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
export abstract class SelectBehaviour extends SelectDisplay {
  static override properties: PropertyDeclarations = {
    closedArrowBehavior: { attribute: 'closed-arrow-behavior' },
    enterBehavior: { attribute: 'enter-behavior' },
    closeOnSelect: { type: Boolean, attribute: 'close-on-select' },
    editLastOnBackspace: { type: Boolean, attribute: 'edit-last-on-backspace' },
    keepTagsOnBackspace: {
      type: Boolean,
      attribute: 'keep-tags-on-backspace',
    },
    confirmBackspace: { type: Boolean, attribute: 'confirm-backspace' },
    tagNavigation: { attribute: 'tag-navigation' },
    openOnFocus: { attribute: 'open-on-focus' },
    lockBodyScroll: { type: Boolean, attribute: 'lock-body-scroll' },
    serialization: {},
    delimiter: {},
    maxBehavior: { attribute: 'max-behavior' },
    externalErrors: { attribute: false },
    keepExternalErrors: { type: Boolean, attribute: 'keep-external-errors' },
    pageLoader: { attribute: false },
    showEndOfList: { type: Boolean, attribute: 'show-end-of-list' },
    showTotal: { type: Boolean, attribute: 'show-total' },
    loadingMore: { state: true },
    armed: { state: true },
  };

  /** What Up and Down do on the closed trigger. Alt+Down always opens. */
  declare closedArrowBehavior: 'open' | 'step' | 'none';
  /** What Enter does in a multiple select. */
  declare enterBehavior: 'toggle' | 'toggle-close' | 'close';
  declare closeOnSelect: boolean;
  /** Backspace on an empty input moves the last chip's text back into it. */
  declare editLastOnBackspace: boolean;
  declare keepTagsOnBackspace: boolean;
  /** The first Backspace marks the last chip, the second removes it. */
  declare confirmBackspace: boolean;
  /** `arrows` takes the chips out of the Tab order. */
  declare tagNavigation: 'tab' | 'arrows';
  declare openOnFocus: 'off' | 'keyboard' | 'any';
  declare lockBodyScroll: boolean;
  /** How a multiple value is submitted with a form. */
  declare serialization: 'repeated' | 'brackets' | 'delimited' | 'json';
  declare delimiter: string;
  /** `invalid` lets the user go over `max-selected` and reports it. */
  declare maxBehavior: 'block' | 'invalid';
  /** Messages from a server; cleared when the value changes. */
  declare externalErrors: readonly string[];
  declare keepExternalErrors: boolean;
  declare pageLoader: WarSelectPageLoader | undefined;
  declare showEndOfList: boolean;
  /** Says how many of the total have been loaded. */
  declare showTotal: boolean;
  declare protected loadingMore: boolean;
  declare protected armed: unknown;

  private pageNumber = 1;
  private more = false;
  private total: number | undefined;
  private paging: AbortController | undefined;
  private pointerDown = false;
  private returning = false;
  private locking = false;

  constructor() {
    super();
    Object.assign(this, {
      closedArrowBehavior: 'open',
      enterBehavior: 'toggle',
      closeOnSelect: false,
      editLastOnBackspace: false,
      keepTagsOnBackspace: false,
      confirmBackspace: false,
      tagNavigation: 'tab',
      openOnFocus: 'off',
      lockBodyScroll: false,
      serialization: 'repeated',
      delimiter: ',',
      maxBehavior: 'block',
      externalErrors: [],
      keepExternalErrors: false,
      showEndOfList: false,
      showTotal: false,
      loadingMore: false,
      armed: undefined,
    });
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

  private warmTimer: ReturnType<typeof setTimeout> | undefined;

  /** Starts the first load ahead of opening, once. */
  private warm(delay: number): void {
    if (!this.loader || this.shown || this.loaded !== undefined) return;
    if (this.pending || this.warmed) return;
    clearTimeout(this.warmTimer);
    this.warmTimer = setTimeout(() => {
      if (this.shown || this.pending) return;
      this.warmed = true;
      this.load(this.appliedQuery);
    }, delay);
  }

  private maybeOpen(event: FocusEvent): void {
    const from = event.relatedTarget as Node | null;
    // Focus moving inside the control, or coming back after closing.
    if (from && (this.contains(from) || this.renderRoot.contains(from))) return;
    if (this.openOnFocus === 'off' || this.returning || this.shown) return;
    if (this.pointerDown) return;
    this.show();
  }

  protected override focusTrigger(): void {
    this.returning = true;
    const rule = this.returnFocus;
    if (this.shown || rule === true) super.focusTrigger();
    else if (typeof rule === 'function')
      (rule(this.closeReason) ?? undefined)?.focus();
    else if (rule) rule.focus();
    this.returning = false;
  }

  protected override choose(
    index: number,
    source: 'pointer' | 'keyboard',
    event?: MouseEvent | KeyboardEvent,
  ): void {
    const item = this.view[index];
    const enter =
      event instanceof KeyboardEvent && event.key === 'Enter' && this.multiple;
    if (enter && this.enterBehavior === 'close') {
      this.hide('select');
      this.focusTrigger();
      return;
    }
    super.choose(index, source, event);
    if (
      this.multiple &&
      item &&
      this.isOption(item) &&
      !item.disabled &&
      !this.confirmSelection &&
      (this.closeOnSelect || (enter && this.enterBehavior === 'toggle-close'))
    ) {
      this.hide('select');
      this.focusTrigger();
    }
  }

  /** Moves the value to the neighbouring enabled option. */
  private step(direction: 1 | -1): void {
    this.computeView();
    const at = this.view.findIndex((item) =>
      this.isSame(item.value, this.getValue()),
    );
    const from = at < 0 && direction < 0 ? this.view.length : at;
    const next = this.view[this.next(from, direction)];
    if (next && this.isOption(next) && !next.disabled)
      if (!this.isSame(next.value, this.getValue()))
        this.commit(next.value, 'select', 'keyboard');
  }

  protected override groupKey(event: KeyboardEvent): boolean {
    if (this.pageLoader && event.key === 'ArrowDown')
      if (this.next(this.active, 1, false) === this.active)
        void this.loadMore();
    if (this.pageLoader && event.key === 'End') void this.loadMore();
    return super.groupKey(event);
  }

  protected override closedKey(event: KeyboardEvent): boolean {
    const { key } = event;
    if (key !== 'ArrowDown' && key !== 'ArrowUp') return false;
    if (event.altKey || this.closedArrowBehavior === 'open') return false;
    if (this.closedArrowBehavior === 'step' && !this.multiple)
      this.step(key === 'ArrowDown' ? 1 : -1);
    return true;
  }

  protected override multipleKey(
    event: KeyboardEvent,
    inSearch: boolean,
  ): boolean {
    const idle = !inSearch || !this.typedQuery;
    if (event.key !== 'Backspace' || !idle || event.ctrlKey || event.metaKey) {
      this.armed = undefined;
      return super.multipleKey(event, inSearch);
    }
    if (this.keepTagsOnBackspace) return true;
    const last = this.removable(this.working).at(-1);
    if (last === undefined) return true;
    if (this.confirmBackspace && !this.equal(this.armed, last)) {
      this.armed = last;
      this.announcement = this.text(
        'confirmRemove',
        this.itemOf(last)?.label ?? str(last),
      );
      return true;
    }
    this.armed = undefined;
    const handled = super.multipleKey(event, inSearch);
    if (this.editLastOnBackspace && inSearch && handled) {
      event.preventDefault();
      this.setQuery(this.itemOf(last)?.label ?? str(last));
    }
    return handled;
  }

  protected override removed(
    value: unknown,
    method: 'chip' | 'backspace' | 'api',
  ): void {
    super.removed(value, method);
    if (method === 'backspace')
      this.announcement = this.text(
        'removedValue',
        this.itemOf(value)?.label ?? str(value),
      );
  }

  /* Forms */

  protected override submission(disabled: boolean) {
    if (disabled || !this.multiple || this.serialization === 'repeated')
      return super.submission(disabled);
    const values = this.list.map((value) => this.formText(value));
    const data = new FormData();
    if (this.serialization === 'brackets')
      for (const value of values) data.append(`${this.name}[]`, value);
    else if (this.serialization === 'json')
      data.append(this.name, JSON.stringify(values));
    else
      data.append(
        this.name,
        values
          .map((value) =>
            value
              .replaceAll('\\', '\\\\')
              .replaceAll(this.delimiter, `\\${this.delimiter}`),
          )
          .join(this.delimiter),
      );
    return data;
  }

  private get over(): boolean {
    return (
      this.multiple &&
      this.maxSelected > 0 &&
      this.list.length > this.maxSelected
    );
  }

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

  override disconnectedCallback(): void {
    if (this.locking) lockScroll((this.locking = false));
    this.paging?.abort();
    super.disconnectedCallback();
  }
}
