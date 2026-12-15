import { css, html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr } from '../../base/variants.js';
import { watchTheme } from '../spinner/spinner-theme.js';
import {
  CARD_DENSITIES,
  regionValue,
  syncHostTheme,
  type WarCardDensity,
} from './card-theme.js';
import { CardLocalize, isRtl } from './card-i18n.js';
import { CompositionGuard } from './card-format.js';
import {
  AutoProps,
  BatchGate,
  FILTER_MODES,
  ORIENTATIONS,
  SELECTION_MODES,
  STAGGER_MODES,
  clearState,
  cssLengthOr,
  defaultStorage,
  dragging,
  gapOf,
  isCard,
  loadState,
  matchesFilter,
  offsetOf,
  placeBefore,
  reorder,
  saveState,
  sortCards,
  splitIds,
  staggerDelays,
  virtualWindow,
  type CardStorage,
  type GroupCard,
  type VirtualRange,
} from './card-group.js';
import type { WarCardGroupEventMap } from './card-events.js';
import { prefersReducedMotion } from './card-layout.js';
import { en as cardEnglish } from '@warlockcode/warui-core/i18n/messages/card';
import { registerMessages } from '../../base/messages.js';

registerMessages('card', 'en', cardEnglish);

let counter = 0;

/** Callable returned by `batch`: `batch(fn)` runs `fn` as one transaction; `begin()` and `end()` do it by hand. */
export interface WarCardBatch {
  <T>(fn: () => T): T;
  begin(): void;
  end(): void;
}

const RECONCILE = [
  'selectionMode',
  'orientation',
  'exclusiveExpand',
  'expandedId',
  'controlled',
  'filter',
  'predicate',
  'filterMode',
  'sortBy',
  'comparator',
  'sortDirection',
  'stagger',
  'persistState',
  'storageKey',
  'loading',
  'items',
  'virtual',
  'dragGroup',
];

function count(value: unknown, fallback: number, min = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(min, Math.floor(n)) : fallback;
}

/**
 * Lays out `war-card` children and coordinates their selection, expansion, filtering, sorting and dragging.
 * @tag war-card-group
 * @attr {string} label - Accessible name of the group.
 * @attr {string} gap - Space between cards: `none`, `xs`, `sm`, `md` (default), `lg`, `xl` or a CSS length.
 * @attr {string} selection-mode - `none` (default), `single` or `multiple`; the group enforces it on its cards.
 * @attr {string} orientation - `vertical` (default), `horizontal` or `both`: layout direction and the arrow keys that move focus.
 * @attr {boolean} respect-reduced-motion - Honours `prefers-reduced-motion` for sort and stagger animations (default true); `false` forces full motion.
 * @attr {boolean} exclusive-expand - Expanding a card collapses the others.
 * @attr {string} expanded-id - Ids of the expanded cards, separated by spaces (one id when exclusive).
 * @attr {boolean} controlled - The application owns `expanded-id`; user toggles only fire `war-group-expansion-change`.
 * @attr {boolean} focus-expanded - Moves focus to the toggle of a card that `expanded-id` opens from outside.
 * @attr {string} filter - Words and `key:value` terms a card must match to stay visible.
 * @attr {string} filter-mode - `hide` (default) removes non-matching cards; `dim` keeps them dimmed and out of the accessibility tree.
 * @attr {boolean} announce-results - Announces how many cards match after the filter changes.
 * @attr {string} sort-by - Field to sort by: `heading`, `subtitle`, `meta`, `body`, `footer`, `text` or a `data-*` name. Empty restores the original order.
 * @attr {string} sort-direction - `asc` (default) or `desc`.
 * @attr {boolean} animate-sort - Animates cards to their new position.
 * @attr {string} stagger - `enter`, `exit`, `both` (also the bare attribute) or `none`: cascades the animations of the cards.
 * @attr {number} stagger-delay - Milliseconds between cards (default 60); the whole cascade never exceeds 400 ms.
 * @attr {number} columns - Columns of the layout (default 1 keeps the flow layout). Cards fill a grid of equal columns; a virtual list windows whole rows.
 * @attr {boolean} virtual - Renders only the part of `items` near the viewport.
 * @attr {number} overscan - Items rendered beyond each edge of the viewport (default 3).
 * @attr {number} estimate-size - Height in pixels assumed for items not measured yet (default 120).
 * @attr {string} virtual-height - Height of the scrolling viewport of a virtual list (default 480px).
 * @attr {string} drag-group - Name shared by the groups that exchange cards by dragging or Alt+Shift+Arrow.
 * @attr {boolean} persist-state - Saves and restores the expanded and selected cards under `storage-key`.
 * @attr {string} storage-key - Storage key of the persisted state.
 * @attr {boolean} loading - Marks the group busy and hides the empty state.
 * @attr {string} empty-label - Text of the default empty state.
 * @attr {string} theme - `auto` (default), `light`, `dark` or `high-contrast`; cards inside follow it unless they set their own `theme`.
 * @attr {string} density - `compact`, `comfortable` or `spacious`; cards inside inherit it unless they set their own `density`.
 * @attr {boolean} unstyled - Drops the default gap and empty-state skin of the group; behaviour stays.
 * @slot - The `war-card` children.
 * @slot empty - Replaces the default empty state; it can hold actions that restore content.
 * @csspart base - Layout container.
 * @csspart container - Same element as `base`.
 * @csspart empty - Empty state container.
 * @csspart clear - Default "Clear filter" button.
 * @csspart viewport - Scrolling viewport of a virtual list.
 * @csspart item - Wrapper of one virtual item.
 * @cssprop --war-card-group-gap - Overrides `gap`.
 * @cssprop --war-card-group-drop-color - Outline of a valid drop target.
 * @fires {CustomEvent<{id:string;expanded:boolean;expandedId:string;expandedIds:string[];controlled:boolean}>} war-group-expansion-change - A user toggle changed (or, when controlled, requests) the expanded cards.
 * @fires {CustomEvent<{selected:string[];mode:'none'|'single'|'multiple'}>} war-group-selection-change - The selected cards changed.
 * @fires {CustomEvent<{filter:string;visible:number;total:number}>} war-group-filter - The number of matching cards changed.
 * @fires {CustomEvent<{sortBy:string;direction:'asc'|'desc';order:string[]}>} war-group-sort - The order of the cards changed.
 * @fires {CustomEvent<{reason:string;total:number;visible:number}>} war-group-layout - One layout pass ran.
 * @fires {CustomEvent<{phase:'enter'|'exit';count:number;delays:number[];skipped:string}>} war-group-stagger - A staggered animation started or was skipped.
 * @fires {CustomEvent<{id:string;via:'pointer'|'keyboard'|'api';index:number;source:{id:string;label:string};target:{id:string;label:string}}>} war-group-move - Cancelable. A card moves to another group.
 * @fires {CustomEvent<{action:'save'|'restore'|'clear'|'error';key:string}>} war-group-persist - The persisted state was written, read, cleared or could not be written.
 */
export class WarCardGroup extends WarElement {
  static override properties = {
    label: { reflect: true },
    gap: { reflect: true },
    selectionMode: { attribute: 'selection-mode', reflect: true },
    orientation: { reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    unstyled: { type: Boolean, reflect: true },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? null : 'false'),
      },
    },
    exclusiveExpand: {
      type: Boolean,
      attribute: 'exclusive-expand',
      reflect: true,
    },
    expandedId: { attribute: 'expanded-id', reflect: true },
    controlled: { type: Boolean, reflect: true },
    focusExpanded: { type: Boolean, attribute: 'focus-expanded' },
    filter: {},
    predicate: { attribute: false },
    filterMode: { attribute: 'filter-mode', reflect: true },
    announceResults: { type: Boolean, attribute: 'announce-results' },
    sortBy: { attribute: 'sort-by', reflect: true },
    comparator: { attribute: false },
    sortDirection: { attribute: 'sort-direction', reflect: true },
    animateSort: { type: Boolean, attribute: 'animate-sort' },
    stagger: { reflect: true },
    staggerDelay: { type: Number, attribute: 'stagger-delay' },
    columns: { type: Number, reflect: true },
    columnBreakpoints: { attribute: false },
    inlineWidth: { state: true },
    virtual: { type: Boolean, reflect: true },
    overscan: { type: Number },
    estimateSize: { type: Number, attribute: 'estimate-size' },
    virtualHeight: { attribute: 'virtual-height' },
    items: { attribute: false },
    renderItem: { attribute: false },
    dragGroup: { attribute: 'drag-group', reflect: true },
    acceptDrop: { attribute: false },
    persistState: { type: Boolean, attribute: 'persist-state' },
    storageKey: { attribute: 'storage-key' },
    storage: { attribute: false },
    loading: { type: Boolean, reflect: true },
    emptyLabel: { attribute: 'empty-label' },
    announcement: { state: true },
    isEmpty: { state: true },
    scrollOffset: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none !important;
      }
      .base {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-card-group-gap, var(--_gap));
      }
      .base[data-columns] {
        display: grid;
        grid-template-columns: repeat(var(--_columns), minmax(0, 1fr));
        flex-wrap: nowrap;
      }
      .base[data-orientation='vertical'] {
        flex-direction: column;
        flex-wrap: nowrap;
      }
      .base[data-columns][data-orientation] {
        display: grid;
      }
      :host([data-drop-target='valid']) {
        outline: 2px dashed
          var(--war-card-group-drop-color, var(--war-color-primary));
        outline-offset: 2px;
      }
      :host([data-drop-target='invalid']) {
        outline: 2px dashed var(--war-color-danger);
        outline-offset: 2px;
        cursor: not-allowed;
      }
      ::slotted([data-war-dimmed]) {
        opacity: 0.4;
      }
      :host([unstyled]) .base {
        gap: var(--war-card-group-gap, 0);
      }
      :host([unstyled]) [part~='empty'] {
        padding: 0;
      }
      [part~='empty'] {
        flex: 1 1 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--war-space-sm);
        padding: var(--war-space-lg);
        text-align: center;
      }
      [hidden] {
        display: none !important;
      }
      [part~='viewport'] {
        overflow: auto;
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];

  declare label: string;
  declare gap: string;
  declare selectionMode: 'none' | 'single' | 'multiple';
  declare orientation: 'both' | 'horizontal' | 'vertical';
  /** Honours `prefers-reduced-motion` for sort and stagger animations (default true); `false` forces full motion. */
  declare respectReducedMotion: boolean;
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;
  declare unstyled: boolean;
  private unwatchTheme: (() => void) | undefined;
  private themeApplied = false;
  private densityApplied = false;
  declare exclusiveExpand: boolean;
  declare expandedId: string;
  declare controlled: boolean;
  declare focusExpanded: boolean;
  declare filter: string;
  declare predicate: ((card: HTMLElement) => boolean) | undefined;
  declare filterMode: 'hide' | 'dim';
  declare announceResults: boolean;
  declare sortBy: string;
  declare comparator: ((a: HTMLElement, b: HTMLElement) => number) | undefined;
  declare sortDirection: 'asc' | 'desc';
  declare animateSort: boolean;
  declare stagger: 'none' | 'enter' | 'exit' | 'both' | '';
  declare staggerDelay: number;
  /** Columns of the grid layout; 1 keeps the flow layout. */
  declare columns: number;
  /** Responsive columns: the last entry whose `minWidth` (px, of the group) fits wins over `columns`. */
  declare columnBreakpoints: Array<{ minWidth: number; columns: number }>;
  declare private inlineWidth: number;
  declare virtual: boolean;
  declare overscan: number;
  declare estimateSize: number;
  declare virtualHeight: string;
  declare items: unknown[];
  declare renderItem: ((item: unknown, index: number) => unknown) | undefined;
  declare dragGroup: string;
  declare acceptDrop:
    ((card: HTMLElement, source: HTMLElement) => boolean) | undefined;
  declare persistState: boolean;
  declare storageKey: string;
  declare storage:
    | {
        getItem(key: string): string | null;
        setItem(key: string, value: string): void;
        removeItem(key: string): void;
      }
    | undefined;
  declare loading: boolean;
  declare emptyLabel: string;
  declare private announcement: string;
  declare private isEmpty: boolean;
  declare private scrollOffset: number;

  private readonly i18n = new CardLocalize(this);
  /** Filter, sort and visibility changes wait while an IME composition is active. */
  private readonly composition = new CompositionGuard(this, () =>
    this.requestUpdate(),
  );
  private readonly gate = new BatchGate();
  private readonly auto = new AutoProps();
  private readonly autoName = `war-card-group-${++counter}`;
  private readonly saved = new WeakMap<HTMLElement, boolean>();
  private readonly sizes = new Map<number, number>();
  private readonly cache = new Map<number, unknown>();
  private batchApi?: WarCardBatch;
  private explicit = false;
  private force = true;
  private dirty = false;
  private applying = false;
  private fromUser = false;
  private restored = false;
  private mounted = false;
  private autoRole = false;
  private autoLabel = false;
  private recover = false;
  private lastCards: HTMLElement[] = [];
  private natural: HTMLElement[] = [];
  private shown = new Set<HTMLElement>();
  private lastSelection = '';
  private lastResult = '';
  private lastSortKey = '';
  private lastSortOrder = '';
  private wasSorted = false;
  private running: Animation[] = [];
  private range: VirtualRange = { start: 0, end: 0, offset: 0, total: 0 };
  private viewportPx = 0;
  private resizer?: ResizeObserver;
  private widthObserver?: ResizeObserver;
  private lastColumns = 1;

  constructor() {
    super();
    this.label = '';
    this.gap = 'md';
    this.selectionMode = 'none';
    this.orientation = 'vertical';
    this.respectReducedMotion = true;
    this.theme = 'auto';
    this.density = undefined;
    this.unstyled = false;
    this.exclusiveExpand = false;
    this.expandedId = '';
    this.controlled = false;
    this.focusExpanded = false;
    this.filter = '';
    this.predicate = undefined;
    this.filterMode = 'hide';
    this.announceResults = false;
    this.sortBy = '';
    this.comparator = undefined;
    this.sortDirection = 'asc';
    this.animateSort = false;
    this.stagger = 'none';
    this.staggerDelay = 60;
    this.columns = 1;
    this.columnBreakpoints = [];
    this.inlineWidth = 0;
    this.virtual = false;
    this.overscan = 3;
    this.estimateSize = 120;
    this.virtualHeight = '480px';
    this.items = [];
    this.renderItem = undefined;
    this.dragGroup = '';
    this.acceptDrop = undefined;
    this.persistState = false;
    this.storageKey = '';
    this.storage = undefined;
    this.loading = false;
    this.emptyLabel = '';
    this.announcement = '';
    this.isEmpty = false;
    this.scrollOffset = 0;
  }

  override addEventListener<K extends keyof WarCardGroupEventMap>(
    type: K,
    listener: (this: WarCardGroup, event: WarCardGroupEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;
  override addEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: HTMLElement, event: HTMLElementEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;
  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    super.addEventListener(type, listener, options);
  }

  // Public API

  /** Groups several changes into one layout pass: `batch(fn)`, or `batch.begin()` and `batch.end()`. Nested batches are supported. */
  get batch(): WarCardBatch {
    if (!this.batchApi) {
      const run = <T>(fn: () => T): T => {
        this.gate.begin();
        let deferred = false;
        try {
          const result = fn();
          if (result instanceof Promise) {
            deferred = true;
            return result.finally(() => this.endBatch()) as T;
          }
          return result;
        } finally {
          if (!deferred) this.endBatch();
        }
      };
      this.batchApi = Object.assign(run, {
        begin: () => this.gate.begin(),
        end: () => this.endBatch(),
      });
    }
    return this.batchApi;
  }

  /** The cards the group manages: its own `war-card` children (nested groups and other children are left alone). */
  cards(): GroupCard[] {
    if (this.virtual)
      return [
        ...(this.renderRoot?.querySelectorAll<HTMLElement>('war-card') ?? []),
      ].filter(isCard);
    return [...this.children].filter(
      (child): child is GroupCard => isCard(child) && child.slot === '',
    );
  }

  /** Clears the filter text and predicate. */
  clearFilter(): void {
    this.filter = '';
    this.predicate = undefined;
  }

  /** Plays the entrance of the visible cards. Resolves when it ends; a newer animation interrupts it. */
  enter(): Promise<void> {
    return this.play('enter', this.visibleCards());
  }

  /** Plays the exit of the visible cards. The cards stay in place; hide or remove them afterwards. */
  exit(): Promise<void> {
    return this.play('exit', this.visibleCards());
  }

  /** Columns in use: the matching breakpoint, else `columns`. */
  get effectiveColumns(): number {
    const base = Math.min(12, count(this.columns, 1, 1));
    const list = Array.isArray(this.columnBreakpoints)
      ? this.columnBreakpoints
      : [];
    let result = base;
    let at = -1;
    for (const entry of list) {
      const min = Number(entry?.minWidth);
      const cols = Math.floor(Number(entry?.columns));
      if (
        Number.isFinite(min) &&
        cols >= 1 &&
        min <= this.inlineWidth &&
        min >= at
      ) {
        result = Math.min(12, cols);
        at = min;
      }
    }
    return result;
  }

  /** Scrolls a virtual list to the item at `index`. */
  scrollToIndex(index: number): void {
    const total = this.itemList().length;
    if (total === 0) return;
    const target = Math.min(total - 1, Math.max(0, Math.floor(index)));
    const top = offsetOf(
      Math.floor(target / this.effectiveColumns),
      this.estimate(),
      this.sizes,
    );
    const viewport =
      this.renderRoot.querySelector<HTMLElement>('[part~="viewport"]');
    if (viewport) viewport.scrollTop = top;
    this.scrollOffset = top;
  }

  /** Removes the persisted state of `storage-key`. */
  clearPersisted(): boolean {
    const ok = clearState(this.storageOf(), this.storageKey);
    if (ok)
      this.emit('group-persist', { action: 'clear', key: this.storageKey });
    return ok;
  }

  /** Moves a card of this group into `target` (before `index`, or last). False when the move is refused. */
  moveCard(
    card: HTMLElement,
    target: WarCardGroup,
    index = -1,
    via: 'pointer' | 'keyboard' | 'api' = 'api',
  ): boolean {
    if (!isCard(card) || target === this || !this.cards().includes(card))
      return false;
    if (!target.accepts(card, this)) return false;
    const peers = target.cards();
    const ref = index >= 0 ? (peers[index] ?? null) : null;
    const detail = {
      id: card.id,
      via,
      index: ref ? index : peers.length,
      source: this.identity(),
      target: target.identity(),
    };
    if (!target.emit('group-move', detail, { cancelable: true })) return false;
    placeBefore(target, card, ref);
    if (via === 'keyboard') this.composition.defer(() => card.focus());
    target.say(
      this.i18n.message('cardGroupMoved', {
        title: card.label || card.heading || card.id,
        group: target.label || this.i18n.message('cardGroupAnother'),
      }),
    );
    return true;
  }

  // Lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    this.unwatchTheme?.();
    this.unwatchTheme = watchTheme(this.ownerDocument, () => this.syncTheme());
    this.syncTheme();
    this.syncDensity();
    if (typeof ResizeObserver === 'function') {
      this.widthObserver = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? this.clientWidth;
        if (Math.abs(width - this.inlineWidth) >= 1) this.inlineWidth = width;
      });
      this.widthObserver.observe(this);
    }
    this.inlineWidth = this.clientWidth;
    this.addEventListener('war-expand-change', this.onExpand);
    this.addEventListener('war-select-change', this.onSelect);
    this.addEventListener('war-drag-start', this.onDragStart);
    this.addEventListener('dragover', this.onDragOver);
    this.addEventListener('dragleave', this.onDragLeave);
    this.addEventListener('drop', this.onDrop);
    this.addEventListener('dragend', this.onDragEnd);
    this.addEventListener('keydown', this.onKeydown, true);
    this.force = true;
  }

  override disconnectedCallback(): void {
    this.widthObserver?.disconnect();
    this.widthObserver = undefined;
    this.unwatchTheme?.();
    this.unwatchTheme = undefined;
    this.removeEventListener('war-expand-change', this.onExpand);
    this.removeEventListener('war-select-change', this.onSelect);
    this.removeEventListener('war-drag-start', this.onDragStart);
    this.removeEventListener('dragover', this.onDragOver);
    this.removeEventListener('dragleave', this.onDragLeave);
    this.removeEventListener('drop', this.onDrop);
    this.removeEventListener('dragend', this.onDragEnd);
    this.removeEventListener('keydown', this.onKeydown, true);
    this.cancelPlay();
    this.resizer?.disconnect();
    this.resizer = undefined;
    super.disconnectedCallback();
  }

  /** Sets `data-war-theme` so that cards inside follow `theme`; no render work. */
  private syncTheme(): void {
    this.themeApplied = syncHostTheme(this, this.theme, this.themeApplied);
  }

  /** Writes the density as the `data-war-density` region the cards inherit from. */
  private syncDensity(): void {
    const density = (CARD_DENSITIES as readonly unknown[]).includes(this.density)
      ? (this.density as WarCardDensity)
      : undefined;
    if (density) {
      this.setAttribute('data-war-density', regionValue(density));
      this.densityApplied = true;
    } else if (this.densityApplied) {
      this.removeAttribute('data-war-density');
      this.densityApplied = false;
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('theme')) this.syncTheme();
    if (changed.has('density')) this.syncDensity();
    if (changed.has('expandedId')) {
      this.expandedId =
        typeof this.expandedId === 'string' ? this.expandedId : '';
      if (
        this.expandedId !== '' ||
        this.hasAttribute('expanded-id') ||
        this.hasUpdated
      )
        this.explicit = true;
    }
    if (changed.has('persistState') || changed.has('storageKey'))
      this.restored = false;
    if (changed.has('items') || changed.has('renderItem')) {
      this.cache.clear();
      this.sizes.clear();
    }
  }

  protected override updated(changed: PropertyValues): void {
    this.syncAria();
    const relevant = this.force || RECONCILE.some((name) => changed.has(name));
    this.force = false;
    if (this.gate.depth > 0 || this.composition.active) {
      if (relevant) this.dirty = true;
    } else if (relevant || this.dirty) {
      this.dirty = false;
      this.reconcile(changed);
    }
    if (this.virtual) this.measure();
    if (this.recover && this.isEmpty) {
      this.recover = false;
      this.focusRecovery();
    }
  }

  // Rendering

  private identity(): { id: string; label: string } {
    return { id: this.id, label: this.label };
  }

  private estimate(): number {
    return Math.min(10000, count(this.estimateSize, 120, 8));
  }

  private itemList(): unknown[] {
    return Array.isArray(this.items) ? this.items : [];
  }

  private storageOf(): CardStorage | undefined {
    const s = this.storage as unknown;
    if (
      typeof s === 'object' &&
      s !== null &&
      typeof (s as { getItem?: unknown }).getItem === 'function' &&
      typeof (s as { setItem?: unknown }).setItem === 'function'
    )
      return this.storage;
    return defaultStorage();
  }

  private visibleCards(): HTMLElement[] {
    return this.cards().filter(
      (card) => card.visible && !card.hasAttribute('data-war-dimmed'),
    );
  }

  private say(text: string): void {
    this.announcement = text === this.announcement ? `${text}​` : text;
  }

  private syncAria(): void {
    const authored = this.hasAttribute('role') && !this.autoRole;
    if (!authored) {
      const role = this.virtual
        ? ''
        : enumOr(this.selectionMode, SELECTION_MODES, 'none') === 'single'
          ? 'radiogroup'
          : 'group';
      if (role) this.setAttribute('role', role);
      else this.removeAttribute('role');
      this.autoRole = role !== '';
    }
    if (!this.hasAttribute('aria-label') || this.autoLabel) {
      if (this.label && !this.virtual)
        this.setAttribute('aria-label', this.label);
      else this.removeAttribute('aria-label');
      this.autoLabel = !!this.label && !this.virtual;
    }
    if (this.loading) this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');
  }

  private filterActive(): boolean {
    return (
      typeof this.predicate === 'function' ||
      String(this.filter ?? '').trim() !== ''
    );
  }

  private emptyText(): string {
    return (
      this.emptyLabel ||
      this.i18n.message(
        this.filterActive() ? 'cardGroupNoMatch' : 'cardGroupEmpty',
      )
    );
  }

  protected override render() {
    const gap = gapOf(this.gap);
    const orientation = enumOr(this.orientation, ORIENTATIONS, 'vertical');
    return html`<div
        part="base container"
        class="base"
        data-orientation=${orientation}
        ?data-columns=${this.effectiveColumns > 1}
        style=${`--_gap:${gap};--_columns:${this.effectiveColumns}`}
      >
        ${
          this.virtual
            ? this.renderVirtual()
            : html`<slot @slotchange=${this.onSlot}></slot>`
        }
        <div part="empty" ?hidden=${!this.isEmpty}>
          <slot name="empty"
            ><span part="empty-message">${this.emptyText()}</span>${
              this.filterActive()
                ? html`<button
                    type="button"
                    part="clear"
                    @click=${() => this.clearFilter()}
                  >
                    ${this.i18n.message('cardGroupClearFilter')}
                  </button>`
                : nothing
            }</slot
          >
        </div>
      </div>
      <div class="sr-only" role="status" aria-live="polite">
        ${this.announcement}
      </div>`;
  }

  private renderVirtual() {
    const items = this.itemList();
    const height = cssLengthOr(this.virtualHeight, '480px');
    const viewport = this.viewportPx || parseFloat(height) || 480;
    const cols = this.effectiveColumns;
    const rows = Math.ceil(items.length / cols);
    const range = virtualWindow({
      count: rows,
      estimate: this.estimate(),
      sizes: this.sizes,
      scrollTop: this.scrollOffset,
      viewport,
      overscan: Math.min(50, count(this.overscan, 3)),
    });
    this.range = range;
    for (const key of [...this.cache.keys()])
      if (key < range.start * cols || key >= range.end * cols)
        this.cache.delete(key);
    const first = range.start * cols;
    const indexes = Array.from(
      { length: Math.min(items.length, range.end * cols) - first },
      (_, i) => first + i,
    );
    return html`<div
      part="viewport"
      class="viewport"
      role="list"
      tabindex="0"
      aria-label=${this.label || nothing}
      style=${`max-height:${height};overflow:auto`}
      @scroll=${this.onScroll}
    >
      <div part="spacer" style=${`position:relative;height:${range.total}px`}>
        <div
          part="window"
          style=${`position:absolute;inset-inline:0;top:0;transform:translateY(${range.offset}px)${
            cols > 1
              ? `;display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));column-gap:var(--_gap)`
              : ''
          }`}
        >
          ${repeat(
            indexes,
            (index) => index,
            (index) =>
              html`<div
                role="listitem"
                part="item"
                data-index=${index}
                aria-posinset=${index + 1}
                aria-setsize=${items.length}
                style="padding-block-end:var(--_gap)"
              >
                ${this.itemContent(index, items[index])}
              </div>`,
          )}
        </div>
      </div>
    </div>`;
  }

  private itemContent(index: number, item: unknown): unknown {
    if (!this.cache.has(index))
      this.cache.set(index, this.renderItemSafe(item, index));
    return this.cache.get(index);
  }

  private renderItemSafe(item: unknown, index: number): unknown {
    if (typeof this.renderItem !== 'function') return String(item);
    return this.renderItem(item, index);
  }

  private readonly onScroll = (event: Event): void => {
    this.scrollOffset = (event.currentTarget as HTMLElement).scrollTop;
  };

  /** Measures rendered items; real heights replace the estimates and the window is recomputed. */
  private measure(): void {
    let changed = false;
    const cols = this.effectiveColumns;
    if (cols !== this.lastColumns) {
      this.lastColumns = cols;
      this.sizes.clear();
    }
    const rowHeights = new Map<number, number>();
    for (const element of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-index]',
    )) {
      const row = Math.floor(Number(element.dataset['index']) / cols);
      rowHeights.set(
        row,
        Math.max(rowHeights.get(row) ?? 0, element.offsetHeight),
      );
    }
    for (const [row, height] of rowHeights)
      if (height > 0 && Math.abs((this.sizes.get(row) ?? -1) - height) >= 1) {
        this.sizes.set(row, height);
        changed = true;
      }
    const viewport =
      this.renderRoot.querySelector<HTMLElement>('[part~="viewport"]');
    if (
      viewport &&
      viewport.clientHeight > 0 &&
      viewport.clientHeight !== this.viewportPx
    ) {
      this.viewportPx = viewport.clientHeight;
      changed = true;
    }
    if (viewport && !this.resizer && typeof ResizeObserver === 'function') {
      this.resizer = new ResizeObserver(() => {
        this.viewportPx = viewport.clientHeight;
        this.requestUpdate();
      });
      this.resizer.observe(viewport);
    }
    if (changed) this.requestUpdate();
  }

  // Layout pass

  private endBatch(): void {
    if (!this.gate.end()) return;
    this.force = true;
    this.requestUpdate();
  }

  private readonly onSlot = (): void => {
    const cards = this.cards();
    if (
      cards.length === this.lastCards.length &&
      cards.every((card, index) => card === this.lastCards[index])
    )
      return;
    this.force = true;
    this.requestUpdate();
  };

  private reconcile(changed: PropertyValues): void {
    const cards = this.cards();
    const active = this.ownerDocument.activeElement;
    const hadFocus = !!active && this.contains(active);
    this.restore(cards);
    this.applyMode(cards);
    this.applyExpansion(cards, changed);
    const matched = this.applyFilter(cards);
    this.applySort(cards);
    this.lastCards = this.cards();
    const total = this.virtual ? this.itemList().length : cards.length;
    const visible = this.virtual ? this.itemList().length : matched.length;
    const empty = !this.loading && visible === 0;
    if (empty && !this.isEmpty) {
      this.say(this.emptyText());
      if (hadFocus) this.recover = true;
    }
    this.isEmpty = empty;
    this.playEntrance(matched);
    this.emit('group-layout', { reason: 'update', total, visible });
  }

  private applyMode(cards: GroupCard[]): void {
    const mode = enumOr(this.selectionMode, SELECTION_MODES, 'none');
    const orientation = enumOr(this.orientation, ORIENTATIONS, 'vertical');
    for (const card of cards) {
      if (mode === 'none') {
        this.auto.clear(card, 'selectable', false);
        this.auto.clear(card, 'name', '');
        if (card.selected) card.selected = false;
      } else {
        this.auto.set(card, 'selectable', true, false);
        if (mode === 'single') this.auto.set(card, 'name', this.autoName, '');
        else this.auto.clear(card, 'name', '');
      }
      this.auto.set(card, 'rovingTabindex', true, false);
      if (orientation === 'both') this.auto.clear(card, 'orientation', 'both');
      else this.auto.set(card, 'orientation', orientation, 'both');
      if (this.controlled) this.auto.set(card, 'controlled', true, false);
      else this.auto.clear(card, 'controlled', false);
    }
    if (mode === 'single')
      for (const extra of cards.filter((card) => card.selected).slice(1))
        extra.selected = false;
    const selection = this.selectedIds(cards).join(' ');
    if (selection !== this.lastSelection) {
      const first = this.lastSelection === '' && !this.mounted;
      this.lastSelection = selection;
      if (!first) {
        this.emit('group-selection-change', {
          selected: this.selectedIds(cards),
          mode,
        });
        this.save();
      }
    }
  }

  private selectedIds(cards: GroupCard[]): string[] {
    return cards
      .filter((card) => card.selected && card.id)
      .map((card) => card.id);
  }

  private applyExpansion(cards: GroupCard[], changed: PropertyValues): void {
    const wanted = splitIds(this.expandedId);
    const exclusive = this.exclusiveExpand;
    if (this.explicit || this.controlled) {
      const open = exclusive ? wanted.slice(0, 1) : wanted;
      for (const card of cards) {
        if (!card.collapsible || card.disabled || !card.id) continue;
        const want = open.includes(card.id);
        if (card.expanded !== want) card.expanded = want;
      }
    } else if (exclusive) {
      for (const extra of cards
        .filter((c) => c.collapsible && c.expanded)
        .slice(1))
        extra.expanded = false;
    }
    if (
      changed.has('expandedId') &&
      this.focusExpanded &&
      !this.fromUser &&
      this.mounted
    ) {
      const before = splitIds(changed.get('expandedId'));
      const opened = wanted.find((id) => !before.includes(id));
      const card = cards.find((c) => c.id === opened && !c.disabled);
      if (card)
        void card.updateComplete?.then(() => {
          (
            card.shadowRoot?.querySelector(
              '[part~="toggle"]',
            ) as HTMLElement | null
          )?.focus();
        });
    }
    this.fromUser = false;
  }

  /** Hides or dims the cards that fail the filter; returns the cards still shown as matches. */
  private applyFilter(cards: GroupCard[]): GroupCard[] {
    const text = String(this.filter ?? '').trim();
    const test =
      typeof this.predicate === 'function'
        ? this.predicate
        : text
          ? (card: HTMLElement) => matchesFilter(card, text)
          : undefined;
    const dim = enumOr(this.filterMode, FILTER_MODES, 'hide') === 'dim';
    const matched: GroupCard[] = [];
    for (const card of cards) {
      let match = true;
      if (test) {
        try {
          match = test(card) !== false;
        } catch {
          match = true;
        }
      }
      if (!match && !dim) {
        if (!this.saved.has(card)) this.saved.set(card, card.visible);
        card.visible = false;
      } else if (this.saved.has(card)) {
        card.visible = this.saved.get(card) ?? true;
        this.saved.delete(card);
      }
      if (!match && dim) {
        card.setAttribute('data-war-dimmed', '');
        card.setAttribute('aria-hidden', 'true');
        card.setAttribute('inert', '');
      } else if (card.hasAttribute('data-war-dimmed')) {
        card.removeAttribute('data-war-dimmed');
        card.removeAttribute('aria-hidden');
        card.removeAttribute('inert');
      }
      if (match && card.visible) matched.push(card);
    }
    const result = test ? `${text}|${matched.length}|${cards.length}` : '';
    if (result !== this.lastResult) {
      this.lastResult = result;
      this.emit('group-filter', {
        filter: text,
        visible: matched.length,
        total: cards.length,
      });
      if (this.announceResults && test)
        this.say(
          matched.length
            ? this.i18n.message('cardGroupResults', {
                count: matched.length,
                total: cards.length,
              })
            : this.emptyText(),
        );
    }
    return matched;
  }

  private applySort(cards: GroupCard[]): void {
    const custom =
      typeof this.comparator === 'function' ? this.comparator : undefined;
    const key = custom ? 'custom' : String(this.sortBy ?? '').trim();
    const by = custom ?? (key || undefined);
    const present = new Set<HTMLElement>(cards);
    this.natural = this.natural.filter((card) => present.has(card));
    for (const card of cards)
      if (!this.natural.includes(card)) this.natural.push(card);
    if (!by && !this.wasSorted) this.natural = cards.slice();
    const direction = this.sortDirection === 'desc' ? 'desc' : 'asc';
    const target = by ? sortCards(this.natural, by, direction) : this.natural;
    if (cards.some((card, index) => card !== target[index]))
      this.reorderCards(cards, target);
    this.wasSorted = !!by;
    if (!by) this.natural = this.cards();
    const config = by ? `${key}|${direction}` : '';
    const order = target.map((card) => card.id).join(' ');
    if (config !== this.lastSortKey) {
      if (by || this.lastSortKey)
        this.say(
          by
            ? this.i18n.message('cardGroupSorted', {
                key,
                direction: this.i18n.message(
                  direction === 'asc'
                    ? 'cardGroupAscending'
                    : 'cardGroupDescending',
                ),
              })
            : this.i18n.message('cardGroupSortReset'),
        );
    }
    if (config !== this.lastSortKey || (by && order !== this.lastSortOrder)) {
      this.emit('group-sort', {
        sortBy: key,
        direction,
        order: target.map((card) => card.id),
      });
    }
    this.lastSortKey = config;
    this.lastSortOrder = order;
  }

  private reduceMotion(): boolean {
    return this.respectReducedMotion && prefersReducedMotion();
  }

  private reorderCards(cards: GroupCard[], target: HTMLElement[]): void {
    const active = this.ownerDocument.activeElement;
    const focused = cards.find(
      (card) => card === active || card.contains(active),
    );
    const flip = this.animateSort && !this.reduceMotion();
    const before = flip
      ? new Map(cards.map((card) => [card, card.getBoundingClientRect()]))
      : undefined;
    reorder(cards, target);
    if (
      focused &&
      focused.isConnected &&
      this.ownerDocument.activeElement !== active
    )
      focused.focus({ preventScroll: true });
    if (!before) return;
    for (const card of target) {
      const from = before.get(card as GroupCard);
      if (!from || typeof card.animate !== 'function') continue;
      const to = card.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (dx || dy)
        card.animate(
          [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }],
          { duration: 200, easing: 'ease' },
        );
    }
  }

  // Empty state focus

  private focusRecovery(): void {
    const slot =
      this.renderRoot.querySelector<HTMLSlotElement>('slot[name="empty"]');
    const assigned = slot?.assignedElements({ flatten: true }) ?? [];
    const selector = 'button, a[href], input, select, textarea, [tabindex]';
    for (const element of assigned) {
      const target = element.matches(selector)
        ? element
        : element.querySelector<HTMLElement>(selector);
      if (target instanceof HTMLElement) return target.focus();
    }
    this.renderRoot.querySelector<HTMLElement>('[part~="clear"]')?.focus();
  }

  // Stagger

  private staggerMode(): 'none' | 'enter' | 'exit' | 'both' {
    const raw = String(this.stagger ?? '');
    if (raw === '' && this.hasAttribute('stagger')) return 'both';
    if (raw === 'true') return 'both';
    return enumOr(raw, STAGGER_MODES, 'none');
  }

  private playEntrance(matched: HTMLElement[]): void {
    const fresh = matched.filter((card) => !this.shown.has(card));
    this.shown = new Set(matched);
    const first = !this.mounted;
    this.mounted = true;
    if (fresh.length && this.staggerMode() !== 'none')
      void this.play('enter', fresh);
    if (first) this.lastSelection = this.selectedIds(this.cards()).join(' ');
  }

  private cancelPlay(): void {
    for (const animation of this.running) animation.cancel();
    this.running = [];
  }

  private async play(
    phase: 'enter' | 'exit',
    cards: HTMLElement[],
  ): Promise<void> {
    this.cancelPlay();
    const mode = this.staggerMode();
    const delays = staggerDelays(cards.length, count(this.staggerDelay, 60));
    const skipped =
      mode !== 'both' && mode !== phase
        ? 'disabled'
        : cards.length === 0
          ? 'empty'
          : this.reduceMotion()
            ? 'reduced-motion'
            : typeof cards[0]?.animate !== 'function'
              ? 'unsupported'
              : '';
    this.emit('group-stagger', {
      phase,
      count: cards.length,
      delays: skipped ? [] : delays,
      skipped,
    });
    if (skipped) return;
    const frames: Keyframe[] = [
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'none' },
    ];
    if (phase === 'exit') frames.reverse();
    const animations = cards.map((card, index) =>
      card.animate(frames, {
        duration: 240,
        delay: delays[index] ?? 0,
        easing: 'ease-out',
        fill: phase === 'enter' ? 'backwards' : 'forwards',
      }),
    );
    this.running = animations;
    await Promise.allSettled(animations.map((animation) => animation.finished));
  }

  // Persistence

  private restore(cards: GroupCard[]): void {
    if (
      !this.persistState ||
      !this.storageKey ||
      this.restored ||
      cards.length === 0
    )
      return;
    this.restored = true;
    const state = loadState(this.storageOf(), this.storageKey);
    if (!state) return;
    const mode = enumOr(this.selectionMode, SELECTION_MODES, 'none');
    if (mode !== 'none') {
      const chosen = new Set(
        mode === 'single' ? state.selected.slice(0, 1) : state.selected,
      );
      for (const card of cards)
        if (card.id && card.selectable !== undefined)
          card.selected = chosen.has(card.id);
    }
    if (!this.controlled) {
      const present = new Set(cards.map((card) => card.id));
      const known = state.expanded.filter((id) => present.has(id));
      this.explicit = true;
      this.fromUser = true;
      this.expandedId = (this.exclusiveExpand ? known.slice(0, 1) : known).join(
        ' ',
      );
    }
    this.emit('group-persist', { action: 'restore', key: this.storageKey });
  }

  private save(): void {
    if (!this.persistState || !this.storageKey) return;
    const cards = this.cards();
    const ok = saveState(this.storageOf(), this.storageKey, {
      expanded: cards
        .filter((card) => card.expanded && card.id)
        .map((card) => card.id),
      selected: this.selectedIds(cards),
    });
    this.emit('group-persist', {
      action: ok ? 'save' : 'error',
      key: this.storageKey,
    });
  }

  // Events from the cards

  private ownCard(event: Event): GroupCard | undefined {
    const card = event.target;
    return isCard(card) && this.cards().includes(card) ? card : undefined;
  }

  private readonly onExpand = (event: Event): void => {
    const card = this.ownCard(event);
    if (!card || this.applying) return;
    const open = (event as CustomEvent<{ expanded: boolean }>).detail.expanded;
    const cards = this.cards();
    const exclusive = this.exclusiveExpand;
    let next: string[];
    if (this.controlled) {
      const current = splitIds(this.expandedId);
      const base = exclusive ? current.slice(0, 1) : current;
      next = open
        ? exclusive || !card.id
          ? [card.id].filter(Boolean)
          : [...base.filter((id) => id !== card.id), card.id]
        : base.filter((id) => id !== card.id);
    } else {
      if (open && exclusive)
        for (const peer of cards)
          if (peer !== card && peer.collapsible && peer.expanded) {
            peer.expanded = false;
            this.applying = true;
            peer.dispatchEvent(
              new CustomEvent('war-expand-change', {
                detail: { expanded: false },
                bubbles: true,
                composed: true,
              }),
            );
            this.applying = false;
          }
      next = cards
        .filter((c) => c.collapsible && c.expanded && c.id)
        .map((c) => c.id);
      this.explicit = true;
      this.fromUser = true;
      this.expandedId = next.join(' ');
    }
    this.emit('group-expansion-change', {
      id: card.id,
      expanded: open,
      expandedId: next[0] ?? '',
      expandedIds: next,
      controlled: this.controlled,
    });
    if (!this.controlled) this.save();
  };

  private readonly onSelect = (event: Event): void => {
    const card = this.ownCard(event);
    if (!card || this.applying) return;
    const mode = enumOr(this.selectionMode, SELECTION_MODES, 'none');
    if (mode === 'none') {
      event.preventDefault();
      return;
    }
    const selected = (event as CustomEvent<{ selected: boolean }>).detail
      .selected;
    if (mode === 'single' && selected)
      for (const peer of this.cards())
        if (peer !== card && peer.selected) {
          peer.selected = false;
          this.applying = true;
          peer.dispatchEvent(
            new CustomEvent('war-select-change', {
              detail: { selected: false, name: peer.name },
              bubbles: true,
              composed: true,
            }),
          );
          this.applying = false;
        }
    queueMicrotask(() => {
      const cards = this.cards();
      const signature = this.selectedIds(cards).join(' ');
      if (signature === this.lastSelection) return;
      this.lastSelection = signature;
      this.emit('group-selection-change', {
        selected: this.selectedIds(cards),
        mode,
      });
      this.save();
    });
  };

  // Dragging between groups

  private accepts(card: HTMLElement, source: WarCardGroup): boolean {
    if (!this.dragGroup || this.dragGroup !== source.dragGroup) return false;
    try {
      return typeof this.acceptDrop === 'function'
        ? this.acceptDrop(card, source) !== false
        : true;
    } catch {
      return false;
    }
  }

  private mark(state: 'valid' | 'invalid' | 'none'): void {
    if (state === 'none') this.removeAttribute('data-drop-target');
    else this.setAttribute('data-drop-target', state);
  }

  /** `valid`, `invalid` or `none`: how this group answers the card being dragged over it. */
  get dropTarget(): 'valid' | 'invalid' | 'none' {
    const state = this.getAttribute('data-drop-target');
    return state === 'valid' || state === 'invalid' ? state : 'none';
  }

  private readonly onDragStart = (event: Event): void => {
    const card = this.ownCard(event);
    if (!card) return;
    dragging.card = card;
    dragging.origin = this;
  };

  private foreignDrag(
    event: Event,
  ): { card: HTMLElement; origin: WarCardGroup } | undefined {
    const { card, origin } = dragging;
    if (!card || !(origin instanceof WarCardGroup) || !this.dragGroup)
      return undefined;
    if (origin === this || event.composedPath().includes(origin))
      return undefined;
    return { card, origin };
  }

  private readonly onDragOver = (event: DragEvent): void => {
    const drag = this.foreignDrag(event);
    if (!drag) return;
    event.stopPropagation();
    const valid = this.accepts(drag.card, drag.origin);
    this.mark(valid ? 'valid' : 'invalid');
    if (valid) event.preventDefault();
    if (event.dataTransfer)
      event.dataTransfer.dropEffect = valid ? 'move' : 'none';
  };

  private readonly onDragLeave = (event: DragEvent): void => {
    if (!event.relatedTarget || !this.contains(event.relatedTarget as Node))
      this.mark('none');
  };

  private readonly onDrop = (event: DragEvent): void => {
    const drag = this.foreignDrag(event);
    if (!drag) return;
    event.stopPropagation();
    this.mark('none');
    if (!this.accepts(drag.card, drag.origin)) return;
    event.preventDefault();
    drag.origin.moveCard(drag.card, this, this.indexAt(event), 'pointer');
    dragging.card = undefined;
    dragging.origin = undefined;
  };

  private readonly onDragEnd = (): void => {
    dragging.card = undefined;
    dragging.origin = undefined;
    for (const group of this.ownerDocument.querySelectorAll('war-card-group'))
      group.removeAttribute('data-drop-target');
  };

  private indexAt(event: DragEvent): number {
    const target = event.target;
    const over = target instanceof Element ? target.closest('war-card') : null;
    const cards = this.cards();
    const index = over ? cards.indexOf(over as GroupCard) : -1;
    if (!over || index < 0) return -1;
    const rect = over.getBoundingClientRect();
    const before =
      this.orientation === 'horizontal'
        ? isRtl(this, this.i18n, this.direction)
          ? event.clientX >= rect.left + rect.width / 2
          : event.clientX < rect.left + rect.width / 2
        : event.clientY < rect.top + rect.height / 2;
    return before ? index : index + 1;
  }

  /** Alt+Shift+Arrow moves the focused card to the previous or next group of the same `drag-group`. */
  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (
      !event.altKey ||
      !event.shiftKey ||
      event.ctrlKey ||
      event.metaKey ||
      !this.dragGroup
    )
      return;
    const rtl = isRtl(this, this.i18n, this.direction);
    const steps: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: 1,
      ArrowUp: -1,
    };
    const step = steps[event.key];
    const own = this.cards();
    const card = event
      .composedPath()
      .find((node): node is GroupCard => isCard(node) && own.includes(node));
    if (!step || !card) return;
    event.preventDefault();
    event.stopPropagation();
    const root = this.getRootNode() as ParentNode;
    const peers = [
      ...root.querySelectorAll<WarCardGroup>('war-card-group'),
    ].filter((group) => group.dragGroup === this.dragGroup);
    for (
      let i = peers.indexOf(this) + step;
      i >= 0 && i < peers.length;
      i += step
    ) {
      const target = peers[i];
      if (target && this.moveCard(card, target, -1, 'keyboard')) return;
    }
  };
}

defineWarElement('card-group', WarCardGroup);
