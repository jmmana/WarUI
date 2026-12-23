import { type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { collapseGroupStyles } from './collapse-group-styles.js';
import { collapseGroupRequests } from './group-control.js';
import { isAvailableGroup, selectKeysGroup, applyGroup, selectGroup, updatedGroup, nextGroup, movePanelGroup, removePanelGroup, highlightedGroup } from './collapse-group-logic.js';
import { renderGroup } from './collapse-group-render.js';
import { matchesTextGroup, restoreSearchGroup, willUpdateGroup, expandAllGroup, collapseAllGroup, resetStepsGroup } from './collapse-group-actions.js';
export type { WarCollapseGroupMode, WarCollapseGroupVariant, WarCollapseGroupItem, WarCollapseGroupChangeDetail, WarCollapseGroupOrderDetail, WarCollapseGroupMatcher, Panel } from './collapse-group-types.js';
import { type WarCollapseGroupMode, type WarCollapseGroupVariant, type WarCollapseGroupItem, type WarCollapseGroupChangeDetail, type WarCollapseGroupOrderDetail, type WarCollapseGroupMatcher, type Panel } from './collapse-group-types.js';
import { WarCollapse, type WarCollapseToggleDetail } from './war-collapse.js';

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

  static override styles = [WarElement.styles, collapseGroupStyles];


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

  private isAvailable(panel: Panel, index: number): boolean { return isAvailableGroup(this, panel, index); }

  private selectKeys(keys: readonly string[], panels: Panel[]): string[] { return selectKeysGroup(this, keys, panels); }

  private apply(
    keys: readonly string[],
    source: WarCollapseGroupChangeDetail['source'],
    panels = this.panels,
  ): void { return applyGroup(this, keys, source, panels); }

  private select(
    panel: WarCollapse,
    { open }: WarCollapseToggleDetail,
  ): boolean { return selectGroup(this, panel, { open } as WarCollapseToggleDetail); }

  private matchesText(text: string): boolean { return matchesTextGroup(this, text); }

  private restoreSearch(): void { return restoreSearchGroup(this); }

  protected override willUpdate(changed: PropertyValues<this>): void { return willUpdateGroup(this, changed); }

  protected override updated(changed: PropertyValues<this>): void { return updatedGroup(this, changed); }

  /** Open all eligible panels up to the mode and configured limit. */
  expandAll(): void { return expandAllGroup(this); }

  /** Close open panels when allowed, keeping the required selection. */
  collapseAll(): void { return collapseAllGroup(this); }

  /** Unlock and select the next enabled step. */
  next(): boolean { return nextGroup(this); }

  /** Lock later steps again and return to the first eligible panel. */
  resetSteps(): void { return resetStepsGroup(this); }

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
  movePanel(key: string, targetKey: string): boolean { return movePanelGroup(this, key, targetKey); }

  /** Remove a panel and retain the rest of the selection. */
  async removePanel(key: string): Promise<boolean> { return removePanelGroup(this, key); }

  private highlighted(text: string) { return highlightedGroup(this, text); }

  protected override render() { return renderGroup(this); }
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
