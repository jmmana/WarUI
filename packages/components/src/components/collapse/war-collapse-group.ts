import { css, html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { collapseGroupRequests } from './group-control.js';
import { WarCollapse, type WarCollapseToggleDetail } from './war-collapse.js';

export type WarCollapseGroupMode = 'single' | 'multiple';
export type WarCollapseGroupVariant =
  'bordered' | 'separated' | 'flush' | 'card';
export interface WarCollapseGroupItem {
  key: string;
  label: string;
  content: string;
  disabled?: boolean;
  defaultOpen?: boolean;
}
export interface WarCollapseGroupChangeDetail {
  value: readonly string[];
  previous: readonly string[];
  source: 'property' | 'panel' | 'bulk' | 'search' | 'steps' | 'items';
}
export interface WarCollapseGroupOrderDetail {
  order: readonly string[];
  key: string;
}
export type WarCollapseGroupMatcher = (text: string, query: string) => boolean;

interface Panel {
  key: string;
  element: WarCollapse;
}

const same = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((key, index) => key === b[index]);

const fold = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * Coordinates direct disclosure panels and optionally renders panels from data.
 * @tag war-accordion
 * @slot - Direct war-collapse panels.
 * @csspart group - Panel container.
 * @csspart controls - Search and step controls.
 * @fires {CustomEvent<WarCollapseGroupChangeDetail>} war-accordion-change - The committed open keys changed.
 * @fires {CustomEvent<WarCollapseGroupOrderDetail>} war-accordion-reorder - User or application reordered a panel.
 * @fires {CustomEvent<{key: string}>} war-accordion-remove - A panel was removed.
 */
export class WarCollapseGroup extends WarElement {
  static override properties = {
    mode: { type: String, reflect: true },
    maxOpen: { type: Number, attribute: 'max-open' },
    collapsible: { type: Boolean, reflect: true },
    value: { attribute: false, noAccessor: true },
    variant: { type: String, reflect: true },
    ghost: { type: Boolean, reflect: true },
    items: { attribute: false },
    reorderable: { type: Boolean },
    removable: { type: Boolean },
    searchable: { type: Boolean },
    search: { type: String },
    matcher: { attribute: false },
    steps: { type: Boolean },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      [part='group'],
      .items {
        display: grid;
        gap: var(--war-space-sm, 0.5rem);
      }
      [part='controls'],
      .actions {
        display: flex;
        gap: var(--war-space-xs, 0.25rem);
        flex-wrap: wrap;
        align-items: center;
      }
      [part='controls'] {
        margin-block-end: var(--war-space-sm, 0.5rem);
      }
      .item {
        min-inline-size: 0;
      }
      .item[hidden] {
        display: none;
      }
      :host([variant='bordered']) [part='group'],
      :host([variant='card']) .item,
      :host([variant='card']) ::slotted(war-collapse) {
        border: 1px solid var(--war-color-border, currentColor);
        border-radius: var(--war-radius-md, 0.25rem);
        padding: var(--war-space-xs, 0.25rem);
      }
      :host([variant='flush']) [part='group'],
      :host([variant='flush']) .items {
        gap: 0;
      }
      :host([ghost]) [part='group'],
      :host([ghost]) .item,
      :host([ghost]) ::slotted(war-collapse) {
        border-color: transparent;
      }
      :host([ghost]) war-collapse,
      :host([ghost]) ::slotted(war-collapse),
      :host([variant='flush']) war-collapse,
      :host([variant='flush']) ::slotted(war-collapse) {
        --war-collapse-trigger-border: 0;
        --war-collapse-trigger-background: transparent;
      }
      @media (forced-colors: active) {
        mark {
          forced-color-adjust: none;
          color: HighlightText;
          background: Highlight;
        }
      }
    `,
  ];

  /** Default single-open behavior. Steps always use single mode. */
  declare mode: WarCollapseGroupMode;
  /** Optional positive integer cap in multiple mode. */
  declare maxOpen: number | undefined;
  /** Allow single mode to settle with no panel open. */
  declare collapsible: boolean;
  declare variant: WarCollapseGroupVariant;
  declare ghost: boolean;
  /** Keyed data items. Direct authored panels may also be slotted. */
  declare items: readonly WarCollapseGroupItem[];
  declare reorderable: boolean;
  declare removable: boolean;
  declare searchable: boolean;
  declare search: string;
  declare matcher: WarCollapseGroupMatcher | undefined;
  declare steps: boolean;

  private committed: readonly string[] = Object.freeze([]);
  private pending?: readonly string[];
  private managed = new Set<WarCollapse>();
  private readonly generatedKeys = new WeakMap<WarCollapse, string>();
  private nextKey = 0;
  private observer?: MutationObserver;
  private searchBase?: readonly string[];
  private readonly hiddenBeforeSearch = new Map<
    WarCollapse,
    HTMLElement['hidden']
  >();
  private stepLimit = 0;
  private dragKey?: string;
  private readonly removing = new Set<string>();

  constructor() {
    super();
    this.mode = 'single';
    this.collapsible = false;
    this.variant = 'separated';
    this.ghost = false;
    this.items = [];
    this.reorderable = false;
    this.removable = false;
    this.searchable = false;
    this.search = '';
    this.steps = false;
  }

  /** Committed open keys in panel order. Assign an array to request a new selection. */
  get value(): readonly string[] {
    return this.committed;
  }

  set value(value: readonly string[]) {
    if (!Array.isArray(value)) return;
    this.pending = value.filter((key) => typeof key === 'string');
    this.requestUpdate();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.observer = new MutationObserver((records) => {
      if (
        records.some((record) =>
          record.type === 'childList'
            ? record.target === this ||
              (record.target instanceof WarCollapse &&
                record.target.parentNode === this)
            : record.target.parentNode === this,
        )
      )
        this.requestUpdate();
    });
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'open', 'data-key', 'id', 'label'],
    });
    this.addEventListener('keydown', this.moveFocus);
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    this.removeEventListener('keydown', this.moveFocus);
    for (const panel of this.managed) collapseGroupRequests.delete(panel);
    this.managed.clear();
    this.restoreSearch();
    super.disconnectedCallback();
  }

  private get data(): readonly WarCollapseGroupItem[] {
    if (!Array.isArray(this.items)) return [];
    const seen = new Set<string>();
    const items: readonly WarCollapseGroupItem[] = this.items;
    return items.filter((item) => {
      if (
        !item ||
        typeof item.key !== 'string' ||
        !item.key.trim() ||
        typeof item.label !== 'string' ||
        typeof item.content !== 'string' ||
        seen.has(item.key)
      )
        return false;
      seen.add(item.key);
      return true;
    });
  }

  private get panels(): Panel[] {
    const generated = this.shadowRoot?.querySelectorAll<WarCollapse>(
      '.item > war-collapse',
    );
    const authored = Array.from(this.children).filter(
      (child): child is WarCollapse => child instanceof WarCollapse,
    );
    const seen = new Set<string>();
    return [...(generated ?? []), ...authored].map((element) => {
      const authoredKey = element.dataset.key || element.id;
      let key =
        authoredKey && !seen.has(authoredKey)
          ? authoredKey
          : this.generatedKeys.get(element);
      if (!key || seen.has(key)) {
        do {
          key = `panel-${++this.nextKey}`;
        } while (seen.has(key));
        this.generatedKeys.set(element, key);
      }
      seen.add(key);
      return { key, element };
    });
  }

  private get single(): boolean {
    return this.steps || this.mode !== 'multiple';
  }

  private get limit(): number {
    if (this.single) return 1;
    return typeof this.maxOpen === 'number' &&
      Number.isFinite(this.maxOpen) &&
      this.maxOpen >= 1
      ? Math.floor(this.maxOpen)
      : Infinity;
  }

  private get query(): string {
    return this.searchable && typeof this.search === 'string'
      ? this.search.trim()
      : '';
  }

  private isAvailable(panel: Panel, index: number): boolean {
    return (
      !panel.element.disabled &&
      !panel.element.hidden &&
      (!this.steps || index <= this.stepLimit)
    );
  }

  private selectKeys(keys: readonly string[], panels: Panel[]): string[] {
    const retained = panels
      .filter(({ element }) => element.disabled && element.open)
      .map(({ key }) => key);
    const requested = new Set(retained);
    for (const key of keys) {
      const index = panels.findIndex((panel) => panel.key === key);
      if (index < 0 || !this.isAvailable(panels[index]!, index)) continue;
      if (requested.size >= this.limit) break;
      requested.add(key);
    }
    if (
      !requested.size &&
      this.limit === 1 &&
      (!this.collapsible || this.steps)
    ) {
      const first = panels.find((panel, index) =>
        this.isAvailable(panel, index),
      );
      if (first) requested.add(first.key);
    }
    return panels.filter(({ key }) => requested.has(key)).map(({ key }) => key);
  }

  private apply(
    keys: readonly string[],
    source: WarCollapseGroupChangeDetail['source'],
    panels = this.panels,
  ): void {
    const next = this.selectKeys(keys, panels);
    const open = new Set(next);
    for (const { element, key } of panels) {
      if (element.open !== open.has(key)) element.open = open.has(key);
    }
    const previous = this.committed;
    if (same(next, previous)) return;
    this.committed = Object.freeze(next);
    if (this.hasUpdated)
      this.emit('accordion-change', {
        value: this.committed,
        previous,
        source,
      });
    this.requestUpdate();
  }

  private select(
    panel: WarCollapse,
    { open }: WarCollapseToggleDetail,
  ): boolean {
    const panels = this.panels;
    const index = panels.findIndex(({ element }) => element === panel);
    const entry = panels[index];
    if (!entry || !this.isAvailable(entry, index)) return false;
    const current = this.committed;
    if (!open && this.single && (!this.collapsible || this.steps)) return false;
    if (open && !this.single && current.length >= this.limit) return false;
    const keys = open
      ? this.limit === 1
        ? [entry.key]
        : [...current, entry.key]
      : current.filter((key) => key !== entry.key);
    this.apply(keys, 'panel', panels);
    return panel.open === open;
  }

  private matchesText(text: string): boolean {
    const matcher = this.matcher;
    return typeof matcher === 'function'
      ? matcher(text, this.query)
      : fold(text).includes(fold(this.query));
  }

  private restoreSearch(): void {
    for (const [element, hidden] of this.hiddenBeforeSearch)
      element.hidden = hidden;
    this.hiddenBeforeSearch.clear();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (this.mode !== 'multiple' && this.mode !== 'single')
      this.mode = 'single';
    if (!['bordered', 'separated', 'flush', 'card'].includes(this.variant))
      this.variant = 'separated';
    if (changed.has('steps')) this.stepLimit = 0;
  }

  protected override updated(changed: PropertyValues<this>): void {
    const panels = this.panels;
    if (this.steps) {
      const first = panels.findIndex(
        ({ element }) => !element.disabled && !element.hidden,
      );
      this.stepLimit = Math.max(this.stepLimit, first);
    }
    const live = new Set(panels.map(({ element }) => element));
    for (const element of this.managed) {
      if (!live.has(element)) {
        collapseGroupRequests.delete(element);
        const hidden = this.hiddenBeforeSearch.get(element);
        if (hidden !== undefined) element.hidden = hidden;
        this.hiddenBeforeSearch.delete(element);
      }
    }
    for (const element of live)
      collapseGroupRequests.set(element, (detail) =>
        this.select(element, detail),
      );
    this.managed = live;
    const pending = this.pending;
    this.pending = undefined;
    if (this.query) {
      this.searchBase ??= pending ?? this.committed;
      for (const { element } of panels) {
        if (!this.hiddenBeforeSearch.has(element))
          this.hiddenBeforeSearch.set(element, element.hidden);
        element.hidden =
          this.hiddenBeforeSearch.get(element) === true ||
          !this.matchesText(`${element.label} ${element.textContent ?? ''}`);
      }
      const selectMatches =
        changed.has('search') ||
        changed.has('matcher') ||
        changed.has('items') ||
        changed.has('searchable');
      this.apply(
        pending ??
          (selectMatches ? panels.map(({ key }) => key) : this.committed),
        'search',
        panels,
      );
      return;
    }
    if (this.searchBase) {
      this.restoreSearch();
      this.apply(pending ?? this.searchBase, 'search', panels);
      this.searchBase = undefined;
      return;
    }
    // Read child state first. This includes markup/defaults for new panels and
    // property changes on authored panels without waiting for child animations.
    const childKeys = panels
      .filter(({ element }) => element.open ?? element.defaultOpen)
      .map(({ key }) => key);
    this.apply(
      pending ?? childKeys,
      pending ? 'property' : changed.has('items') ? 'items' : 'panel',
      panels,
    );
  }

  /** Open all eligible panels up to the mode and configured limit. */
  expandAll(): void {
    this.apply(
      this.panels.map(({ key }) => key),
      'bulk',
    );
  }

  /** Close open panels when allowed, keeping the required selection. */
  collapseAll(): void {
    this.apply(
      this.single && (!this.collapsible || this.steps) ? this.committed : [],
      'bulk',
    );
  }

  /** Unlock and select the next enabled step. */
  next(): boolean {
    if (!this.steps) return false;
    const panels = this.panels;
    const index = panels.findIndex(({ key }) => key === this.committed[0]);
    const next = panels.findIndex(
      ({ element }, position) =>
        position > index && !element.disabled && !element.hidden,
    );
    if (index < 0 || next < 0) return false;
    this.stepLimit = Math.max(this.stepLimit, next);
    this.apply([panels[next]!.key], 'steps', panels);
    return this.committed[0] === panels[next]!.key;
  }

  /** Lock later steps again and return to the first eligible panel. */
  resetSteps(): void {
    this.stepLimit = 0;
    if (this.steps) this.apply([], 'steps');
  }

  private readonly moveFocus = (event: KeyboardEvent): void => {
    if (
      !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const buttons = this.panels.flatMap((panel, index) =>
      this.isAvailable(panel, index) && panel.element.triggerButton
        ? [panel.element.triggerButton]
        : [],
    );
    const origin = event.composedPath()[0];
    const index = buttons.findIndex((button) => button === origin);
    if (index < 0) return;
    event.preventDefault();
    const target =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? buttons.length - 1
          : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) %
            buttons.length;
    buttons[target]?.focus();
  };

  /** Move an item to another panel's position. Data and authored panels move within their own section. */
  movePanel(key: string, targetKey: string): boolean {
    if (!this.reorderable || key === targetKey) return false;
    const panels = this.panels;
    const from = panels.findIndex((panel) => panel.key === key);
    const to = panels.findIndex((panel) => panel.key === targetKey);
    const moving = panels[from]?.element;
    const target = panels[to]?.element;
    if (
      !moving ||
      !target ||
      (moving.parentNode === this) !== (target.parentNode === this)
    )
      return false;
    const order = panels.map((panel) => panel.key);
    order.splice(from, 1);
    order.splice(to, 0, key);
    if (moving.parentNode === this)
      this.insertBefore(moving, from < to ? target.nextSibling : target);
    else {
      const items = [...this.data];
      const [item] = items.splice(from, 1);
      if (!item) return false;
      items.splice(to, 0, item);
      this.items = items;
    }
    this.emit('accordion-reorder', { order, key });
    return true;
  }

  /** Remove a panel and retain the rest of the selection. */
  async removePanel(key: string): Promise<boolean> {
    const panel = this.panels.find((entry) => entry.key === key);
    if (
      !this.removable ||
      !panel ||
      panel.element.disabled ||
      this.removing.has(key)
    )
      return false;
    this.removing.add(key);
    const node =
      panel.element.parentNode === this
        ? panel.element
        : panel.element.parentElement;
    const reduce = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    try {
      if (node?.animate && !reduce) {
        const motion = node.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 140,
        });
        await motion.finished;
      }
    } catch {
      return false;
    } finally {
      this.removing.delete(key);
    }
    if (
      !this.isConnected ||
      !this.panels.some(({ element }) => element === panel.element)
    )
      return false;
    const index = this.panels.findIndex(
      ({ element }) => element === panel.element,
    );
    const alternatives = this.panels.filter(
      ({ element }, position) =>
        element !== panel.element &&
        this.isAvailable(this.panels[position]!, position),
    );
    const replacement =
      alternatives.find((entry) => this.panels.indexOf(entry) > index) ??
      alternatives.at(-1);
    if (
      node?.matches(':focus-within') ||
      (this.ownerDocument.activeElement &&
        node?.contains(this.ownerDocument.activeElement))
    ) {
      replacement?.element.triggerButton?.focus();
    }
    if (panel.element.parentNode === this) panel.element.remove();
    else this.items = this.data.filter((item) => item.key !== key);
    await this.updateComplete;
    this.emit('accordion-remove', { key });
    return true;
  }

  private highlighted(text: string) {
    const query = this.query;
    // The default matcher folds accents; map each folded character back to the
    // source range so original text stays intact in the mark.
    if (!query || this.matcher) return text;
    const needle = fold(query);
    const normal = fold(text);
    const start = normal.indexOf(needle);
    if (start < 0 || !needle) return text;
    const offsets: number[] = [];
    let offset = 0;
    for (const char of text) {
      for (let i = 0; i < fold(char).length; i++) offsets.push(offset);
      offset += char.length;
    }
    const begin = offsets[start] ?? 0;
    const end = offsets[start + needle.length] ?? text.length;
    return html`${text.slice(0, begin)}<mark>${text.slice(begin, end)}</mark>${text.slice(end)}`;
  }

  protected override render() {
    const data = this.data;
    return html`
      ${
        this.searchable || this.steps
          ? html`
              <div part="controls">
                ${
                  this.searchable
                    ? html`
                        <label
                          >Search panels
                          <input
                            type="search"
                            .value=${typeof this.search === 'string' ? this.search : ''}
                            @input=${(event: Event) => {
                              this.search = (
                                event.currentTarget as HTMLInputElement
                              ).value;
                            }}
                          />
                        </label>
                      `
                    : nothing
                }
                ${
                  this.steps
                    ? html`
                        <button type="button" @click=${() => this.next()}>
                          Next step
                        </button>
                        <button type="button" @click=${() => this.resetSteps()}>
                          Reset steps
                        </button>
                      `
                    : nothing
                }
              </div>
            `
          : nothing
      }
      <div part="group">
        ${
          data.length
            ? html`<div class="items">
                ${repeat(
                  data,
                  (item) => item.key,
                  (item, index) => html`
                    <div
                      class="item"
                      data-key=${item.key}
                      @dragover=${(event: DragEvent) => {
                        if (this.dragKey) event.preventDefault();
                      }}
                      @drop=${(event: DragEvent) => {
                        if (!this.dragKey) return;
                        event.preventDefault();
                        this.movePanel(this.dragKey, item.key);
                        this.dragKey = undefined;
                      }}
                    >
                      <war-collapse
                        data-key=${item.key}
                        .label=${item.label}
                        .defaultOpen=${item.defaultOpen === true}
                        .disabled=${item.disabled === true}
                      >
                        <p>${this.highlighted(item.content)}</p>
                      </war-collapse>
                      ${
                        this.reorderable || this.removable
                          ? html`
                              <div class="actions">
                                ${
                                  this.reorderable
                                    ? html`
                                        <button
                                          type="button"
                                          draggable="true"
                                          aria-label=${`Move ${item.label} up`}
                                          ?disabled=${index === 0}
                                          @dragstart=${(event: DragEvent) => {
                                            this.dragKey = item.key;
                                            event.dataTransfer?.setData(
                                              'text/plain',
                                              item.key,
                                            );
                                          }}
                                          @dragend=${() => {
                                            this.dragKey = undefined;
                                          }}
                                          @click=${() => {
                                            if (index > 0)
                                              this.movePanel(
                                                item.key,
                                                data[index - 1]!.key,
                                              );
                                          }}
                                        >
                                          Move up
                                        </button>
                                        <button
                                          type="button"
                                          draggable="true"
                                          aria-label=${`Move ${item.label} down`}
                                          ?disabled=${index === data.length - 1}
                                          @dragstart=${(event: DragEvent) => {
                                            this.dragKey = item.key;
                                            event.dataTransfer?.setData(
                                              'text/plain',
                                              item.key,
                                            );
                                          }}
                                          @dragend=${() => {
                                            this.dragKey = undefined;
                                          }}
                                          @click=${() => {
                                            if (index < data.length - 1)
                                              this.movePanel(
                                                item.key,
                                                data[index + 1]!.key,
                                              );
                                          }}
                                        >
                                          Move down
                                        </button>
                                      `
                                    : nothing
                                }
                                ${
                                  this.removable
                                    ? html`
                                        <button
                                          type="button"
                                          aria-label=${`Remove ${item.label}`}
                                          ?disabled=${item.disabled === true}
                                          @click=${() => {
                                            void this.removePanel(item.key);
                                          }}
                                        >
                                          Remove
                                        </button>
                                      `
                                    : nothing
                                }
                              </div>
                            `
                          : nothing
                      }
                    </div>
                  `,
                )}
              </div>`
            : nothing
        }
        <slot @slotchange=${() => this.requestUpdate()}></slot>
      </div>
    `;
  }
}

defineWarElement('accordion', WarCollapseGroup);

declare global {
  interface HTMLElementTagNameMap {
    'war-accordion': WarCollapseGroup;
  }
  interface HTMLElementEventMap {
    'war-accordion-change': CustomEvent<WarCollapseGroupChangeDetail>;
    'war-accordion-reorder': CustomEvent<WarCollapseGroupOrderDetail>;
    'war-accordion-remove': CustomEvent<{ key: string }>;
  }
}
