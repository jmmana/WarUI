import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  transferCanon,
  transferNormalize,
  transferPath,
  transferPlanMove,
  transferRange,
  type TransferEntry,
  type TransferFieldNames,
  type TransferIssue,
  type TransferKey,
  type TransferKeyEquality,
  type TransferSkipped,
} from './transfer-model.js';
import {
  transferFormat,
  transferListMessages,
  type TransferMessages,
} from './transfer-messages.js';
import { transferListStyles } from './transfer-styles.js';
import {
  transferMatchEntry,
  transferMatchRanges,
  transferSortEntries,
  type TransferRange,
  type TransferSearchOptions,
  type TransferSortKey,
} from './transfer-search.js';

export type TransferSide = string;
export type TransferTrigger =
  'button' | 'doubleClick' | 'keyboard' | 'api' | 'remove' | 'reset' | 'prune';
export type TransferDirection = 'toTarget' | 'toSource';
export interface TransferBucket {
  id: string;
  title?: string;
  allowDuplicates?: boolean;
}
export interface TransferChangeDetail {
  value: unknown;
  previousValue: unknown;
  direction: TransferDirection | undefined;
  from: string;
  to: string;
  movedKeys: TransferKey[];
  movedItems: unknown[];
  skippedKeys: TransferSkipped[];
  targetKeys: TransferKey[];
  trigger: TransferTrigger;
}
export interface TransferBeforeDetail {
  direction: TransferDirection | undefined;
  from: string;
  to: string;
  keys: TransferKey[];
  source: TransferTrigger;
  action: string;
}
export type TransferResult = TransferChangeDetail & { cancelled: boolean };
export interface TransferCustomButton {
  id: string;
  label: string;
  icon?: string;
  onClick?: (api: WarTransferList) => void;
  isDisabled?: (api: WarTransferList) => boolean;
}
export type TransferSelection = Record<string, TransferKey[]>;
export interface TransferViewState {
  query: string;
  options: Partial<TransferSearchOptions>;
  chips: Record<string, unknown[]>;
  sort?: { field?: string; direction: 'asc' | 'desc' };
}
export interface TransferFilterState {
  version: 1;
  [side: string]: TransferViewState | 1;
}
export interface TransferChip {
  field: string;
  label?: string;
  values: ReadonlyArray<unknown>;
  multiple?: boolean;
}
export interface TransferSortField {
  field: string;
  label?: string;
  type?: 'string' | 'number' | 'date' | 'natural';
}
export interface TransferProviderQuery {
  query: string;
  chips: Record<string, unknown[]>;
  sort: TransferViewState['sort'];
  offset: number;
  limit: number;
  signal: AbortSignal;
}
export type TransferProvider = (
  list: string,
  query: TransferProviderQuery,
) => Promise<{ items: readonly unknown[]; total?: number }>;
export interface TransferFilterContext {
  list: string;
  normalizedQuery: string;
  terms: string[];
  locale: string | undefined;
  fields: unknown;
}
type Buckets = Record<string, TransferKey[]>;
type Move = TransferDirection | { from: string; to: string };

const MODEL_PROPS = [
  'items',
  'fieldNames',
  'getItemKey',
  'getItemLabel',
  'keyEquality',
  'isItemDisabled',
  'isItemLocked',
  'disabledField',
  'lockedField',
  'disabledReasonField',
  'lockedReasonField',
];
const isObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object';

/**
 * A dual-list transfer control: move items between a source and one or more
 * target lists by checkbox, click, keyboard, button or API.
 *
 * @tag war-transfer-list
 * @fires {CustomEvent} war-change - A transfer was committed.
 * @fires {CustomEvent} war-selectionchange - The checked keys changed.
 * @fires {CustomEvent} war-beforetransfer - Cancelable; a transfer is about to happen.
 * @fires {CustomEvent} war-aftertransfer - A transfer was committed.
 * @fires {CustomEvent} war-limitreached - A min or max target count stopped a move.
 * @fires {CustomEvent} war-dataerror - The items had duplicate or invalid keys.
 * @csspart pane - One list pane.
 * @csspart list - The listbox.
 * @csspart item - One option.
 * @csspart buttons - The transfer button group.
 */
export class WarTransferList extends WarElement {
  static formAssociated = true;
  static override styles = [WarElement.styles, ...transferListStyles];
  static override properties: PropertyDeclarations = {
    items: { attribute: false },
    fieldNames: { attribute: false },
    getItemKey: { attribute: false },
    getItemLabel: { attribute: false },
    keyEquality: { attribute: 'key-equality' },
    sourceTitle: { attribute: 'source-title' },
    targetTitle: { attribute: 'target-title' },
    value: { attribute: false },
    defaultValue: { attribute: false },
    selectedKeys: { attribute: false },
    defaultSelectedKeys: { attribute: false },
    valueFormat: { attribute: 'value-format' },
    targetOrder: { attribute: 'target-order' },
    insertPosition: { attribute: 'insert-position' },
    missingKeyPolicy: { attribute: 'missing-key-policy' },
    renderMissingItem: { attribute: false },
    loading: { type: Boolean, reflect: true },
    targets: { attribute: false },
    membership: { attribute: false },
    sourceRetainsItems: { type: Boolean, attribute: 'source-retains-items' },
    name: { reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    selectionMode: { attribute: 'selection-mode' },
    selectOnRowClick: { type: Boolean, attribute: 'select-on-row-click' },
    rowClickBehavior: { attribute: 'row-click-behavior' },
    rangeSelection: { type: Boolean, attribute: 'range-selection' },
    showCheckboxes: { type: Boolean, attribute: 'show-checkboxes' },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    showSelectionCount: { type: Boolean, attribute: 'show-selection-count' },
    selectAllScope: { attribute: 'select-all-scope' },
    clearSelectionAfterMove: {
      type: Boolean,
      attribute: 'clear-selection-after-move',
    },
    showMoveAll: { type: Boolean, attribute: 'show-move-all' },
    showMoveFiltered: { type: Boolean, attribute: 'show-move-filtered' },
    filterText: { attribute: false },
    sourceSearch: { attribute: false },
    targetSearch: { attribute: false },
    searchOptions: { attribute: false },
    searchable: { type: Boolean },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    clearOnEscape: { type: Boolean, attribute: 'clear-on-escape' },
    showCounts: { type: Boolean, attribute: 'show-counts' },
    countFormat: { attribute: false },
    sortable: { type: Boolean },
    sortFields: { attribute: false },
    sortBy: { attribute: 'sort-by' },
    sortDirection: { attribute: 'sort-direction' },
    sortKeys: { attribute: false },
    sortComparator: { attribute: false },
    nullsPosition: { attribute: 'nulls-position' },
    sortLocale: { attribute: 'sort-locale' },
    sortCollation: { attribute: false },
    keepSourceOrder: { type: Boolean, attribute: 'keep-source-order' },
    orderKey: { attribute: false },
    filterPredicate: { attribute: false },
    filterPredicateMode: { attribute: 'filter-predicate-mode' },
    filterChips: { attribute: false },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    highlightClass: { attribute: 'highlight-class' },
    renderHighlight: { attribute: false },
    preserveHiddenSelection: {
      type: Boolean,
      attribute: 'preserve-hidden-selection',
    },
    transferScope: { attribute: 'transfer-scope' },
    hiddenSelectionNotice: {
      type: Boolean,
      attribute: 'hidden-selection-notice',
    },
    onTransferIntoFiltered: { attribute: 'on-transfer-into-filtered' },
    pinnedDuration: { type: Number, attribute: 'pinned-duration' },
    filterState: { attribute: false },
    defaultFilterState: { attribute: false },
    filterMode: { attribute: 'filter-mode' },
    dataProvider: { attribute: false },
    pageSize: { type: Number, attribute: 'page-size' },
    noResultsTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    noResultsActions: { attribute: false },
    onSearchChange: { attribute: false },
    onSearchInput: { attribute: false },
    onSearchClear: { attribute: false },
    onCountChange: { attribute: false },
    onSortChange: { attribute: false },
    onChipFilterChange: { attribute: false },
    onFilterStateChange: { attribute: false },
    onTransferFeedback: { attribute: false },
    transferOnDoubleClick: {
      type: Boolean,
      attribute: 'transfer-on-double-click',
    },
    doubleClickScope: { attribute: 'double-click-scope' },
    keyboardShortcuts: { type: Boolean, attribute: 'keyboard-shortcuts' },
    transferOnEnter: { type: Boolean, attribute: 'transfer-on-enter' },
    transferDirection: { attribute: 'transfer-direction' },
    showItemRemove: { type: Boolean, attribute: 'show-item-remove' },
    buttons: { attribute: false },
    buttonLabels: { attribute: false },
    showButtonTooltips: { type: Boolean, attribute: 'show-button-tooltips' },
    buttonPosition: { attribute: 'button-position', reflect: true },
    orientation: { reflect: true },
    disabledReasonField: { attribute: 'disabled-reason-field' },
    disabledField: { attribute: 'disabled-field' },
    lockedField: { attribute: 'locked-field' },
    lockedReasonField: { attribute: 'locked-reason-field' },
    isItemDisabled: { attribute: false },
    isItemLocked: { attribute: false },
    lockedSelectable: { type: Boolean, attribute: 'locked-selectable' },
    maxTargetItems: { type: Number, attribute: 'max-target-items' },
    minTargetItems: { type: Number, attribute: 'min-target-items' },
    overflowPolicy: { attribute: 'overflow-policy' },
    showCapacity: { type: Boolean, attribute: 'show-capacity' },
    transferPending: {
      type: Boolean,
      reflect: true,
      attribute: 'transfer-pending',
    },
    pendingIndicator: { type: Boolean, attribute: 'pending-indicator' },
    preserveSelectionOnFilter: {
      type: Boolean,
      attribute: 'preserve-selection-on-filter',
    },
    showHiddenSelectionHint: {
      type: Boolean,
      attribute: 'show-hidden-selection-hint',
    },
    moveHiddenSelected: { type: Boolean, attribute: 'move-hidden-selected' },
    messages: { attribute: false },
    beforeTransfer: { attribute: false },
    onChange: { attribute: false },
    onSelectionChange: { attribute: false },
    onBeforeTransfer: { attribute: false },
    onAfterTransfer: { attribute: false },
    onLimitReached: { attribute: false },
    onDataError: { attribute: false },
    onMissingKeys: { attribute: false },
    onItemDoubleClick: { attribute: false },
    onItemRemove: { attribute: false },
    onValidityChange: { attribute: false },
    onTransferRejected: { attribute: false },
    onKeyboardTransfer: { attribute: false },
    onDisabledItemClick: { attribute: false },
  };

  declare items: readonly unknown[];
  declare fieldNames: TransferFieldNames | undefined;
  declare getItemKey: ((item: unknown) => TransferKey) | undefined;
  declare getItemLabel: ((item: unknown) => string) | undefined;
  declare keyEquality: TransferKeyEquality;
  declare sourceTitle: string | undefined;
  declare targetTitle: string | undefined;
  declare value: unknown;
  declare defaultValue: unknown;
  declare selectedKeys: TransferSelection | undefined;
  declare defaultSelectedKeys: TransferSelection | undefined;
  declare valueFormat: 'keys' | 'items';
  declare targetOrder: 'append' | 'prepend' | 'source';
  declare insertPosition: 'start' | 'end' | undefined;
  declare missingKeyPolicy: 'retain' | 'prune';
  declare renderMissingItem: ((key: TransferKey) => string) | undefined;
  declare loading: boolean;
  declare targets: readonly TransferBucket[] | undefined;
  declare membership: 'exclusive' | 'shared';
  declare sourceRetainsItems: boolean | undefined;
  declare name: string;
  declare required: boolean;
  declare disabled: boolean;
  declare selectionMode: 'multiple' | 'single';
  declare selectOnRowClick: boolean;
  declare rowClickBehavior: 'toggle' | 'replace';
  declare rangeSelection: boolean;
  declare showCheckboxes: boolean;
  declare showSelectAll: boolean;
  declare showSelectionCount: boolean;
  declare selectAllScope: 'all' | 'filtered';
  declare clearSelectionAfterMove: boolean;
  declare showMoveAll: boolean;
  declare showMoveFiltered: boolean;
  declare filterText: string | Record<string, string> | undefined;
  declare sourceSearch: TransferSearchOptions | undefined;
  declare targetSearch: TransferSearchOptions | undefined;
  declare searchOptions: TransferSearchOptions | undefined;
  declare searchable: boolean;
  declare searchDebounce: number;
  declare clearOnEscape: boolean;
  declare showCounts: boolean;
  declare countFormat:
    | string
    | ((counts: Record<string, number | boolean | string>) => string)
    | undefined;
  declare sortable: boolean;
  declare sortFields: readonly TransferSortField[] | undefined;
  declare sortBy: string | undefined;
  declare sortDirection: 'asc' | 'desc';
  declare sortKeys: readonly TransferSortKey[] | undefined;
  declare sortComparator:
    ((a: TransferEntry, b: TransferEntry) => number) | undefined;
  declare nullsPosition: 'first' | 'last';
  declare sortLocale: string | undefined;
  declare sortCollation: Intl.CollatorOptions | undefined;
  declare keepSourceOrder: boolean;
  declare orderKey: string | ((item: unknown) => unknown) | undefined;
  declare filterPredicate:
    | ((item: unknown, query: string, ctx: TransferFilterContext) => boolean)
    | undefined;
  declare filterPredicateMode: 'replace' | 'and' | 'or';
  declare filterChips: readonly TransferChip[] | undefined;
  declare highlightMatches: boolean;
  declare highlightClass: string;
  declare renderHighlight:
    | ((text: string, ranges: TransferRange[]) => TemplateResult | string)
    | undefined;
  declare preserveHiddenSelection: boolean | undefined;
  declare transferScope: 'visibleSelected' | 'allSelected' | undefined;
  declare hiddenSelectionNotice: boolean | undefined;
  declare onTransferIntoFiltered: 'hide' | 'pinVisible' | 'clearFilter';
  declare pinnedDuration: number;
  declare filterState: TransferFilterState | undefined;
  declare defaultFilterState: TransferFilterState | undefined;
  declare filterMode: 'client' | 'server';
  declare dataProvider: TransferProvider | undefined;
  declare pageSize: number;
  declare noResultsTemplate:
    ((ctx: Record<string, unknown>) => TemplateResult | string) | undefined;
  declare emptyTemplate:
    ((ctx: Record<string, unknown>) => TemplateResult | string) | undefined;
  declare noResultsActions: readonly string[] | undefined;
  declare onSearchChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onSearchInput:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onSearchClear:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onCountChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onSortChange: ((detail: Record<string, unknown>) => void) | undefined;
  declare onChipFilterChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onFilterStateChange:
    ((state: TransferFilterState) => void) | undefined;
  declare onTransferFeedback:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare transferOnDoubleClick: boolean;
  declare doubleClickScope: 'item' | 'selection';
  declare keyboardShortcuts: boolean;
  declare transferOnEnter: boolean;
  declare transferDirection: 'both' | TransferDirection;
  declare showItemRemove: boolean;
  declare buttons: ReadonlyArray<string | TransferCustomButton> | undefined;
  declare buttonLabels: Record<string, string> | undefined;
  declare showButtonTooltips: boolean;
  declare buttonPosition: 'center' | 'top' | 'bottom';
  declare orientation: 'horizontal' | 'vertical';
  declare disabledField: string;
  declare disabledReasonField: string;
  declare lockedField: string;
  declare lockedReasonField: string;
  declare isItemDisabled: ((item: unknown) => boolean) | undefined;
  declare isItemLocked: ((item: unknown) => boolean) | undefined;
  declare lockedSelectable: boolean;
  declare maxTargetItems: number | undefined;
  declare minTargetItems: number | undefined;
  declare overflowPolicy: 'truncate' | 'reject';
  declare showCapacity: boolean;
  declare transferPending: boolean;
  declare pendingIndicator: boolean;
  declare preserveSelectionOnFilter: boolean;
  declare showHiddenSelectionHint: boolean;
  declare moveHiddenSelected: boolean;
  declare messages: Partial<TransferMessages> | undefined;
  declare beforeTransfer: BeforeHook | undefined;
  declare onChange:
    ((value: unknown, detail: TransferChangeDetail) => void) | undefined;
  declare onSelectionChange:
    | ((selection: TransferSelection, detail: Record<string, unknown>) => void)
    | undefined;
  declare onBeforeTransfer: BeforeHook | undefined;
  declare onAfterTransfer: ((detail: TransferChangeDetail) => void) | undefined;
  declare onLimitReached:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onDataError:
    ((detail: { issues: TransferIssue[] }) => void) | undefined;
  declare onMissingKeys: ((keys: TransferKey[]) => void) | undefined;
  declare onItemDoubleClick:
    ((key: TransferKey, side: string) => void) | undefined;
  declare onItemRemove: ((key: TransferKey) => void) | undefined;
  declare onValidityChange: ((valid: boolean) => void) | undefined;
  declare onTransferRejected:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onKeyboardTransfer:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onDisabledItemClick:
    ((key: TransferKey, reason: string | undefined) => void) | undefined;

  readonly internals: ElementInternals | undefined;
  #entries: TransferEntry[] = [];
  #byCanon = new Map<unknown, TransferEntry>();
  #stale = true;
  #inited = false;
  #uncontrolled: Buckets = {};
  #selection: TransferSelection = {};
  #anchor = new Map<string, unknown>();
  #focus = new Map<string, unknown>();
  #pendingFocus: { side: string; canon: unknown } | undefined;
  #lastIssues = '';
  #lastMissing = '';
  #valid = true;
  #live = '';
  #typed = '';
  #typedAt = 0;

  constructor() {
    super();
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
    this.items = [];
    this.keyEquality = 'strict';
    this.valueFormat = 'keys';
    this.targetOrder = 'append';
    this.missingKeyPolicy = 'retain';
    this.membership = 'exclusive';
    this.name = '';
    this.selectionMode = 'multiple';
    this.selectOnRowClick = true;
    this.rowClickBehavior = 'toggle';
    this.rangeSelection = true;
    this.showCheckboxes = true;
    this.showSelectAll = true;
    this.showSelectionCount = true;
    this.selectAllScope = 'filtered';
    this.clearSelectionAfterMove = true;
    this.transferOnDoubleClick = true;
    this.doubleClickScope = 'item';
    this.keyboardShortcuts = true;
    this.transferDirection = 'both';
    this.showButtonTooltips = true;
    this.buttonPosition = 'center';
    this.orientation = 'horizontal';
    this.disabledField = 'disabled';
    this.disabledReasonField = 'disabledReason';
    this.lockedField = 'locked';
    this.lockedReasonField = 'lockedReason';
    this.overflowPolicy = 'truncate';
    this.preserveSelectionOnFilter = true;
    this.disabled = false;
    this.required = false;
    this.loading = false;
    this.transferPending = false;
    this.searchDebounce = 0;
    this.sortDirection = 'asc';
    this.nullsPosition = 'last';
    this.filterPredicateMode = 'replace';
    this.highlightClass = 'highlight';
    this.onTransferIntoFiltered = 'hide';
    this.pinnedDuration = 0;
    this.filterMode = 'client';
    this.pageSize = 50;
  }

  // ---- model -------------------------------------------------------------

  #ensure(): void {
    if (!this.#stale) return;
    const r = transferNormalize(this.items, {
      fieldNames: this.fieldNames,
      getItemKey: this.getItemKey,
      getItemLabel: this.getItemLabel,
      isItemDisabled: this.isItemDisabled,
      isItemLocked: this.isItemLocked,
      keyEquality: this.keyEquality,
      disabledField: this.disabledField,
      lockedField: this.lockedField,
      disabledReasonField: this.disabledReasonField,
      lockedReasonField: this.lockedReasonField,
    });
    this.#entries = r.entries;
    this.#byCanon = new Map(r.entries.map((e) => [e.canon, e]));
    this.#stale = false;
    const sig = JSON.stringify(
      r.issues.map((i) => [i.type, i.keys.map(String)]),
    );
    if (sig !== this.#lastIssues) {
      this.#lastIssues = sig;
      if (r.issues.length)
        this.#fire('dataerror', 'onDataError', { issues: r.issues });
    }
  }

  get #ids(): string[] {
    return this.targets?.length ? this.targets.map((t) => t.id) : ['target'];
  }
  get #multi(): boolean {
    return Boolean(this.targets?.length);
  }
  get #shared(): boolean {
    return this.membership === 'shared';
  }
  #c(key: TransferKey): unknown {
    return transferCanon(key, this.keyEquality);
  }
  #itemKey(v: unknown): TransferKey {
    if (this.getItemKey) return this.getItemKey(v);
    if (isObject(v)) return transferPath(v, this.fieldNames?.key ?? 'key');
    return v;
  }
  #parse(raw: unknown): Buckets {
    const out: Buckets = {};
    for (const id of this.#ids) out[id] = [];
    const take = (id: string, list: unknown): void => {
      if (!Array.isArray(list)) return;
      const seen = new Set<unknown>();
      const bucket = out[id];
      if (!bucket) return;
      for (const v of list as unknown[]) {
        const key = this.valueFormat === 'items' ? this.#itemKey(v) : v;
        const canon = this.#c(key);
        if (seen.has(canon)) continue;
        seen.add(canon);
        bucket.push(key);
      }
    };
    if (Array.isArray(raw)) take(this.#ids[0] ?? 'target', raw);
    else if (isObject(raw)) for (const id of this.#ids) take(id, raw[id]);
    return out;
  }
  #buckets(): Buckets {
    return this.#parse(
      this.value !== undefined ? this.value : this.#uncontrolled,
    );
  }
  #out(buckets: Buckets): unknown {
    const conv = (keys: TransferKey[]): unknown[] =>
      this.valueFormat === 'items'
        ? keys.map((k) => this.#byCanon.get(this.#c(k))?.item ?? k)
        : [...keys];
    if (!this.#multi) return conv(buckets[this.#ids[0] ?? 'target'] ?? []);
    const rec: Record<string, unknown> = {};
    for (const id of this.#ids) rec[id] = conv(buckets[id] ?? []);
    return rec;
  }

  /** The current value: target keys, or one key list per target list. */
  getValue(): unknown {
    this.#ensure();
    return this.#out(this.#buckets());
  }

  /** Replaces the target membership without emitting a change. */
  setValue(value: unknown): void {
    this.#ensure();
    this.#uncontrolled = this.#parse(value);
    this.requestUpdate();
  }

  #entriesFor(side: string): TransferEntry[] {
    this.#ensure();
    const buckets = this.#buckets();
    if (side === 'source') {
      const base =
        this.filterMode === 'server' && this.#remote.has('source')
          ? (this.#remote.get('source') ?? [])
          : this.#entries;
      if (this.#shared || this.sourceRetainsItems) return base;
      const taken = new Set<unknown>();
      for (const id of this.#ids)
        for (const k of buckets[id] ?? []) taken.add(this.#c(k));
      return base.filter((e) => !taken.has(e.canon));
    }
    const out: TransferEntry[] = [];
    for (const key of buckets[side] ?? []) {
      const found = this.#byCanon.get(this.#c(key));
      if (found) out.push(found);
      else if (this.missingKeyPolicy === 'retain')
        out.push({
          key,
          canon: this.#c(key),
          item: key,
          label: this.renderMissingItem
            ? this.renderMissingItem(key)
            : String(key),
          description: undefined,
          disabled: false,
          locked: false,
          reason: undefined,
          missing: true,
        });
    }
    return out;
  }
  // ---- view state: search, chips, sort ---------------------------------------

  #view: Record<string, TransferViewState> = {};
  #raw = new Map<string, string>();
  #timers = new Map<string, ReturnType<typeof setTimeout>>();
  #pinned = new Map<string, Set<unknown>>();
  #lastCounts = new Map<string, string>();
  #remote = new Map<string, TransferEntry[]>();
  #remoteTotal = new Map<string, number>();
  #aborts = new Map<string, AbortController>();

  #viewOf(side: string): TransferViewState {
    const src = this.filterState ?? undefined;
    const fromState = src?.[side];
    const v =
      (fromState && typeof fromState === 'object' ? fromState : undefined) ??
      this.#view[side];
    return {
      query: v?.query ?? '',
      options: v?.options ?? {},
      chips: v?.chips ?? {},
      sort: v?.sort,
    };
  }
  #filterOf(side: string): string {
    const q = this.#viewOf(side).query;
    if (q) return q;
    const f = this.filterText;
    if (this.#viewTouched.has(side)) return q;
    if (typeof f === 'string') return f;
    return f?.[side] ?? (side !== 'source' ? f?.['target'] : undefined) ?? '';
  }
  #viewTouched = new Set<string>();
  /** The state of every list's search, chips and sort; versioned. */
  getFilterState(): TransferFilterState {
    const out: TransferFilterState = { version: 1 };
    for (const side of ['source', ...this.#ids]) {
      const v = this.#viewOf(side);
      out[side] = { ...v, query: this.#filterOf(side) };
    }
    return out;
  }
  /** Replaces the filter state (emits only when the state is controlled). */
  setFilterState(state: TransferFilterState): void {
    if (this.filterState === undefined) {
      for (const side of Object.keys(state)) {
        const v = state[side];
        if (v && typeof v === 'object') {
          this.#view[side] = { ...v };
          this.#viewTouched.add(side);
          this.#raw.delete(side);
        }
      }
      this.#afterView();
    }
    this.#fire('filterstatechange', 'onFilterStateChange', { state }, [state]);
  }
  #setView(side: string, patch: Partial<TransferViewState>): void {
    const cur = { ...this.#viewOf(side), query: this.#filterOf(side) };
    const next = { ...cur, ...patch };
    const state = { ...this.getFilterState(), [side]: next };
    if (this.filterState === undefined) {
      this.#view[side] = next;
      this.#viewTouched.add(side);
      this.#pinned.delete(side);
      this.#afterView();
    }
    this.#fire('filterstatechange', 'onFilterStateChange', { state }, [state]);
    this.#queryRemote(side);
  }
  #afterView(): void {
    if (!this.preserveSelectionOnFilter) this.#pruneToVisible();
    this.requestUpdate();
  }
  #searchOpts(side: string): TransferSearchOptions {
    const own = side === 'source' ? this.sourceSearch : this.targetSearch;
    return {
      locale: this.sortLocale,
      ...this.searchOptions,
      ...own,
      ...this.#viewOf(side).options,
    };
  }
  #passes(side: string, e: TransferEntry): boolean {
    const q = this.#filterOf(side).trim();
    const opts = this.#searchOpts(side);
    if (q) {
      const base = transferMatchEntry(e, q, opts);
      const pred = this.filterPredicate;
      if (pred) {
        const terms = q.split(/\s+/).filter(Boolean);
        const ok = pred(e.item, q, {
          list: side,
          normalizedQuery: q.toLowerCase(),
          terms,
          locale: opts.locale,
          fields: opts.fields ?? ['label'],
        });
        const mode = this.filterPredicateMode;
        if (
          !(mode === 'replace' ? ok : mode === 'and' ? base && ok : base || ok)
        )
          return false;
      } else if (!base) return false;
    }
    for (const [field, values] of Object.entries(this.#viewOf(side).chips)) {
      if (!values.length) continue;
      const v = transferPath(e.item, field);
      if (!values.some((x) => this.#c(x) === this.#c(v))) return false;
    }
    return true;
  }
  #hasFilter(side: string): boolean {
    const v = this.#viewOf(side);
    return (
      this.#filterOf(side).trim() !== '' ||
      Object.values(v.chips).some((c) => c.length > 0)
    );
  }
  #sortKeys(side: string): TransferSortKey[] {
    const v = this.#viewOf(side).sort;
    const type = (field?: string) =>
      this.sortFields?.find((f) => f.field === field)?.type;
    if (v)
      return [{ field: v.field, direction: v.direction, type: type(v.field) }];
    if (this.sortKeys?.length) return [...this.sortKeys];
    if (this.sortBy)
      return [
        {
          field: this.sortBy,
          direction: this.sortDirection,
          type: type(this.sortBy),
        },
      ];
    return [];
  }
  #visible(side: string): TransferEntry[] {
    const all = this.#entriesFor(side);
    const pinned = this.#pinned.get(side);
    let list =
      this.filterMode === 'server' || !this.#hasFilter(side)
        ? all
        : all.filter((e) => this.#passes(side, e) || pinned?.has(e.canon));
    const keys = this.#sortKeys(side);
    if (keys.length || this.sortComparator)
      list = transferSortEntries(list, keys, {
        locale: this.sortLocale,
        collation: this.sortCollation,
        nullsPosition: this.nullsPosition,
        comparator: this.sortComparator,
      });
    else if (this.keepSourceOrder && side !== 'source') {
      const pos = (e: TransferEntry): unknown =>
        typeof this.orderKey === 'function'
          ? this.orderKey(e.item)
          : this.orderKey
            ? transferPath(e.item, this.orderKey)
            : this.#entries.indexOf(e);
      list = [...list].sort((a, b) => {
        const x = pos(a);
        const y = pos(b);
        return typeof x === 'number' && typeof y === 'number'
          ? x - y
          : String(x).localeCompare(String(y));
      });
    }
    return list;
  }
  /** Visible, total and checked counts of one list. */
  getCounts(side: string): Record<string, number | boolean> {
    const total =
      this.filterMode === 'server' && this.#remoteTotal.has(side)
        ? (this.#remoteTotal.get(side) ?? 0)
        : this.#entriesFor(side).length;
    const visible = this.#visible(side).length;
    const pinned = [...(this.#pinned.get(side) ?? [])].filter(
      (k) =>
        !this.#passes(
          side,
          this.#byCanon.get(k) ?? ({ label: '', item: k } as TransferEntry),
        ),
    ).length;
    return {
      visible,
      total,
      selected: (this.#sel()[side] ?? []).length,
      pinned,
      filtered: this.#hasFilter(side),
    };
  }
  #countText(side: string): string {
    const c = this.getCounts(side);
    const f = this.countFormat;
    if (typeof f === 'function') return f(c);
    const template = f ?? (c['filtered'] ? '{visible} / {total}' : '{total}');
    return transferFormat(this.messages?.['countTemplate'] ?? template, {
      visible: c['visible'] as number,
      total: c['total'] as number,
      selected: c['selected'] as number,
    });
  }
  /** Ranges of a row's label that match its list's query. */
  getMatchRanges(item: unknown, side = 'source'): TransferRange[] {
    this.#ensure();
    const e = this.#entries.find((x) => x.item === item);
    return e
      ? transferMatchRanges(
          e.label,
          this.#filterOf(side),
          this.#searchOpts(side),
        )
      : [];
  }
  /** Re-runs the filters of one list or of all lists. */
  refilter(side?: string): void {
    void side;
    this.requestUpdate();
  }
  #applyQuery(side: string, text: string): void {
    this.#timers.delete(side);
    this.#setView(side, { query: text });
    this.#fire('searchchange', 'onSearchChange', { list: side, query: text });
  }
  #input(side: string, text: string): void {
    this.#raw.set(side, text);
    this.#fire('searchinput', 'onSearchInput', { list: side, query: text });
    const wait = this.#searchOpts(side).debounce ?? this.searchDebounce;
    const old = this.#timers.get(side);
    if (old) clearTimeout(old);
    if (wait > 0)
      this.#timers.set(
        side,
        setTimeout(() => this.#applyQuery(side, text), wait),
      );
    else this.#applyQuery(side, text);
    this.requestUpdate();
  }
  /** Applies a pending debounced query now. */
  flushSearch(side = 'source'): void {
    const timer = this.#timers.get(side);
    if (!timer) return;
    clearTimeout(timer);
    this.#applyQuery(side, this.#raw.get(side) ?? '');
  }
  /** Empties the search of one list, or of all of them. */
  clearSearch(side?: string): void {
    for (const id of side ? [side] : ['source', ...this.#ids]) {
      const timer = this.#timers.get(id);
      if (timer) clearTimeout(timer);
      this.#raw.set(id, '');
      this.#applyQuery(id, '');
      this.#fire('searchclear', 'onSearchClear', { list: id });
    }
    void this.updateComplete.then(() => {
      if (side)
        this.renderRoot
          .querySelector<HTMLElement>(`[data-side="${side}"] .search-input`)
          ?.focus();
    });
  }
  /** Sorts one list. */
  setSort(
    side: string,
    field: string | undefined,
    direction: 'asc' | 'desc' = 'asc',
  ): void {
    this.#setView(side, {
      sort: field === undefined ? undefined : { field, direction },
    });
    this.#fire('sortchange', 'onSortChange', { list: side, field, direction });
  }
  /** Sets the chosen values of one chip field. */
  setChipFilter(side: string, field: string, values: readonly unknown[]): void {
    const chips = { ...this.#viewOf(side).chips, [field]: [...values] };
    this.#setView(side, { chips });
    this.#fire('chipfilterchange', 'onChipFilterChange', {
      list: side,
      field,
      values: [...values],
    });
  }
  #resetAll(side: string): void {
    this.clearSearch(side);
    this.#setView(side, { chips: {}, sort: undefined });
  }
  #queryRemote(side: string): void {
    if (this.filterMode !== 'server' || !this.dataProvider) return;
    this.#aborts.get(side)?.abort();
    const ctl = new AbortController();
    this.#aborts.set(side, ctl);
    const v = this.#viewOf(side);
    void this.dataProvider(side, {
      query: this.#filterOf(side),
      chips: v.chips,
      sort: v.sort,
      offset: 0,
      limit: this.pageSize,
      signal: ctl.signal,
    }).then(
      (r) => {
        if (ctl.signal.aborted || this.#aborts.get(side) !== ctl) return;
        const known = transferNormalize(r.items, this.#normalizeOptions());
        const fresh = known.entries.map((e) => this.#byCanon.get(e.canon) ?? e);
        for (const e of fresh)
          if (!this.#byCanon.has(e.canon)) this.#byCanon.set(e.canon, e);
        this.#remote.set(side, fresh);
        this.#remoteTotal.set(side, r.total ?? fresh.length);
        this.requestUpdate();
      },
      () => undefined,
    );
  }
  #normalizeOptions() {
    return {
      fieldNames: this.fieldNames,
      getItemKey: this.getItemKey,
      getItemLabel: this.getItemLabel,
      isItemDisabled: this.isItemDisabled,
      isItemLocked: this.isItemLocked,
      keyEquality: this.keyEquality,
    };
  }

  #selectable(e: TransferEntry): boolean {
    return (
      !e.disabled && !this.disabled && (!e.locked || this.lockedSelectable)
    );
  }
  #movable(e: TransferEntry): boolean {
    return !e.disabled && !e.locked;
  }
  #titleOf(side: string): string {
    if (side === 'source') return this.sourceTitle ?? this.#t('sourceTitle');
    const t = this.targets?.find((b) => b.id === side);
    return t?.title ?? this.targetTitle ?? this.#t('targetTitle');
  }
  #t(key: string, values: Record<string, string | number> = {}): string {
    return transferFormat(
      this.messages?.[key] ?? transferListMessages[key] ?? key,
      values,
    );
  }

  // ---- events ------------------------------------------------------------

  #fire(
    name: string,
    callback: string,
    detail: Record<string, unknown>,
    args: unknown[] = [detail],
    cancelable = false,
  ): boolean {
    const event = new CustomEvent(`war-${name}`, {
      detail,
      bubbles: true,
      composed: true,
      cancelable,
    });
    this.dispatchEvent(event);
    const cb = (this as unknown as Record<string, unknown>)[callback];
    if (typeof cb === 'function') (cb as (...a: unknown[]) => void)(...args);
    return !event.defaultPrevented;
  }

  // ---- selection ---------------------------------------------------------

  #sel(): TransferSelection {
    return this.selectedKeys ?? this.#selection;
  }
  /** The checked keys of one list, or of every list. */
  getSelection(side?: string): TransferKey[] | TransferSelection {
    const s = this.#sel();
    if (side) return [...(s[side] ?? [])];
    const out: TransferSelection = {};
    for (const id of ['source', ...this.#ids]) out[id] = [...(s[id] ?? [])];
    return out;
  }
  #commitSelection(
    side: string,
    keys: TransferKey[],
    trigger: string,
  ): boolean {
    const prev = this.#sel()[side] ?? [];
    if (
      prev.length === keys.length &&
      prev.every((k, i) => this.#c(k) === this.#c(keys[i]))
    )
      return false;
    const next = {
      ...(this.getSelection() as TransferSelection),
      [side]: keys,
    };
    if (this.selectedKeys === undefined) this.#selection = next;
    this.requestUpdate();
    this.#fire(
      'selectionchange',
      'onSelectionChange',
      { selection: next, side, keys, trigger },
      [next, { selection: next, side, keys, trigger }],
    );
    return true;
  }
  /** Checks exactly these keys; unknown or disabled keys are reported. */
  setSelection(
    side: string,
    keys: readonly TransferKey[],
    trigger = 'api',
  ): { accepted: TransferKey[]; ignored: TransferSkipped[] } {
    const list = this.#entriesFor(side);
    const map = new Map(list.map((e) => [e.canon, e]));
    const accepted: TransferKey[] = [];
    const ignored: TransferSkipped[] = [];
    for (const key of keys) {
      const e = map.get(this.#c(key));
      if (!e) ignored.push({ key, reason: 'unknown' });
      else if (e.disabled) ignored.push({ key, reason: 'disabled' });
      else if (e.locked && !this.lockedSelectable)
        ignored.push({ key, reason: 'locked' });
      else if (!accepted.some((a) => this.#c(a) === e.canon))
        accepted.push(e.key);
    }
    const next =
      this.selectionMode === 'single' ? accepted.slice(-1) : accepted;
    this.#commitSelection(side, next, trigger);
    return { accepted: next, ignored };
  }
  clearSelection(side?: string): void {
    for (const id of side ? [side] : ['source', ...this.#ids])
      this.#commitSelection(id, [], 'api');
  }
  /** Checks every selectable item of a list (the visible ones by default). */
  selectAll(side = 'source'): void {
    if (this.selectionMode === 'single') return;
    const pool =
      this.selectAllScope === 'all'
        ? this.#entriesFor(side)
        : this.#visible(side);
    const keep = this.preserveSelectionOnFilter
      ? (this.#sel()[side] ?? [])
      : [];
    const keys = [...keep];
    for (const e of pool)
      if (this.#selectable(e) && !keys.some((k) => this.#c(k) === e.canon))
        keys.push(e.key);
    this.#commitSelection(side, keys, 'api');
  }
  #pick(
    side: string,
    entry: TransferEntry,
    mods: { shift: boolean; additive: boolean; toggle: boolean },
  ): void {
    if (entry.disabled) {
      this.#fire(
        'disableditemclick',
        'onDisabledItemClick',
        { key: entry.key, reason: entry.reason },
        [entry.key, entry.reason],
      );
      return;
    }
    if (!this.#selectable(entry)) return;
    const cur = (this.#sel()[side] ?? []).slice();
    const has = cur.some((k) => this.#c(k) === entry.canon);
    const anchor = this.#anchor.get(side);
    const multi = this.selectionMode === 'multiple';
    let next: TransferKey[];
    if (multi && mods.shift && this.rangeSelection && anchor !== undefined) {
      const range = transferRange(
        this.#visible(side),
        anchor,
        entry.canon,
        (e) => this.#selectable(e),
      );
      next = mods.additive
        ? [
            ...cur,
            ...range.filter((k) => !cur.some((c) => this.#c(c) === this.#c(k))),
          ]
        : range;
    } else if (!multi) next = has ? [] : [entry.key];
    else if (
      this.rowClickBehavior === 'replace' &&
      !mods.additive &&
      !mods.toggle
    )
      next = [entry.key];
    else
      next = has
        ? cur.filter((k) => this.#c(k) !== entry.canon)
        : [...cur, entry.key];
    if (!mods.shift) this.#anchor.set(side, entry.canon);
    this.#focus.set(side, entry.canon);
    this.#commitSelection(side, next, 'user');
  }

  // ---- transfers ---------------------------------------------------------

  #resolve(move: Move): {
    from: string;
    to: string;
    direction: TransferDirection | undefined;
  } {
    if (typeof move === 'object')
      return {
        ...move,
        direction:
          move.to === 'source'
            ? 'toSource'
            : move.from === 'source'
              ? 'toTarget'
              : undefined,
      };
    const t = this.#ids[0] ?? 'target';
    return move === 'toTarget'
      ? { from: 'source', to: t, direction: move }
      : { from: t, to: 'source', direction: move };
  }
  #allowed(direction: TransferDirection | undefined): boolean {
    return (
      this.transferDirection === 'both' ||
      direction === undefined ||
      direction === this.transferDirection
    );
  }

  /** Moves specific keys; resolves once the hooks have run. */
  moveKeys(
    keys: readonly TransferKey[],
    move: Move,
    trigger: TransferTrigger = 'api',
    action = 'moveKeys',
  ): Promise<TransferResult> {
    this.#ensure();
    const { from, to, direction } = this.#resolve(move);
    const buckets = this.#buckets();
    const empty = (
      cancelled: boolean,
      skipped: TransferSkipped[] = [],
    ): TransferResult => ({
      value: this.#out(buckets),
      previousValue: this.#out(buckets),
      direction,
      from,
      to,
      movedKeys: [],
      movedItems: [],
      skippedKeys: skipped,
      targetKeys: [...(buckets[to] ?? [])],
      trigger,
      cancelled,
    });
    if (this.disabled || (trigger !== 'remove' && !this.#allowed(direction))) {
      if (!this.#allowed(direction))
        devWarn(
          'war-transfer-list',
          `transfer ${String(direction)} is not allowed in ${this.transferDirection} mode`,
        );
      return Promise.resolve(empty(true));
    }
    const origin = new Set<unknown>(this.#entriesFor(from).map((e) => e.canon));
    const destBucket = to === 'source' ? undefined : buckets[to];
    const count = destBucket?.length ?? 0;
    const max = to !== 'source' ? this.maxTargetItems : undefined;
    const min =
      from !== 'source' && !this.#shared
        ? this.minTargetItems
        : from !== 'source'
          ? this.minTargetItems
          : undefined;
    const plan = transferPlanMove({
      keys,
      byCanon: this.#byCanon,
      equality: this.keyEquality,
      origin,
      room: max === undefined ? Infinity : Math.max(0, max - count),
      leaveRoom:
        min === undefined
          ? Infinity
          : Math.max(0, (buckets[from]?.length ?? 0) - min),
      overflow: this.overflowPolicy,
      destination: destBucket
        ? new Set(destBucket.map((k) => this.#c(k)))
        : undefined,
    });
    if (plan.limited) {
      this.#fire('limitreached', 'onLimitReached', {
        attemptedKeys: plan.limited.attempted,
        acceptedKeys: plan.limited.accepted,
        rejectedKeys: plan.limited.rejected,
        limit: plan.limited.limit === 'max' ? max : min,
        kind: plan.limited.limit,
      });
    }
    const before: TransferBeforeDetail = {
      direction,
      from,
      to,
      keys: plan.accepted,
      source: trigger,
      action,
    };
    const hook = this.onBeforeTransfer ?? this.beforeTransfer;
    const ok = this.#fire('beforetransfer', '__none', { ...before }, [], true);
    if (!ok || plan.accepted.length === 0) {
      if (!ok)
        this.#fire('transferrejected', 'onTransferRejected', {
          ...before,
          reason: 'vetoed',
        });
      return Promise.resolve(empty(!ok, plan.skipped));
    }
    const commit = (allowed: TransferKey[]): TransferResult =>
      this.#commit(allowed, plan.skipped, before, buckets);
    let verdict: ReturnType<BeforeHook> = true;
    if (hook) {
      try {
        verdict = hook(before);
      } catch {
        verdict = false;
      }
    }
    const settle = (v: boolean | TransferKey[] | void): TransferResult => {
      if (v === false) {
        this.#fire('transferrejected', 'onTransferRejected', {
          ...before,
          reason: 'vetoed',
        });
        return empty(true, plan.skipped);
      }
      if (Array.isArray(v)) {
        const set = new Set(v.map((k) => this.#c(k)));
        const keep = plan.accepted.filter((k) => set.has(this.#c(k)));
        const dropped = plan.accepted
          .filter((k) => !set.has(this.#c(k)))
          .map((key) => ({ key, reason: 'vetoed' }));
        plan.skipped.push(...dropped);
        if (!keep.length) return empty(true, plan.skipped);
        return commit(keep);
      }
      return commit(plan.accepted);
    };
    if (verdict && typeof (verdict as Promise<unknown>).then === 'function') {
      this.transferPending = true;
      return (verdict as Promise<boolean | TransferKey[] | void>).then(
        (v) => {
          this.transferPending = false;
          return settle(v);
        },
        () => {
          this.transferPending = false;
          return settle(false);
        },
      );
    }
    return Promise.resolve(settle(verdict as boolean | TransferKey[]));
  }

  #commit(
    keys: TransferKey[],
    skipped: TransferSkipped[],
    before: TransferBeforeDetail,
    previous: Buckets,
  ): TransferResult {
    const { from, to, direction, source: trigger } = before;
    const next: Buckets = {};
    for (const id of this.#ids) next[id] = [...(previous[id] ?? [])];
    const moving = new Set(keys.map((k) => this.#c(k)));
    if (from !== 'source')
      next[from] = (next[from] ?? []).filter((k) => !moving.has(this.#c(k)));
    if (to !== 'source') {
      const dest = next[to] ?? [];
      const have = new Set(dest.map((k) => this.#c(k)));
      const add = keys.filter((k) => !have.has(this.#c(k)));
      const order =
        this.insertPosition === 'start'
          ? 'prepend'
          : this.insertPosition === 'end'
            ? 'append'
            : this.targetOrder;
      let merged = order === 'prepend' ? [...add, ...dest] : [...dest, ...add];
      if (order === 'source') {
        const pos = new Map(this.#entries.map((e, i) => [e.canon, i]));
        merged = merged
          .slice()
          .sort(
            (a, b) =>
              (pos.get(this.#c(a)) ?? 1e9) - (pos.get(this.#c(b)) ?? 1e9),
          );
      }
      next[to] = merged;
    }
    const value = this.#out(next);
    const detail: TransferChangeDetail = {
      value,
      previousValue: this.#out(previous),
      direction,
      from,
      to,
      movedKeys: keys,
      movedItems: keys.map((k) => this.#byCanon.get(this.#c(k))?.item ?? k),
      skippedKeys: skipped,
      targetKeys: [...(next[to === 'source' ? from : to] ?? [])],
      trigger,
    };
    if (this.value === undefined) this.#uncontrolled = next;
    if (this.clearSelectionAfterMove)
      this.#commitSelection(
        from,
        (this.#sel()[from] ?? []).filter((k) => !moving.has(this.#c(k))),
        'transfer',
      );
    if (to !== 'source' && this.#hasFilter(to)) {
      const hiddenIds = keys.filter((k) => {
        const e = this.#byCanon.get(this.#c(k));
        return e ? !this.#passes(to, e) : false;
      });
      const mode = this.onTransferIntoFiltered;
      if (hiddenIds.length && mode === 'pinVisible') {
        const pin = this.#pinned.get(to) ?? new Set<unknown>();
        for (const k of hiddenIds) pin.add(this.#c(k));
        this.#pinned.set(to, pin);
        if (this.pinnedDuration > 0)
          setTimeout(() => {
            for (const k of hiddenIds) pin.delete(this.#c(k));
            this.requestUpdate();
          }, this.pinnedDuration);
      } else if (hiddenIds.length && mode === 'clearFilter') {
        this.clearSearch(to);
        this.#setView(to, { chips: {} });
      }
      this.#fire('transferfeedback', 'onTransferFeedback', {
        movedIds: keys,
        hiddenIds,
        list: to,
      });
    }
    this.#live = this.#t('moved', {
      count: keys.length,
      title: this.#titleOf(to),
    });
    this.requestUpdate();
    this.#fire(
      'change',
      'onChange',
      detail as unknown as Record<string, unknown>,
      [value, detail],
    );
    this.#fire(
      'aftertransfer',
      'onAfterTransfer',
      detail as unknown as Record<string, unknown>,
      [detail],
    );
    return { ...detail, cancelled: false };
  }

  #selectedMovable(from: string): TransferKey[] {
    const pool = this.moveHiddenSelected
      ? this.#entriesFor(from)
      : this.#visible(from);
    const sel = new Set((this.#sel()[from] ?? []).map((k) => this.#c(k)));
    return pool.filter((e) => sel.has(e.canon)).map((e) => e.key);
  }
  /** Moves the checked items of the origin list. */
  moveSelected(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    const { from } = this.#resolve(move);
    return this.moveKeys(
      this.#selectedMovable(from),
      move,
      trigger,
      'moveSelected',
    );
  }
  /** Moves every item that is neither disabled nor locked. */
  moveAll(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    const { from } = this.#resolve(move);
    return this.moveKeys(
      this.#entriesFor(from)
        .filter((e) => this.#movable(e))
        .map((e) => e.key),
      move,
      trigger,
      'moveAll',
    );
  }
  /** Moves the items that match the origin list's filter. */
  moveFiltered(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    const { from } = this.#resolve(move);
    return this.moveKeys(
      this.#visible(from)
        .filter((e) => this.#movable(e))
        .map((e) => e.key),
      move,
      trigger,
      'moveFiltered',
    );
  }
  moveToTarget(): Promise<TransferResult> {
    return this.moveSelected('toTarget');
  }
  moveToSource(): Promise<TransferResult> {
    return this.moveSelected('toSource');
  }
  /** Restores the default value and clears the checked keys. */
  reset(): void {
    this.#ensure();
    const before = this.#out(this.#buckets());
    this.#uncontrolled = this.#parse(this.defaultValue ?? []);
    this.#selection = { ...(this.defaultSelectedKeys ?? {}) };
    this.requestUpdate();
    void before;
  }
  /** True while the target counts are within the minimum and maximum. */
  get isValid(): boolean {
    this.#ensure();
    const n = this.#ids.reduce(
      (a, id) => a + (this.#buckets()[id]?.length ?? 0),
      0,
    );
    return (
      (this.minTargetItems === undefined || n >= this.minTargetItems) &&
      (this.maxTargetItems === undefined || n <= this.maxTargetItems) &&
      !(this.required && n === 0)
    );
  }

  // ---- lifecycle ---------------------------------------------------------

  override willUpdate(changed: PropertyValues): void {
    if (!this.#inited) {
      this.#inited = true;
      this.#stale = true;
      this.#uncontrolled = this.#parse(this.defaultValue ?? []);
      this.#selection = { ...(this.defaultSelectedKeys ?? {}) };
    }
    if (MODEL_PROPS.some((p) => changed.has(p))) this.#stale = true;
    this.#ensure();
    if (changed.has('targets') && !this.#multi)
      this.#uncontrolled = this.#parse(this.#uncontrolled['target'] ?? []);
    if (changed.has('items') || changed.has('loading') || changed.has('value'))
      this.#checkMissing();
    if (changed.has('items') || changed.has('isItemDisabled'))
      this.#pruneSelection();
    if (
      changed.has('preserveHiddenSelection') &&
      this.preserveHiddenSelection !== undefined
    )
      this.preserveSelectionOnFilter = this.preserveHiddenSelection;
    if (changed.has('transferScope') && this.transferScope)
      this.moveHiddenSelected = this.transferScope === 'allSelected';
    if (
      changed.has('hiddenSelectionNotice') &&
      this.hiddenSelectionNotice !== undefined
    )
      this.showHiddenSelectionHint = this.hiddenSelectionNotice;
    if (changed.has('filterText')) {
      this.#viewTouched.clear();
      this.#raw.clear();
      this.#view = {};
    }
    if (
      changed.has('defaultFilterState') &&
      this.defaultFilterState &&
      !this.#filterInited
    ) {
      this.#filterInited = true;
      for (const side of Object.keys(this.defaultFilterState)) {
        const v = this.defaultFilterState[side];
        if (v && typeof v === 'object') {
          this.#view[side] = { ...v };
          this.#viewTouched.add(side);
        }
      }
    }
    if (changed.has('filterState')) this.#raw.clear();
    if (
      (changed.has('filterText') || changed.has('filterState')) &&
      !this.preserveSelectionOnFilter
    )
      this.#pruneToVisible();
    if (
      this.filterMode === 'server' &&
      this.dataProvider &&
      (changed.has('dataProvider') || changed.has('filterMode'))
    )
      for (const side of ['source', ...this.#ids]) this.#queryRemote(side);
  }
  #filterInited = false;
  #checkMissing(): void {
    if (this.loading) return;
    const missing: TransferKey[] = [];
    for (const id of this.#ids)
      for (const k of this.#buckets()[id] ?? [])
        if (
          !this.#byCanon.has(this.#c(k)) &&
          !missing.some((m) => this.#c(m) === this.#c(k))
        )
          missing.push(k);
    const sig = JSON.stringify(missing.map(String));
    if (sig === this.#lastMissing) return;
    this.#lastMissing = sig;
    if (!missing.length) return;
    this.#fire('missingkeys', 'onMissingKeys', { keys: missing }, [missing]);
    if (this.missingKeyPolicy === 'prune' && this.value === undefined) {
      const gone = new Set(missing.map((m) => this.#c(m)));
      const b = this.#buckets();
      for (const id of this.#ids)
        this.#uncontrolled[id] = (b[id] ?? []).filter(
          (k) => !gone.has(this.#c(k)),
        );
    }
  }
  #pruneSelection(): void {
    for (const side of ['source', ...this.#ids]) {
      const cur = this.#sel()[side] ?? [];
      if (!cur.length) continue;
      const ok = new Map(this.#entriesFor(side).map((e) => [e.canon, e]));
      const keep = cur.filter((k) => {
        const e = ok.get(this.#c(k));
        return e && this.#selectable(e);
      });
      if (keep.length !== cur.length) this.#commitSelection(side, keep, 'data');
    }
  }
  #pruneToVisible(): void {
    for (const side of ['source', ...this.#ids]) {
      const vis = new Set(this.#visible(side).map((e) => e.canon));
      const cur = this.#sel()[side] ?? [];
      const keep = cur.filter((k) => vis.has(this.#c(k)));
      if (keep.length !== cur.length)
        this.#commitSelection(side, keep, 'filter');
    }
  }

  override updated(): void {
    this.#syncForm();
    for (const side of ['source', ...this.#ids]) {
      const c = this.getCounts(side);
      const sig = JSON.stringify(c);
      const last = this.#lastCounts.get(side);
      this.#lastCounts.set(side, sig);
      if (last !== undefined && last !== sig)
        this.#fire('countchange', 'onCountChange', { list: side, ...c });
    }
    const pf = this.#pendingFocus;
    if (pf) {
      this.#pendingFocus = undefined;
      const idx = this.#visible(pf.side).findIndex((e) => e.canon === pf.canon);
      this.renderRoot
        .querySelector<HTMLElement>(
          `[data-side="${pf.side}"] .item[data-index="${idx}"]`,
        )
        ?.focus();
    }
  }
  formResetCallback(): void {
    this.reset();
  }
  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }
  #syncForm(): void {
    const internals = this.internals;
    const buckets = this.#buckets();
    if (internals?.setFormValue && this.name) {
      const data = new FormData();
      for (const id of this.#ids)
        for (const k of buckets[id] ?? [])
          data.append(
            this.#multi ? `${this.name}[${id}]` : this.name,
            String(k),
          );
      internals.setFormValue(data);
    }
    const n = this.#ids.reduce((a, id) => a + (buckets[id]?.length ?? 0), 0);
    const empty = this.required && n === 0;
    const under = this.minTargetItems !== undefined && n < this.minTargetItems;
    const over = this.maxTargetItems !== undefined && n > this.maxTargetItems;
    const valid = !empty && !under && !over;
    if (internals?.setValidity) {
      if (valid) internals.setValidity({});
      else
        internals.setValidity(
          { valueMissing: empty, rangeUnderflow: under, rangeOverflow: over },
          empty ? 'Choose at least one item' : 'Out of range',
        );
    }
    if (valid !== this.#valid) {
      this.#valid = valid;
      this.#fire('validitychange', 'onValidityChange', { valid }, [valid]);
    }
  }

  // ---- interaction ---------------------------------------------------------

  #dbl(side: string, entry: TransferEntry): void {
    this.#fire(
      'itemdoubleclick',
      'onItemDoubleClick',
      { key: entry.key, side },
      [entry.key, side],
    );
    if (!this.transferOnDoubleClick || entry.disabled) return;
    const toSource = side !== 'source';
    const move: Move = this.#multi
      ? { from: side, to: toSource ? 'source' : (this.#ids[0] ?? 'target') }
      : toSource
        ? 'toSource'
        : 'toTarget';
    const sel = this.#sel()[side] ?? [];
    const inSel = sel.some((k) => this.#c(k) === entry.canon);
    const keys =
      this.doubleClickScope === 'selection' && inSel
        ? this.#selectedMovable(side)
        : [entry.key];
    void this.moveKeys(keys, move, 'doubleClick', 'doubleClick');
  }
  #focusMove(
    side: string,
    list: TransferEntry[],
    from: number,
    delta: number,
    extend: boolean,
  ): void {
    const i = Math.max(0, Math.min(list.length - 1, from + delta));
    const target = list[i];
    if (!target) return;
    this.#focus.set(side, target.canon);
    this.#pendingFocus = { side, canon: target.canon };
    if (extend && this.selectionMode === 'multiple') {
      const anchor = this.#anchor.get(side) ?? list[from]?.canon;
      this.#anchor.set(side, anchor);
      this.#commitSelection(
        side,
        transferRange(list, anchor, target.canon, (e) => this.#selectable(e)),
        'keyboard',
      );
    }
    this.requestUpdate();
  }
  #key(e: KeyboardEvent, side: string, index: number): void {
    const list = this.#visible(side);
    const entry = list[index];
    if (!entry || !this.keyboardShortcuts) return;
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      e.preventDefault();
      this.#focusMove(
        side,
        list,
        index,
        k === 'ArrowDown' ? 1 : -1,
        e.shiftKey,
      );
    } else if (k === 'Home' || k === 'End') {
      e.preventDefault();
      this.#focusMove(
        side,
        list,
        k === 'Home' ? 0 : list.length - 1,
        0,
        e.shiftKey,
      );
    } else if (k === ' ') {
      e.preventDefault();
      this.#pick(side, entry, { shift: false, additive: true, toggle: true });
    } else if ((k === 'a' || k === 'A') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.selectAll(side);
    } else if (k === 'Enter' && this.transferOnEnter) {
      e.preventDefault();
      const toSource = side !== 'source';
      const move: Move = this.#multi
        ? { from: side, to: toSource ? 'source' : (this.#ids[0] ?? 'target') }
        : toSource
          ? 'toSource'
          : 'toTarget';
      const sel = this.#selectedMovable(side);
      const keys = sel.length ? sel : [entry.key];
      this.#fire('keyboardtransfer', 'onKeyboardTransfer', { keys, side });
      void this.moveKeys(keys, move, 'keyboard', 'enter');
    } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      this.#typed = now - this.#typedAt > 700 ? k : this.#typed + k;
      this.#typedAt = now;
      const q = this.#typed.toLowerCase();
      const start = this.#typed.length === 1 ? index + 1 : index;
      const at = [...list.slice(start), ...list.slice(0, start)].find((x) =>
        x.label.toLowerCase().startsWith(q),
      );
      if (at) this.#focusMove(side, list, list.indexOf(at), 0, false);
    }
  }

  // ---- render --------------------------------------------------------------

  #buttonDefs(): Array<{
    id: string;
    label: string;
    disabled: boolean;
    icon: string;
    run: () => void;
  }> {
    const vertical = this.orientation === 'vertical';
    const rtl =
      this.direction === 'rtl' ||
      this.closest('[dir]')?.getAttribute('dir') === 'rtl';
    const fwd = vertical ? '↓' : rtl ? '‹' : '›';
    const back = vertical ? '↑' : rtl ? '›' : '‹';
    const t = this.#ids[0] ?? 'target';
    const sourceSel = this.#selectedMovable('source').length > 0;
    const targetSel = this.#selectedMovable(t).length > 0;
    const movable = (side: string, filtered: boolean): boolean =>
      (filtered ? this.#visible(side) : this.#entriesFor(side)).some((e) =>
        this.#movable(e),
      );
    const filtered = (side: string): boolean =>
      this.#filterOf(side).trim() !== '';
    const builtin = (
      id: string,
    ):
      | { label: string; disabled: boolean; icon: string; run: () => void }
      | undefined => {
      const to = id.endsWith('ToTarget');
      const dir: TransferDirection = to ? 'toTarget' : 'toSource';
      const from = to ? 'source' : t;
      const title = this.#titleOf(to ? t : 'source');
      const label = this.buttonLabels?.[id] ?? this.#t(id, { title });
      const blocked = this.disabled || !this.#allowed(dir);
      if (id.startsWith('moveAll'))
        return {
          label,
          icon: to ? fwd + fwd : back + back,
          disabled: blocked || !movable(from, false),
          run: () => void this.moveAll(dir, 'button'),
        };
      if (id.startsWith('moveFiltered'))
        return {
          label,
          icon: to ? fwd : back,
          disabled: blocked || !filtered(from) || !movable(from, true),
          run: () => void this.moveFiltered(dir, 'button'),
        };
      if (id === 'moveToTarget' || id === 'moveToSource')
        return {
          label,
          icon: to ? fwd : back,
          disabled: blocked || !(to ? sourceSel : targetSel),
          run: () => void this.moveSelected(dir, 'button'),
        };
      return undefined;
    };
    const ids = this.buttons ?? [
      ...(this.showMoveAll ? ['moveAllToTarget'] : []),
      'moveToTarget',
      'moveToSource',
      ...(this.showMoveAll ? ['moveAllToSource'] : []),
      ...(this.showMoveFiltered
        ? ['moveFilteredToTarget', 'moveFilteredToSource']
        : []),
    ];
    const out: Array<{
      id: string;
      label: string;
      disabled: boolean;
      icon: string;
      run: () => void;
    }> = [];
    for (const b of ids) {
      if (typeof b === 'string') {
        const def = builtin(b);
        if (!def) continue;
        if (
          !this.#allowed(
            b.endsWith('ToTarget') || b === 'moveToTarget'
              ? 'toTarget'
              : 'toSource',
          )
        )
          continue;
        out.push({ id: b, ...def });
      } else
        out.push({
          id: b.id,
          label: b.label,
          icon: b.icon ?? b.label.slice(0, 1),
          disabled: Boolean(b.isDisabled?.(this)) || this.disabled,
          run: () => b.onClick?.(this),
        });
    }
    return out;
  }

  #renderItem(side: string, e: TransferEntry, index: number): TemplateResult {
    const selected = (this.#sel()[side] ?? []).some(
      (k) => this.#c(k) === e.canon,
    );
    const focusKey = this.#focus.get(side);
    const first = this.#visible(side)[0]?.canon;
    const tabbable =
      focusKey !== undefined ? focusKey === e.canon : first === e.canon;
    return html`<li
      class="item"
      part="item"
      role="option"
      data-index=${index}
      aria-selected=${selected ? 'true' : 'false'}
      aria-disabled=${e.disabled ? 'true' : nothing}
      title=${e.disabled && e.reason ? e.reason : nothing}
      ?data-locked=${e.locked}
      ?data-missing=${e.missing}
      tabindex=${tabbable ? 0 : -1}
      @click=${(ev: MouseEvent) => {
        if (this.selectOnRowClick || e.disabled)
          this.#pick(side, e, {
            shift: ev.shiftKey,
            additive: ev.ctrlKey || ev.metaKey,
            toggle: false,
          });
      }}
      @dblclick=${() => this.#dbl(side, e)}
      @keydown=${(ev: KeyboardEvent) => this.#key(ev, side, index)}
    >
      ${
        this.showCheckboxes
          ? html`<input
              type="checkbox"
              part="checkbox"
              tabindex="-1"
              aria-label=${e.label}
              .checked=${selected}
              ?disabled=${e.disabled || this.disabled || (e.locked && !this.lockedSelectable)}
              @click=${(ev: MouseEvent) => {
                ev.stopPropagation();
                this.#pick(side, e, {
                  shift: ev.shiftKey,
                  additive: ev.ctrlKey || ev.metaKey,
                  toggle: true,
                });
              }}
            />`
          : nothing
      }
      <span class="label" part="label"
        ><span class="text">${this.#renderLabel(side, e)}</span
        >${e.description ? html`<span class="description"> ${e.description}</span>` : nothing}</span
      >
      ${
        this.showItemRemove && side !== 'source'
          ? html`<button
              class="button"
              part="remove"
              type="button"
              aria-label=${this.#t('remove', { label: e.label })}
              @click=${(ev: MouseEvent) => {
                ev.stopPropagation();
                this.#fire('itemremove', 'onItemRemove', { key: e.key }, [
                  e.key,
                ]);
                void this.moveKeys(
                  [e.key],
                  { from: side, to: 'source' },
                  'remove',
                  'remove',
                );
              }}
            >
              ×
            </button>`
          : nothing
      }
    </li>`;
  }

  #renderLabel(side: string, e: TransferEntry): TemplateResult | string {
    const q = this.#filterOf(side).trim();
    if (!this.highlightMatches || !q) return e.label;
    const ranges = transferMatchRanges(e.label, q, this.#searchOpts(side));
    if (!ranges.length) return e.label;
    if (this.renderHighlight) return this.renderHighlight(e.label, ranges);
    const parts: Array<TemplateResult | string> = [];
    let at = 0;
    for (const [s, en] of ranges) {
      parts.push(e.label.slice(at, s));
      parts.push(
        html`<mark class=${this.highlightClass}>${e.label.slice(s, en)}</mark>`,
      );
      at = en;
    }
    parts.push(e.label.slice(at));
    return html`${parts}`;
  }
  #searchEnabled(side: string): boolean {
    const own = side === 'source' ? this.sourceSearch : this.targetSearch;
    return own?.enabled ?? this.searchOptions?.enabled ?? this.searchable;
  }
  #renderToolbar(side: string): TemplateResult | typeof nothing {
    const opts = this.#searchOpts(side);
    const raw = this.#raw.get(side) ?? this.#filterOf(side);
    const title = this.#titleOf(side);
    const search = this.#searchEnabled(side)
      ? html`<div class="search" part="search">
          <input
            class="search-input"
            type="search"
            part="search-input"
            .value=${raw}
            placeholder=${opts.placeholder ?? this.#t('search')}
            aria-label=${this.#t('searchIn', { title })}
            @input=${(ev: Event) => this.#input(side, (ev.target as HTMLInputElement).value)}
            @keydown=${(ev: KeyboardEvent) => {
              if (ev.key === 'Escape' && this.clearOnEscape && raw) {
                ev.stopPropagation();
                this.clearSearch(side);
              } else if (ev.key === 'Enter') this.flushSearch(side);
            }}
          />
          ${
            opts.clearable && raw
              ? html`<button
                  class="clear"
                  part="clear"
                  type="button"
                  aria-label=${this.#t('clearSearch')}
                  @click=${() => this.clearSearch(side)}
                >
                  ×
                </button>`
              : nothing
          }
        </div>`
      : nothing;
    const chips = (this.filterChips ?? []).map((chip) => {
      const chosen = this.#viewOf(side).chips[chip.field] ?? [];
      return html`<div
        class="chips"
        part="chips"
        role="group"
        aria-label=${chip.label ?? chip.field}
      >
        ${chip.values.map((raw) => {
          const o =
            raw !== null && typeof raw === 'object' && 'value' in raw
              ? (raw as { value: unknown; label?: string })
              : { value: raw, label: undefined };
          const on = chosen.some((x) => this.#c(x) === this.#c(o.value));
          return html`<button
            class="chip"
            part="chip"
            type="button"
            data-field=${chip.field}
            aria-pressed=${on ? 'true' : 'false'}
            @click=${() => {
              const next = on
                ? chosen.filter((x) => this.#c(x) !== this.#c(o.value))
                : chip.multiple === false
                  ? [o.value]
                  : [...chosen, o.value];
              this.setChipFilter(side, chip.field, next);
            }}
          >
            ${o.label ?? String(o.value)}
          </button>`;
        })}
      </div>`;
    });
    const sortView = this.#viewOf(side).sort;
    const sort =
      this.sortable && this.sortFields?.length
        ? html`<div class="sort" part="sort">
            <select
              class="sort-field"
              aria-label=${this.#t('sortBy')}
              @change=${(ev: Event) => {
                const field = (ev.target as HTMLSelectElement).value;
                this.setSort(
                  side,
                  field || undefined,
                  sortView?.direction ?? 'asc',
                );
              }}
            >
              <option value="" ?selected=${!sortView}>
                ${this.#t('unsorted')}
              </option>
              ${this.sortFields.map(
                (f) =>
                  html`<option
                    value=${f.field}
                    ?selected=${sortView?.field === f.field}
                  >
                    ${f.label ?? f.field}
                  </option>`,
              )}
            </select>
            <button
              class="sort-dir"
              type="button"
              aria-label=${this.#t('sortDirection')}
              ?disabled=${!sortView}
              @click=${() => sortView && this.setSort(side, sortView.field, sortView.direction === 'asc' ? 'desc' : 'asc')}
            >
              ${sortView?.direction === 'desc' ? '↓' : '↑'}
            </button>
          </div>`
        : nothing;
    return search === nothing && !chips.length && sort === nothing
      ? nothing
      : html`<div class="toolbar">${search}${chips}${sort}</div>`;
  }
  #renderEmpty(side: string, total: number): TemplateResult {
    const ctx = { list: side, total };
    if (total === 0)
      return html`<div class="empty" part="empty">
        ${this.emptyTemplate ? this.emptyTemplate(ctx) : this.#t('empty')}
      </div>`;
    const actions = this.noResultsActions ?? [];
    return html`<div class="empty no-results" part="no-results" role="status">
      ${this.noResultsTemplate ? this.noResultsTemplate(ctx) : this.#t('noResults')}
      ${actions.map(
        (a) =>
          html`<button
            class="recover"
            type="button"
            data-action=${a}
            @click=${() => {
              if (a === 'clearSearch') this.clearSearch(side);
              else if (a === 'removeLastChip') this.#removeLastChip(side);
              else this.#resetAll(side);
            }}
          >
            ${this.#t(a)}
          </button>`,
      )}
    </div>`;
  }
  #removeLastChip(side: string): void {
    const chips = this.#viewOf(side).chips;
    const field = Object.keys(chips)
      .filter((f) => (chips[f]?.length ?? 0) > 0)
      .at(-1);
    if (field)
      this.setChipFilter(side, field, (chips[field] ?? []).slice(0, -1));
  }

  #renderPane(side: string): TemplateResult {
    const title = this.#titleOf(side);
    const list = this.#visible(side);
    const all = this.#entriesFor(side);
    const sel = this.#sel()[side] ?? [];
    const selectable = (this.selectAllScope === 'all' ? all : list).filter(
      (e) => this.#selectable(e),
    );
    const picked = selectable.filter((e) =>
      sel.some((k) => this.#c(k) === e.canon),
    ).length;
    const hidden = sel.filter(
      (k) => !list.some((e) => e.canon === this.#c(k)),
    ).length;
    const idx = `${this.localName}-${side}`;
    const max = side !== 'source' ? this.maxTargetItems : undefined;
    const bucketButtons =
      this.#multi && side !== 'source'
        ? html`<div class="buttons" part="buttons">
            <button
              class="button"
              type="button"
              data-act=${`to:${side}`}
              aria-label=${this.#t('moveToTarget', { title })}
              ?disabled=${this.disabled || this.#selectedMovable('source').length === 0}
              @click=${() => void this.moveSelected({ from: 'source', to: side }, 'button')}
            >
              ›
            </button>
            <button
              class="button"
              type="button"
              data-act=${`from:${side}`}
              aria-label=${this.#t('moveToSource', { title: this.#titleOf('source') })}
              ?disabled=${this.disabled || this.#selectedMovable(side).length === 0}
              @click=${() => void this.moveSelected({ from: side, to: 'source' }, 'button')}
            >
              ‹
            </button>
          </div>`
        : nothing;
    return html`<section
      class="pane"
      part=${`pane pane-${side}`}
      data-side=${side}
    >
      <div class="header" part="header">
        ${
          this.showSelectAll && this.selectionMode === 'multiple'
            ? html`<input
                type="checkbox"
                class="all"
                part="select-all"
                aria-label=${this.#t('selectAll', { title })}
                .checked=${selectable.length > 0 && picked === selectable.length}
                .indeterminate=${picked > 0 && picked < selectable.length}
                ?disabled=${this.disabled || selectable.length === 0}
                @click=${() => (picked === selectable.length ? this.clearSelection(side) : this.selectAll(side))}
              />`
            : nothing
        }
        <span class="title" id=${`${idx}-title`}>${title}</span>
        ${this.showCounts ? html`<span class="counts" part="counts">${this.#countText(side)}</span>` : nothing}
        ${
          this.showSelectionCount
            ? html`<span class="count" part="count"
                >${sel.length}/${all.length}</span
              >`
            : nothing
        }
        ${
          this.showCapacity && max !== undefined
            ? html`<span class="capacity" part="capacity"
                >${this.#t('capacity', { count: all.length, max })}</span
              >`
            : nothing
        }
      </div>
      ${this.#renderToolbar(side)}
      ${
        this.showHiddenSelectionHint && hidden > 0
          ? html`<div class="hint" part="hint" role="status">
              ${this.#t('hiddenSelected', { count: hidden })}
              <button
                type="button"
                class="show-hidden"
                @click=${() => this.#resetAll(side)}
              >
                ${this.#t('showHidden')}
              </button>
            </div>`
          : nothing
      }
      <ul
        class="list"
        part="list"
        role="listbox"
        aria-multiselectable=${this.selectionMode === 'multiple' ? 'true' : 'false'}
        aria-labelledby=${`${idx}-title`}
      >
        ${repeat(
          list,
          (e) => e.canon as PropertyKey,
          (e, i) => this.#renderItem(side, e, i),
        )}
      </ul>
      ${list.length === 0 ? this.#renderEmpty(side, all.length) : nothing}
      ${bucketButtons}
    </section>`;
  }

  protected override render(): TemplateResult {
    this.#ensure();
    const buttons = this.#multi ? [] : this.#buttonDefs();
    const pos = this.buttonPosition;
    const group = html`<div
      class="buttons"
      part="buttons"
      role="group"
      data-position=${pos}
    >
      ${buttons.map(
        (b) =>
          html`<button
            class="button"
            part="button"
            type="button"
            data-button=${b.id}
            aria-label=${b.label}
            title=${this.showButtonTooltips ? b.label : nothing}
            ?disabled=${b.disabled}
            aria-disabled=${b.disabled ? 'true' : 'false'}
            @click=${b.run}
          >
            ${b.icon}
          </button>`,
      )}
      ${this.pendingIndicator && this.transferPending ? html`<span class="pending" role="status">${this.#t('pending')}</span>` : nothing}
    </div>`;
    return html`<div
      class="root"
      part="base"
      data-orientation=${this.orientation}
      data-button-position=${pos}
    >
      ${pos === 'top' && !this.#multi ? group : nothing}
      ${this.#renderPane('source')}
      ${pos === 'center' && !this.#multi ? group : nothing}
      ${this.#ids.map((id) => this.#renderPane(id))}
      ${pos === 'bottom' && !this.#multi ? group : nothing}
      <div class="live" role="status" aria-live="polite" aria-atomic="true">
        ${this.#live}
      </div>
    </div>`;
  }
}

type BeforeHook = (
  detail: TransferBeforeDetail,
) => boolean | TransferKey[] | void | Promise<boolean | TransferKey[] | void>;

defineWarElement('transfer-list', WarTransferList);

declare global {
  interface HTMLElementTagNameMap {
    'war-transfer-list': WarTransferList;
  }
}
