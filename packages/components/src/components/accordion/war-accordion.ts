import { html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { accordionStyles } from './accordion-styles.js';
import { WarAccordionItem } from './war-accordion-item.js';

export type WarAccordionExpandMode = 'single' | 'multiple';
export type WarAccordionOverflowPolicy =
  'close-oldest' | 'close-newest' | 'block';
export type WarAccordionModeChangeStrategy =
  'keep-first' | 'keep-last-opened' | 'keep-focused' | 'collapse-all';
export type WarAccordionSource = 'user' | 'api' | 'mode-change';
export type WarAccordionData = Readonly<Record<string, unknown>>;

export interface WarAccordionChangeDetail {
  value: string;
  index: number;
  expanded: boolean;
  source: WarAccordionSource;
}
export interface WarAccordionExpandedDetail extends WarAccordionChangeDetail {
  /** Expanded values in document order. */
  values: string[];
}
export interface WarAccordionResult {
  status: 'opened' | 'closed' | 'unchanged' | 'blocked' | 'not-found';
}
export interface WarAccordionMethodOptions {
  focus?: boolean;
  scrollIntoView?: boolean;
}

let generated = 0;
const text = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';

/**
 * A group of expandable sections.
 *
 * The tag is `war-accordion-list` because `war-accordion` is the disclosure
 * panel group of `war-collapse`.
 *
 * @tag war-accordion-list
 *
 * @slot - `war-accordion-item` elements.
 * @slot empty - Shown while there are no items.
 * @fires war-expanded-change - Requested or applied expanded values after one action.
 * @fires war-before-expand - Cancelable, before an item opens.
 * @fires war-before-collapse - Cancelable, before an item closes.
 * @fires war-item-expand - An item opened.
 * @fires war-item-collapse - An item closed.
 * @fires war-items-change - A new `items` array was set.
 */
export class WarAccordion extends WarElement {
  static override properties = {
    expandMode: { type: String, attribute: 'expand-mode' },
    collapsible: {
      converter: (value: string | null) => value !== 'false',
    },
    expanded: { type: Array },
    defaultExpanded: { type: Array, attribute: 'default-expanded' },
    maxExpanded: { type: Number, attribute: 'max-expanded' },
    overflowPolicy: { type: String, attribute: 'overflow-policy' },
    modeChangeStrategy: { type: String, attribute: 'mode-change-strategy' },
    items: { type: Array },
    headerField: { type: String, attribute: 'header-field' },
    subtitleField: { type: String, attribute: 'subtitle-field' },
    contentField: { type: String, attribute: 'content-field' },
    footerField: { type: String, attribute: 'footer-field' },
    expandedField: { type: String, attribute: 'expanded-field' },
    emptyText: { type: String, attribute: 'empty-text' },
    variant: { type: String, reflect: true },
    density: { type: String, reflect: true },
    elevation: { type: String, reflect: true },
    unstyled: { type: Boolean, reflect: true },
    duration: { type: Number },
    collapseDuration: { type: Number, attribute: 'collapse-duration' },
    easing: { type: String },
    fade: { type: Boolean },
    count: { state: true },
  };
  static override styles = [WarElement.styles, accordionStyles];

  /** `single` closes the open item when another one opens. */
  declare expandMode: WarAccordionExpandMode;
  /** `collapsible="false"` keeps at least one item open. */
  declare collapsible: boolean;
  /** Controlled state: when set, only this array changes what is open. */
  declare expanded?: string[];
  /** Values opened on first render. */
  declare defaultExpanded: string[];
  /** Maximum open items in multiple mode; 0 means no limit. */
  declare maxExpanded: number;
  declare overflowPolicy: WarAccordionOverflowPolicy;
  declare modeChangeStrategy: WarAccordionModeChangeStrategy;
  /** Data-driven items, rendered after the markup items. */
  declare items?: ReadonlyArray<WarAccordionData | null>;
  declare headerField: string;
  declare subtitleField: string;
  declare contentField: string;
  declare footerField: string;
  declare expandedField: string;
  /** Message shown while there are no items. */
  declare emptyText: string;
  /** `bordered`, `separated`, `flush` or `ghost`; unset keeps the default rules. */
  declare variant: string;
  declare density: 'compact' | 'comfortable' | 'spacious' | '';
  /** Shadow level `1` to `3`. */
  declare elevation: string;
  /** Removes borders and padding so you can style the parts yourself. */
  declare unstyled: boolean;
  /** Open transition in ms; 0 turns animation off. */
  declare duration: number;
  /** Close transition in ms when it differs from `duration`. */
  declare collapseDuration?: number;
  declare easing: string;
  /** Fades the panel in and out while it changes height. */
  declare fade: boolean;
  declare protected count: number;

  /** Opened values, oldest first. */
  #order: string[] = [];
  readonly #seen = new WeakSet<WarAccordionItem>();

  constructor() {
    super();
    this.expandMode = 'single';
    this.collapsible = true;
    this.defaultExpanded = [];
    this.maxExpanded = 0;
    this.overflowPolicy = 'close-oldest';
    this.modeChangeStrategy = 'keep-first';
    this.headerField = 'header';
    this.subtitleField = 'subtitle';
    this.contentField = 'content';
    this.footerField = 'footer';
    this.expandedField = 'expanded';
    this.emptyText = 'No items';
    this.variant = '';
    this.density = '';
    this.elevation = '';
    this.unstyled = false;
    this.duration = 200;
    this.easing = 'ease';
    this.fade = false;
    this.count = 0;
    this.addEventListener('keydown', this.#navigate);
    this.addEventListener('war-accordion-item-toggle', (event) => {
      const item = event.composedPath()[0] as WarAccordionItem;
      if (!this.getItems().includes(item)) return;
      event.preventDefault();
      event.stopPropagation();
      this.#request(item, !item.expanded, 'user');
    });
  }

  /** Arrow keys, Home and End move between the headers of this accordion. */
  #navigate = (event: KeyboardEvent): void => {
    const path = event.composedPath();
    const from = path[0];
    if (!(from instanceof HTMLButtonElement)) return;
    if (from.getAttribute('part') !== 'trigger') return;
    const items = this.getItems().filter(
      (item) => !item.disabled && !item.hidden,
    );
    const index = items.findIndex((item) => path.includes(item));
    if (index < 0 || event.defaultPrevented) return;
    const next = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    items[next]!.focus();
  };

  /** Items of this accordion, markup items first. */
  getItems(): WarAccordionItem[] {
    return [
      ...this.querySelectorAll<WarAccordionItem>(':scope > war-accordion-item'),
      ...(this.renderRoot?.querySelectorAll<WarAccordionItem>(
        'war-accordion-item',
      ) ?? []),
    ];
  }

  isEmpty(): boolean {
    return this.getItems().length === 0;
  }

  isExpanded(value: string): boolean {
    return this.#find(value)?.expanded ?? false;
  }

  /** Expanded values in document order. */
  getExpanded(): string[] {
    return this.getItems()
      .filter((item) => item.expanded)
      .map((item) => item.value);
  }

  open(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#method(value, true, options);
  }

  close(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#method(value, false, options);
  }

  toggle(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#method(value, !this.isExpanded(value), options);
  }

  /** Opens every enabled item. Does nothing in single mode. */
  expandAll(options: { includeDisabled?: boolean } = {}): void {
    if (this.expandMode !== 'multiple') return;
    for (const item of this.getItems())
      if (!item.disabled || options.includeDisabled)
        this.#request(item, true, 'api');
  }

  /** Closes every enabled item, keeping one open when not collapsible. */
  collapseAll(options: { includeDisabled?: boolean } = {}): void {
    for (const item of this.getItems())
      if (!item.disabled || options.includeDisabled)
        this.#request(item, false, 'api');
  }

  #find(value: string): WarAccordionItem | undefined {
    return this.getItems().find((item) => item.value === value);
  }

  #method(
    value: string,
    open: boolean,
    options: WarAccordionMethodOptions,
  ): WarAccordionResult {
    const item = this.#find(value);
    if (!item) return { status: 'not-found' };
    const result = this.#request(item, open, 'api');
    void item.updateComplete.then(() => {
      if (options.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
      if (options.focus) item.focus();
    });
    return result;
  }

  #request(
    item: WarAccordionItem,
    open: boolean,
    source: WarAccordionSource,
  ): WarAccordionResult {
    if (item.expanded === open) return { status: 'unchanged' };
    const current = this.getExpanded();
    const blocked: WarAccordionResult = { status: 'blocked' };
    let next: string[];
    if (open) {
      next =
        this.expandMode === 'multiple'
          ? [...current, item.value]
          : [item.value];
      const max = this.maxExpanded;
      if (this.expandMode === 'multiple' && max > 0 && current.length >= max) {
        if (this.overflowPolicy === 'block') return blocked;
        const oldest = this.#order.filter((value) => current.includes(value));
        const kept =
          this.overflowPolicy === 'close-newest'
            ? oldest.slice(0, max - 1)
            : oldest.slice(oldest.length - max + 1);
        next = [...kept, item.value];
      }
    } else {
      next = current.filter((value) => value !== item.value);
      if (!this.collapsible && next.length === 0) return blocked;
    }
    const detail: WarAccordionChangeDetail = {
      value: item.value,
      index: this.getItems().indexOf(item),
      expanded: open,
      source,
    };
    if (
      !this.emit(open ? 'before-expand' : 'before-collapse', detail, {
        cancelable: true,
      })
    )
      return blocked;
    const values = this.getItems()
      .filter((other) => next.includes(other.value))
      .map((other) => other.value);
    if (!this.expanded) this.#apply(next, source);
    this.emit<WarAccordionExpandedDetail>('expanded-change', {
      ...detail,
      values,
    });
    return { status: open ? 'opened' : 'closed' };
  }

  #apply(values: readonly string[], source: WarAccordionSource): void {
    const items = this.getItems();
    items.forEach((item, index) => {
      const open = values.includes(item.value);
      if (item.expanded === open) return;
      item.expanded = open;
      this.emit<WarAccordionChangeDetail>(
        open ? 'item-expand' : 'item-collapse',
        { value: item.value, index, expanded: open, source },
      );
    });
    this.#remember();
    this.#lock();
  }

  #remember(): void {
    const open = this.getExpanded();
    this.#order = [
      ...this.#order.filter((value) => open.includes(value)),
      ...open.filter((value) => !this.#order.includes(value)),
    ];
  }

  #lock(): void {
    const open = this.getExpanded();
    for (const item of this.getItems())
      item.locked = !this.collapsible && item.expanded && open.length === 1;
  }

  /** Gives new items a value and their initial state, then enforces the mode. */
  #sync = (): void => {
    const items = this.getItems();
    this.count = items.length;
    for (const item of items) {
      item.value ||= `war-accordion-${++generated}`;
      if (this.#seen.has(item)) continue;
      this.#seen.add(item);
      if (item.defaultOpen || this.defaultExpanded.includes(item.value))
        item.expanded = true;
    }
    if (this.expanded) {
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
    this.#remember();
    this.#lock();
  };

  #reconcileMode(): void {
    const open = this.getExpanded();
    if (open.length < 2) return;
    const focused = this.getItems().find((item) =>
      item.matches(':focus-within'),
    )?.value;
    const keep = {
      'keep-first': open[0],
      'keep-last-opened': this.#order.at(-1),
      'keep-focused': focused ?? open[0],
      'collapse-all': this.collapsible ? undefined : open[0],
    }[this.modeChangeStrategy];
    this.#apply(keep ? [keep] : [], 'mode-change');
  }

  #motion(): void {
    const set = (name: string, value: string | undefined): void => {
      if (value === undefined) this.style.removeProperty(name);
      else this.style.setProperty(name, value);
    };
    set(
      '--war-accordion-duration',
      `${this.collapseDuration ?? this.duration}ms`,
    );
    set('--war-accordion-expand-duration', `${this.duration}ms`);
    set('--war-accordion-easing', this.easing);
    set('--war-accordion-closed-opacity', this.fade ? '0' : undefined);
  }

  protected override updated(changed: PropertyValues): void {
    this.#motion();
    if (
      changed.get('expandMode') === 'multiple' &&
      this.expandMode === 'single' &&
      !this.expanded
    )
      this.#reconcileMode();
    if (changed.has('items') && this.items)
      this.emit('items-change', { items: this.items });
    this.#sync();
  }

  override render() {
    const data = (this.items ?? []).filter(
      (entry): entry is WarAccordionData => !!entry,
    );
    return html`<slot @slotchange=${this.#sync}></slot> ${repeat(
        data,
        (entry, index) => text(entry.value) || index,
        (entry, index) =>
          html`<war-accordion-item
            value=${text(entry.value) || `item-${index}`}
            .header=${text(entry[this.headerField])}
            .subtitle=${text(entry[this.subtitleField])}
            .content=${text(entry[this.contentField])}
            .footer=${text(entry[this.footerField])}
            .defaultOpen=${entry[this.expandedField] === true}
          ></war-accordion-item>`,
      )}
      ${
        this.count === 0
          ? html`<div class="empty">
              <slot name="empty">${this.emptyText}</slot>
            </div>`
          : nothing
      }`;
  }
}

void WarAccordionItem;
defineWarElement('accordion-list', WarAccordion);
