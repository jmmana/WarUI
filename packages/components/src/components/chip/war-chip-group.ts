import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr } from '../../base/variants.js';
import type { WarChip } from './war-chip.js';
import { sortByLocale as sortChipsByLocale } from './chip-i18n.js';

const SELECTION_MODES = ['none', 'single', 'multiple'] as const;
const MAX_SKELETONS = 24;

export type WarChipGroupSelectionMode = (typeof SELECTION_MODES)[number];

const ITEM_FIELDS = [
  'count',
  'tone',
  'status',
  'avatar',
  'appearance',
  'reason',
] as const;
const PERSIST_VERSION = 1;

let groupId = 0;

/** A recent or saved entry shown as an input chip with remove and pin actions. */
export interface WarChipRecent {
  value: string;
  label: string;
  pinned: boolean;
  data?: unknown;
}

/** The part of `Storage` the group uses to persist chips. */
export type WarChipStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

interface Row {
  value: string;
  label: string;
  data: unknown;
  record: Record<string, unknown>;
}

function toCount(value: unknown, fallback: number, max = Infinity): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), max) : fallback;
}

/** Text of a string or finite number; anything else (objects, NaN, empty text) gives undefined. */
function textOf(value: unknown): string | undefined {
  if (typeof value === 'string') return value || undefined;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isChip(node: unknown): node is WarChip {
  return node instanceof HTMLElement && node.localName === 'war-chip';
}

/**
 * Lays out `war-chip` children and manages their selection.
 * @tag war-chip-group
 * @attr {string} label - Visible label; it names the group for assistive technology.
 * @attr {boolean} label-hidden - Hide the label visually; it still names the group.
 * @attr {WarChipGroupSelectionMode} selection-mode - `none | single | multiple`; invalid values fall back to `none`.
 * @attr {string} value - Comma separated values of the selected chips. Unknown values are ignored.
 * @attr {boolean} required - In `single` mode the selected chip cannot be deselected by the user.
 * @attr {number} max-selected - Largest number of selected chips in `multiple` mode; invalid or 0 means no limit.
 * @attr {boolean} disabled - Disable every chip of the group.
 * @attr {boolean} readonly - Keep chips focusable but block selection and removal.
 * @attr {boolean} scrollable - Single line that scrolls horizontally, with fades and arrow buttons.
 * @attr {number} max-visible - Show only the first N chips and a `+N` button that expands the rest; invalid or 0 means no limit.
 * @attr {boolean} expanded - Show every chip even when `max-visible` is set.
 * @attr {string} more-label - Accessible name prefix of the `+N` button (default `Show more`).
 * @attr {string} less-label - Text of the button that collapses the group again (default `Show less`).
 * @attr {boolean} loading - Show skeleton chips instead of the children and mark the group busy.
 * @attr {number} loading-count - Number of skeleton chips (default 3, at most 24).
 * @attr {string} loading-label - Screen-reader text while loading (default `Loading`).
 * @attr {string} scroll-start-label - Accessible name of the scroll-to-start arrow (default `Scroll back`).
 * @attr {string} scroll-end-label - Accessible name of the scroll-to-end arrow (default `Scroll forward`).
 * @attr {string} name - Form field name. The group is form-associated: it submits one entry per value (the selected chips, or every enabled chip when `selection-mode` is `none`). Form reset restores the initial items and selection.
 * @prop {unknown[]} items - Data that renders one chip per entry (a string, a number or an object). Chips are reused on update. Invalid entries (null, arrays, empty text) are dropped. Objects map `item-label` and `item-value`, and may carry `count`, `tone`, `status`, `avatar`, `appearance`, `reason`, `variant` and `disabled`; the whole entry is the chip's `data`.
 * @attr {string} item-label - Field of an item used as the label (default `label`).
 * @attr {string} item-value - Field of an item used as the string value (default `value`; an object value falls back to the label).
 * @attr {string} item-variant - Chip variant of the item chips (default `default`; use `input` to make them removable).
 * @attr {boolean} unique - `add()` rejects an item whose value is already present.
 * @attr {boolean} filters - Filter bar: shows how many filters are active and a clear-all button, and emits `war-filters-change`.
 * @attr {string} clear-label - Text of the clear-all button (default `Clear all`).
 * @attr {string} active-label - Word after the number of active filters (default `active`).
 * @attr {boolean} disable-empty - Disable chips whose `count` is 0.
 * @attr {boolean} roving - Arrow keys, Home and End move focus among the chips; the group is a single tab stop (the active chip keeps its own buttons tabbable).
 * @attr {boolean} roving-wrap - With `roving`, the arrows wrap from the last chip to the first and back.
 * @attr {string} persist-key - Remembers items, selection and recent entries under this key in storage. Restored once, when the group first renders; unreadable or foreign data is ignored.
 * @prop {WarChipStorage | null} storage - Storage used by `persist-key`; defaults to `localStorage` when it is available. `null` turns persistence off.
 * @prop {WarChipRecent[]} recent - Recent or saved entries shown after the other chips as clickable input chips with pin and remove actions. Pinned entries come first and are kept; duplicates are merged.
 * @attr {number} max-recent - Largest number of recent entries (default 5); invalid or 0 means 5.
 * @slot - `war-chip` elements, in the order they are shown.
 * @fires {CustomEvent<{value:string[],mode:string}>} war-selection-change - The selection of the group changed through user input.
 * @fires {CustomEvent<{value:string,label:string,data:unknown,index:number}>} war-add - Cancelable, before `add()` appends an item.
 * @fires {CustomEvent<{value:string,label:string,data:unknown,index:number}>} war-remove - Cancelable, before a chip is removed (remove button, Backspace, Delete or `remove()`). Chips of `items` and `recent` are removed unless it is cancelled; chips written in markup are left to the host.
 * @fires {CustomEvent<{values:string[],count:number}>} war-clear - Cancelable, before `clear()` empties the items and the selection.
 * @fires {CustomEvent<{items:unknown[],reason:string}>} war-items-change - After the items changed; `reason` is `add`, `remove`, `clear` or `reset`. Order of one change: `war-add`/`war-remove`/`war-clear` (cancelable) then the change, then `war-items-change`, then `war-filters-change`. A throwing listener never stops the change.
 * @fires {CustomEvent<{count:number,values:string[],reason:string}>} war-filters-change - With `filters`, after an item or the selection changed; `reason` is `add`, `remove`, `clear` or `select`.
 * @fires {CustomEvent<{recent:WarChipRecent[],reason:string}>} war-recent-change - After a recent entry was added, removed, pinned or unpinned (`add`, `remove`, `pin`, `unpin`).
 * @fires {CustomEvent<{value:string,label:string,data:unknown}>} war-recent-select - A recent chip was activated.
 * @fires {CustomEvent<{component:string,action:string}>} war-interaction - Plain, content-free report of a user or API action (`add`, `remove`, `clear`, `select`, `recent-add`, `recent-remove`, `recent-select`, `recent-pin`) so the host can measure itself. The library sends nothing anywhere; a disabled group reports nothing.
 * @fires {CustomEvent<{expanded:boolean}>} war-expand - The +N button expanded or collapsed the group.
 * @csspart base - Container of label and chips.
 * @csspart label - Visible label.
 * @csspart chips - Row of chips.
 * @csspart more - The `+N` / `Show less` button.
 * @csspart scroll-start - Arrow towards the start of a scrollable group.
 * @csspart scroll-end - Arrow towards the end of a scrollable group.
 * @csspart skeleton - Skeleton chip shown while loading.
 * @csspart filters - Filter bar footer with the status and the clear button.
 * @csspart filters-status - Live region with the number of active filters.
 * @csspart clear - Clear-all button.
 * @cssprop --war-chip-group-gap - Space between chips (default `--war-space-sm`).
 */
export class WarChipGroup extends WarElement {
  static development = false;
  static override properties = {
    label: { reflect: true },
    labelHidden: { type: Boolean, attribute: 'label-hidden', reflect: true },
    selectionMode: { attribute: 'selection-mode', reflect: true },
    value: {
      converter: {
        fromAttribute: (text: string | null): string[] =>
          text ? text.split(',').filter(Boolean) : [],
      },
    },
    required: { type: Boolean, reflect: true },
    maxSelected: { type: Number, attribute: 'max-selected', reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    scrollable: { type: Boolean, reflect: true },
    maxVisible: { type: Number, attribute: 'max-visible', reflect: true },
    expanded: { type: Boolean, reflect: true },
    moreLabel: { attribute: 'more-label' },
    lessLabel: { attribute: 'less-label' },
    loading: { type: Boolean, reflect: true },
    loadingCount: { type: Number, attribute: 'loading-count', reflect: true },
    loadingLabel: { attribute: 'loading-label' },
    scrollStartLabel: { attribute: 'scroll-start-label' },
    scrollEndLabel: { attribute: 'scroll-end-label' },
    name: { reflect: true },
    items: { attribute: false },
    itemLabel: { attribute: 'item-label' },
    itemValue: { attribute: 'item-value' },
    itemVariant: { attribute: 'item-variant' },
    unique: { type: Boolean, reflect: true },
    filters: { type: Boolean, reflect: true },
    clearLabel: { attribute: 'clear-label' },
    activeLabel: { attribute: 'active-label' },
    disableEmpty: { type: Boolean, attribute: 'disable-empty', reflect: true },
    roving: { type: Boolean, reflect: true },
    rovingWrap: { type: Boolean, attribute: 'roving-wrap', reflect: true },
    persistKey: { attribute: 'persist-key' },
    storage: { attribute: false },
    recent: { attribute: false },
    maxRecent: { type: Number, attribute: 'max-recent', reflect: true },
    chipCount: { state: true },
    canScrollStart: { state: true },
    canScrollEnd: { state: true },
  };

  static readonly formAssociated = true;

  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    css`
      :host {
        display: block;
        position: relative;
        --war-chip-group-gap: var(--war-space-sm);
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs);
        min-inline-size: 0;
      }
      .item {
        display: contents;
      }
      [part='label'] {
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-semibold);
        overflow-wrap: anywhere;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .viewport {
        position: relative;
        min-inline-size: 0;
      }
      [part='chips'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-chip-group-gap);
        min-inline-size: 0;
      }
      :host([scrollable]) [part='chips'] {
        flex-wrap: nowrap;
        overflow-x: auto;
        overscroll-behavior-inline: contain;
        touch-action: pan-x;
        scrollbar-width: none;
        padding-block: var(--war-space-xs);
        padding-inline: var(--war-space-xs);
      }
      :host([scrollable]) [part='chips']::-webkit-scrollbar {
        display: none;
      }
      :host([scrollable]) ::slotted(*) {
        flex: none;
      }
      ::slotted([data-war-overflow]) {
        display: none !important;
      }
      :host([loading]) [part='chips'] ::slotted(*) {
        display: none !important;
      }
      [part='filters'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-sm);
        font-size: var(--war-font-size-sm);
      }
      [part='clear'] {
        padding-inline: var(--war-space-sm);
        padding-block: var(--war-space-xs);
        border: 0;
        background: transparent;
        color: var(--war-color-primary);
        font: inherit;
        text-decoration: underline;
        cursor: pointer;
      }
      [part='more'],
      [part='scroll-start'],
      [part='scroll-end'] {
        flex: none;
        min-block-size: var(--war-control-block-size);
        min-inline-size: var(--war-control-block-size);
        padding-inline: var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        font-size: var(--war-font-size-sm);
        cursor: pointer;
      }
      [part='more']:hover,
      [part='scroll-start']:hover,
      [part='scroll-end']:hover {
        background: color-mix(
          in srgb,
          currentColor 12%,
          var(--war-color-surface)
        );
      }
      [part='scroll-start'],
      [part='scroll-end'] {
        position: absolute;
        inset-block: 0;
        margin-block: auto;
        z-index: 1;
        padding-inline: 0;
      }
      [part='scroll-start'] {
        inset-inline-start: 0;
      }
      [part='scroll-end'] {
        inset-inline-end: 0;
      }
      [part='scroll-start'] span,
      [part='scroll-end'] span {
        display: inline-block;
      }
      :host(:dir(rtl)) [part='scroll-start'] span,
      :host(:dir(rtl)) [part='scroll-end'] span {
        transform: scaleX(-1);
      }
      .fade {
        position: absolute;
        inset-block: 0;
        inline-size: var(--war-space-xl, var(--war-space-lg));
        pointer-events: none;
      }
      .fade[data-edge='start'] {
        inset-inline-start: 0;
        background: linear-gradient(
          to right,
          var(--war-color-surface),
          transparent
        );
      }
      .fade[data-edge='end'] {
        inset-inline-end: 0;
        background: linear-gradient(
          to left,
          var(--war-color-surface),
          transparent
        );
      }
      :host(:dir(rtl)) .fade[data-edge='start'] {
        background: linear-gradient(
          to left,
          var(--war-color-surface),
          transparent
        );
      }
      :host(:dir(rtl)) .fade[data-edge='end'] {
        background: linear-gradient(
          to right,
          var(--war-color-surface),
          transparent
        );
      }
      [part='skeleton'] {
        display: inline-block;
        inline-size: calc(var(--war-control-block-size) * 2.5);
        block-size: var(--war-control-block-size);
        border-radius: calc(var(--war-radius-lg) * 100);
        background: var(
          --war-color-neutral-container,
          var(--war-color-surface)
        );
        animation: war-chip-group-pulse 1.2s ease-in-out infinite;
      }
      @keyframes war-chip-group-pulse {
        50% {
          opacity: 0.5;
        }
      }
      @media (forced-colors: active) {
        [part='skeleton'] {
          border: var(--war-border-width) solid GrayText;
        }
        [part='more'],
        [part='scroll-start'],
        [part='scroll-end'] {
          border-color: ButtonText;
        }
      }
      @media print {
        [part='scroll-start'],
        [part='scroll-end'],
        .fade {
          display: none;
        }
        :host([scrollable]) [part='chips'] {
          flex-wrap: wrap;
          overflow: visible;
        }
      }
    `,
  ];

  declare label: string;
  declare labelHidden: boolean;
  declare selectionMode: WarChipGroupSelectionMode;
  declare value: string[];
  declare required: boolean;
  declare maxSelected: number;
  declare disabled: boolean;
  declare readonly: boolean;
  declare scrollable: boolean;
  declare maxVisible: number;
  declare expanded: boolean;
  declare moreLabel: string;
  declare lessLabel: string;
  declare loading: boolean;
  declare loadingCount: number;
  declare loadingLabel: string;
  declare scrollStartLabel: string;
  declare scrollEndLabel: string;
  declare name: string;
  declare items: unknown[];
  declare itemLabel: string;
  declare itemValue: string;
  declare itemVariant: string;
  declare unique: boolean;
  declare filters: boolean;
  declare clearLabel: string;
  declare activeLabel: string;
  declare disableEmpty: boolean;
  declare roving: boolean;
  declare rovingWrap: boolean;
  declare persistKey: string | undefined;
  declare storage: WarChipStorage | null | undefined;
  declare recent: WarChipRecent[];
  declare maxRecent: number;
  declare private chipCount: number;
  declare private canScrollStart: boolean;
  declare private canScrollEnd: boolean;

  private readonly labelId = `war-chip-group-${++groupId}`;
  private resizeObserver: ResizeObserver | undefined;
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private formDisabled = false;
  private rows: Row[] = [];
  private pools = {
    items: new Map<string, WarChip>(),
    recent: new Map<string, WarChip>(),
  };
  private itemChips: WarChip[] = [];
  private recentChips: WarChip[] = [];
  private defaults: { items: unknown[]; value: string[]; recent: WarChipRecent[] } =
    { items: [], value: [], recent: [] };
  private persistReady = false;
  private activeChip: WarChip | undefined;
  private pendingFocus: number | undefined;

  constructor() {
    super();
    this.label = '';
    this.labelHidden = false;
    this.selectionMode = 'none';
    this.value = [];
    this.required = false;
    this.maxSelected = 0;
    this.disabled = false;
    this.readonly = false;
    this.scrollable = false;
    this.maxVisible = 0;
    this.expanded = false;
    this.moreLabel = 'Show more';
    this.lessLabel = 'Show less';
    this.loading = false;
    this.loadingCount = 3;
    this.loadingLabel = 'Loading';
    this.scrollStartLabel = 'Scroll back';
    this.scrollEndLabel = 'Scroll forward';
    this.name = '';
    this.items = [];
    this.itemLabel = 'label';
    this.itemValue = 'value';
    this.itemVariant = 'default';
    this.unique = false;
    this.filters = false;
    this.clearLabel = 'Clear all';
    this.activeLabel = 'active';
    this.disableEmpty = false;
    this.roving = false;
    this.rovingWrap = false;
    this.recent = [];
    this.maxRecent = 5;
    this.chipCount = 0;
    this.canScrollStart = false;
    this.canScrollEnd = false;
  }

  /** The chips of the group, in document order. */
  get chips(): WarChip[] {
    return [...this.children].filter(
      (child): child is WarChip => child.localName === 'war-chip',
    );
  }

  /** Number of chips hidden by `max-visible` (0 when expanded or unlimited). */
  get hiddenCount(): number {
    const limit = this.limit;
    return limit > 0 && !this.expanded
      ? Math.max(0, this.chipCount - limit)
      : 0;
  }

  private get limit(): number {
    return toCount(this.maxVisible, 0);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('war-change', this.handleChipChange);
    this.addEventListener('keydown', this.handleKeydown);
    this.disposables.add(() =>
      this.removeEventListener('keydown', this.handleKeydown),
    );
    this.disposables.add(() =>
      this.removeEventListener('war-change', this.handleChipChange),
    );
    const listeners: [string, EventListener][] = [
      ['war-remove', this.handleChipRemove],
      ['war-pin', this.handleChipPin],
      ['war-click', this.handleChipClick],
      ['keydown', this.handleRovingKeydown as EventListener],
      ['focusin', this.handleFocusin],
    ];
    for (const [type, listener] of listeners) {
      this.addEventListener(type, listener);
      this.disposables.add(() => this.removeEventListener(type, listener));
    }
    this.disposables.add(() => {
      this.resizeObserver?.disconnect();
      this.resizeObserver = undefined;
    });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasUpdated && this.value.length === 0) this.adoptPreset();
    if (!this.hasUpdated) {
      this.defaults = {
        items: Array.isArray(this.items) ? [...this.items] : [],
        value: Array.isArray(this.value) ? [...this.value] : [],
        recent: Array.isArray(this.recent) ? [...this.recent] : [],
      };
      this.restorePersisted();
    }
    this.sanitiseItems();
    if (changed.has('recent') || changed.has('maxRecent')) {
      const max = toCount(this.maxRecent, 5);
      this.maxRecent = max > 0 ? max : 5;
      this.recent = this.normaliseRecent(this.recent);
    }
    if (changed.has('selectionMode'))
      this.selectionMode = enumOr(this.selectionMode, SELECTION_MODES, 'none');
    if (changed.has('value')) {
      this.value = Array.isArray(this.value)
        ? this.value.filter((item): item is string => typeof item === 'string')
        : [];
    }
    if (changed.has('maxSelected'))
      this.maxSelected = toCount(this.maxSelected, 0);
    if (changed.has('maxVisible'))
      this.maxVisible = toCount(this.maxVisible, 0);
    if (changed.has('loadingCount'))
      this.loadingCount = toCount(this.loadingCount, 3, MAX_SKELETONS);
    if (changed.has('selectionMode') || changed.has('value'))
      this.value = this.normalise(this.value);
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.reconcileChips();
    this.syncChips();
    if (this.pendingFocus !== undefined) {
      const focusable = this.chips.filter((chip) => chip.focusable);
      focusable[Math.min(this.pendingFocus, focusable.length - 1)]?.focus();
      this.pendingFocus = undefined;
    }
    this.syncForm();
    if (
      this.persistReady &&
      (changed.has('items') || changed.has('value') || changed.has('recent'))
    )
      this.persist();
    this.persistReady = true;
    if (
      changed.has('selectionMode') &&
      this.selectionMode !== 'none' &&
      !this.label.trim() &&
      !this.hasAttribute('aria-label') &&
      !this.hasAttribute('aria-labelledby')
    ) {
      devWarn(
        'war-chip-group',
        'a selectable chip group needs a label as its accessible name.',
        WarChipGroup.development || isDevMode(),
      );
    }
    if (this.scrollable) this.observeScroller();
    else {
      this.resizeObserver?.disconnect();
      this.resizeObserver = undefined;
    }
  }

  /** Applies the mode and the limit to a list of values. */
  private normalise(values: readonly string[]): string[] {
    if (this.selectionMode === 'none') return [];
    const unique = [...new Set(values)];
    if (this.selectionMode === 'single') return unique.slice(0, 1);
    return this.maxSelected > 0 ? unique.slice(0, this.maxSelected) : unique;
  }

  /** Pushes group state (selection, disabled, read-only, overflow) into the chips. */
  private syncChips(): void {
    const chips = this.chips;
    const known = new Set(chips.map((chip) => chip.resolvedValue));
    const selected = new Set(this.value.filter((item) => known.has(item)));
    const limit = this.limit;
    chips.forEach((chip, index) => {
      chip.groupSelectable = this.selectionMode !== 'none';
      chip.groupDisabled = this.disabled;
      chip.groupReadonly = this.readonly;
      chip.groupDisableEmpty = this.disableEmpty;
      if (this.selectionMode !== 'none')
        chip.selected = selected.has(chip.resolvedValue);
      // Item semantics: each chip is a list item that knows its position.
      if (!chip.hasAttribute('role') || chip.hasAttribute('data-war-item')) {
        chip.setAttribute('role', 'listitem');
        chip.setAttribute('data-war-item', '');
      }
      chip.setAttribute('aria-posinset', String(index + 1));
      chip.setAttribute('aria-setsize', String(chips.length));
      chip.toggleAttribute(
        'data-war-overflow',
        limit > 0 && !this.expanded && index >= limit,
      );
    });
    if (this.chipCount !== chips.length) this.chipCount = chips.length;
    this.applyRoving();
  }

  /** Adopts chips that were marked `selected` in markup as the value. */
  private adoptPreset(): void {
    const preset = this.chips
      .filter((chip) => chip.selected)
      .map((chip) => chip.resolvedValue);
    if (preset.length > 0) this.value = this.normalise(preset);
  }

  private readonly handleSlotChange = (): void => {
    if (this.value.length === 0) this.adoptPreset();
    this.syncChips();
    this.measure();
  };

  /**
   * Arrow keys move focus between chips along the reading direction of the
   * focused chip: in right-to-left text ArrowLeft goes to the next chip.
   * With `roving` set, `handleRovingKeydown` takes over instead.
   */
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const { key } = event;
    if (
      this.roving ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)
    )
      return;
    const source = event.target;
    if (
      !(source instanceof HTMLElement) ||
      source.localName !== 'war-chip' ||
      source.parentElement !== this
    )
      return;
    const chips = this.chips.filter(
      (chip) =>
        !chip.hasAttribute('data-war-overflow') && chip.focusableControl,
    );
    const index = chips.indexOf(source as WarChip);
    if (index < 0) return;
    let next: number;
    if (key === 'Home') next = 0;
    else if (key === 'End') next = chips.length - 1;
    else {
      const forward =
        (key === 'ArrowRight') ===
        ((source as WarChip).resolvedDirection === 'ltr');
      next = index + (forward ? 1 : -1);
    }
    const target = chips[next];
    if (!target || target === source) return;
    event.preventDefault();
    target.focusableControl?.focus();
  };

  private readonly handleChipChange = (event: Event): void => {
    const chip = event.target;
    if (!(chip instanceof HTMLElement) || chip.parentElement !== this) return;
    if (chip.localName !== 'war-chip') return;
    const { selected, value } = (
      event as CustomEvent<{
        selected: boolean;
        value: string;
      }>
    ).detail;
    const mode = this.selectionMode;
    if (mode === 'none' || this.disabled || this.readonly) {
      event.preventDefault();
      return;
    }
    let next: string[];
    if (mode === 'single') {
      if (!selected && this.required) {
        event.preventDefault();
        return;
      }
      next = selected ? [value] : [];
    } else if (selected) {
      if (this.maxSelected > 0 && this.value.length >= this.maxSelected) {
        event.preventDefault();
        return;
      }
      next = [...this.value, value];
    } else {
      next = this.value.filter((item) => item !== value);
    }
    this.value = this.normalise(next);
    this.emit('selection-change', { value: [...this.value], mode });
    this.notifyFilters('select');
    this.hook('select');
  };

  /** Clears the selection programmatically, whatever `required` says. */
  reset(): void {
    this.value = [];
  }

  // ---- events -------------------------------------------------------------

  /** Dispatches a group event; a throwing host listener never stops the change. */
  private fire<T>(name: string, detail: T, cancelable = false): boolean {
    try {
      return this.emit(name, detail, { cancelable });
    } catch {
      return true;
    }
  }

  /** Reports a content-free interaction to the host. */
  private hook(action: string): void {
    if (this.disabled) return;
    this.fire('interaction', { component: 'war-chip-group', action });
  }

  private notifyFilters(reason: string): void {
    if (!this.filters) return;
    const values = this.activeValues;
    this.fire('filters-change', { count: values.length, values, reason });
  }

  // ---- items --------------------------------------------------------------

  private normaliseItem(item: unknown): Row | undefined {
    const plain = textOf(item);
    if (plain !== undefined)
      return { value: plain, label: plain, data: item, record: {} };
    if (!isRecord(item)) return undefined;
    const rawLabel = textOf(item[this.itemLabel]);
    const rawValue = textOf(item[this.itemValue]);
    const label = rawLabel ?? rawValue;
    if (label === undefined) return undefined;
    return { value: rawValue ?? label, label, data: item, record: item };
  }

  /** Drops invalid items so `items` and the rendered chips share their indexes. */
  private sanitiseItems(): void {
    const source: unknown[] = Array.isArray(this.items) ? this.items : [];
    const rows: Row[] = [];
    const valid: unknown[] = [];
    for (const item of source) {
      const row = this.normaliseItem(item);
      if (!row) continue;
      rows.push(row);
      valid.push(item);
    }
    if (valid.length !== source.length || source !== this.items)
      this.items = valid;
    this.rows = rows;
  }

  private indexOfItem(target: unknown): number {
    const direct = this.items.indexOf(target);
    if (direct >= 0) return direct;
    const key = textOf(target);
    return key === undefined
      ? -1
      : this.rows.findIndex((row) => row.value === key);
  }

  /** Appends an item. Returns false when it is invalid, a duplicate under `unique`, or `war-add` was cancelled. Safe before the element is connected. */
  add(item: unknown): boolean {
    const source: unknown[] = Array.isArray(this.items) ? this.items : [];
    const row = this.normaliseItem(item);
    if (!row) return false;
    this.sanitiseItems();
    if (this.unique && this.rows.some((other) => other.value === row.value))
      return false;
    const detail = {
      value: row.value,
      label: row.label,
      data: row.data,
      index: source.length,
    };
    if (!this.fire('add', detail, true)) return false;
    this.items = [...this.items, item];
    this.sanitiseItems();
    this.fire('items-change', { items: [...this.items], reason: 'add' });
    this.notifyFilters('add');
    this.hook('add');
    return true;
  }

  /**
   * Removes the item that is the given object or has the given value (first match). Returns false when none matches or `war-remove` was cancelled.
   * Called without an argument it keeps the native meaning and removes the group from the document.
   */
  override remove(...target: [item?: unknown]): boolean {
    if (target.length === 0) {
      super.remove();
      return true;
    }
    this.sanitiseItems();
    return this.removeItemAt(this.indexOfItem(target[0]));
  }

  private removeItemAt(index: number, keepFocus = false): boolean {
    const row = this.rows[index];
    if (!row) return false;
    const detail = {
      value: row.value,
      label: row.label,
      data: row.data,
      index,
    };
    if (!this.fire('remove', detail, true)) return false;
    // A listener may have changed the items; find the entry again.
    const current =
      this.items[index] === row.data ? index : this.items.indexOf(row.data);
    if (current < 0) return false;
    if (keepFocus) this.pendingFocus = current;
    this.items = this.items.filter((_, i) => i !== current);
    this.sanitiseItems();
    this.fire('items-change', { items: [...this.items], reason: 'remove' });
    this.notifyFilters('remove');
    this.hook('remove');
    return true;
  }

  /** Removes every item and clears the selection. Returns false when there was nothing to clear or `war-clear` was cancelled. */
  clear(): boolean {
    this.sanitiseItems();
    const hadSelection = this.selectionMode !== 'none' && this.value.length > 0;
    if (this.rows.length === 0 && !hadSelection) return false;
    const values = this.rows.map((row) => row.value);
    const count = this.activeValues.length;
    if (!this.fire('clear', { values, count }, true)) return false;
    this.items = [];
    this.rows = [];
    if (hadSelection) {
      this.value = [];
      this.fire('selection-change', { value: [], mode: this.selectionMode });
    }
    this.fire('items-change', { items: [], reason: 'clear' });
    this.notifyFilters('clear');
    this.hook('clear');
    return true;
  }

  /** Sets the count of the first chip with the given value; live update for facets. */
  setCount(value: string, count: number): boolean {
    const chip = this.chips.find((candidate) => candidate.resolvedValue === value);
    if (!chip) return false;
    chip.count = count;
    return true;
  }

  /** Sorts data-driven `items` using locale-aware collation (`Intl.Collator`). */
  sortByLocale(
    locale = this.ownerDocument.documentElement.lang || 'en',
    options?: Intl.CollatorOptions,
  ): void {
    this.sanitiseItems();
    const sorted = sortChipsByLocale(
      this.rows,
      (row) => row.label,
      locale,
      options,
    );
    this.items = sorted.map((row) => row.data);
    this.sanitiseItems();
    this.fire('items-change', { items: [...this.items], reason: 'sort' });
  }

  /** Values that count as active: the selection, or every enabled chip when nothing is selectable. */
  get activeValues(): string[] {
    if (this.selectionMode !== 'none') return [...this.value];
    const managed = new Set<Element>([...this.itemChips, ...this.recentChips]);
    const fixed = this.chips
      .filter((chip) => !managed.has(chip) && !chip.isDisabled)
      .map((chip) => chip.resolvedValue);
    return [...fixed, ...this.rows.map((row) => row.value)];
  }

  /** The `data` of the selected chips, or of every active chip when nothing is selectable. */
  get selectedData(): unknown[] {
    const values = new Set(this.activeValues);
    return this.chips
      .filter((chip) => values.has(chip.resolvedValue))
      .map((chip) => chip.data);
  }

  /** Creates, updates, reorders and removes the chips that `items` and `recent` describe. */
  private reconcileChips(): void {
    const recent = this.recent;
    this.itemChips = this.reconcilePool(
      'items',
      this.rows.map((row) => ({
        row,
        apply: (chip: WarChip) => {
          const record = row.record;
          chip.label = row.label;
          chip.value = row.value;
          chip.data = row.data;
          chip.variant = (textOf(record.variant) ??
            this.itemVariant) as WarChip['variant'];
          const bag = chip as unknown as Record<string, unknown>;
          for (const field of ITEM_FIELDS)
            if (field in record) bag[field] = record[field];
          if ('disabled' in record) chip.disabled = record.disabled === true;
        },
      })),
    );
    this.recentChips = this.reconcilePool(
      'recent',
      recent.map((entry) => ({
        row: { value: entry.value } as Row,
        apply: (chip: WarChip) => {
          chip.label = entry.label;
          chip.value = entry.value;
          chip.data = entry.data ?? entry;
          chip.variant = 'input';
          chip.clickable = true;
          chip.pinnable = true;
          chip.pinned = entry.pinned;
        },
      })),
    );
    const managed = [...this.itemChips, ...this.recentChips];
    const set = new Set<Element>(managed);
    const fixed = this.chips.filter((chip) => !set.has(chip));
    let previous: Element | undefined = fixed.at(-1);
    for (const chip of managed) {
      const wanted: Element | null = previous
        ? previous.nextElementSibling
        : this.firstElementChild;
      if (wanted !== chip) this.insertBefore(chip, wanted);
      previous = chip;
    }
  }

  private reconcilePool(
    kind: 'items' | 'recent',
    entries: { row: Row; apply: (chip: WarChip) => void }[],
  ): WarChip[] {
    const old = this.pools[kind];
    const next = new Map<string, WarChip>();
    const seen = new Map<string, number>();
    const result: WarChip[] = [];
    for (const { row, apply } of entries) {
      const occurrence = seen.get(row.value) ?? 0;
      seen.set(row.value, occurrence + 1);
      const key = `${occurrence}:${row.value}`;
      let chip = old.get(key);
      old.delete(key);
      chip ??= this.ownerDocument.createElement('war-chip') as WarChip;
      apply(chip);
      next.set(key, chip);
      result.push(chip);
    }
    for (const stale of old.values()) stale.remove();
    this.pools[kind] = next;
    return result;
  }

  private readonly handleChipRemove = (event: Event): void => {
    const chip = event.target;
    if (!isChip(chip) || chip.parentElement !== this || event.defaultPrevented)
      return;
    event.stopPropagation();
    const hadFocus = chip.matches(':focus-within');
    const itemIndex = this.itemChips.indexOf(chip);
    if (itemIndex >= 0) {
      this.removeItemAt(itemIndex, hadFocus);
      return;
    }
    const recentIndex = this.recentChips.indexOf(chip);
    if (recentIndex >= 0) {
      this.removeRecent(chip.resolvedValue);
      return;
    }
    // Chips written in markup: report to the host, which decides.
    this.fire(
      'remove',
      {
        value: chip.resolvedValue,
        label: chip.label,
        data: chip.data,
        index: this.chips.indexOf(chip),
      },
      true,
    );
  };

  private readonly handleChipPin = (event: Event): void => {
    const chip = event.target;
    if (!isChip(chip) || event.defaultPrevented) return;
    if (!this.recentChips.includes(chip)) return;
    const { pinned } = (event as CustomEvent<{ pinned: boolean }>).detail;
    this.pinRecent(chip.resolvedValue, pinned);
  };

  private readonly handleChipClick = (event: Event): void => {
    const chip = event.target;
    if (!isChip(chip) || event.defaultPrevented) return;
    if (!this.recentChips.includes(chip)) return;
    this.fire('recent-select', {
      value: chip.resolvedValue,
      label: chip.label,
      data: chip.data,
    });
    this.hook('recent-select');
  };

  /** Renders the clear-all button of the filter bar. */
  private clearAll(): void {
    if (this.clear()) void this.updateComplete.then(() => this.focus());
  }

  // ---- recent and saved entries ------------------------------------------

  private toRecent(entry: unknown): WarChipRecent | undefined {
    const plain = textOf(entry);
    if (plain !== undefined)
      return { value: plain, label: plain, pinned: false };
    if (!isRecord(entry)) return undefined;
    const label = textOf(entry.label) ?? textOf(entry.value);
    if (label === undefined) return undefined;
    return {
      value: textOf(entry.value) ?? label,
      label,
      pinned: entry.pinned === true,
      ...('data' in entry ? { data: entry.data } : {}),
    };
  }

  /** Merges duplicates, puts pinned entries first and applies `max-recent`. */
  private normaliseRecent(list: unknown): WarChipRecent[] {
    if (!Array.isArray(list)) return [];
    const seen = new Set<string>();
    const entries: WarChipRecent[] = [];
    for (const item of list) {
      const entry = this.toRecent(item);
      if (!entry || seen.has(entry.value)) continue;
      seen.add(entry.value);
      entries.push(entry);
    }
    const pinned = entries.filter((entry) => entry.pinned);
    const rest = entries.filter((entry) => !entry.pinned);
    return [
      ...pinned,
      ...rest.slice(0, Math.max(0, this.maxRecent - pinned.length)),
    ];
  }

  /** Adds (or moves to the front) a recent entry. Returns false when it is invalid or the list is full of pinned entries. */
  addRecent(entry: unknown): boolean {
    const added = this.toRecent(entry);
    if (!added) return false;
    const previous = this.recent.find((other) => other.value === added.value);
    const next = this.normaliseRecent([
      { ...added, pinned: previous?.pinned ?? added.pinned },
      ...this.recent.filter((other) => other.value !== added.value),
    ]);
    if (!next.some((other) => other.value === added.value)) return false;
    this.recent = next;
    this.fire('recent-change', { recent: [...next], reason: 'add' });
    this.hook('recent-add');
    return true;
  }

  /** Removes a recent entry by value. Returns false when it is not there. */
  removeRecent(value: string): boolean {
    if (!this.recent.some((entry) => entry.value === value)) return false;
    this.recent = this.recent.filter((entry) => entry.value !== value);
    this.fire('recent-change', { recent: [...this.recent], reason: 'remove' });
    this.hook('recent-remove');
    return true;
  }

  /** Pins or unpins a recent entry; pinned entries are listed first and never dropped by the limit. */
  pinRecent(value: string, pinned = true): boolean {
    const entry = this.recent.find((other) => other.value === value);
    if (!entry) return false;
    if (entry.pinned === pinned) return true;
    this.recent = this.normaliseRecent(
      this.recent.map((other) =>
        other === entry ? { ...other, pinned } : other,
      ),
    );
    this.fire('recent-change', {
      recent: [...this.recent],
      reason: pinned ? 'pin' : 'unpin',
    });
    this.hook('recent-pin');
    return true;
  }

  // ---- keyboard roving ----------------------------------------------------

  private chipOfEvent(event: Event): WarChip | undefined {
    return event
      .composedPath()
      .find(
        (node): node is WarChip =>
          isChip(node) && node.parentElement === this,
      );
  }

  private readonly handleFocusin = (event: Event): void => {
    if (!this.roving) return;
    const chip = this.chipOfEvent(event);
    if (!chip || chip === this.activeChip) return;
    this.activeChip = chip;
    this.applyRoving();
  };

  private readonly handleRovingKeydown = (event: KeyboardEvent): void => {
    if (
      !this.roving ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const inMenu = event
      .composedPath()
      .some(
        (node) =>
          node instanceof HTMLElement && node.getAttribute('part') === 'menu',
      );
    const chip = this.chipOfEvent(event);
    if (!chip || inMenu) return;
    const list = this.chips.filter((candidate) => candidate.focusable);
    const index = list.indexOf(chip);
    if (index < 0) return;
    const rtl = this.direction === 'rtl';
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = index + (rtl ? -1 : 1);
        break;
      case 'ArrowLeft':
        next = index + (rtl ? 1 : -1);
        break;
      case 'ArrowDown':
        next = index + 1;
        break;
      case 'ArrowUp':
        next = index - 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = list.length - 1;
        break;
      default:
        return;
    }
    if (next < 0 || next >= list.length)
      next = this.rovingWrap
        ? (next + list.length) % list.length
        : Math.min(Math.max(next, 0), list.length - 1);
    event.preventDefault();
    list[next]?.focus();
  };

  /** Makes the active chip the only tab stop once every chip has rendered. */
  private applyRoving(): void {
    const chips = this.chips;
    if (!this.roving) {
      for (const chip of chips) chip.rovingTabStop = true;
      return;
    }
    void Promise.all(chips.map((chip) => chip.updateComplete)).then(() => {
      if (!this.roving) return;
      const focusable = this.chips.filter((chip) => chip.focusable);
      const active =
        this.activeChip && focusable.includes(this.activeChip)
          ? this.activeChip
          : (focusable.find((chip) => chip.selected) ?? focusable[0]);
      this.activeChip = active;
      for (const chip of this.chips) chip.rovingTabStop = chip === active;
    });
  }

  /** Focuses the active chip, or the first one that can take focus. Does nothing before the chips exist. */
  override focus(options?: FocusOptions): void {
    const focusable = this.chips.filter((chip) => chip.focusable);
    const target =
      this.activeChip && focusable.includes(this.activeChip)
        ? this.activeChip
        : focusable[0];
    if (target) target.focus(options);
  }

  // ---- form association ---------------------------------------------------

  /** The form that owns the group, if any. */
  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  private syncForm(): void {
    if (!this.internals) return;
    if (this.disabled || this.formDisabled || !this.name) {
      this.internals.setFormValue(null);
      return;
    }
    const data = new FormData();
    for (const value of this.activeValues) data.append(this.name, value);
    this.internals.setFormValue(data);
  }

  formResetCallback(): void {
    this.items = [...this.defaults.items];
    this.recent = [...this.defaults.recent];
    this.value = [...this.defaults.value];
    this.fire('items-change', { items: [...this.items], reason: 'reset' });
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    this.syncForm();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (!(state instanceof FormData) || !this.name) return;
    const values = state
      .getAll(this.name)
      .filter((value): value is string => typeof value === 'string');
    if (this.selectionMode !== 'none') this.value = values;
    else if (this.items.length === 0 && this.chips.length === 0)
      this.items = values;
  }

  // ---- persistence --------------------------------------------------------

  private get store(): WarChipStorage | undefined {
    if (this.storage !== undefined) return this.storage ?? undefined;
    try {
      return this.ownerDocument.defaultView?.localStorage;
    } catch {
      return undefined; // storage blocked, for example in private mode
    }
  }

  private restorePersisted(): void {
    const key = this.persistKey;
    if (!key) return;
    try {
      const raw = this.store?.getItem(key);
      if (!raw) return;
      const data: unknown = JSON.parse(raw);
      if (!isRecord(data) || data.version !== PERSIST_VERSION) return;
      if (
        Array.isArray(data.value) &&
        data.value.every((item) => typeof item === 'string')
      )
        this.value = data.value;
      if (Array.isArray(data.items)) this.items = data.items as unknown[];
      if (Array.isArray(data.recent)) this.recent = data.recent as WarChipRecent[];
    } catch {
      /* unreadable or foreign data: keep the initial state */
    }
  }

  private persist(): void {
    const key = this.persistKey;
    if (!key) return;
    try {
      this.store?.setItem(
        key,
        JSON.stringify({
          version: PERSIST_VERSION,
          items: this.items,
          value: this.value,
          recent: this.recent,
        }),
      );
    } catch {
      /* storage full, blocked or the data is not serialisable */
    }
  }

  /** Forgets what `persist-key` stored. */
  clearPersisted(): void {
    const key = this.persistKey;
    if (!key) return;
    try {
      this.store?.removeItem(key);
    } catch {
      /* storage blocked */
    }
  }

  private toggleExpanded(): void {
    this.expanded = !this.expanded;
    this.emit('expand', { expanded: this.expanded });
  }

  private get scroller(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part="chips"]');
  }

  private observeScroller(): void {
    const scroller = this.scroller;
    if (
      !scroller ||
      this.resizeObserver ||
      typeof ResizeObserver === 'undefined'
    )
      return;
    this.resizeObserver = new ResizeObserver(() => this.measure());
    this.resizeObserver.observe(scroller);
  }

  /** Recomputes which scroll arrows are needed. */
  private measure(): void {
    const scroller = this.scroller;
    if (!this.scrollable || !scroller) {
      this.canScrollStart = false;
      this.canScrollEnd = false;
      return;
    }
    const offset = Math.abs(scroller.scrollLeft);
    this.canScrollStart = offset > 1;
    this.canScrollEnd =
      offset + scroller.clientWidth < scroller.scrollWidth - 1;
  }

  private scrollByPage(towardsEnd: boolean): void {
    const scroller = this.scroller;
    if (!scroller) return;
    const sign = (towardsEnd ? 1 : -1) * (this.direction === 'rtl' ? -1 : 1);
    const left = sign * Math.max(scroller.clientWidth * 0.8, 1);
    if (typeof scroller.scrollBy === 'function')
      scroller.scrollBy({ left, behavior: 'smooth' });
    else scroller.scrollLeft += left;
  }

  override render() {
    const hidden = this.hiddenCount;
    const limit = this.limit;
    const skeletons = this.loading ? this.loadingCount : 0;
    return html`<div part="base" aria-busy=${this.loading ? 'true' : 'false'}>
      ${
        this.label
          ? html`<span
              part="label"
              id=${this.labelId}
              class=${this.labelHidden ? 'sr-only' : ''}
              >${this.label}</span
            >`
          : nothing
      }
      <div
        class="viewport"
        role="group"
        aria-labelledby=${ifDefined(this.label ? this.labelId : undefined)}
      >
        ${
          this.scrollable && this.canScrollStart
            ? html`<span class="fade" data-edge="start"></span
                ><button
                  part="scroll-start"
                  type="button"
                  aria-label=${this.scrollStartLabel}
                  @click=${() => this.scrollByPage(false)}
                >
                  <span aria-hidden="true">‹</span>
                </button>`
            : nothing
        }
        <div part="chips" role="list" @scroll=${() => this.measure()}>
          ${
            skeletons > 0
              ? Array.from(
                  { length: skeletons },
                  () => html`<span part="skeleton" aria-hidden="true"></span>`,
                )
              : nothing
          }
          <slot @slotchange=${this.handleSlotChange}></slot>
          ${
            !this.loading && limit > 0 && this.chipCount > limit
              ? html`<span role="listitem" class="item"
                  ><button
                    part="more"
                    type="button"
                    aria-expanded=${this.expanded ? 'true' : 'false'}
                    aria-label=${this.expanded ? this.lessLabel : `${this.moreLabel} (${hidden})`}
                    @click=${() => this.toggleExpanded()}
                  >
                    ${this.expanded ? this.lessLabel : `+${hidden}`}
                  </button></span
                >`
              : nothing
          }
        </div>
        ${
          this.scrollable && this.canScrollEnd
            ? html`<span class="fade" data-edge="end"></span
                ><button
                  part="scroll-end"
                  type="button"
                  aria-label=${this.scrollEndLabel}
                  @click=${() => this.scrollByPage(true)}
                >
                  <span aria-hidden="true">›</span>
                </button>`
            : nothing
        }
      </div>
      ${
        this.filters
          ? html`<div part="filters">
              <span part="filters-status" role="status" aria-live="polite"
                >${
                  this.activeValues.length > 0
                    ? `${this.activeValues.length} ${this.activeLabel}`
                    : ''
                }</span
              >
              ${
                this.activeValues.length > 0 && !this.disabled && !this.readonly
                  ? html`<button
                      part="clear"
                      type="button"
                      @click=${() => this.clearAll()}
                    >
                      ${this.clearLabel}
                    </button>`
                  : nothing
              }
            </div>`
          : nothing
      }
      ${
        this.loading
          ? html`<span class="sr-only" role="status"
              >${this.loadingLabel}</span
            >`
          : nothing
      }
    </div>`;
  }
}

defineWarElement('chip-group', WarChipGroup);
