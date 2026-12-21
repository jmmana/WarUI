import { html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  transferCanon,
  transferNormalize,
  transferPath,
  transferPlanMove,
  transferText,
  transferRange,
  type TransferEntry,
  type TransferFieldNames,
  type TransferKey,
  type TransferSkipped,
} from './transfer-model.js';
import { transferFormat, transferListMessages } from './transfer-messages.js';
import {
  transferListStyles,
  transferStructuralStyles,
} from './transfer-styles.js';
import {
  transferParts,
  transferTokenInventory,
  transferTokenName,
  type TransferPartState,
  type WarTransferTokenKey,
  type WarTransferTokenOverrides,
} from './transfer-theme.js';
import {
  transferBuiltinLoaders,
  transferIsRtlLocale,
  transferLocaleChain,
  transferLocaleLoaded,
  transferLocalePack,
  transferPseudo,
  transferRegisterLocale,
  transferStripBidi,
  type TransferMessageBundle,
} from './transfer-i18n.js';
import {
  TransferHistory,
  transferDefaultStorage,
  transferEnvelopeParse,
  transferSerialize,
  transferSignature,
  type TransferSnapshot,
  type TransferStorage,
} from './transfer-state.js';
import {
  TransferCache,
  transferDynamicWindow,
  transferWindow,
} from './transfer-load.js';
import { cssomStyle } from '../../base/cssom-style.js';
import {
  transferAutoScrollSpeed,
  transferReorder,
  transferShift,
} from './transfer-dnd.js';
import {
  transferMatchEntry,
  transferMatchRanges,
  transferSortEntries,
  type TransferRange,
  type TransferSearchOptions,
  type TransferSortKey,
} from './transfer-search.js';
import { defineFeatures } from '../../base/features.js';
import {
  type WarTransferListTemplateResult,
  type TransferTrigger,
  type TransferDirection,
  type TransferChangeDetail,
  type TransferBeforeDetail,
  type TransferResult,
  type TransferSelection,
  type TransferViewState,
  type TransferValidity,
  type TransferValidatorContext,
  type TransferFilterState,
  type TransferDropContext,
  type TransferBeforeHook,
} from './transfer-types.js';
import {
  TRANSFER_API_VERSION,
  type TransferTestIdPart,
  transferWarningUrl,
  type TransferMiddlewareContext,
  type TransferMiddleware,
  type TransferPluginContext,
  type TransferListPlugin,
  type TransferApi,
} from './transfer-api-types.js';
import {
  type DragState,
  type DragOver,
  type SharedDrag,
  type TransferWorkerLike,
  type TransferLoadRequest,
  type Buckets,
  type Move,
} from './transfer-data-types.js';
import {
  MODEL_PROPS,
  isObject,
  TRANSFER_ALIAS,
  TRANSFER_STATE_EVENTS,
  TRANSFER_PERSIST,
} from './transfer-constants.js';
import { TransferDataLoadingProps } from './transfer-props-data-loading.js';
import { getWarTransferListHost } from './transfer-host.js';
import { getCanonKey, resolveItemKey, parseBuckets, getBuckets, formatBuckets, getValue, setValue } from './transfer-value.js';
import { syncEntries, getEntriesFor, getRawEntries } from './transfer-entries.js';
import { getSideView, getSideFilter, setSideView, syncAfterView, hasSideFilter, getSortKeys, isRtlList, setSort, setChipFilter, setFiltersReset } from './transfer-view.js';
import { getFilterState, setFilterState, getSearchOptions, isEntryPassing, isChipPassing, syncWorkerFilter, getWorkerSignature, applyQuery, handleSearchInput, flushSearch, clearSearch, loadRemoteQuery, refilter } from './transfer-filter.js';
import { getVisibleEntries, getVisibleCore, getVisibleBase, isMemoInputSame, computeVisible, getCounts, formatCountText, getMatchRanges } from './transfer-visible.js';
import { getFlatItems, getDescendants, getExpandedKeys, isHiddenByTree, toggleExpanded, getGroupOf, getCollapsedGroups, toggleGroup, expandAllGroups, collapseAllGroups } from './transfer-tree.js';
import { getNormalizeOptions, isSelectable, isMovable, getSideTitle, formatNumber, getMessageLookup, getTranslation, getMessageKeys, resolveMessage, formatMessage, getFallbackReport, loadLocale, setLocale } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import { getSideSelection, getSelection, applySelection, setSelection, clearSelection, selectAll, applyPick, applyCascade, getCheckState, resolveMove, isDirectionAllowed } from './transfer-selection.js';
import { moveKeys } from './transfer-move-keys.js';
import { applyCommit, getSelectedMovable, getTreeKeys } from './transfer-commit.js';
import { moveSelected, moveAll, cancelTransfer, applyChunked, moveFiltered, moveToTarget, moveToSource, reset } from './transfer-move-actions.js';
let sharedDrag: SharedDrag | undefined;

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
export class WarTransferList extends TransferDataLoadingProps {
  static formAssociated = true;
  /** Loaded when history is on; `transfer-list/full` loads it up front. */
  static override features = defineFeatures({
    history: {
      props: { history: false },
      load: () => import('./features/history.js'),
    },
  });
  static override styles = [WarElement.styles, ...transferListStyles];
  declare onStaleItems: ((detail: { keys: TransferKey[] }) => void) | undefined;
  declare onLocaleChange:
    | ((detail: {
        previous: string | undefined;
        next: string | undefined;
      }) => void)
    | undefined;
  declare onKeyAction:
    | ((detail: { action: string; key: string; side: string }) => void)
    | undefined;
  declare onThemeChange:
    | ((detail: {
        theme: string | undefined;
        resolved: string | undefined;
      }) => void)
    | undefined;
  declare onTransferAnimationEnd:
    ((detail: { count: number }) => void) | undefined;

  readonly internals: ElementInternals | undefined;
  private entries: TransferEntry[] = [];
  private byCanon = new Map<unknown, TransferEntry>();
  private stale = true;
  #inited = false;
  #unc: Buckets = {};
  private get uncontrolled(): Buckets {
    return this.#unc;
  }
  private set uncontrolled(v: Buckets) {
    this.#unc = v;
    this.rev++;
    this.memo.clear();
  }
  private selection: TransferSelection = {};
  private anchor = new Map<string, unknown>();
  private focusInternal = new Map<string, unknown>();
  private pendingFocus: { side: string; canon: unknown; button?: string } | undefined;
  #moved = new Set<unknown>();
  private lastIssues = '';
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
  }

  private get ids(): string[] {
    return this.targets?.length ? this.targets.map((t) => t.id) : ['target'];
  }
  private get multi(): boolean {
    return Boolean(this.targets?.length);
  }
  private get shared(): boolean {
    return this.membership === 'shared';
  }

  /** The current value: target keys, or one key list per target list. */
  getValue(): unknown {
    return getValue(getWarTransferListHost(this));
  }

  /** Replaces the target membership without emitting a change. */
  setValue(value: unknown, options: { emit?: boolean } = {}): void {
    return setValue(getWarTransferListHost(this), value, options);
  }
  // ---- view state: search, chips, sort ---------------------------------------

  private view: Record<string, TransferViewState> = {};
  private raw = new Map<string, string>();
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private pinned = new Map<string, Set<unknown>>();
  #lastCounts = new Map<string, string>();
  private remote = new Map<string, TransferEntry[]>();
  private remoteTotal = new Map<string, number>();
  private aborts = new Map<string, AbortController>();
  private viewTouched = new Set<string>();
  /** The state of every list's search, chips and sort; versioned. */
  getFilterState(): TransferFilterState {
    return getFilterState(getWarTransferListHost(this));
  }
  /** Replaces the filter state (emits only when the state is controlled). */
  setFilterState(state: TransferFilterState): void {
    return setFilterState(getWarTransferListHost(this), state);
  }
  private worker: TransferWorkerLike | undefined;
  private workerFailed = false;
  private workerId = 0;
  private tree = new Map<
    unknown,
    { depth: number; parent: unknown; children: unknown[] }
  >();
  private expandedInternal: Set<unknown> | undefined;
  private collapsedInternal = new Map<string, Set<string>>();
  #narrow = false;
  #resize: ResizeObserver | undefined;
  #failedImages = new Set<unknown>();
  /** Opens or closes one tree node. */
  toggleExpanded(key: TransferKey, open?: boolean): void {
    return toggleExpanded(getWarTransferListHost(this), key, open);
  }
  /** Opens or closes one group header of a list. */
  toggleGroup(side: string, group: string, collapse?: boolean): void {
    return toggleGroup(getWarTransferListHost(this), side, group, collapse);
  }
  expandAllGroups(side?: string): void {
    return expandAllGroups(getWarTransferListHost(this), side);
  }
  collapseAllGroups(side?: string): void {
    return collapseAllGroups(getWarTransferListHost(this), side);
  }
  private rev = 0;
  private memo = new Map<
    string,
    { sig: string; result: TransferEntry[]; query: string }
  >();
  filterCalls = 0;
  private workerResult = new Map<string, { query: string; keys: Set<unknown> }>();
  /** Visible, total and checked counts of one list. */
  getCounts(side: string): Record<string, number | boolean> {
    return getCounts(getWarTransferListHost(this), side);
  }
  /** Ranges of a row's label that match its list's query. */
  getMatchRanges(item: unknown, side = 'source'): TransferRange[] {
    return getMatchRanges(getWarTransferListHost(this), item, side);
  }
  /** Re-runs the filters of one list or of all lists. */
  refilter(side?: string): void {
    return refilter(getWarTransferListHost(this), side);
  }
  /** Applies a pending debounced query now. */
  flushSearch(side = 'source'): void {
    return flushSearch(getWarTransferListHost(this), side);
  }
  /** Empties the search of one list, or of all of them. */
  clearSearch(side?: string): void {
    return clearSearch(getWarTransferListHost(this), side);
  }
  /** Sorts one list. */
  setSort(
    side: string,
    field: string | undefined,
    direction: 'asc' | 'desc' = 'asc',
  ): void {
    return setSort(getWarTransferListHost(this), side, field, direction);
  }
  /** Sets the chosen values of one chip field. */
  setChipFilter(side: string, field: string, values: readonly unknown[]): void {
    return setChipFilter(getWarTransferListHost(this), side, field, values);
  }
  private get loc(): string | undefined {
    return this.locale ?? (this.lang || undefined);
  }
  private nfCache = new Map<string, Intl.NumberFormat>();
  private fallbacks = new Map<
    string,
    { key: string; requested: string; from: string }
  >();
  /** Every message key of the bundle. */
  getMessageKeys(): string[] {
    return getMessageKeys(getWarTransferListHost(this));
  }
  /** The unformatted pattern a key resolves to. */
  resolveMessage(key: string): string | undefined {
    return resolveMessage(getWarTransferListHost(this), key);
  }
  /** Formats a bundle key, or a raw pattern, with the active locale. */
  formatMessage(
    keyOrPattern: string,
    values: Record<string, string | number> = {},
  ): string {
    return formatMessage(getWarTransferListHost(this), keyOrPattern, values);
  }
  /** The keys that fell back to another locale. */
  getFallbackReport(): Array<{ key: string; requested: string; from: string }> {
    return getFallbackReport(getWarTransferListHost(this));
  }
  static registerLocale(locale: string, messages: TransferMessageBundle): void {
    transferRegisterLocale(locale, messages);
  }
  /** Loads a locale pack on demand; resolves false when it cannot load. */
  async loadLocale(locale: string): Promise<boolean> {
    return loadLocale(getWarTransferListHost(this), locale);
  }
  /** Loads the pack, then switches the locale. */
  async setLocale(locale: string): Promise<void> {
    return setLocale(getWarTransferListHost(this), locale);
  }
  #lastLocale: string | undefined;
  #localeInit = false;
  /** The checked keys of one list, or of every list. */
  getSelection(side?: string): TransferKey[] | TransferSelection {
    return getSelection(getWarTransferListHost(this), side);
  }
  /** Checks exactly these keys; unknown or disabled keys are reported. */
  setSelection(
    side: string,
    keys: readonly TransferKey[],
    trigger = 'api',
  ): { accepted: TransferKey[]; ignored: TransferSkipped[] } {
    return setSelection(getWarTransferListHost(this), side, keys, trigger);
  }
  clearSelection(side?: string): void {
    return clearSelection(getWarTransferListHost(this), side);
  }
  /** Checks every selectable item of a list (the visible ones by default). */
  selectAll(side = 'source'): void {
    return selectAll(getWarTransferListHost(this), side);
  }

  /** Moves specific keys; resolves once the hooks have run. */
  moveKeys(
    keys: readonly TransferKey[],
    move: Move,
    trigger: TransferTrigger = 'api',
    action = 'moveKeys',
  ): Promise<TransferResult> {
    return moveKeys(getWarTransferListHost(this), keys, move, trigger, action);
  }
  /** Moves the checked items of the origin list. */
  moveSelected(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    return moveSelected(getWarTransferListHost(this), move, trigger);
  }
  /** Moves every item that is neither disabled nor locked. */
  moveAll(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    return moveAll(getWarTransferListHost(this), move, trigger);
  }
  private cancelled = false;
  /** Stops a chunked move after the chunk in flight. */
  cancelTransfer(): void {
    return cancelTransfer(getWarTransferListHost(this));
  }
  /** Moves the items that match the origin list's filter. */
  moveFiltered(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    return moveFiltered(getWarTransferListHost(this), move, trigger);
  }
  moveToTarget(): Promise<TransferResult> {
    return moveToTarget(getWarTransferListHost(this));
  }
  moveToSource(): Promise<TransferResult> {
    return moveToSource(getWarTransferListHost(this));
  }
  /** Restores the default value and clears the checked keys. */
  reset(): void {
    return reset(getWarTransferListHost(this));
  }
  /** True while the target counts are within the minimum and maximum. */
  get isValid(): boolean {
    return this.validity.valid;
  }

  // ---- lifecycle ---------------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('focusout', this.#onFocusOut);
    this.addEventListener('keydown', this.#onHostKey);
    this.addEventListener('keydown', this.#markKbd, true);
    this.addEventListener('pointerdown', this.#markPointer, true);
    if (typeof matchMedia === 'function') {
      this.#schemeQuery = matchMedia('(prefers-color-scheme: dark)');
      this.#schemeQuery.addEventListener?.('change', this.#onScheme);
    }
    if (typeof MutationObserver !== 'undefined' && document.documentElement) {
      this.#themeObserver = new MutationObserver(() => this.requestUpdate());
      this.#themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-war-theme'],
        subtree: true,
      });
    }
    this.#formEl = this.closest('form');
    this.#formEl?.addEventListener('submit', this.#onSubmit);
    if (this.persist && this.stateKey) void this.restoreState();
    if (typeof ResizeObserver !== 'undefined') {
      this.#resize = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? this.clientWidth;
        const narrow =
          this.responsive && width > 0 && width < this.collapseBreakpoint;
        if (narrow !== this.#narrow) {
          this.#narrow = narrow;
          this.requestUpdate();
        }
      });
      this.#resize.observe(this);
    }
  }
  #setTab(tab: 'source' | 'target'): void {
    if (tab === this.activeTab) return;
    this.activeTab = tab;
    emitTransferEvent(getWarTransferListHost(this), 'tabchange', 'onTabChange', { tab });
  }
  #tooltips(): void {
    if (!this.showOverflowTooltip && this.itemOverflow !== 'ellipsis') return;
    for (const text of this.renderRoot.querySelectorAll<HTMLElement>(
      '.item .text:not(.middle)',
    )) {
      const row = text.closest<HTMLElement>('.item');
      const full =
        row?.getAttribute('aria-label') ?? text.textContent?.trim() ?? '';
      if (text.scrollWidth > text.clientWidth)
        text.title = this.tooltipTemplate ? this.tooltipTemplate(full) : full;
      else text.removeAttribute('title');
    }
  }
  override disconnectedCallback(): void {
    this.#ready = false;
    this.#warned2.clear();
    this.removeEventListener('focusout', this.#onFocusOut);
    this.removeEventListener('keydown', this.#onHostKey);
    this.removeEventListener('keydown', this.#markKbd, true);
    this.removeEventListener('pointerdown', this.#markPointer, true);
    this.#schemeQuery?.removeEventListener?.('change', this.#onScheme);
    this.#themeObserver?.disconnect();
    this.#formEl?.removeEventListener('submit', this.#onSubmit);
    this.#formEl = null;
    clearTimeout(this.#aTimer);
    this.#resize?.disconnect();
    this.#endDrag();
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.size) this.rev++;
    if (
      this.testMode &&
      (changed.has('testMode') || changed.has('animationDuration'))
    ) {
      this.animationDuration = 0;
      this.searchDebounce = 0;
      this.animation = 'none';
    }
    if (changed.has('dataSource') && this.dataSource)
      void this.#load('initial');
    if (
      changed.has('page') &&
      this.loadMode === 'paged' &&
      this.dataSource &&
      this.#loadedPage !== this.page
    )
      void this.#load('page');
    if (changed.has('items') && !this.dataSource)
      this.onItemsChange?.(this.items);
    if (!this.#inited) {
      this.#inited = true;
      this.stale = true;
      this.uncontrolled = parseBuckets(getWarTransferListHost(this), this.defaultValue ?? []);
      this.selection = { ...(this.defaultSelectedKeys ?? {}) };
    }
    if (MODEL_PROPS.some((p) => changed.has(p))) this.stale = true;
    syncEntries(getWarTransferListHost(this));
    if (changed.has('targets') && !this.multi)
      this.uncontrolled = parseBuckets(getWarTransferListHost(this), this.uncontrolled['target'] ?? []);
    if (changed.has('items') || changed.has('loading') || changed.has('value'))
      this.#checkMissing();
    if (changed.has('locale')) {
      if (this.#localeInit && this.locale !== this.#lastLocale) {
        this.fallbacks.clear();
        emitTransferEvent(getWarTransferListHost(this), 'localechange', 'onLocaleChange', {
          previous: this.#lastLocale,
          next: this.locale,
        });
      }
      this.#lastLocale = this.locale;
      this.#localeInit = true;
    }
    if (changed.has('minPanelWidth'))
      this.style.setProperty(
        '--war-transfer-min-panel-width',
        this.minPanelWidth === undefined ? '' : `${this.minPanelWidth}px`,
      );
    if (changed.has('filterable') && this.filterable !== undefined)
      this.searchable = this.filterable;
    this.#revalidate();
    if (
      (changed.has('items') && !this.dataSource) ||
      changed.has('isItemDisabled')
    )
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
      this.viewTouched.clear();
      this.raw.clear();
      this.view = {};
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
          this.view[side] = { ...v };
          this.viewTouched.add(side);
        }
      }
    }
    if (changed.has('filterState')) this.raw.clear();
    if (
      (changed.has('filterText') || changed.has('filterState')) &&
      !this.preserveSelectionOnFilter
    )
      this.pruneToVisible();
    if (
      this.filterMode === 'server' &&
      this.dataProvider &&
      (changed.has('dataProvider') || changed.has('filterMode'))
    )
      for (const side of ['source', ...this.ids]) loadRemoteQuery(getWarTransferListHost(this), side);
  }
  #filterInited = false;
  #checkMissing(): void {
    if (this.loading) return;
    const missing: TransferKey[] = [];
    for (const id of this.ids)
      for (const k of getBuckets(getWarTransferListHost(this))[id] ?? [])
        if (
          !this.byCanon.has(getCanonKey(getWarTransferListHost(this), k)) &&
          !missing.some((m) => getCanonKey(getWarTransferListHost(this), m) === getCanonKey(getWarTransferListHost(this), k))
        )
          missing.push(k);
    const sig = JSON.stringify(missing.map(String));
    if (sig === this.#lastMissing) return;
    this.#lastMissing = sig;
    if (!missing.length) return;
    emitTransferEvent(getWarTransferListHost(this), 'missingkeys', 'onMissingKeys', { keys: missing }, [missing]);
    if (this.missingKeyPolicy === 'prune' && this.value === undefined) {
      const gone = new Set(missing.map((m) => getCanonKey(getWarTransferListHost(this), m)));
      const b = getBuckets(getWarTransferListHost(this));
      for (const id of this.ids)
        this.uncontrolled[id] = (b[id] ?? []).filter(
          (k) => !gone.has(getCanonKey(getWarTransferListHost(this), k)),
        );
    }
  }
  #pruneSelection(): void {
    for (const side of ['source', ...this.ids]) {
      const cur = getSideSelection(getWarTransferListHost(this))[side] ?? [];
      if (!cur.length) continue;
      const ok = new Map(getEntriesFor(getWarTransferListHost(this), side).map((e) => [e.canon, e]));
      const keep = cur.filter((k) => {
        const e = ok.get(getCanonKey(getWarTransferListHost(this), k));
        return e && isSelectable(getWarTransferListHost(this), e);
      });
      if (keep.length !== cur.length) applySelection(getWarTransferListHost(this), side, keep, 'data');
    }
  }
  private pruneToVisible(): void {
    for (const side of ['source', ...this.ids]) {
      const vis = new Set(getVisibleEntries(getWarTransferListHost(this), side).map((e) => e.canon));
      const cur = getSideSelection(getWarTransferListHost(this))[side] ?? [];
      const keep = cur.filter((k) => vis.has(getCanonKey(getWarTransferListHost(this), k)));
      if (keep.length !== cur.length)
        applySelection(getWarTransferListHost(this), side, keep, 'filter');
    }
  }

  override updated(): void {
    if (
      !this.hasAttribute('data-testid') ||
      this.getAttribute('data-testid') === this.#rootId
    )
      this.setAttribute('data-testid', (this.#rootId = this.getTestId('root')));
    if (!this.#ready) {
      this.#ready = true;
      for (const p of this.plugins ?? [])
        if (!this.#pluginMap.has(p.name)) this.#use(p);
      for (const stage of ['validate', 'transform', 'commit'] as const)
        for (const fn of this.middleware?.[stage] ?? [])
          this.getApi().addMiddleware(stage, fn);
      emitTransferEvent(getWarTransferListHost(this), 'ready', 'onReady', { api: this.getApi() }, [this.getApi()]);
    }
    this.#themeSync();
    this.#tokenSync();
    this.#classSync();
    this.#styleSync();
    this.style.setProperty(
      '--war-transfer-target-size',
      `${this.minTargetSize}px`,
    );
    this.#syncForm();
    this.#tooltips();
    for (const side of ['source', ...this.ids]) {
      const c = getCounts(getWarTransferListHost(this), side);
      const sig = JSON.stringify(c);
      const last = this.#lastCounts.get(side);
      this.#lastCounts.set(side, sig);
      if (last !== undefined && last !== sig)
        emitTransferEvent(getWarTransferListHost(this), 'countchange', 'onCountChange', { list: side, ...c });
    }
    const pf = this.pendingFocus;
    if (pf?.button) {
      this.pendingFocus = undefined;
      const btn = this.renderRoot.querySelector<HTMLButtonElement>(
        `[data-button="${pf.button}"]`,
      );
      if (btn && !btn.disabled) btn.focus();
      else {
        this.pendingFocus = { side: pf.side, canon: pf.canon };
        this.requestUpdate();
      }
    } else if (pf) {
      this.pendingFocus = undefined;
      emitTransferEvent(getWarTransferListHost(this), 'focuschange',
        'onFocusChange',
        { side: pf.side, key: this.byCanon.get(pf.canon)?.key },
        [this.byCanon.get(pf.canon)?.key],
      );
      const idx = getVisibleEntries(getWarTransferListHost(this), pf.side).findIndex((e) => e.canon === pf.canon);
      const row = this.renderRoot.querySelector<HTMLElement>(
        `[data-side="${pf.side}"] .item[data-index="${idx}"]`,
      );
      row?.focus();
      row?.scrollIntoView?.({
        block: 'nearest',
        behavior: this.reducedMotionActive ? 'auto' : 'smooth',
      });
    }
  }
  // ---- forms, validation, state (A07) ---------------------------------------

  private touchedInternal = false;
  private submittedInternal = false;
  private custom = '';
  private base: TransferSnapshot | undefined;
  private shown: Array<{ type: string; message: string }> | undefined;
  #vErr: Array<{ type: string; message: string }> = [];
  #aErr: Array<{ type: string; message: string }> = [];
  #vSig = '';
  #vState = '';
  #aSeq = 0;
  #aTimer: ReturnType<typeof setTimeout> | undefined;
  #aPending = false;
  #stateSig = '';
  private hist = new TransferHistory();
  private replaying = false;
  #restoring = false;
  #formEl: HTMLFormElement | null = null;
  #pendingScroll: Record<string, unknown> | undefined;

  private snap(b: Buckets = getBuckets(getWarTransferListHost(this))): TransferSnapshot {
    const out: TransferSnapshot = {};
    for (const id of this.ids) out[id] = [...(b[id] ?? [])];
    return out;
  }
  #count(): number {
    const b = getBuckets(getWarTransferListHost(this));
    return this.ids.reduce((a, id) => a + (b[id]?.length ?? 0), 0);
  }
  private get minN(): number | undefined {
    return this.minItems ?? this.minTargetItems;
  }
  private get maxN(): number | undefined {
    return this.maxItems ?? this.maxTargetItems;
  }
  #fmt(key: string): string {
    return getTranslation(getWarTransferListHost(this), key, {
      min: this.minN ?? '',
      max: this.maxN ?? '',
      count: this.#count(),
      label: this.getAttribute('aria-label') ?? this.name ?? '',
    });
  }

  /** The `[name, value]` pairs the element submits with its form. */
  getFormEntries(): Array<[string, string]> {
    syncEntries(getWarTransferListHost(this));
    const name = this.name;
    if (!name) return [];
    const b = getBuckets(getWarTransferListHost(this));
    const out: Array<[string, string]> = [];
    for (const id of this.ids) {
      const n = this.multi ? `${name}[${id}]` : name;
      const keys = (b[id] ?? []).map((k) => {
        if (!this.valueKey) return k;
        const item = this.byCanon.get(getCanonKey(getWarTransferListHost(this), k))?.item;
        return item && typeof item === 'object'
          ? (item as Record<string, unknown>)[this.valueKey]
          : k;
      });
      if (this.serializer)
        out.push(...this.serializer(keys, { name: n, list: id }));
      else
        out.push(
          ...transferSerialize(n, keys, this.serializeMode, this.delimiter),
        );
    }
    return out;
  }

  /** Constraint flags, like `ElementInternals.validity`. */
  get validity(): TransferValidity {
    syncEntries(getWarTransferListHost(this));
    const n = this.#count();
    const min = this.minN;
    const max = this.maxN;
    const valueMissing = this.required && n === 0;
    const rangeUnderflow = min !== undefined && n < min;
    const rangeOverflow = max !== undefined && n > max;
    const customError = this.custom !== '';
    const validatorError = this.#vErr.length + this.#aErr.length > 0;
    return {
      valueMissing,
      rangeUnderflow,
      rangeOverflow,
      customError,
      validatorError,
      valid:
        !valueMissing &&
        !rangeUnderflow &&
        !rangeOverflow &&
        !customError &&
        !validatorError,
    };
  }
  #errors(): Array<{ type: string; message: string }> {
    const v = this.validity;
    const out: Array<{ type: string; message: string }> = [];
    if (v.valueMissing)
      out.push({ type: 'required', message: this.#fmt('requiredError') });
    if (v.rangeUnderflow)
      out.push({ type: 'minItems', message: this.#fmt('minItemsError') });
    if (v.rangeOverflow)
      out.push({ type: 'maxItems', message: this.#fmt('maxItemsError') });
    if (v.customError) out.push({ type: 'custom', message: this.custom });
    out.push(...this.#vErr, ...this.#aErr);
    return out;
  }
  /** Angular-style error map, or null when valid. */
  getErrors(): Record<string, unknown> | null {
    const v = this.validity;
    if (v.valid) return null;
    const n = this.#count();
    const out: Record<string, unknown> = {};
    if (v.valueMissing) out['required'] = true;
    if (v.rangeUnderflow) out['minItems'] = { required: this.minN, actual: n };
    if (v.rangeOverflow) out['maxItems'] = { required: this.maxN, actual: n };
    if (v.customError) out['custom'] = this.custom;
    for (const e of [...this.#vErr, ...this.#aErr]) out[e.type] = e.message;
    return out;
  }
  get validationMessage(): string {
    return this.#errors()[0]?.message ?? '';
  }
  get willValidate(): boolean {
    return !this.disabled && !this.readOnly;
  }
  get validationState(): 'valid' | 'invalid' | 'pending' {
    if (this.#aPending) return 'pending';
    return this.validity.valid ? 'valid' : 'invalid';
  }
  setCustomValidity(message: string): void {
    this.custom = message;
    this.shown = this.#errors();
    this.#syncForm();
    this.requestUpdate();
  }
  checkValidity(): boolean {
    const ok = this.validity.valid;
    if (!ok) this.dispatchEvent(new Event('invalid', { cancelable: true }));
    return ok;
  }
  reportValidity(): boolean {
    const ok = this.checkValidity();
    this.shown = this.#errors();
    this.touchedInternal = true;
    this.requestUpdate();
    if (!ok) this.focus();
    return ok;
  }
  /** Runs every validator now and resolves with the validity. */
  async validate(): Promise<boolean> {
    syncEntries(getWarTransferListHost(this));
    this.#runSync();
    await this.#runAsync(true);
    this.shown = this.#errors();
    this.#syncForm();
    this.requestUpdate();
    return this.validity.valid;
  }
  #ctx(): TransferValidatorContext {
    const value = getValue(getWarTransferListHost(this));
    return { value, keys: this.snap(), count: this.#count(), name: this.name };
  }
  #runSync(): void {
    const ctx = this.#ctx();
    this.#vErr = [];
    for (const fn of this.validators ?? []) {
      const r = fn(ctx);
      const msg =
        typeof r === 'string' ? r : r && typeof r === 'object' ? r.message : '';
      if (msg)
        this.#vErr.push({
          type: typeof r === 'object' && r?.type ? r.type : 'validator',
          message: msg,
        });
    }
  }
  #runAsync(immediate: boolean): Promise<void> {
    const fns = this.asyncValidators ?? [];
    clearTimeout(this.#aTimer);
    if (!fns.length) {
      this.#aPending = false;
      this.#aErr = [];
      return Promise.resolve();
    }
    const seq = ++this.#aSeq;
    this.#aPending = true;
    return new Promise<void>((resolve) => {
      const run = (): void => {
        const ctx = this.#ctx();
        void Promise.all(
          fns.map((f) => Promise.resolve(f(ctx)).catch(() => undefined)),
        ).then((rs) => {
          if (seq === this.#aSeq) {
            this.#aErr = rs.flatMap((r) => {
              const msg =
                typeof r === 'string'
                  ? r
                  : r && typeof r === 'object'
                    ? r.message
                    : '';
              return msg
                ? [
                    {
                      type: typeof r === 'object' && r?.type ? r.type : 'async',
                      message: msg,
                    },
                  ]
                : [];
            });
            this.#aPending = false;
            this.shown = this.#errors();
            this.#notifyValidation();
            this.requestUpdate();
          }
          resolve();
        });
      };
      if (immediate || !this.asyncDebounce) run();
      else this.#aTimer = setTimeout(run, this.asyncDebounce);
    });
  }
  #notifyValidation(): void {
    const sig = `${this.validationState}|${this.#errors()
      .map((e) => e.message)
      .join('|')}`;
    if (sig === this.#vState) return;
    this.#vState = sig;
    const errors = this.#errors();
    emitTransferEvent(getWarTransferListHost(this), 'validationchange', 'onValidationChange', {
      state: this.validationState,
      valid: this.validity.valid,
      errors,
    });
  }
  #refreshShown(trigger: 'change' | 'blur' | 'submit'): void {
    const on = this.validateOn;
    if (
      trigger === 'submit' ||
      (trigger === 'blur' && on !== 'submit' && on !== 'manual') ||
      (trigger === 'change' && on === 'change')
    )
      this.shown = this.#errors();
  }
  #visibleErrors(): Array<{ type: string; message: string }> {
    if (!this.showErrors || !this.shown?.length) return [];
    const when = this.showErrorsWhen;
    const ok =
      when === 'always' ||
      (when === 'dirty' && this.dirty) ||
      (when === 'submitted' && this.submittedInternal) ||
      (when === 'touched' && (this.touchedInternal || this.submittedInternal));
    return ok ? this.shown : [];
  }
  #renderErrors(place: string): WarTransferListTemplateResult | typeof nothing {
    const errs = this.#visibleErrors();
    if (!errs.length || this.errorPlacement !== place) return nothing;
    return html`<div
      class="error"
      part="error"
      role="alert"
      data-placement=${place}
    >
      ${errs.map((e) =>
        this.errorTemplate
          ? this.errorTemplate(e)
          : html`<span class="error-text" data-type=${e.type}
              >${e.message}</span
            >`,
      )}
    </div>`;
  }

  get dirty(): boolean {
    const base =
      this.initialValue !== undefined
        ? parseBuckets(getWarTransferListHost(this), this.initialValue)
        : this.base;
    if (!base) return false;
    if (this.dirtyCompare)
      return this.dirtyCompare(getValue(getWarTransferListHost(this)), formatBuckets(getWarTransferListHost(this), base));
    return (
      transferSignature(this.snap()) !== transferSignature(this.snap(base))
    );
  }
  get touched(): boolean {
    return this.touchedInternal;
  }
  get pristine(): boolean {
    return !this.dirty;
  }
  get submitted(): boolean {
    return this.submittedInternal;
  }
  markAsTouched(): void {
    this.touchedInternal = true;
    this.requestUpdate();
  }
  markAsPristine(): void {
    syncEntries(getWarTransferListHost(this));
    this.base = this.snap();
    this.touchedInternal = false;
    this.submittedInternal = false;
    this.requestUpdate();
  }
  /** Marks the form as submitted: shows errors and honours clearOnSubmit. */
  markSubmitted(): void {
    this.submittedInternal = true;
    this.#refreshShown('submit');
    this.requestUpdate();
    if (this.clearOnSubmit) void this.clearState();
  }
  #onFocusOut = (ev: FocusEvent): void => {
    const to = ev.relatedTarget as Node | null;
    if (to && (this.contains(to) || this.shadowRoot?.contains(to))) return;
    this.touchedInternal = true;
    this.#refreshShown('blur');
    this.requestUpdate();
    emitTransferEvent(getWarTransferListHost(this), 'blur', 'onBlur', { value: getValue(getWarTransferListHost(this)) });
  };
  #onSubmit = (): void => this.markSubmitted();
  #onHostKey = (ev: KeyboardEvent): void => {
    if (!this.history || this.undoShortcut === false) return;
    if (!(ev.ctrlKey || ev.metaKey) || this.readOnly || this.disabled) return;
    const k = ev.key.toLowerCase();
    if (k === 'z' && !ev.shiftKey) {
      ev.preventDefault();
      this.undo();
    } else if ((k === 'z' && ev.shiftKey) || k === 'y') {
      ev.preventDefault();
      this.redo();
    }
  };
  #notifyState(): void {
    const s = {
      dirty: this.dirty,
      touched: this.touchedInternal,
      pristine: !this.dirty,
      submitted: this.submittedInternal,
      valid: this.validity.valid,
    };
    const sig = JSON.stringify(s);
    if (sig === this.#stateSig) return;
    const first = this.#stateSig === '';
    this.#stateSig = sig;
    this.toggleAttribute('data-dirty', s.dirty);
    this.toggleAttribute('data-touched', s.touched);
    this.toggleAttribute('data-invalid', !s.valid);
    if (!first) emitTransferEvent(getWarTransferListHost(this), 'statechange', 'onStateChange', s);
  }

  // ---- history ---------------------------------------------------------------

  get canUndo(): boolean {
    return this.hist.canUndo;
  }
  get canRedo(): boolean {
    return this.hist.canRedo;
  }
  private syncHistory(): void {
    this.hist.max = this.maxHistory ?? 100;
    this.hist.coalesceMs = this.coalesceMs ?? 0;
  }
  #apply(snap: TransferSnapshot, trigger: string): void {
    const previous = getBuckets(getWarTransferListHost(this));
    this.replaying = true;
    this.rev++;
    if (!this.controlled && this.value === undefined)
      this.uncontrolled = { ...snap };
    this.replaying = false;
    const detail = {
      value: formatBuckets(getWarTransferListHost(this), snap),
      previousValue: formatBuckets(getWarTransferListHost(this), previous),
      trigger,
    };
    this.requestUpdate();
    emitTransferEvent(getWarTransferListHost(this), 'input', 'onInput', detail);
    emitTransferEvent(getWarTransferListHost(this), 'change', 'onValueChange', detail, [detail.value, detail]);
    emitTransferEvent(getWarTransferListHost(this), 'historychange', 'onHistoryChange', this.historyDetail());
  }
  private historyDetail(): Record<string, unknown> {
    return {
      canUndo: this.hist.canUndo,
      canRedo: this.hist.canRedo,
      undoCount: this.hist.past.length,
      redoCount: this.hist.future.length,
    };
  }
  undo(): boolean {
    if (!this.history || this.readOnly || this.disabled) return false;
    this.syncHistory();
    const e = this.hist.undo();
    if (!e) return false;
    this.#apply(e.before, 'undo');
    return true;
  }
  redo(): boolean {
    if (!this.history || this.readOnly || this.disabled) return false;
    this.syncHistory();
    const e = this.hist.redo();
    if (!e) return false;
    this.#apply(e.after, 'redo');
    return true;
  }
  beginTransaction(): void {
    syncEntries(getWarTransferListHost(this));
    this.syncHistory();
    this.hist.begin(this.snap());
  }
  commitTransaction(label = 'transaction'): void {
    if (this.hist.commit(this.snap(), label, Date.now()))
      emitTransferEvent(getWarTransferListHost(this), 'historychange', 'onHistoryChange', this.historyDetail());
    this.requestUpdate();
  }
  /** Runs `fn` as one undo step. */
  transaction(fn: () => void, label = 'transaction'): void {
    this.beginTransaction();
    try {
      fn();
    } finally {
      this.commitTransaction(label);
    }
  }
  getHistory(): {
    past: Array<{ label: string; time: number }>;
    future: Array<{ label: string; time: number }>;
  } & Record<string, unknown> {
    const pick = (e: {
      label: string;
      time: number;
    }): { label: string; time: number } => ({ label: e.label, time: e.time });
    return {
      past: this.hist.past.map(pick),
      future: this.hist.future.map(pick),
      ...this.historyDetail(),
    };
  }
  clearHistory(): void {
    this.hist.clear();
    emitTransferEvent(getWarTransferListHost(this), 'historychange', 'onHistoryChange', this.historyDetail());
    this.requestUpdate();
  }
  #renderHistory(): unknown {
    if (!this.history || !this.showHistoryControls) return nothing;
    return this.renderFeature('history', {
      canUndo: this.hist.canUndo,
      canRedo: this.hist.canRedo,
      disabled: this.readOnly || this.disabled,
      undoLabel: getTranslation(getWarTransferListHost(this), 'undo'),
      redoLabel: getTranslation(getWarTransferListHost(this), 'redo'),
      undo: () => this.undo(),
      redo: () => this.redo(),
    });
  }

  // ---- persisted state ---------------------------------------------------------

  #store(): TransferStorage | undefined {
    return this.storage ?? transferDefaultStorage();
  }
  #sizeOf(): number {
    return typeof this.itemHeight === 'number' ? this.itemHeight : 36;
  }
  #stateData(): Record<string, unknown> {
    syncEntries(getWarTransferListHost(this));
    const fields = this.storeKeysOnly
      ? ['value']
      : (this.persistFields ?? [
          'value',
          'selection',
          'search',
          'sort',
          'scroll',
        ]);
    const data: Record<string, unknown> = {};
    if (fields.includes('value')) data['value'] = this.snap();
    if (fields.includes('selection')) data['selection'] = getSelection(getWarTransferListHost(this));
    const fs = getFilterState(getWarTransferListHost(this));
    if (fields.includes('search')) {
      const s: Record<string, unknown> = {};
      for (const id of ['source', ...this.ids]) {
        const v = fs[id] as TransferViewState;
        s[id] = { query: v.query, options: v.options, chips: v.chips };
      }
      data['search'] = s;
    }
    if (fields.includes('sort')) {
      const s: Record<string, unknown> = {};
      for (const id of ['source', ...this.ids])
        s[id] = (fs[id] as TransferViewState).sort;
      data['sort'] = s;
    }
    if (fields.includes('scroll')) {
      const s: Record<string, unknown> = {};
      for (const id of ['source', ...this.ids]) {
        const ul = this.renderRoot.querySelector<HTMLElement>(
          `[data-side="${id}"] .list`,
        );
        const top = ul?.scrollTop ?? 0;
        if (this.scrollAnchor === 'key') {
          const row = getVisibleEntries(getWarTransferListHost(this), id)[Math.floor(top / this.#sizeOf())];
          s[id] = { key: row?.key };
        } else s[id] = { top };
      }
      data['scroll'] = s;
    }
    return data;
  }
  /** Writes the persisted state to the storage adapter. */
  async saveState(): Promise<boolean> {
    const store = this.#store();
    if (!store || !this.stateKey) return false;
    try {
      let text = JSON.stringify({
        version: this.stateVersion ?? 1,
        savedAt: Date.now(),
        data: this.#stateData(),
      });
      if (this.stateTransform?.serialize)
        text = this.stateTransform.serialize(text);
      await store.set(this.stateKey, text);
      emitTransferEvent(getWarTransferListHost(this), 'statesaved', 'onStateSaved', {
        key: this.stateKey,
        version: this.stateVersion ?? 1,
      });
      return true;
    } catch (error) {
      emitTransferEvent(getWarTransferListHost(this), 'storageerror', 'onStorageError', { operation: 'set', error });
      return false;
    }
  }
  async clearState(): Promise<void> {
    const store = this.#store();
    if (!store || !this.stateKey) return;
    try {
      await store.remove(this.stateKey);
      emitTransferEvent(getWarTransferListHost(this), 'statecleared', 'onStateCleared', { key: this.stateKey });
    } catch (error) {
      emitTransferEvent(getWarTransferListHost(this), 'storageerror', 'onStorageError', {
        operation: 'remove',
        error,
      });
    }
  }
  /** Reads the persisted state and applies it; resolves false when none applies. */
  async restoreState(): Promise<boolean> {
    const store = this.#store();
    const key = this.stateKey;
    if (!store || !key) return false;
    this.#restoring = true;
    this.stateLoading = true;
    this.toggleAttribute('data-state-loading', true);
    try {
      let raw = await store.get(key);
      if (raw === null || raw === undefined) return false;
      if (this.stateTransform?.deserialize)
        raw = this.stateTransform.deserialize(raw);
      const env = transferEnvelopeParse(raw);
      if (!env) {
        await store.remove(key);
        return false;
      }
      if (this.stateTtl && Date.now() - env.savedAt > this.stateTtl) {
        await store.remove(key);
        emitTransferEvent(getWarTransferListHost(this), 'statediscarded', 'onStateDiscarded', {
          key,
          reason: 'expired',
        });
        return false;
      }
      const current = this.stateVersion ?? 1;
      let data = env.data;
      if (env.version !== current) {
        if (!this.migrate) {
          await store.remove(key);
          emitTransferEvent(getWarTransferListHost(this), 'statediscarded', 'onStateDiscarded', {
            key,
            reason: 'version',
          });
          return false;
        }
        data = await this.migrate(data, env.version, current);
      }
      const stale = this.#applyState(data);
      emitTransferEvent(getWarTransferListHost(this), 'staterestored', 'onStateRestored', {
        key,
        version: current,
        staleKeys: stale,
      });
      await this.updateComplete;
      this.#applyScroll();
      if (this.restoreValidation) await this.validate();
      return true;
    } catch (error) {
      emitTransferEvent(getWarTransferListHost(this), 'storageerror', 'onStorageError', { operation: 'get', error });
      return false;
    } finally {
      this.#restoring = false;
      this.stateLoading = false;
      this.toggleAttribute('data-state-loading', false);
    }
  }
  #applyState(data: Record<string, unknown>): TransferKey[] {
    syncEntries(getWarTransferListHost(this));
    const stale: TransferKey[] = [];
    const saved = data['value'] as TransferSnapshot | undefined;
    if (saved && typeof saved === 'object') {
      const next: Buckets = {};
      const known = this.entries.length > 0;
      for (const id of this.ids) {
        next[id] = (saved[id] ?? []).filter((k) => {
          if (!known || this.byCanon.has(getCanonKey(getWarTransferListHost(this), k))) return true;
          stale.push(k);
          return this.reconcile === 'keep';
        });
      }
      if (this.value === undefined && !this.controlled) {
        this.rev++;
        this.uncontrolled = next;
      }
      if (stale.length) {
        emitTransferEvent(getWarTransferListHost(this), 'staleitems', 'onStaleItems', { keys: stale });
      }
    }
    const sel = data['selection'] as TransferSelection | undefined;
    if (sel && typeof sel === 'object' && this.selectedKeys === undefined)
      this.selection = { ...sel };
    const search = data['search'] as
      Record<string, Partial<TransferViewState>> | undefined;
    const sort = data['sort'] as
      Record<string, TransferViewState['sort']> | undefined;
    if (search || sort) {
      const fs: TransferFilterState = { version: 1 };
      for (const id of ['source', ...this.ids]) {
        const cur = getFilterState(getWarTransferListHost(this))[id] as TransferViewState;
        fs[id] = {
          ...cur,
          ...(search?.[id] ?? {}),
          ...(sort && sort[id] ? { sort: sort[id] } : {}),
        };
      }
      setFilterState(getWarTransferListHost(this), fs);
    }
    this.#pendingScroll = data['scroll'] as Record<string, unknown> | undefined;
    this.requestUpdate();
    return stale;
  }
  #applyScroll(): void {
    const sc = this.#pendingScroll;
    this.#pendingScroll = undefined;
    if (!sc || this.restoreScroll === false) return;
    const positions: Record<string, number> = {};
    for (const [id, pos] of Object.entries(sc)) {
      const ul = this.renderRoot.querySelector<HTMLElement>(
        `[data-side="${id}"] .list`,
      );
      if (!ul || !pos || typeof pos !== 'object') continue;
      const p = pos as { top?: number; key?: TransferKey };
      let top = p.top ?? 0;
      if (p.key !== undefined) {
        const at = getVisibleEntries(getWarTransferListHost(this), id).findIndex(
          (e) => e.canon === getCanonKey(getWarTransferListHost(this), p.key),
        );
        top = at < 0 ? 0 : at * this.#sizeOf();
      }
      ul.scrollTop = top;
      positions[id] = top;
    }
    emitTransferEvent(getWarTransferListHost(this), 'scrollrestored', 'onScrollRestored', { positions });
  }
  private schedulePersist(): void {
    if (this.#restoring) return;
    queueMicrotask(() => void this.saveState());
  }

  override focus(options?: FocusOptions): void {
    const side = this.ids[0] ?? 'target';
    const pane = this.renderRoot.querySelector<HTMLElement>(
      `[data-side="${side}"]`,
    );
    const el =
      pane?.querySelector<HTMLElement>('.item') ??
      pane?.querySelector<HTMLElement>('.list');
    if (el) el.focus(options);
    else super.focus(options);
  }
  // ---- theming (A10) --------------------------------------------------------

  #kbd = false;
  #fvCanon: unknown;
  #fvSide = '';
  private entering = new Set<unknown>();
  #appliedTokens = new Set<string>();
  #appliedClasses = new WeakMap<Element, string[]>();
  #resolvedTheme: string | undefined;
  #themeInit = false;
  #schemeQuery: MediaQueryList | undefined;
  #themeObserver: MutationObserver | undefined;
  #onScheme = (): void => this.requestUpdate();
  #markKbd = (): void => {
    this.#kbd = true;
  };
  #markPointer = (): void => {
    this.#kbd = false;
    this.#fvCanon = undefined;
  };

  /** The theme in effect: the option, else the nearest ancestor scope. */
  get resolvedTheme(): string | undefined {
    const own = this.theme;
    let theme: string | undefined =
      own && own !== 'inherit'
        ? own
        : (this.parentElement
            ?.closest('[data-war-theme]')
            ?.getAttribute('data-war-theme') ?? undefined);
    if (theme === 'auto')
      theme =
        typeof matchMedia === 'function' &&
        matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    return theme;
  }
  #themeSync(): void {
    const resolved = this.resolvedTheme;
    if (resolved === undefined) this.removeAttribute('data-war-theme');
    else if (this.getAttribute('data-war-theme') !== resolved)
      this.setAttribute('data-war-theme', resolved);
    if (this.#themeInit && resolved !== this.#resolvedTheme)
      emitTransferEvent(getWarTransferListHost(this), 'themechange', 'onThemeChange', {
        theme: this.theme,
        resolved,
      });
    this.#resolvedTheme = resolved;
    this.#themeInit = true;
  }
  /** The documented tokens with their current computed values. */
  getComputedTokens(): Array<{
    name: string;
    value: string;
    fallback: string;
    global: string;
  }> {
    const cs =
      typeof getComputedStyle === 'function'
        ? getComputedStyle(this)
        : undefined;
    return transferTokenInventory.map((t) => ({
      name: t.name,
      global: t.global,
      fallback: t.fallback,
      value:
        this.style.getPropertyValue(t.name) ||
        cs?.getPropertyValue(t.name).trim() ||
        '',
    }));
  }
  static get tokenInventory(): typeof transferTokenInventory {
    return transferTokenInventory;
  }
  /** Sets instance-scoped token overrides. */
  setTokens(tokens: WarTransferTokenOverrides): void {
    this.tokens = { ...this.tokens, ...tokens };
  }
  resetTokens(): void {
    this.tokens = undefined;
  }
  #tokenSync(): void {
    const next = new Set<string>();
    for (const [k, v] of Object.entries(this.tokens ?? {})) {
      if (v === undefined) continue;
      const name = transferTokenName(k as WarTransferTokenKey);
      this.style.setProperty(name, v);
      next.add(name);
    }
    for (const name of this.#appliedTokens)
      if (!next.has(name)) this.style.removeProperty(name);
    this.#appliedTokens = next;
  }
  #partState(el: Element): TransferPartState {
    const row = el.closest('.item');
    const holder = row ?? el;
    return {
      selected: holder.getAttribute('aria-selected') === 'true',
      disabled:
        holder.getAttribute('aria-disabled') === 'true' ||
        (el as HTMLButtonElement).disabled === true,
      focused: holder.hasAttribute('data-focus-visible'),
      side: el.closest('[data-side]')?.getAttribute('data-side') ?? '',
    };
  }
  #classSync(): void {
    const map = this.classNames;
    const root = this.renderRoot;
    for (const el of root.querySelectorAll('[part]')) {
      const prev = this.#appliedClasses.get(el);
      if (prev) el.classList.remove(...prev);
      if (!map) {
        this.#appliedClasses.delete(el);
        continue;
      }
      const added: string[] = [];
      for (const name of (el.getAttribute('part') ?? '').split(/\s+/)) {
        const v = map[name];
        const cls = typeof v === 'function' ? v(this.#partState(el)) : v;
        if (cls) added.push(...cls.split(/\s+/).filter(Boolean));
      }
      if (added.length) el.classList.add(...added);
      this.#appliedClasses.set(el, added);
    }
    if (map)
      for (const k of Object.keys(map))
        if (!(transferParts as readonly string[]).includes(k))
          this.warn('WTL-W002', `classNames key "${k}" is not a part`);
  }
  /** The stylesheets currently in effect (the structural one when unstyled). */
  getActiveStyles(): string[] {
    const own = (this.constructor as typeof WarTransferList).elementStyles;
    return own
      .filter((x) => !this.unstyled || x === transferStructuralStyles)
      .map((x) => ('cssText' in x ? x.cssText : ''));
  }
  #styleSync(): void {
    const root = this.renderRoot as ShadowRoot;
    const own = (this.constructor as typeof WarTransferList).elementStyles;
    const keep = (x: unknown): boolean =>
      !this.unstyled ||
      x === transferStructuralStyles ||
      x === WarElement.styles;
    const adopted = root.adoptedStyleSheets as CSSStyleSheet[] | undefined;
    if (adopted?.length) {
      root.adoptedStyleSheets = own
        .filter(keep)
        .map((x) =>
          x instanceof CSSStyleSheet ? x : (x.styleSheet as CSSStyleSheet),
        )
        .filter(Boolean);
      return;
    }
    const tags = root.querySelectorAll('style');
    own.forEach((x, i) => {
      const tag = tags[i];
      if (tag) tag.media = keep(x) ? '' : 'not all';
    });
  }
  private animEnd(count: number): void {
    const ms =
      this.animation === 'none' || this.reducedMotionActive
        ? 0
        : this.animationDuration +
          this.animationStagger * Math.max(0, count - 1);
    setTimeout(() => {
      this.entering.clear();
      this.requestUpdate();
      emitTransferEvent(getWarTransferListHost(this), 'transferanimationend', 'onTransferAnimationEnd', { count });
    }, ms);
  }

  // ---- programmatic API (A11) -------------------------------------------------

  #bus = new Map<string, Set<(...a: unknown[]) => void>>();
  #api: TransferApi | undefined;
  #ready = false;
  private silent = 0;
  private tx = 0;
  private txId = 0;
  #txDirty = false;
  #txGate: Promise<void> | undefined;
  #txRelease: (() => void) | undefined;
  #pluginMap = new Map<
    string,
    {
      plugin: TransferListPlugin;
      offs: Array<() => void>;
      slots: string[];
      teardown?: () => void;
    }
  >();
  #slots = new Map<string, () => WarTransferListTemplateResult | string>();
  private inMw = false;
  private mw: Record<string, TransferMiddleware[]> = {
    validate: [],
    transform: [],
    commit: [],
  };
  #warned = false;
  private lastQuery = new Map<string, string>();
  private lastPick?: TransferKey;
  private searchSource: 'user' | 'api' = 'user';
  private sortSource: 'user' | 'api' = 'user';

  protected override scheduleUpdate(): void | Promise<unknown> {
    if (this.tx > 0 && this.#txGate) return this.#txGate;
    return super.scheduleUpdate();
  }
  #evName(event: string): string {
    const n = event.toLowerCase();
    return n === 'statechange' ? 'stateupdate' : n;
  }
  private emitBus(name: string, detail: unknown): void {
    for (const fn of this.#bus.get(name) ?? []) fn(detail);
    for (const fn of this.#bus.get('*') ?? []) fn(name, detail);
  }
  private stateChanged(cause: string): void {
    if (this.tx > 0) this.#txDirty = true;
    else emitTransferEvent(getWarTransferListHost(this), 'stateupdate', '__none', { cause });
  }
  #apiGuard<T>(fallback: T, fn: () => T): T {
    if (!this.isConnected) {
      if (!this.#warned) {
        this.#warned = true;
        this.warn('WTL-W003', 'the API was used on a destroyed instance');
      }
      return fallback;
    }
    return fn();
  }
  #sideOf(list: string | undefined): string {
    if (list === 'left') return 'source';
    if (list === 'right') return this.ids[0] ?? 'target';
    return list ?? 'source';
  }
  #findSide(key: TransferKey): string | undefined {
    syncEntries(getWarTransferListHost(this));
    const c = getCanonKey(getWarTransferListHost(this), key);
    const b = getBuckets(getWarTransferListHost(this));
    const hit = this.ids.find((id) =>
      (b[id] ?? []).some((k) => getCanonKey(getWarTransferListHost(this), k) === c),
    );
    if (hit) return hit;
    return this.byCanon.has(c) ? 'source' : undefined;
  }
  #moveSpec(from: string, to: string): Move {
    return this.multi
      ? { from, to }
      : to === 'source'
        ? 'toSource'
        : 'toTarget';
  }
  /** Reorders keys inside their list. */
  moveWithin(ids: readonly TransferKey[], index: number): boolean {
    const first = ids[0];
    if (first === undefined) return false;
    const side = this.#findSide(first);
    return side ? this.#reorder(side, ids, index, 'api') : false;
  }
  async #moveTo(
    ids: readonly TransferKey[],
    target: string,
    o: { index?: number; silent?: boolean; source?: string } = {},
  ): Promise<TransferResult> {
    const to = this.#sideOf(target);
    const first = ids[0];
    const from =
      (first !== undefined ? this.#findSide(first) : undefined) ??
      (to === 'source' ? (this.ids[0] ?? 'target') : 'source');
    if (o.silent) this.silent++;
    try {
      const r = await moveKeys(getWarTransferListHost(this), ids,
        this.#moveSpec(from, to),
        (o.source ?? 'api') as TransferTrigger,
        'moveTo',
      );
      if (o.index !== undefined && to !== 'source' && r.movedKeys.length)
        this.#reorder(to, r.movedKeys, o.index, 'api');
      return { ...r, skipped: r.skippedKeys };
    } finally {
      if (o.silent) this.silent--;
    }
  }
  #selectBy(
    ids: readonly TransferKey[],
    o: { list?: string; mode?: 'replace' | 'add' | 'toggle' } = {},
  ): TransferKey[] {
    syncEntries(getWarTransferListHost(this));
    const first = ids[0];
    const side = o.list
      ? this.#sideOf(o.list)
      : ((first !== undefined ? this.#findSide(first) : undefined) ?? 'source');
    const cur = getSideSelection(getWarTransferListHost(this))[side] ?? [];
    const has = new Set(cur.map((k) => getCanonKey(getWarTransferListHost(this), k)));
    let next: TransferKey[];
    if (o.mode === 'add')
      next = [...cur, ...ids.filter((k) => !has.has(getCanonKey(getWarTransferListHost(this), k)))];
    else if (o.mode === 'toggle') {
      const flip = new Set(ids.map((k) => getCanonKey(getWarTransferListHost(this), k)));
      next = [
        ...cur.filter((k) => !flip.has(getCanonKey(getWarTransferListHost(this), k))),
        ...ids.filter((k) => !has.has(getCanonKey(getWarTransferListHost(this), k))),
      ];
    } else next = [...ids];
    const accepted = setSelection(getWarTransferListHost(this), side, next, 'api').accepted;
    return accepted;
  }
  async #scrollTo(
    id: TransferKey,
    o: {
      align?: 'start' | 'center' | 'end' | 'nearest';
      behavior?: 'auto' | 'smooth';
    } = {},
  ): Promise<boolean> {
    const side = this.#findSide(id);
    if (!side) return false;
    const align = o.align ?? 'nearest';
    if (this.virtualization) {
      const i = getVisibleEntries(getWarTransferListHost(this), side).findIndex((e) => e.canon === getCanonKey(getWarTransferListHost(this), id));
      if (i < 0) return false;
      const h =
        this.itemHeight === 'dynamic'
          ? this.estimatedItemHeight
          : this.itemHeight;
      const top = this.#scrollTop.get(side) ?? 0;
      const a: 'start' | 'center' | 'end' =
        align === 'nearest' ? (i * h < top ? 'start' : 'end') : align;
      await this.scrollToIndex(i, side, a);
      return true;
    }
    await this.updateComplete;
    const idx = getVisibleEntries(getWarTransferListHost(this), side).findIndex((e) => e.canon === getCanonKey(getWarTransferListHost(this), id));
    const rowEl = this.renderRoot.querySelector<HTMLElement>(
      `[data-side="${side}"] .item[data-index="${idx}"]`,
    );
    rowEl?.scrollIntoView?.({
      block: align,
      behavior: this.reducedMotionActive ? 'auto' : (o.behavior ?? 'auto'),
    });
    await new Promise<void>((r) =>
      setTimeout(r, o.behavior === 'smooth' ? 30 : 0),
    );
    return Boolean(rowEl);
  }
  async #focusId(
    id: TransferKey,
    o: { preventScroll?: boolean; select?: boolean } = {},
  ): Promise<boolean> {
    const side = this.#findSide(id);
    if (!side || !this.focusItem(side, id)) return false;
    if (o.select) setSelection(getWarTransferListHost(this), side, [id], 'api');
    await this.updateComplete;
    if (!o.preventScroll) await this.#scrollTo(id, { align: 'nearest' });
    return true;
  }
  #focusedItem(): { id: TransferKey; list: string } | undefined {
    const a = this.#active();
    const row = a?.closest<HTMLElement>('.item');
    const side =
      a?.closest('[data-side]')?.getAttribute('data-side') ?? undefined;
    if (!row || !side) return undefined;
    const e = getVisibleEntries(getWarTransferListHost(this), side)[Number(row.dataset['index'])];
    return e ? { id: e.key, list: side } : undefined;
  }
  /** Reloads derived state after the data changed outside the element. */
  async refresh(
    o: {
      preserveSelection?: boolean;
      preserveScroll?: boolean;
      reload?: boolean;
    } = {},
  ): Promise<void> {
    this.rev++;
    this.stale = true;
    syncEntries(getWarTransferListHost(this));
    const b = getBuckets(getWarTransferListHost(this));
    const known = this.byCanon;
    if (this.value === undefined && !this.controlled) {
      const next: Buckets = {};
      for (const id of this.ids)
        next[id] = (b[id] ?? []).filter((k) => known.has(getCanonKey(getWarTransferListHost(this), k)));
      this.uncontrolled = next;
    }
    const sel = getSideSelection(getWarTransferListHost(this));
    for (const side of ['source', ...this.ids]) {
      const keep =
        o.preserveSelection === false
          ? []
          : (sel[side] ?? []).filter((k) => known.has(getCanonKey(getWarTransferListHost(this), k)));
      applySelection(getWarTransferListHost(this), side, keep, 'refresh');
    }
    if (o.preserveScroll === false) this.#scrollTop.clear();
    if (o.reload && this.dataSource) await this.reload();
    this.requestUpdate();
    await this.updateComplete;
    if (o.preserveScroll === false)
      for (const ul of this.renderRoot.querySelectorAll<HTMLElement>('.list'))
        ul.scrollTop = 0;
    emitTransferEvent(getWarTransferListHost(this), 'refresh', '__none', { reload: Boolean(o.reload) });
  }
  /** A JSON-safe snapshot of the value, selection, filters and scroll. */
  getState(): Record<string, unknown> {
    return JSON.parse(
      JSON.stringify({ version: this.stateVersion ?? 1, ...this.#stateData() }),
    ) as Record<string, unknown>;
  }
  /** Applies part of a snapshot in one render and one state event. */
  setState(
    partial: Record<string, unknown>,
    o: { silent?: boolean; merge?: boolean } = {},
  ): void {
    syncEntries(getWarTransferListHost(this));
    const data: Record<string, unknown> = { ...partial };
    delete data['version'];
    const value = data['value'];
    if (Array.isArray(value))
      data['value'] = { [this.ids[0] ?? 'target']: value };
    const search = data['search'];
    if (typeof search === 'string')
      data['search'] = { source: { query: search } };
    else if (search && typeof search === 'object')
      data['search'] = Object.fromEntries(
        Object.entries(search).map(([k, v]) => [
          k,
          typeof v === 'string' ? { query: v } : v,
        ]),
      );
    if (o.merge && data['selection']) {
      const cur = getSelection(getWarTransferListHost(this)) as TransferSelection;
      const inc = data['selection'] as TransferSelection;
      data['selection'] = { ...cur, ...inc };
    }
    if (o.silent) this.silent++;
    this.searchSource = 'api';
    this.sortSource = 'api';
    this.tx++;
    try {
      this.#applyState(data);
    } finally {
      this.tx--;
      this.searchSource = 'user';
      this.sortSource = 'user';
      if (o.silent) this.silent--;
    }
    this.stateChanged('setState');
  }
  async #transaction<T>(fn: (api: TransferApi) => T | Promise<T>): Promise<T> {
    const outer = this.tx === 0;
    let snap: { value: Buckets; sel: TransferSelection } | undefined;
    if (outer) {
      syncEntries(getWarTransferListHost(this));
      snap = {
        value: this.snap(),
        sel: getSelection(getWarTransferListHost(this)) as TransferSelection,
      };
      this.txId++;
      this.#txDirty = false;
      this.#txGate = new Promise<void>((r) => (this.#txRelease = r));
      emitTransferEvent(getWarTransferListHost(this), 'transactionstart', '__none', { id: this.txId });
    }
    this.tx++;
    let failed = false;
    try {
      return await fn(this.getApi());
    } catch (error) {
      if (outer && snap) {
        failed = true;
        this.rev++;
        if (this.value === undefined && !this.controlled)
          this.uncontrolled = { ...snap.value };
        if (this.selectedKeys === undefined) this.selection = { ...snap.sel };
      }
      throw error;
    } finally {
      this.tx--;
      if (outer) {
        const changed = this.#txDirty && !failed;
        this.#txRelease?.();
        this.#txGate = undefined;
        this.requestUpdate();
        emitTransferEvent(getWarTransferListHost(this), 'transactionend', '__none', {
          id: this.txId,
          rolledBack: failed,
          changed,
        });
        if (changed)
          emitTransferEvent(getWarTransferListHost(this), 'stateupdate', '__none', {
            cause: 'transaction',
            id: this.txId,
          });
      }
    }
  }
  private async runMw(
    stage: string,
    items: TransferKey[],
    from: string,
    to: string,
    meta: Record<string, unknown>,
  ): Promise<{ aborted?: string; items: TransferKey[] }> {
    const known = new Set(items.map((k) => getCanonKey(getWarTransferListHost(this), k)));
    const ctx: TransferMiddlewareContext = {
      items: [...items],
      from,
      to,
      meta,
      next: () => undefined,
      abort: (reason = 'aborted') => {
        ctx.aborted = reason;
      },
    };
    for (const fn of this.mw[stage] ?? []) {
      let advanced = false;
      ctx.next = () => {
        advanced = true;
      };
      const timeout = this.transferTimeout;
      const run = Promise.resolve(fn(ctx));
      if (timeout > 0) {
        const hit = await Promise.race([
          run.then(() => 'ok'),
          new Promise<string>((r) => setTimeout(() => r('timeout'), timeout)),
        ]);
        if (hit === 'timeout') return { aborted: 'timeout', items };
      } else await run;
      if (ctx.aborted !== undefined) return { aborted: ctx.aborted, items };
      if (!advanced)
        this.warn('WTL-W004', `the ${stage} middleware did not call next()`);
    }
    return { items: ctx.items.filter((k) => known.has(getCanonKey(getWarTransferListHost(this), k))) };
  }
  #use(plugin: TransferListPlugin): void {
    if (this.#pluginMap.has(plugin.name))
      throw new Error(`Duplicate plugin "${plugin.name}"`);
    const entry: {
      plugin: TransferListPlugin;
      offs: Array<() => void>;
      slots: string[];
      teardown?: () => void;
    } = { plugin, offs: [], slots: [] };
    this.#pluginMap.set(plugin.name, entry);
    const api = this.getApi();
    const ctx: TransferPluginContext = {
      api,
      on: (event, handler) => {
        const off = api.on(event, (...a: unknown[]) => {
          try {
            handler(...a);
          } catch (error) {
            emitTransferEvent(getWarTransferListHost(this), 'pluginerror', '__none', { plugin: plugin.name, error });
          }
        });
        entry.offs.push(off);
        return off;
      },
      registerSlot: (name, render) => {
        this.#slots.set(name, render);
        entry.slots.push(name);
        this.requestUpdate();
      },
    };
    try {
      const out = plugin.setup(ctx);
      entry.teardown = typeof out === 'function' ? out : plugin.teardown;
    } catch (error) {
      emitTransferEvent(getWarTransferListHost(this), 'pluginerror', '__none', { plugin: plugin.name, error });
    }
  }
  #unuse(name: string): boolean {
    const entry = this.#pluginMap.get(name);
    if (!entry) return false;
    try {
      entry.teardown?.();
    } catch (error) {
      emitTransferEvent(getWarTransferListHost(this), 'pluginerror', '__none', { plugin: name, error });
    }
    for (const off of entry.offs) off();
    for (const slot of entry.slots) this.#slots.delete(slot);
    this.#pluginMap.delete(name);
    this.requestUpdate();
    return true;
  }
  /** The imperative handle: one stable object per element. */
  getApi(): TransferApi {
    if (this.#api) return this.#api;
    const on = (event: string, fn: (...a: unknown[]) => void): (() => void) => {
      const name = this.#evName(event);
      const set = this.#bus.get(name) ?? new Set();
      set.add(fn);
      this.#bus.set(name, set);
      return () => this.#bus.get(name)?.delete(fn);
    };
    const api: TransferApi = {
      version: TRANSFER_API_VERSION,
      isReady: () => this.#ready && this.isConnected,
      moveTo: (ids, target, o) =>
        this.#apiGuard(Promise.resolve(this.#emptyResult()), () =>
          this.#moveTo(ids, target, o),
        ),
      moveAll: (direction, o = {}) =>
        this.#apiGuard(Promise.resolve(this.#emptyResult()), () => {
          const to =
            direction === 'toTarget' ? (this.ids[0] ?? 'target') : 'source';
          const from =
            direction === 'toTarget' ? 'source' : (this.ids[0] ?? 'target');
          const pool =
            o.scope === 'visible'
              ? getVisibleEntries(getWarTransferListHost(this), from)
              : getEntriesFor(getWarTransferListHost(this), from);
          const keys = pool
            .filter((e) => o.includeDisabled || !e.disabled)
            .map((e) => e.key);
          return moveKeys(getWarTransferListHost(this), keys,
            this.#moveSpec(from, to),
            'api',
            'moveAll',
          ).then((r) => ({ ...r, skipped: r.skippedKeys }));
        }),
      select: (ids, o) => this.#apiGuard([], () => this.#selectBy(ids, o)),
      clear: (scope = 'all') =>
        this.#apiGuard(undefined, () => {
          const sides =
            scope === 'left'
              ? ['source']
              : scope === 'right'
                ? this.ids
                : ['source', ...this.ids];
          for (const side of sides) applySelection(getWarTransferListHost(this), side, [], 'api');
        }),
      getSelection: () =>
        this.#apiGuard({ left: [], right: [] }, () => {
          const sel = getSideSelection(getWarTransferListHost(this));
          return {
            left: [...(sel['source'] ?? [])],
            right: this.ids.flatMap((id) => sel[id] ?? []),
          };
        }),
      scrollToItem: (id, o) =>
        this.#apiGuard(Promise.resolve(false), () => this.#scrollTo(id, o)),
      focusItem: (id, o) =>
        this.#apiGuard(Promise.resolve(false), () => this.#focusId(id, o)),
      focusList: (list) =>
        this.#apiGuard(false, () => {
          const side = this.#sideOf(list);
          const el = this.renderRoot.querySelector<HTMLElement>(
            `[data-side="${side}"] .item[tabindex="0"], [data-side="${side}"] .list`,
          );
          el?.focus();
          return Boolean(el);
        }),
      getFocusedItem: () =>
        this.#apiGuard(undefined, () => this.#focusedItem()),
      refresh: (o) => this.#apiGuard(Promise.resolve(), () => this.refresh(o)),
      getState: () => this.#apiGuard({}, () => this.getState()),
      setState: (p, o) => this.#apiGuard(undefined, () => this.setState(p, o)),
      moveWithin: (ids, index) =>
        this.#apiGuard(false, () => this.moveWithin(ids, index)),
      on,
      off: (event, fn) => {
        this.#bus.get(this.#evName(event))?.delete(fn);
      },
      once: (event, fn) => {
        const off = on(event, (...a: unknown[]) => {
          off();
          fn(...a);
        });
        return off;
      },
      transaction: (fn) => this.#transaction(fn),
      use: (plugin) => this.#use(plugin),
      unuse: (name) => this.#unuse(name),
      addMiddleware: (stage, fn) => {
        const list = this.mw[stage] ?? [];
        list.push(fn);
        this.mw[stage] = list;
        return () => {
          this.mw[stage] = (this.mw[stage] ?? []).filter((x) => x !== fn);
        };
      },
    };
    this.#api = api;
    return api;
  }
  #emptyResult(): TransferResult {
    const b = getBuckets(getWarTransferListHost(this));
    return {
      value: formatBuckets(getWarTransferListHost(this), b),
      previousValue: formatBuckets(getWarTransferListHost(this), b),
      direction: undefined,
      from: 'source',
      to: this.ids[0] ?? 'target',
      movedKeys: [],
      movedItems: [],
      skippedKeys: [],
      targetKeys: [],
      trigger: 'api',
      cancelled: true,
      skipped: [],
    };
  }

  /** The stable data-testid of one part (or of one item when a key is given). */
  getTestId(
    part: TransferTestIdPart | 'item',
    key?: TransferKey,
    side = 'source',
  ): string {
    const prefix = this.testIdPrefix ?? 'transfer';
    if (part === 'item')
      return `${prefix}-${side}-item-${encodeURIComponent(typeof key === 'string' || typeof key === 'number' ? String(key) : JSON.stringify(key ?? ''))}`;
    return this.testIds?.[part] ?? `${prefix}-${part}`;
  }
  #warned2 = new Set<string>();
  #rootId = '';
  private warn(code: string, message: string): void {
    if (
      this.devWarnings === 'silent' ||
      this.#warned2.has(`${code}|${message}`)
    )
      return;
    this.#warned2.add(`${code}|${message}`);
    const w = { code, message, url: transferWarningUrl(code) };
    this.onDevWarning?.(w);
    emitTransferEvent(getWarTransferListHost(this), 'devwarning', '__none', w);
    if (this.devWarnings === 'throw') throw new Error(`${code} ${message}`);
    devWarn('war-transfer-list', `${code} ${message} (${w.url})`);
  }
  formResetCallback(): void {
    reset(getWarTransferListHost(this));
  }
  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }
  #revalidate(): void {
    syncEntries(getWarTransferListHost(this));
    if (this.base === undefined) this.base = this.snap();
    const sig = transferSignature(this.snap());
    if (sig === this.#vSig) return;
    this.#vSig = sig;
    this.#runSync();
    void this.#runAsync(false);
    this.#refreshShown('change');
  }
  #syncForm(): void {
    const internals = this.internals;
    syncEntries(getWarTransferListHost(this));
    if (internals?.setFormValue && this.name) {
      const data = new FormData();
      for (const [k, v] of this.getFormEntries()) data.append(k, v);
      internals.setFormValue(data);
    }
    const v = this.validity;
    if (internals?.setValidity) {
      if (v.valid) internals.setValidity({});
      else
        internals.setValidity(
          {
            valueMissing: v.valueMissing,
            rangeUnderflow: v.rangeUnderflow,
            rangeOverflow: v.rangeOverflow,
            customError: v.customError || v.validatorError,
          },
          this.validationMessage || 'Invalid',
        );
    }
    if (v.valid !== this.#valid) {
      this.#valid = v.valid;
      emitTransferEvent(getWarTransferListHost(this), 'validitychange', 'onValidityChange', { valid: v.valid }, [
        v.valid,
      ]);
    }
    if (this.#vState === '') {
      this.#vState = `${this.validationState}|${this.#errors()
        .map((e) => e.message)
        .join('|')}`;
    } else this.#notifyValidation();
    this.#notifyState();
  }

  // ---- interaction ---------------------------------------------------------

  #dbl(side: string, entry: TransferEntry): void {
    emitTransferEvent(getWarTransferListHost(this), 'itemdoubleclick',
      'onItemDoubleClick',
      { key: entry.key, side },
      [entry.key, side],
    );
    if (
      !(this.transferOnDoubleClick || this.doubleClickToMove) ||
      entry.disabled
    )
      return;
    const toSource = side !== 'source';
    const move: Move = this.multi
      ? { from: side, to: toSource ? 'source' : (this.ids[0] ?? 'target') }
      : toSource
        ? 'toSource'
        : 'toTarget';
    const sel = getSideSelection(getWarTransferListHost(this))[side] ?? [];
    const inSel = sel.some((k) => getCanonKey(getWarTransferListHost(this), k) === entry.canon);
    const keys =
      this.doubleClickScope === 'selection' && inSel
        ? getSelectedMovable(getWarTransferListHost(this), side)
        : [entry.key];
    void moveKeys(getWarTransferListHost(this), keys, move, 'doubleClick', 'doubleClick');
  }
  #focusMove(
    side: string,
    list: TransferEntry[],
    from: number,
    delta: number,
    extend: boolean,
  ): void {
    const ok = (e: TransferEntry | undefined): boolean =>
      Boolean(e) && (this.focusableWhenDisabled || !e?.disabled);
    let i = from + delta;
    if (this.wrapFocus && Math.abs(delta) === 1 && list.length)
      i = (i + list.length) % list.length;
    else i = Math.max(0, Math.min(list.length - 1, i));
    const dir = Math.sign(delta) || (i <= 0 ? 1 : -1);
    let guard = list.length;
    while (guard-- > 0 && list[i] && !ok(list[i])) {
      i += dir;
      if (this.wrapFocus && Math.abs(delta) === 1)
        i = (i + list.length) % list.length;
    }
    const target = list[i];
    if (!target || !ok(target)) return;
    this.focusInternal.set(side, target.canon);
    this.pendingFocus = { side, canon: target.canon };
    if (this.virtualization) {
      const h =
        this.itemHeight === 'dynamic'
          ? this.estimatedItemHeight
          : this.itemHeight;
      const top = this.#scrollTop.get(side) ?? 0;
      if (i * h < top) this.#scrollTop.set(side, i * h);
      else if ((i + 1) * h > top + this.listHeight)
        this.#scrollTop.set(side, (i + 1) * h - this.listHeight);
    }
    if (extend && this.selectionMode === 'multiple') {
      const anchor = this.anchor.get(side) ?? list[from]?.canon;
      this.anchor.set(side, anchor);
      applySelection(getWarTransferListHost(this), side,
        transferRange(list, anchor, target.canon, (e) => isSelectable(getWarTransferListHost(this), e)),
        'keyboard',
      );
    } else if (this.selectionFollowsFocus && isSelectable(getWarTransferListHost(this), target)) {
      this.anchor.set(side, target.canon);
      applySelection(getWarTransferListHost(this), side, [target.key], 'keyboard');
    }
    this.requestUpdate();
  }
  #active(): Element | null {
    try {
      return this.shadowRoot?.activeElement ?? null;
    } catch {
      return null;
    }
  }
  /** Moves the roving focus to one item. */
  focusItem(side: string, key: TransferKey): boolean {
    syncEntries(getWarTransferListHost(this));
    const list = getVisibleEntries(getWarTransferListHost(this), side);
    const at = list.findIndex((e) => e.canon === getCanonKey(getWarTransferListHost(this), key));
    if (at < 0) return false;
    this.#focusMove(side, list, at, 0, false);
    return true;
  }
  private focusPlan(
    from: string,
    to: string,
    keys: readonly TransferKey[],
    trigger: string,
  ): { side: string; canon: unknown; button?: string } | undefined {
    const active = this.#active();
    if (!active && trigger === 'api') return undefined;
    const moved = new Set(keys.map((k) => getCanonKey(getWarTransferListHost(this), k)));
    const list = getVisibleEntries(getWarTransferListHost(this), from);
    const idx = list
      .map((e, i) => (moved.has(e.canon) ? i : -1))
      .filter((i) => i >= 0);
    const first = idx[0] ?? 0;
    const last = idx[idx.length - 1] ?? 0;
    const movedFocus =
      keys[0] === undefined ? undefined : { side: to, canon: getCanonKey(getWarTransferListHost(this), keys[0]) };
    const pick = (
      order: 'next' | 'previous',
    ): { side: string; canon: unknown } | undefined => {
      const after = list
        .slice(last + 1)
        .find((e) => !moved.has(e.canon) && !e.disabled);
      const before = [...list.slice(0, first)]
        .reverse()
        .find((e) => !moved.has(e.canon) && !e.disabled);
      const e = order === 'next' ? (after ?? before) : (before ?? after);
      return e ? { side: from, canon: e.canon } : movedFocus;
    };
    const mode = this.focusAfterTransfer;
    if (mode === 'moved') return movedFocus;
    if (mode === 'trigger') {
      const id = active?.getAttribute('data-button');
      const fallback = pick('next');
      if (id && fallback) return { ...fallback, button: id };
      return fallback;
    }
    return pick(mode === 'origin-previous' ? 'previous' : 'next');
  }
  private movedMark(to: string, keys: readonly TransferKey[]): void {
    void to;
    for (const k of keys) this.#moved.add(getCanonKey(getWarTransferListHost(this), k));
    setTimeout(() => {
      this.#moved.clear();
      this.requestUpdate();
    }, this.animationDuration + 1000);
  }
  /** True when motion is reduced by the property or the system. */
  get reducedMotionActive(): boolean {
    if (this.reducedMotion === 'always') return true;
    if (this.reducedMotion === 'never') return false;
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
  /** Moves every movable member of one group out of a list. */
  moveGroup(side: string, group: string): Promise<TransferResult> {
    syncEntries(getWarTransferListHost(this));
    const keys = getEntriesFor(getWarTransferListHost(this), side)
      .filter((e) => getGroupOf(getWarTransferListHost(this), e) === group && isMovable(getWarTransferListHost(this), e))
      .map((e) => e.key);
    const toSource = side !== 'source';
    const move: Move = this.multi
      ? { from: side, to: toSource ? 'source' : (this.ids[0] ?? 'target') }
      : toSource
        ? 'toSource'
        : 'toTarget';
    return moveKeys(getWarTransferListHost(this), keys, move, 'api', 'moveGroup');
  }
  /** The documented single-pointer equivalents of drag and drop. */
  getSinglePointerAlternatives(): string[] {
    return [
      'buttons',
      ...(this.transferOnDoubleClick || this.doubleClickToMove
        ? ['doubleClick']
        : []),
      ...(this.itemMoveButton ? ['itemMoveButton'] : []),
      ...(this.showMoveButtons ? ['orderButtons'] : []),
    ];
  }
  /** The type-ahead buffer while its timeout has not passed. */
  getTypeAheadBuffer(): string {
    return Date.now() - this.#typedAt > this.typeAheadTimeout
      ? ''
      : this.#typed;
  }
  /** Checks a range of keys between two items (inclusive). */
  selectRange(
    side: string,
    fromKey: TransferKey,
    toKey: TransferKey,
  ): TransferKey[] {
    syncEntries(getWarTransferListHost(this));
    const list = getVisibleEntries(getWarTransferListHost(this), side);
    const keys = transferRange(list, getCanonKey(getWarTransferListHost(this), fromKey), getCanonKey(getWarTransferListHost(this), toKey), (e) =>
      isSelectable(getWarTransferListHost(this), e),
    );
    applySelection(getWarTransferListHost(this), side, keys, 'api');
    return keys;
  }
  #key(e: KeyboardEvent, side: string, index: number): void {
    if (this.#grabKey(e, side, index)) return;
    const list = getVisibleEntries(getWarTransferListHost(this), side);
    const entry = list[index];
    if (!entry || !this.keyboardShortcuts) return;
    const k = e.key;
    const rtlNow = isRtlList(getWarTransferListHost(this));
    const nextKey =
      this.keyboardMap?.nextPanel ?? (rtlNow ? 'ArrowLeft' : 'ArrowRight');
    const prevKey =
      this.keyboardMap?.prevPanel ?? (rtlNow ? 'ArrowRight' : 'ArrowLeft');
    if (
      (k === nextKey || k === prevKey) &&
      !this.treeMode &&
      this.viewMode !== 'table' &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey
    ) {
      const panels = ['source', ...this.ids];
      const to = panels[panels.indexOf(side) + (k === nextKey ? 1 : -1)];
      const dest = to ? getVisibleEntries(getWarTransferListHost(this), to) : [];
      if (to && dest.length) {
        e.preventDefault();
        const remembered = this.focusMemory
          ? dest.findIndex((x) => x.canon === this.focusInternal.get(to))
          : -1;
        this.#focusMove(to, dest, Math.max(0, remembered), 0, false);
        emitTransferEvent(getWarTransferListHost(this), 'keyaction', 'onKeyAction', {
          action: 'focusPanel',
          key: k,
          side: to,
        });
      }
      return;
    }
    if ((e.altKey || e.ctrlKey) && (k === 'ArrowLeft' || k === 'ArrowRight')) {
      const rtl = isRtlList(getWarTransferListHost(this));
      const toSource = side !== 'source';
      const wants = (k === 'ArrowRight') !== rtl;
      if (wants !== toSource) {
        e.preventDefault();
        const move: Move = this.multi
          ? { from: side, to: toSource ? 'source' : (this.ids[0] ?? 'target') }
          : toSource
            ? 'toSource'
            : 'toTarget';
        if (e.shiftKey) void moveAll(getWarTransferListHost(this), move, 'keyboard');
        else {
          const sel = getSelectedMovable(getWarTransferListHost(this), side);
          emitTransferEvent(getWarTransferListHost(this), 'keyaction', 'onKeyAction', {
            action: 'transfer',
            key: k,
            side,
          });
          void moveKeys(getWarTransferListHost(this), sel.length ? sel : [entry.key],
            move,
            'keyboard',
            'shortcut',
          );
        }
      }
      return;
    }
    if (
      e.altKey &&
      this.reorderShortcuts &&
      (k === 'ArrowUp' || k === 'ArrowDown') &&
      this.#canReorder(side)
    ) {
      e.preventDefault();
      const up = k === 'ArrowUp';
      this.#reorder(side, [entry.key], up ? index - 1 : index + 2, 'keyboard');
      return;
    }
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      e.preventDefault();
      this.#focusMove(
        side,
        list,
        index,
        k === 'ArrowDown' ? 1 : -1,
        e.shiftKey,
      );
    } else if (k === 'PageUp' || k === 'PageDown') {
      e.preventDefault();
      const h =
        this.itemHeight === 'dynamic'
          ? this.estimatedItemHeight
          : this.itemHeight;
      const page =
        this.navPageSize ?? Math.max(1, Math.floor(this.listHeight / h));
      this.#focusMove(
        side,
        list,
        index,
        k === 'PageDown' ? page : -page,
        e.shiftKey,
      );
    } else if (k === 'Home' || k === 'End') {
      e.preventDefault();
      if (e.shiftKey && this.anchor.get(side) === undefined)
        this.anchor.set(side, entry.canon);
      this.#focusMove(
        side,
        list,
        k === 'Home' ? 0 : list.length - 1,
        0,
        e.shiftKey,
      );
    } else if (k === ' ') {
      e.preventDefault();
      applyPick(getWarTransferListHost(this), side, entry, { shift: false, additive: true, toggle: true });
    } else if ((k === 'a' || k === 'A') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      selectAll(getWarTransferListHost(this), side);
    } else if (k === 'Enter' && this.transferOnEnter) {
      e.preventDefault();
      const toSource = side !== 'source';
      const move: Move = this.multi
        ? { from: side, to: toSource ? 'source' : (this.ids[0] ?? 'target') }
        : toSource
          ? 'toSource'
          : 'toTarget';
      const sel = getSelectedMovable(getWarTransferListHost(this), side);
      const keys = sel.length ? sel : [entry.key];
      emitTransferEvent(getWarTransferListHost(this), 'keyboardtransfer', 'onKeyboardTransfer', { keys, side });
      void moveKeys(getWarTransferListHost(this), keys, move, 'keyboard', 'enter');
    } else if (
      this.typeAhead &&
      k.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      const now = Date.now();
      this.#typed =
        now - this.#typedAt > this.typeAheadTimeout ? k : this.#typed + k;
      this.#typedAt = now;
      const q = this.#typed.toLowerCase();
      const start = this.#typed.length === 1 ? index + 1 : index;
      const text = (x: TransferEntry): string =>
        this.itemTextValue ? this.itemTextValue(x.item) : x.label;
      const at = [...list.slice(start), ...list.slice(0, start)].find((x) =>
        this.typeAheadMatcher
          ? this.typeAheadMatcher(text(x), q)
          : text(x).toLowerCase().startsWith(q),
      );
      if (at) this.#focusMove(side, list, list.indexOf(at), 0, false);
    }
  }

  // ---- render --------------------------------------------------------------

  #icon(id: string): string | WarTransferListTemplateResult | undefined {
    const alias: Record<string, string> = {
      moveToTarget: 'moveRight',
      moveToSource: 'moveLeft',
      moveAllToTarget: 'moveAllRight',
      moveAllToSource: 'moveAllLeft',
    };
    return this.icons?.[id] ?? this.icons?.[alias[id] ?? ''];
  }
  #iconSlot(id: string): string {
    const slots: Record<string, string> = {
      moveToTarget: 'move-right',
      moveToSource: 'move-left',
      moveAllToTarget: 'move-all-right',
      moveAllToSource: 'move-all-left',
    };
    return slots[id] ?? id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  }
  #buttonDefs(): Array<{
    id: string;
    label: string;
    disabled: boolean;
    icon: string | WarTransferListTemplateResult;
    run: () => void;
  }> {
    const vertical = this.orientation === 'vertical';
    const rtl = isRtlList(getWarTransferListHost(this));
    const fwd = vertical ? '↓' : rtl ? '‹' : '›';
    const back = vertical ? '↑' : rtl ? '›' : '‹';
    const t = this.ids[0] ?? 'target';
    const sourceSel = getSelectedMovable(getWarTransferListHost(this), 'source').length > 0;
    const targetSel = getSelectedMovable(getWarTransferListHost(this), t).length > 0;
    const movable = (side: string, filtered: boolean): boolean =>
      (filtered ? getVisibleEntries(getWarTransferListHost(this), side) : getEntriesFor(getWarTransferListHost(this), side)).some((e) =>
        isMovable(getWarTransferListHost(this), e),
      );
    const filtered = (side: string): boolean =>
      getSideFilter(getWarTransferListHost(this), side).trim() !== '';
    const builtin = (
      id: string,
    ):
      | {
          label: string;
          disabled: boolean;
          icon: string | WarTransferListTemplateResult;
          run: () => void;
        }
      | undefined => {
      const to = id.endsWith('ToTarget');
      const dir: TransferDirection = to ? 'toTarget' : 'toSource';
      const from = to ? 'source' : t;
      const title = getSideTitle(getWarTransferListHost(this), to ? t : 'source');
      const base = this.buttonLabels?.[id] ?? getTranslation(getWarTransferListHost(this), id, { title });
      const label = this.buttonLabelTemplate
        ? this.buttonLabelTemplate({ id, title, label: base })
        : base;
      const blocked = this.disabled || !isDirectionAllowed(getWarTransferListHost(this), dir);
      if (id.startsWith('moveAll'))
        return {
          label,
          icon: this.#icon(id) ?? (to ? fwd + fwd : back + back),
          disabled: blocked || !movable(from, false),
          run: () => void moveAll(getWarTransferListHost(this), dir, 'button'),
        };
      if (id.startsWith('moveFiltered'))
        return {
          label,
          icon: this.#icon(id) ?? (to ? fwd : back),
          disabled: blocked || !filtered(from) || !movable(from, true),
          run: () => void moveFiltered(getWarTransferListHost(this), dir, 'button'),
        };
      if (id === 'moveToTarget' || id === 'moveToSource')
        return {
          label,
          icon: this.#icon(id) ?? (to ? fwd : back),
          disabled: blocked || !(to ? sourceSel : targetSel),
          run: () => void moveSelected(getWarTransferListHost(this), dir, 'button'),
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
      icon: string | WarTransferListTemplateResult;
      run: () => void;
    }> = [];
    for (const b of ids) {
      if (typeof b === 'string') {
        const def = builtin(b);
        if (!def) continue;
        if (
          !isDirectionAllowed(getWarTransferListHost(this), b.endsWith('ToTarget') || b === 'moveToTarget'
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

  #renderBody(
    side: string,
    e: TransferEntry,
    index: number,
    selected: boolean,
  ): WarTransferListTemplateResult {
    const item = e.item;
    const get = (f: string | undefined): unknown =>
      f && isObject(item) ? transferPath(item, f) : undefined;
    const q = getSideFilter(getWarTransferListHost(this), side).trim();
    if (this.viewMode === 'table' && this.columns?.length)
      return html`${this.columns.map((c, ci) => {
        const raw = c.field === 'label' ? e.label : get(c.field);
        const text = c.format
          ? c.format(raw, item)
          : raw === undefined || raw === null
            ? ''
            : transferText(raw);
        return html`<span
          class="cell"
          role="gridcell"
          data-align=${c.align ?? nothing}
          data-col=${ci}
          aria-describedby=${`${this.localName}-${side}-col${ci}`}
          >${c.cellTemplate ? c.cellTemplate({ value: raw, item }) : ci === 0 ? html`<span class="text" part="item-label">${this.#renderLabel(side, e)}</span>` : text}</span
        >`;
      })}`;
    const icon = get(this.iconField);
    const avatar = get(this.avatarField);
    const failed = this.#failedImages.has(e.canon);
    const initials = e.label
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join('');
    const size = this.leadingVisualSize;
    const lead =
      typeof avatar === 'string' && avatar
        ? html`<span
            class="avatar"
            part="avatar"
            data-shape=${this.avatarShape}
            style=${cssomStyle({ '--_lead': size })}
            >${
              failed || (this.avatarFallback === 'none' && failed)
                ? this.avatarFallback === 'initials'
                  ? html`<span class="initials">${initials}</span>`
                  : nothing
                : html`<img
                    src=${avatar}
                    alt=""
                    loading="lazy"
                    @error=${() => {
                      this.#failedImages.add(e.canon);
                      this.requestUpdate();
                    }}
                  />`
            }</span
          >`
        : typeof icon === 'string' && icon
          ? html`<span
              class="icon"
              part="icon"
              aria-hidden="true"
              style=${cssomStyle({ '--_lead': size })}
              >${icon}</span
            >`
          : nothing;
    const secondary = get(this.secondaryTextField);
    const badgeValue = get(this.badgeField);
    const variantRaw = get(this.badgeVariantField);
    const variants = ['neutral', 'info', 'success', 'warning', 'danger'];
    const variant =
      typeof variantRaw === 'string' && variants.includes(variantRaw)
        ? variantRaw
        : 'neutral';
    const badge =
      badgeValue === undefined || badgeValue === null
        ? nothing
        : this.badgeTemplate
          ? this.badgeTemplate({ value: badgeValue, variant, item })
          : html`<span
              class="badge-chip"
              part="badge"
              data-variant=${variant}
              data-style=${this.badgeStyle}
              >${this.badgeStyle === 'dot' ? html`<span class="visually-hidden">${transferText(badgeValue)}</span>` : transferText(badgeValue)}</span
            >`;
    const body = this.itemTemplate
      ? this.itemTemplate({
          item,
          checked: selected,
          disabled: e.disabled,
          panel: side,
          index,
          highlightText: q,
        })
      : html`<span class="main" part="item-main"
          >${
            this.textOverflow === 'middle' && e.label.length > 12
              ? html`<span
                  class="text middle"
                  part="item-label"
                  title=${this.showOverflowTooltip ? e.label : nothing}
                  ><span class="mid-start">${e.label.slice(0, -6)}</span
                  ><span class="mid-end">${e.label.slice(-6)}</span></span
                >`
              : this.#renderText(side, e)
          }${
            secondary !== undefined && secondary !== null
              ? html`<span
                  class="secondary"
                  part="secondary"
                  style=${cssomStyle({ '--_lines': this.secondaryTextLines })}
                  >${transferText(secondary)}</span
                >`
              : nothing
          }${e.description ? html`<span class="description"> ${e.description}</span>` : nothing}</span
        >`;
    const meta = this.treeMode ? this.tree.get(e.canon) : undefined;
    const open = getExpandedKeys(getWarTransferListHost(this)).has(e.canon);
    return html`${
        meta
          ? html`<span
                class="indent"
                style=${cssomStyle({ '--_depth': meta.depth })}
              ></span
              >${
                meta.children.length
                  ? html`<button
                      class="expander"
                      type="button"
                      aria-expanded=${open ? 'true' : 'false'}
                      aria-label=${e.label}
                      @click=${(ev: MouseEvent) => {
                        ev.stopPropagation();
                        toggleExpanded(getWarTransferListHost(this), e.key);
                      }}
                    >
                      ${open ? '▾' : '▸'}
                    </button>`
                  : html`<span class="expander-gap"></span>`
              }`
          : nothing
      }<span class="label" part="label" data-overflow=${this.textOverflow}
        >${lead}${body}${badge}</span
      >`;
  }
  #renderItem(
    side: string,
    e: TransferEntry,
    index: number,
  ): WarTransferListTemplateResult {
    const selected = (getSideSelection(getWarTransferListHost(this))[side] ?? []).some(
      (k) => getCanonKey(getWarTransferListHost(this), k) === e.canon,
    );
    const focusKey = this.focusInternal.get(side);
    const vis = getVisibleEntries(getWarTransferListHost(this), side);
    const chosen = (getSideSelection(getWarTransferListHost(this))[side] ?? []).map((k) => getCanonKey(getWarTransferListHost(this), k));
    const first =
      this.initialFocus === 'selected'
        ? (vis.find((x) => chosen.includes(x.canon)) ?? vis[0])?.canon
        : vis[0]?.canon;
    const tabbable =
      focusKey !== undefined ? focusKey === e.canon : first === e.canon;
    return html`<li
      class="item"
      part="item"
      data-testid=${this.getTestId('item', e.key, side)}
      role=${this.viewMode === 'table' ? 'row' : 'option'}
      aria-level=${this.treeMode ? (this.tree.get(e.canon)?.depth ?? 0) + 1 : nothing}
      aria-expanded=${this.treeMode && this.tree.get(e.canon)?.children.length ? (getExpandedKeys(getWarTransferListHost(this)).has(e.canon) ? 'true' : 'false') : nothing}
      data-index=${index}
      aria-selected=${selected ? 'true' : 'false'}
      data-side=${side}
      ?data-selected=${selected}
      ?data-disabled=${e.disabled}
      ?data-focus-visible=${this.#fvCanon === e.canon && this.#fvSide === side}
      @focus=${() => {
        if (this.#kbd) {
          this.#fvCanon = e.canon;
          this.#fvSide = side;
          this.requestUpdate();
        }
      }}
      @blur=${() => {
        if (this.#fvCanon !== undefined) {
          this.#fvCanon = undefined;
          this.requestUpdate();
        }
      }}
      aria-setsize=${getVisibleEntries(getWarTransferListHost(this), side).length}
      aria-posinset=${index + 1}
      aria-describedby=${e.disabled && e.reason ? `${this.localName}-${side}-r${index}` : nothing}
      ?data-moved=${this.#moved.has(e.canon)}
      ?data-entering=${this.entering.has(e.canon)}
      style=${this.entering.has(e.canon) ? cssomStyle({ '--_i': index }) : nothing}
      data-drop-style=${this.dropIndicator}
      aria-disabled=${e.disabled || (side === 'source' && this.transferMode === 'copy' && this.#inBucket(e.canon)) ? 'true' : nothing}
      title=${e.disabled && e.reason ? e.reason : nothing}
      ?data-copied=${side === 'source' && this.transferMode === 'copy' && this.#inBucket(e.canon)}
      ?data-locked=${e.locked}
      ?data-missing=${e.missing}
      tabindex=${tabbable ? 0 : -1}
      @click=${(ev: MouseEvent) => {
        if (this.selectOnRowClick || e.disabled)
          applyPick(getWarTransferListHost(this), side, e, {
            shift: ev.shiftKey,
            additive: ev.ctrlKey || ev.metaKey,
            toggle: false,
          });
      }}
      @dblclick=${() => this.#dbl(side, e)}
      @pointerdown=${this.#dndOn() ? (ev: PointerEvent) => this.#pointerDown(ev, side, e) : undefined}
      aria-grabbed=${this.#grab && this.#grab.canon === e.canon && this.#grab.side === side ? 'true' : nothing}
      data-drop=${this.#over?.host === this && this.#over.side === side && this.#over.row === index ? (this.#over.before ? 'before' : 'after') : nothing}
      ?data-invalid=${this.#over?.host === this && this.#over.side === side && this.#over.row === index && !this.#over.allowed}
      ?data-dragging=${Boolean(this.#drag?.active && this.#drag.side === side && this.#drag.keys.some((k) => getCanonKey(getWarTransferListHost(this), k) === e.canon))}
      @keydown=${(ev: KeyboardEvent) => this.#key(ev, side, index)}
    >
      ${
        this.showCheckboxes
          ? html`<input
              type="checkbox"
              part="checkbox"
              tabindex="-1"
              aria-label=${e.label}
              .checked=${selected || (this.treeMode && getCheckState(getWarTransferListHost(this), side, e) === 'all')}
              .indeterminate=${this.treeMode && getCheckState(getWarTransferListHost(this), side, e) === 'some'}
              ?disabled=${e.disabled || this.disabled || (e.locked && !this.lockedSelectable)}
              @click=${(ev: MouseEvent) => {
                ev.stopPropagation();
                applyPick(getWarTransferListHost(this), side, e, {
                  shift: ev.shiftKey,
                  additive: ev.ctrlKey || ev.metaKey,
                  toggle: true,
                });
              }}
            />`
          : nothing
      }
      ${
        selected
          ? html`<span class="check" part="item-check" aria-hidden="true"
              ><slot name="icon-check"
                >${this.icons?.['check'] ?? ''}</slot
              ></span
            >`
          : nothing
      }
      ${this.#renderBody(side, e, index, selected)}
      ${
        e.disabled && e.reason
          ? html`<span
              class="sr-only"
              id=${`${this.localName}-${side}-r${index}`}
              >${e.reason}</span
            >`
          : nothing
      }
      ${
        this.itemMoveButton
          ? html`<button
              class="button item-move"
              part="button item-move"
              type="button"
              tabindex="-1"
              ?disabled=${e.disabled || this.disabled || this.readOnly}
              aria-label=${getTranslation(getWarTransferListHost(this), side === 'source' ? 'moveItemTo' : 'moveItemTo', { label: e.label, title: getSideTitle(getWarTransferListHost(this), side === 'source' ? (this.ids[0] ?? 'target') : 'source') })}
              @click=${(ev: MouseEvent) => {
                ev.stopPropagation();
                const toSource = side !== 'source';
                const move: Move = this.multi
                  ? {
                      from: side,
                      to: toSource ? 'source' : (this.ids[0] ?? 'target'),
                    }
                  : toSource
                    ? 'toSource'
                    : 'toTarget';
                void moveKeys(getWarTransferListHost(this), [e.key], move, 'button', 'itemMove');
              }}
            >
              ${side === 'source' ? '›' : '‹'}
            </button>`
          : nothing
      }
      ${
        this.showItemRemove && side !== 'source'
          ? html`<button
              class="button"
              part="remove"
              type="button"
              aria-label=${getTranslation(getWarTransferListHost(this), 'remove', { label: e.label })}
              @click=${(ev: MouseEvent) => {
                ev.stopPropagation();
                emitTransferEvent(getWarTransferListHost(this), 'itemremove', 'onItemRemove', { key: e.key }, [
                  e.key,
                ]);
                void moveKeys(getWarTransferListHost(this), [e.key],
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

  // ---- drag and drop -------------------------------------------------------

  #drag: DragState | undefined;
  #over: DragOver | undefined;
  #grab:
    | {
        side: string;
        canon: unknown;
        key: TransferKey;
        snapshot: Buckets;
        start: number;
      }
    | undefined;
  #so: unknown[] = [];
  private get sourceOrder(): unknown[] {
    return this.#so;
  }
  private set sourceOrder(v: unknown[]) {
    this.#so = v;
    this.rev++;
  }
  #announcedAt = 0;
  #scrollFrame = 0;
  #ghostX = 0;
  #ghostY = 0;
  #listeners: Array<[string, EventListener]> = [];

  #dndOn(): boolean {
    return this.dragDrop?.enabled !== false && this.dragDrop?.pointer !== false;
  }
  #canReorder(side: string): boolean {
    const r = this.reorderable;
    if (r === undefined || r === true || r === 'target')
      return side !== 'source';
    if (r === false || r === 'none') return false;
    if (r === 'both') return true;
    if (r === 'source') return side === 'source';
    return side === 'source' ? r.source === true : r.target !== false;
  }
  #isPinned(e: TransferEntry | undefined): boolean {
    return Boolean(
      e && isObject(e.item) && transferPath(e.item, this.pinnedField) === true,
    );
  }
  #pinnedKey = (k: TransferKey): boolean =>
    this.#isPinned(this.byCanon.get(getCanonKey(getWarTransferListHost(this), k)));
  #draggable(e: TransferEntry): boolean {
    if (e.disabled || e.locked || this.#isPinned(e) || this.disabled)
      return false;
    if (this.transferMode === 'copy' && this.#inBucket(e.canon)) return false;
    return this.isItemDraggable ? this.isItemDraggable(e.item) : true;
  }
  #inBucket(canon: unknown): boolean {
    const b = getBuckets(getWarTransferListHost(this));
    return this.ids.some((id) =>
      (b[id] ?? []).some((k) => getCanonKey(getWarTransferListHost(this), k) === canon),
    );
  }
  #groupName(): string | undefined {
    return typeof this.dragGroup === 'string'
      ? this.dragGroup
      : this.dragGroup?.name;
  }
  private say(kind: string, vars: Record<string, string | number> = {}): void {
    const custom = (this.announcementMessages ?? this.announcements)?.[kind];
    const text =
      typeof custom === 'function'
        ? custom(vars)
        : custom !== undefined
          ? transferFormat(custom, vars)
          : getTranslation(getWarTransferListHost(this), 'announce_' + kind, vars);
    this.announce(text);
  }
  #log: string[] = [];
  /** Speaks a message through the persistent live region. */
  announce(text: string): void {
    if (this.announcementVerbosity === 'off') return;
    this.#live = text;
    this.#log.push(text);
    if (this.#log.length > 100) this.#log.shift();
    this.requestUpdate();
    emitTransferEvent(getWarTransferListHost(this), 'announce', 'onAnnounce', { text }, [text]);
  }
  getAnnouncementLog(): string[] {
    return [...this.#log];
  }
  #pointerDown(ev: PointerEvent, side: string, entry: TransferEntry): void {
    if (ev.button !== 0 && ev.button !== undefined) return;
    const type = ev.pointerType || 'mouse';
    const allowed = this.pointerTypes?.[type as 'mouse' | 'pen' | 'touch'];
    if (allowed === false) return;
    if (!this.#draggable(entry)) return;
    const path = ev.composedPath();
    const within = (sel: string): boolean =>
      path.some((n) => n instanceof HTMLElement && n.matches(sel));
    if (within('input,button,a,select,textarea')) return;
    if (this.dragHandle && !within('.handle')) return;
    const sel = getSideSelection(getWarTransferListHost(this))[side] ?? [];
    const selected = sel.some((k) => getCanonKey(getWarTransferListHost(this), k) === entry.canon);
    let keys: TransferKey[] = [entry.key];
    if (this.multiDrag && selected && sel.length > 1)
      keys = getEntriesFor(getWarTransferListHost(this), side)
        .filter(
          (e) => sel.some((k) => getCanonKey(getWarTransferListHost(this), k) === e.canon) && this.#draggable(e),
        )
        .map((e) => e.key);
    const it = this.itemType;
    const drag: DragState = {
      side,
      keys,
      label: entry.label,
      x: ev.clientX,
      y: ev.clientY,
      pointerType: type,
      active: false,
      type:
        typeof it === 'function'
          ? it(entry.item)
          : it
            ? transferPath(entry.item, it)
            : undefined,
    };
    this.#drag = drag;
    const on = (name: string, fn: (e: Event) => void): void => {
      const l: EventListener = fn;
      window.addEventListener(name, l);
      this.#listeners.push([name, l]);
    };
    on('pointermove', (e) => this.#pointerMove(e as PointerEvent));
    on('pointerup', (e) => this.#pointerUp(e as PointerEvent));
    on('pointercancel', () => this.cancelDrag('pointer-lost'));
    on('keydown', (e) => {
      if (
        (e as KeyboardEvent).key === 'Escape' &&
        this.cancelOnEscape &&
        this.#drag?.active
      )
        this.cancelDrag('escape');
    });
    if (type === 'touch') {
      const delay = this.touch?.activationDelay ?? 300;
      drag.timer = setTimeout(() => this.#activate(), delay);
    }
  }
  #activate(): void {
    const d = this.#drag;
    if (!d || d.active) return;
    d.active = true;
    d.timer = undefined;
    if (d.pointerType === 'touch' && this.touch?.haptics)
      navigator.vibrate?.(10);
    const group = this.#groupName();
    if (group)
      sharedDrag = {
        group,
        keys: d.keys,
        items: d.keys.map((k) => this.byCanon.get(getCanonKey(getWarTransferListHost(this), k))?.item ?? k),
        origin: this,
        type: d.type,
      };
    this.#announcedAt = Date.now();
    if (
      !emitTransferEvent(getWarTransferListHost(this), 'dragstart',
        'onDragStart',
        {
          list: d.side,
          keys: d.keys,
          pointerType: d.pointerType,
          items: d.keys.map((k) => this.byCanon.get(getCanonKey(getWarTransferListHost(this), k))?.item ?? k),
          from: d.side,
          source: d.pointerType,
        },
        [],
        true,
      )
    ) {
      this.#endDrag();
      emitTransferEvent(getWarTransferListHost(this), 'dragend', 'onDragEnd', {
        list: d.side,
        keys: d.keys,
        items: d.keys,
        from: d.side,
        outcome: 'cancelled',
        cancelled: true,
        source: d.pointerType,
      });
      this.requestUpdate();
      return;
    }
    this.say('dragStart', { label: d.label, count: d.keys.length });
    this.requestUpdate();
  }
  #hit(ev: PointerEvent): DragOver | undefined {
    let host: WarTransferList | undefined;
    let row: HTMLElement | undefined;
    let pane: HTMLElement | undefined;
    let list: HTMLElement | undefined;
    for (const n of ev.composedPath()) {
      if (!(n instanceof HTMLElement)) continue;
      if (!row && n.classList.contains('item')) row = n;
      if (!list && n.classList.contains('list')) list = n;
      if (!pane && n.classList.contains('pane')) pane = n;
      if (n instanceof WarTransferList) {
        host = n;
        break;
      }
    }
    if (!host || !pane?.dataset['side']) return undefined;
    const side = pane.dataset['side'];
    const count = getVisibleEntries(getWarTransferListHost(host), side).length;
    if (row) {
      const idx = Number(row.dataset['index']);
      const rect = row.getBoundingClientRect();
      const before = ev.clientY < rect.top + rect.height / 2;
      const at = before ? idx : idx + 1;
      return {
        host,
        side,
        index: host.dropPosition === 'end' ? count : at,
        row: idx,
        before,
        allowed: true,
      };
    }
    return {
      host,
      side,
      index: count,
      row: count - 1,
      before: false,
      allowed: true,
    };
  }
  #verdict(
    host: WarTransferList,
    side: string,
    index: number,
  ): { allowed: boolean; reason?: string } {
    const d = this.#drag;
    const shared = sharedDrag;
    const keys = d?.keys ?? shared?.keys ?? [];
    const from = d?.side ?? 'source';
    const external = host !== this;
    const ctx: TransferDropContext = { items: keys, from, to: side, index };
    if (external) {
      const g = host.#groupName();
      if (!g || g !== this.#groupName())
        return { allowed: false, reason: 'group' };
      if (host.acceptsTypes && !host.acceptsTypes.includes(d?.type))
        return { allowed: false, reason: 'type' };
    } else if (from === side) {
      if (!this.#canReorder(side))
        return { allowed: false, reason: 'reorder-disabled' };
    } else {
      const dir: TransferDirection | undefined =
        side === 'source'
          ? 'toSource'
          : from === 'source'
            ? 'toTarget'
            : undefined;
      if (!isDirectionAllowed(getWarTransferListHost(host), dir)) return { allowed: false, reason: 'direction' };
      if (side !== 'source' && host.maxTargetItems !== undefined) {
        const have = getBuckets(getWarTransferListHost(host))[side]?.length ?? 0;
        if (have + keys.length > host.maxTargetItems)
          return { allowed: false, reason: 'limit' };
      }
    }
    for (const k of keys) {
      const e = this.byCanon.get(getCanonKey(getWarTransferListHost(this), k));
      const lists = e && isObject(e.item) ? e.item['allowedLists'] : undefined;
      if (Array.isArray(lists) && !lists.includes(side) && from !== side)
        return { allowed: false, reason: 'not-allowed-list' };
    }
    const rules = [
      ...(host.dropRules ?? []),
      ...(host.canDrop ? [host.canDrop] : []),
    ];
    for (const rule of rules) {
      const r = rule(ctx);
      const ok = typeof r === 'boolean' ? r : r.allowed;
      if (!ok)
        return {
          allowed: false,
          reason: typeof r === 'object' ? (r.reason ?? 'rule') : 'rule',
        };
    }
    return { allowed: true };
  }
  #pointerMove(ev: PointerEvent): void {
    const d = this.#drag;
    if (!d) return;
    const dist = Math.hypot(ev.clientX - d.x, ev.clientY - d.y);
    if (!d.active) {
      if (d.pointerType === 'touch') {
        if (dist > (this.touch?.tolerance ?? 8)) this.#endDrag();
        return;
      }
      if (dist < this.dragThreshold) return;
      this.#activate();
    }
    this.#ghostX = ev.clientX;
    this.#ghostY = ev.clientY;
    const hit = this.#hit(ev);
    const prev = this.#over;
    if (hit) {
      const v = this.#verdict(hit.host, hit.side, hit.index);
      hit.allowed = v.allowed;
      if (v.reason) hit.reason = v.reason;
      this.#over = hit;
      if (prev?.host !== hit.host && prev && prev.host !== this)
        emitTransferEvent(getWarTransferListHost(this), 'externaldragout', 'onExternalDragOut', { keys: d.keys });
      if (!prev || prev.side !== hit.side || prev.index !== hit.index) {
        emitTransferEvent(getWarTransferListHost(this), 'dragover', '__none', {
          list: hit.side,
          index: hit.index,
          allowed: v.allowed,
          reason: v.reason,
        });
        const now = Date.now();
        if (now - this.#announcedAt >= 500) {
          this.#announcedAt = now;
          this.say('dragOver', {
            title: getSideTitle(getWarTransferListHost(hit.host), hit.side),
            position: hit.index + 1,
            label: d.label,
          });
        }
      }
    } else this.#over = undefined;
    this.#doAutoScroll(ev);
    this.requestUpdate();
  }
  #doAutoScroll(ev: PointerEvent): void {
    if (this.autoScroll === false) return;
    const opts = typeof this.autoScroll === 'object' ? this.autoScroll : {};
    const edge = opts.edgeSize ?? 40;
    const max = opts.maxSpeed ?? 20;
    const list = ev
      .composedPath()
      .find((n) => n instanceof HTMLElement && n.classList.contains('list')) as
      HTMLElement | undefined;
    if (!list) return;
    const rect = list.getBoundingClientRect();
    const up = transferAutoScrollSpeed(ev.clientY - rect.top, edge, max);
    const down = transferAutoScrollSpeed(rect.bottom - ev.clientY, edge, max);
    const speed = up > 0 ? -up : down;
    if (speed !== 0) list.scrollTop += speed;
  }
  #pointerUp(ev: PointerEvent): void {
    const d = this.#drag;
    if (!d) return;
    if (!d.active) {
      this.#endDrag();
      return;
    }
    const hit = this.#hit(ev);
    this.#suppressClick();
    if (!hit) {
      this.cancelDrag('outside');
      return;
    }
    void this.#drop(hit);
  }
  #suppressClick(): void {
    const stop = (e: Event): void => {
      if (e.composedPath().includes(this)) e.stopPropagation();
    };
    window.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(
      () => window.removeEventListener('click', stop, { capture: true }),
      0,
    );
  }
  #endDrag(): void {
    const d = this.#drag;
    if (d?.timer) clearTimeout(d.timer);
    for (const [name, fn] of this.#listeners)
      window.removeEventListener(name, fn);
    this.#listeners = [];
    this.#drag = undefined;
    this.#over = undefined;
    sharedDrag = undefined;
    this.requestUpdate();
  }
  /** Stops the drag in progress without dropping. */
  cancelDrag(
    reason:
      | 'escape'
      | 'outside'
      | 'pointer-lost'
      | 'programmatic'
      | 'rule' = 'programmatic',
  ): void {
    const d = this.#drag;
    const active = d?.active ?? false;
    this.#endDrag();
    if (d && active) {
      emitTransferEvent(getWarTransferListHost(this), 'dragcancel', 'onDragCancel', {
        reason,
        list: d.side,
        keys: d.keys,
      });
      emitTransferEvent(getWarTransferListHost(this), 'dragend', 'onDragEnd', {
        list: d.side,
        keys: d.keys,
        items: d.keys,
        from: d.side,
        outcome: 'cancelled',
        cancelled: true,
        source: d.pointerType,
      });
      this.say('cancel');
    }
  }
  #reject(d: DragState, reason: string, hit: DragOver): void {
    emitTransferEvent(getWarTransferListHost(this), 'droprejected', 'onDropRejected', {
      reason,
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
    });
    this.say('rejected', { reason });
    emitTransferEvent(getWarTransferListHost(this), 'dragend', 'onDragEnd', {
      list: d.side,
      keys: d.keys,
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
      outcome: 'invalid',
      cancelled: true,
      source: d.pointerType,
    });
    this.#endDrag();
  }
  async #drop(hit: DragOver): Promise<void> {
    const d = this.#drag;
    if (!d) return;
    const v = this.#verdict(hit.host, hit.side, hit.index);
    if (!v.allowed) {
      this.#reject(d, v.reason ?? 'rule', hit);
      return;
    }
    const ctx: TransferDropContext = {
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
    };
    emitTransferEvent(getWarTransferListHost(this), 'beforedrop', '__none', { ...ctx });
    let ok: boolean | void = true;
    const mode = this.dropValidation?.mode ?? 'blocking';
    const pending = this.onBeforeDrop ? this.#guard(ctx) : undefined;
    if (pending && mode === 'blocking') {
      this.transferPending = true;
      ok = await pending;
      this.transferPending = false;
    }
    if (ok === false) {
      this.#reject(d, 'vetoed', hit);
      return;
    }
    const snapshot = getBuckets(getWarTransferListHost(this));
    await this.#applyDrop(d, hit);
    if (pending && mode === 'optimistic' && (await pending) === false) {
      this.uncontrolled = snapshot;
      this.requestUpdate();
      emitTransferEvent(getWarTransferListHost(this), 'droprejected', 'onDropRejected', {
        reason: 'vetoed',
        ...ctx,
      });
    }
    emitTransferEvent(getWarTransferListHost(this), 'dragend', 'onDragEnd', {
      list: d.side,
      keys: d.keys,
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
      outcome: 'dropped',
      cancelled: false,
      source: d.pointerType,
    });
    this.#endDrag();
  }
  async #guard(ctx: TransferDropContext): Promise<boolean | void> {
    try {
      return await this.onBeforeDrop?.(ctx);
    } catch {
      return false;
    }
  }
  async #applyDrop(d: DragState, hit: DragOver): Promise<void> {
    const host = hit.host;
    const detail = {
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
    };
    if (host === this && d.side === hit.side) {
      this.#reorder(d.side, d.keys, hit.index, 'pointer');
      emitTransferEvent(getWarTransferListHost(this), 'drop', 'onDrop', detail);
      this.say('drop', {
        label: d.label,
        title: getSideTitle(getWarTransferListHost(this), hit.side),
        position: hit.index + 1,
      });
      return;
    }
    if (host === this) {
      const r = await moveKeys(getWarTransferListHost(this), d.keys,
        { from: d.side, to: hit.side },
        'button',
        'drop',
      );
      if (
        !r.cancelled &&
        hit.side !== 'source' &&
        this.dropPosition === 'at-pointer'
      )
        this.#reorder(hit.side, r.movedKeys, hit.index, 'pointer');
      emitTransferEvent(getWarTransferListHost(this), 'drop', 'onDrop', detail);
      emitTransferEvent(getWarTransferListHost(this), 'transfer', 'onTransfer', {
        ...detail,
        movedKeys: r.movedKeys,
      });
      this.say('drop', {
        label: d.label,
        title: getSideTitle(getWarTransferListHost(this), hit.side),
        position: hit.index + 1,
      });
      return;
    }
    const shared = sharedDrag;
    if (!shared) return;
    const known = new Set(host.entries.map((e) => e.canon));
    const fresh = shared.items.filter(
      (it) => !known.has(getCanonKey(getWarTransferListHost(host), resolveItemKey(getWarTransferListHost(host), it))),
    );
    if (fresh.length) host.items = [...host.items, ...fresh];
    host.stale = true;
    syncEntries(getWarTransferListHost(host));
    const r = await moveKeys(getWarTransferListHost(host), shared.keys,
      { from: 'source', to: hit.side },
      'api',
      'externalDrop',
    );
    if (!r.cancelled && this.transferMode !== 'copy') {
      const origin = getBuckets(getWarTransferListHost(this));
      const gone = new Set(shared.keys.map((k) => getCanonKey(getWarTransferListHost(this), k)));
      const side = shared.origin === this ? d.side : d.side;
      if (side === 'source') {
        // source membership is implicit: drop the item from the origin list
        this.items = this.items.filter(
          (it) => !gone.has(getCanonKey(getWarTransferListHost(this), resolveItemKey(getWarTransferListHost(this), it))),
        );
        this.stale = true;
      } else {
        origin[side] = (origin[side] ?? []).filter(
          (k) => !gone.has(getCanonKey(getWarTransferListHost(this), k)),
        );
        if (this.value === undefined) this.uncontrolled = origin;
      }
      this.requestUpdate();
    }
    emitTransferEvent(getWarTransferListHost(host), 'externaldrop', 'onExternalDrop', {
      ...detail,
      items: shared.items,
      movedKeys: r.movedKeys,
    });
    emitTransferEvent(getWarTransferListHost(this), 'drop', 'onDrop', detail);
  }
  /** Reorders keys inside one list to an index of the remaining items. */
  #reorder(
    side: string,
    keys: readonly TransferKey[],
    index: number,
    trigger: string,
  ): boolean {
    syncEntries(getWarTransferListHost(this));
    const current =
      side === 'source'
        ? getEntriesFor(getWarTransferListHost(this), 'source').map((e) => e.key)
        : [...(getBuckets(getWarTransferListHost(this))[side] ?? [])];
    const from = current.findIndex((k) =>
      keys.some((m) => getCanonKey(getWarTransferListHost(this), m) === getCanonKey(getWarTransferListHost(this), k)),
    );
    const before = current
      .slice(0, Math.max(0, index))
      .filter((k) => !keys.some((m) => getCanonKey(getWarTransferListHost(this), m) === getCanonKey(getWarTransferListHost(this), k))).length;
    const next = transferReorder(
      current,
      keys,
      before,
      (k) => getCanonKey(getWarTransferListHost(this), k),
      this.#pinnedKey,
    );
    if (next.every((k, i) => getCanonKey(getWarTransferListHost(this), k) === getCanonKey(getWarTransferListHost(this), current[i]))) return false;
    return this.#commitOrder(side, current, next, keys, from, trigger);
  }
  #commitOrder(
    side: string,
    current: TransferKey[],
    next: TransferKey[],
    keys: readonly TransferKey[],
    from: number,
    trigger: string,
  ): boolean {
    const to = next.findIndex((k) =>
      keys.some((m) => getCanonKey(getWarTransferListHost(this), m) === getCanonKey(getWarTransferListHost(this), k)),
    );
    const detail = {
      itemIds: [...keys],
      fromIndex: from,
      toIndex: to,
      list: side,
      trigger,
      moved: [...keys],
      fromIndices: keys.map((m) =>
        current.findIndex((k) => getCanonKey(getWarTransferListHost(this), k) === getCanonKey(getWarTransferListHost(this), m)),
      ),
      order: next,
      source: trigger,
    };
    if (!emitTransferEvent(getWarTransferListHost(this), 'beforereorder', '__none', detail, [], true)) return false;
    if (side === 'source') {
      if (!this.controlled) this.sourceOrder = next.map((k) => getCanonKey(getWarTransferListHost(this), k));
    } else {
      const buckets = getBuckets(getWarTransferListHost(this));
      const previous = formatBuckets(getWarTransferListHost(this), buckets);
      buckets[side] = next;
      if (this.value === undefined && !this.controlled)
        this.uncontrolled = buckets;
      const value = formatBuckets(getWarTransferListHost(this), buckets);
      const change: TransferChangeDetail = {
        value,
        previousValue: previous,
        direction: undefined,
        from: side,
        to: side,
        movedKeys: [...keys],
        movedItems: keys.map((k) => this.byCanon.get(getCanonKey(getWarTransferListHost(this), k))?.item ?? k),
        skippedKeys: [],
        targetKeys: next,
        trigger: 'api',
      };
      emitTransferEvent(getWarTransferListHost(this), 'change',
        'onValueChange',
        change as unknown as Record<string, unknown>,
        [value, change],
      );
    }
    void current;
    const moved =
      keys[0] === undefined ? undefined : this.byCanon.get(getCanonKey(getWarTransferListHost(this), keys[0]));
    if (moved) {
      this.say('reorder', {
        label: moved.label,
        position: to + 1,
        total: next.length,
      });
      if (this.#active() || trigger === 'keyboard') {
        this.pendingFocus = { side, canon: moved.canon };
        this.focusInternal.set(side, moved.canon);
      }
    }
    this.requestUpdate();
    emitTransferEvent(getWarTransferListHost(this), 'reorder', 'onReorder', detail);
    emitTransferEvent(getWarTransferListHost(this), 'orderchange', 'onOrderChange', { list: side, order: next });
    return true;
  }
  #shift(side: string, step: 'up' | 'down' | 'top' | 'bottom'): boolean {
    syncEntries(getWarTransferListHost(this));
    const current =
      side === 'source'
        ? getEntriesFor(getWarTransferListHost(this), 'source').map((e) => e.key)
        : [...(getBuckets(getWarTransferListHost(this))[side] ?? [])];
    const chosen = (getSideSelection(getWarTransferListHost(this))[side] ?? []).filter((k) => !this.#pinnedKey(k));
    if (!chosen.length || !this.#canReorder(side)) return false;
    const next = transferShift(
      current,
      chosen,
      step,
      (k) => getCanonKey(getWarTransferListHost(this), k),
      this.#pinnedKey,
    );
    if (next.every((k, i) => getCanonKey(getWarTransferListHost(this), k) === getCanonKey(getWarTransferListHost(this), current[i]))) return false;
    const from = current.findIndex((k) =>
      chosen.some((m) => getCanonKey(getWarTransferListHost(this), m) === getCanonKey(getWarTransferListHost(this), k)),
    );
    return this.#commitOrder(side, current, next, chosen, from, 'button');
  }
  moveUp(side = 'target'): boolean {
    return this.#shift(side, 'up');
  }
  moveDown(side = 'target'): boolean {
    return this.#shift(side, 'down');
  }
  moveToTop(side = 'target'): boolean {
    return this.#shift(side, 'top');
  }
  moveToBottom(side = 'target'): boolean {
    return this.#shift(side, 'bottom');
  }
  /** Moves items to a list and index; the result lists what was applied. */
  async moveItems(
    request: { ids: readonly TransferKey[]; to: string; index?: number },
    options: { validate?: boolean } = {},
  ): Promise<{
    applied: TransferKey[];
    rejected: TransferSkipped[];
    reason?: string;
  }> {
    syncEntries(getWarTransferListHost(this));
    const first = request.ids[0];
    const buckets = getBuckets(getWarTransferListHost(this));
    const from =
      this.ids.find((id) =>
        (buckets[id] ?? []).some(
          (k) => first !== undefined && getCanonKey(getWarTransferListHost(this), k) === getCanonKey(getWarTransferListHost(this), first),
        ),
      ) ?? 'source';
    const index = request.index ?? getVisibleEntries(getWarTransferListHost(this), request.to).length;
    if (options.validate !== false) {
      const saved = this.#drag;
      this.#drag = {
        side: from,
        keys: [...request.ids],
        label: '',
        x: 0,
        y: 0,
        pointerType: 'api',
        active: false,
        type: undefined,
      };
      const v = this.#verdict(this, request.to, index);
      this.#drag = saved;
      if (!v.allowed)
        return {
          applied: [],
          rejected: request.ids.map((key) => ({
            key,
            reason: v.reason ?? 'rule',
          })),
          reason: v.reason,
        };
    }
    if (from === request.to) {
      const ok = this.#reorder(from, request.ids, index, 'api');
      return { applied: ok ? [...request.ids] : [], rejected: [] };
    }
    const r = await moveKeys(getWarTransferListHost(this), request.ids,
      { from, to: request.to },
      'api',
      'moveItems',
    );
    if (request.to !== 'source' && request.index !== undefined)
      this.#reorder(request.to, r.movedKeys, request.index, 'api');
    return {
      applied: r.movedKeys,
      rejected: r.skippedKeys,
      reason: r.cancelled ? 'vetoed' : undefined,
    };
  }
  #grabKey(e: KeyboardEvent, side: string, index: number): boolean {
    const kd = this.keyboardDrag;
    if (
      kd?.enabled === false ||
      this.dragDrop?.enabled === false ||
      this.dragDrop?.keyboardGrab === false
    )
      return false;
    const list = getVisibleEntries(getWarTransferListHost(this), side);
    const entry = list[index];
    if (!entry) return false;
    const grabKey = kd?.grabKey ?? 'Alt+Space';
    const pressed = `${e.altKey ? 'Alt+' : ''}${e.ctrlKey ? 'Ctrl+' : ''}${e.shiftKey ? 'Shift+' : ''}${e.key === ' ' ? 'Space' : e.key}`;
    const g = this.#grab;
    if (!g) {
      if (pressed !== grabKey || !this.#draggable(entry)) return false;
      e.preventDefault();
      this.#grab = {
        side,
        canon: entry.canon,
        key: entry.key,
        snapshot: getBuckets(getWarTransferListHost(this)),
        start: index,
      };
      this.say('dragStart', { label: entry.label, count: 1 });
      emitTransferEvent(getWarTransferListHost(this), 'dragstart', 'onDragStart', {
        list: side,
        keys: [entry.key],
        pointerType: 'keyboard',
        items: [entry.key],
        from: side,
        source: 'keyboard',
      });
      this.requestUpdate();
      return true;
    }
    const rtl = isRtlList(getWarTransferListHost(this));
    const done = (): void => {
      this.#grab = undefined;
      this.requestUpdate();
    };
    const focus = (s: string, canon: unknown): void => {
      this.pendingFocus = { side: s, canon };
      this.focusInternal.set(s, canon);
    };
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      const keys = [g.key];
      const cur = getVisibleEntries(getWarTransferListHost(this), g.side);
      const at = cur.findIndex((x) => x.canon === g.canon);
      const target = Math.max(0, Math.min(cur.length - 1, at + delta));
      if (this.#canReorder(g.side) && target !== at) {
        this.#reorder(
          g.side,
          keys,
          delta > 0 ? target + 1 : target,
          'keyboard',
        );
        this.say('dragOver', {
          title: getSideTitle(getWarTransferListHost(this), g.side),
          position: target + 1,
          label: entry.label,
        });
      }
      focus(g.side, g.canon);
      return true;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const forward = (e.key === 'ArrowRight') !== rtl;
      const to = forward
        ? g.side === 'source'
          ? (this.ids[0] ?? 'target')
          : undefined
        : g.side === 'source'
          ? undefined
          : 'source';
      if (to === undefined) return true;
      const from = g.side;
      void moveKeys(getWarTransferListHost(this), [g.key],
        { from, to },
        'keyboard',
        'keyboardDrag',
      ).then((r) => {
        if (r.cancelled || !r.movedKeys.length) return;
        this.#grab = { ...g, side: to };
        this.say('dragOver', {
          title: getSideTitle(getWarTransferListHost(this), to),
          position: getEntriesFor(getWarTransferListHost(this), to).length,
          label: entry.label,
        });
        focus(to, g.canon);
        this.requestUpdate();
      });
      return true;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.say('drop', {
        label: entry.label,
        title: getSideTitle(getWarTransferListHost(this), g.side),
        position:
          getVisibleEntries(getWarTransferListHost(this), g.side).findIndex((x) => x.canon === g.canon) + 1,
      });
      emitTransferEvent(getWarTransferListHost(this), 'dragend', 'onDragEnd', {
        list: g.side,
        keys: [g.key],
        items: [g.key],
        from: g.side,
        to: g.side,
        outcome: 'dropped',
        cancelled: false,
        source: 'keyboard',
      });
      done();
      return true;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      if (this.value === undefined && !this.controlled)
        this.uncontrolled = g.snapshot;
      this.say('cancel');
      emitTransferEvent(getWarTransferListHost(this), 'dragcancel', 'onDragCancel', {
        reason: 'escape',
        list: g.side,
        keys: [g.key],
      });
      focus(g.side, g.canon);
      done();
      return true;
    }
    return false;
  }
  #renderGhost(): WarTransferListTemplateResult | typeof nothing {
    const d = this.#drag;
    if (!d?.active) return nothing;
    const count = d.keys.length;
    const badge = this.dragBadge;
    const format =
      typeof badge === 'object' && badge.format
        ? badge.format(count)
        : String(count);
    const body = this.renderDragPreview
      ? this.renderDragPreview({ count, label: d.label })
      : html`<span class="ghost-label">${d.label}</span>`;
    return html`<div
      class="ghost"
      part="drag-preview"
      aria-hidden="true"
      style=${cssomStyle({ '--_gx': `${this.#ghostX}px`, '--_gy': `${this.#ghostY}px` })}
    >
      ${body}
      ${count > 1 && badge !== false ? html`<span class="badge" part="drag-badge">${format}</span>` : nothing}
    </div>`;
  }
  #renderMoveButtons(
    side: string,
  ): WarTransferListTemplateResult | typeof nothing {
    if (!this.showMoveButtons || !this.#canReorder(side)) return nothing;
    const edge = this.moveButtons?.showEdge === true;
    const list = getBuckets(getWarTransferListHost(this))[side] ?? [];
    const chosen = (getSideSelection(getWarTransferListHost(this))[side] ?? []).filter((k) => !this.#pinnedKey(k));
    const probe = (step: 'up' | 'down' | 'top' | 'bottom'): boolean => {
      if (!chosen.length) return false;
      const next = transferShift(
        list,
        chosen,
        step,
        (k) => getCanonKey(getWarTransferListHost(this), k),
        this.#pinnedKey,
      );
      return next.some((k, i) => getCanonKey(getWarTransferListHost(this), k) !== getCanonKey(getWarTransferListHost(this), list[i]));
    };
    const defs: Array<[string, string, string, () => boolean]> = [
      ...(edge
        ? ([['top', '⇈', 'moveToTop', () => this.moveToTop(side)]] as Array<
            [string, string, string, () => boolean]
          >)
        : []),
      ['up', '↑', 'moveUp', () => this.moveUp(side)],
      ['down', '↓', 'moveDown', () => this.moveDown(side)],
      ...(edge
        ? ([
            ['bottom', '⇊', 'moveToBottom', () => this.moveToBottom(side)],
          ] as Array<[string, string, string, () => boolean]>)
        : []),
    ];
    return html`<div
      class="order-buttons"
      part="order-buttons"
      role="group"
      data-position=${this.moveButtons?.position ?? 'bottom'}
    >
      ${defs.map(([step, icon, msg, run]) => {
        const can = probe(step as 'up');
        return html`<button
          class="button"
          part="button order-button"
          type="button"
          data-order=${step}
          aria-label=${getTranslation(getWarTransferListHost(this), msg)}
          aria-disabled=${can ? 'false' : 'true'}
          @click=${() => can && run()}
        >
          ${icon}
        </button>`;
      })}
    </div>`;
  }

  // ---- large data ------------------------------------------------------------

  #scrollTop = new Map<string, number>();
  #scrolling = false;
  #scrollTimer: ReturnType<typeof setTimeout> | undefined;
  #heights: TransferCache<number> | undefined;
  /** Rows currently mounted in a pane (for tests and instrumentation). */
  mountedCount(side = 'source'): number {
    return this.renderRoot.querySelectorAll(`[data-side="${side}"] .item`)
      .length;
  }
  get isScrolling(): boolean {
    return this.#scrolling;
  }
  #onScroll(side: string, ul: HTMLElement): void {
    this.#scrollTop.set(side, ul.scrollTop);
    if (!this.#scrolling) {
      this.#scrolling = true;
      this.onScrollStateChange?.(true);
    }
    clearTimeout(this.#scrollTimer);
    this.#scrollTimer = setTimeout(() => {
      this.#scrolling = false;
      this.onScrollStateChange?.(false);
      this.requestUpdate();
    }, this.scrollDebounceMs);
    if (this.loadMode === 'infinite' && side === 'source') {
      const h =
        this.itemHeight === 'dynamic'
          ? this.estimatedItemHeight
          : this.itemHeight;
      const total = getVisibleEntries(getWarTransferListHost(this), side).length * h;
      if (ul.scrollTop + this.listHeight >= total - this.loadThreshold * h)
        void this.loadMore();
    }
    this.requestUpdate();
  }
  #rowHeight(e: TransferEntry): number {
    if (this.itemHeight !== 'dynamic') return this.itemHeight;
    this.#heights ??= new TransferCache<number>(
      this.measurementCacheLimit,
      this.evictionPolicy,
    );
    return (
      this.#heights.get(e.canon) ??
      this.getItemHeight?.(e.item) ??
      this.estimatedItemHeight
    );
  }
  /** Records a measured row height (dynamic mode). */
  measureItem(key: TransferKey, height: number): void {
    this.#heights ??= new TransferCache<number>(
      this.measurementCacheLimit,
      this.evictionPolicy,
    );
    if (this.#heights.get(getCanonKey(getWarTransferListHost(this), key)) === height) return;
    this.#heights.set(getCanonKey(getWarTransferListHost(this), key), height);
    this.onItemMeasured?.({ key, height });
    this.requestUpdate();
  }
  resetMeasurementCache(): void {
    this.#heights?.clear();
    this.requestUpdate();
  }
  #windowOf(
    side: string,
    list: TransferEntry[],
  ): { start: number; end: number; before: number; after: number } {
    const top = this.#scrollTop.get(side) ?? 0;
    if (this.itemHeight === 'dynamic')
      return transferDynamicWindow(
        list.map((e) => this.#rowHeight(e)),
        this.overscan,
        top,
        this.listHeight,
      );
    return transferWindow(
      list.length,
      this.itemHeight,
      this.overscan,
      top,
      this.listHeight,
    );
  }
  #renderRows(
    side: string,
    list: TransferEntry[],
  ): WarTransferListTemplateResult {
    const t0 = this.perfOverlay || this.onPerfSample ? performance.now() : 0;
    let result: WarTransferListTemplateResult;
    if (this.#loading && this.skeleton && list.length === 0) {
      const n = this.skeletonCount;
      result = html`${Array.from({ length: n }, (_, i) => html`<li class="skeleton" part="skeleton" role="presentation" aria-hidden="true">${this.renderSkeleton ? this.renderSkeleton(i) : ''}</li>`)}`;
    } else if (!this.virtualization) {
      result = html`${repeat(
        list,
        (e) => e.canon as PropertyKey,
        (e, i) => this.#renderItem(side, e, i),
      )}`;
    } else {
      const w = this.#windowOf(side, list);
      const dynamic = this.itemHeight === 'dynamic';
      const slice = list.slice(w.start, w.end);
      result = html`<li
          class="spacer"
          role="presentation"
          style=${cssomStyle({ height: `${w.before}px` })}
        ></li>
        ${repeat(
          slice,
          (e) => e.canon as PropertyKey,
          (e, i) =>
            this.#scrolling && this.scrollingPlaceholder
              ? html`<li
                  class="item placeholder"
                  role="presentation"
                  data-index=${w.start + i}
                ></li>`
              : this.#renderItem(side, e, w.start + i),
        )}
        <li
          class="spacer"
          role="presentation"
          style=${cssomStyle({ height: `${w.after}px` })}
        ></li>
        ${dynamic ? nothing : nothing}`;
    }
    if (t0) this.perf('render', performance.now() - t0, list.length);
    return result;
  }
  /** Scrolls a pane so the row at an index is mounted and aligned. */
  async scrollToIndex(
    index: number,
    side = 'source',
    align: 'start' | 'center' | 'end' = this.scrollAlign,
  ): Promise<void> {
    const list = getVisibleEntries(getWarTransferListHost(this), side);
    const i = Math.max(0, Math.min(list.length - 1, index));
    const h =
      this.itemHeight === 'dynamic'
        ? this.estimatedItemHeight
        : this.itemHeight;
    const top =
      align === 'start'
        ? i * h
        : align === 'end'
          ? (i + 1) * h - this.listHeight
          : i * h - (this.listHeight - h) / 2;
    const max = Math.max(0, list.length * h - this.listHeight);
    const value = Math.max(0, Math.min(max, top));
    this.#scrollTop.set(side, value);
    this.requestUpdate();
    await this.updateComplete;
    const ul = this.renderRoot.querySelector<HTMLElement>(
      `[data-side="${side}"] .list`,
    );
    if (ul) ul.scrollTop = value;
  }
  async scrollToKey(
    key: TransferKey,
    side = 'source',
    align: 'start' | 'center' | 'end' = this.scrollAlign,
  ): Promise<boolean> {
    const i = getVisibleEntries(getWarTransferListHost(this), side).findIndex((e) => e.canon === getCanonKey(getWarTransferListHost(this), key));
    if (i < 0) return false;
    await this.scrollToIndex(i, side, align);
    return true;
  }
  #perfLog: Array<Record<string, unknown>> = [];
  #perfN = 0;
  private perf(type: string, ms: number, count: number): void {
    if (!this.perfOverlay && !this.onPerfSample) return;
    if (
      ++this.#perfN %
        Math.max(1, Math.round(1 / Math.max(0.0001, this.perfSampleRate))) !==
      0
    )
      return;
    const sample = {
      type,
      ms,
      count,
      mounted: this.mountedCount('source'),
      ts: Date.now(),
    };
    this.#perfLog.push(sample);
    if (this.#perfLog.length > 100) this.#perfLog.shift();
    this.onPerfSample?.(sample);
  }
  /** The recorded render, filter and transfer samples. */
  getPerfSnapshot(): {
    samples: Array<Record<string, unknown>>;
    enabled: boolean;
  } {
    return {
      samples: [...this.#perfLog],
      enabled: this.perfOverlay || Boolean(this.onPerfSample),
    };
  }

  // ---- async data ----------------------------------------------------------------

  #loading = false;
  #loadError: unknown;
  #requestId = 0;
  #abort: AbortController | undefined;
  #loadedPage = 0;
  #pages: TransferCache<readonly unknown[]> | undefined;
  #lastParams: TransferLoadRequest | undefined;
  #total: number | undefined;
  #loadTimer: ReturnType<typeof setTimeout> | undefined;
  #delayed = false;
  private excluded = new Set<unknown>();
  private allMatching = false;
  #serverTimer: ReturnType<typeof setTimeout> | undefined;
  get totalCount(): number | undefined {
    return this.#total;
  }
  private serverFilter(q: string): void {
    clearTimeout(this.#serverTimer);
    if (q.length > 0 && q.length < this.minFilterLength) return;
    const wait = this.filterDebounceMs ?? 0;
    const go = (): void => void this.#load('filter');
    if (wait > 0) this.#serverTimer = setTimeout(go, wait);
    else go();
  }
  /** Aborts the request in flight, if any. */
  abortPending(): void {
    if (this.#abort) {
      this.#abort.abort();
      emitTransferEvent(getWarTransferListHost(this), 'loadabort', 'onLoadAbort', { requestId: this.#requestId });
      this.#abort = undefined;
      this.#loading = false;
    }
  }
  async #load(
    kind: 'initial' | 'page' | 'filter' | 'more' | 'retry',
    attempt = 1,
  ): Promise<void> {
    const ds = this.dataSource;
    if (!ds) return;
    const filter = getSideFilter(getWarTransferListHost(this), 'source').trim();
    const limit = this.loadMode === 'paged' ? this.pageSize : this.batchSize;
    const page = this.loadMode === 'paged' ? this.page : 1;
    const params: TransferLoadRequest =
      kind === 'retry' && this.#lastParams
        ? this.#lastParams
        : {
            signal: new AbortController().signal,
            offset: kind === 'more' ? this.items.length : (page - 1) * limit,
            limit,
            page,
            filter,
            requestId: 0,
          };
    if (
      this.loadMode === 'paged' &&
      kind !== 'filter' &&
      this.#pages?.has(page) &&
      kind !== 'retry'
    ) {
      this.#applyPage(page, this.#pages.get(page) ?? []);
      return;
    }
    if (this.#abort && (kind !== 'filter' || this.cancelOnFilterChange)) {
      this.#abort.abort();
      emitTransferEvent(getWarTransferListHost(this), 'loadabort', 'onLoadAbort', { requestId: this.#requestId });
    }
    const ctl = new AbortController();
    this.#abort = ctl;
    const id = ++this.#requestId;
    const req = { ...params, signal: ctl.signal, requestId: id };
    this.#lastParams = req;
    this.#loading = true;
    this.#loadError = undefined;
    this.#delayed = false;
    clearTimeout(this.#loadTimer);
    this.#loadTimer = setTimeout(() => {
      this.#delayed = true;
      this.requestUpdate();
    }, this.loadingDelay);
    emitTransferEvent(getWarTransferListHost(this), 'loadstart', 'onLoadStart', { requestId: id, kind });
    this.requestUpdate();
    try {
      const r = await ds(req);
      if (ctl.signal.aborted || id !== this.#requestId) return;
      const items = Array.isArray(r)
        ? (r as readonly unknown[])
        : (r as { items: readonly unknown[] }).items;
      const meta = Array.isArray(r)
        ? {}
        : (r as { total?: number; hasMore?: boolean });
      this.#total = meta.total ?? this.#total;
      if (this.loadMode === 'paged') {
        this.#pages ??= new TransferCache(
          this.maxCachedPages,
          this.evictionPolicy,
          (k, v) => this.onEvict?.({ page: k, items: v }),
        );
        this.#pages.set(req.page, items);
        this.#applyPage(req.page, items);
        if (this.prefetchAdjacentPages)
          for (const n of [req.page - 1, req.page + 1])
            if (n >= 1 && !this.#pages.has(n))
              void ds({
                ...req,
                page: n,
                offset: (n - 1) * limit,
                requestId: ++this.#requestId,
              }).then(
                (x) =>
                  this.#pages?.set(
                    n,
                    Array.isArray(x)
                      ? (x as readonly unknown[])
                      : (x as { items: readonly unknown[] }).items,
                  ),
                () => undefined,
              );
      } else {
        this.items = kind === 'more' ? [...this.items, ...items] : items;
        this.hasMore =
          meta.hasMore ??
          (this.#total !== undefined
            ? this.items.length < this.#total
            : items.length >= limit);
      }
      this.#finish(id, kind, items.length);
    } catch (error) {
      if (ctl.signal.aborted || id !== this.#requestId) return;
      this.#loadError = error;
      emitTransferEvent(getWarTransferListHost(this), 'loaderror', 'onLoadError', {
        error,
        params: {
          offset: req.offset,
          limit: req.limit,
          page: req.page,
          filter: req.filter,
        },
        attempt,
      });
      this.#finish(id, kind, 0, true);
      if (this.retryPolicy === 'auto' && attempt <= this.maxRetries)
        void this.#load('retry', attempt + 1);
    }
  }
  #applyPage(page: number, items: readonly unknown[]): void {
    this.#loadedPage = page;
    this.items = items;
  }
  #finish(id: number, kind: string, count: number, failed = false): void {
    clearTimeout(this.#loadTimer);
    this.#loading = false;
    this.#delayed = false;
    emitTransferEvent(getWarTransferListHost(this), 'loadend', 'onLoadEnd', { requestId: id, kind, count, failed });
    this.requestUpdate();
  }
  /** Reloads the data from the first request. */
  reload(): Promise<void> {
    this.#pages?.clear();
    return this.#load('initial');
  }
  /** Re-requests the failed request only. */
  retry(): Promise<void> {
    return this.#load('retry');
  }
  /** Appends the next batch in infinite mode; one request at a time. */
  async loadMore(): Promise<void> {
    if (!this.dataSource || this.#loading || !this.hasMore) return;
    emitTransferEvent(getWarTransferListHost(this), 'loadmore', 'onLoadMore', { count: this.items.length });
    await this.#load('more');
  }
  /** Shows another page in paged mode. */
  setPage(n: number): void {
    if (n === this.page) return;
    this.page = n;
    emitTransferEvent(getWarTransferListHost(this), 'pagechange', 'onPageChange', { page: n }, [n]);
  }
  /** How many items a transfer of the current selection covers. */
  get selectedCount(): number {
    if (this.allMatching)
      return (this.#total ?? this.items.length) - this.excluded.size;
    return (getSideSelection(getWarTransferListHost(this))['source'] ?? []).length;
  }
  /** A payload that describes the selection without listing every key. */
  getSelectionDescriptor(): {
    mode: string;
    filter: string;
    excludedKeys: TransferKey[];
  } {
    return {
      mode: this.allMatching ? 'all-matching' : 'loaded',
      filter: getSideFilter(getWarTransferListHost(this), 'source'),
      excludedKeys: [...this.excluded],
    };
  }
  #renderStatus(side: string): WarTransferListTemplateResult | typeof nothing {
    if (side !== 'source') return nothing;
    if (this.#loadError !== undefined)
      return html`<li class="status error" role="alert" part="error">
        ${this.errorContent ? this.errorContent(this.#loadError) : getTranslation(getWarTransferListHost(this), 'loadError')}<button
          class="retry"
          type="button"
          @click=${() => void this.retry()}
        >
          ${getTranslation(getWarTransferListHost(this), 'retry')}
        </button>
      </li>`;
    if (this.#loading && this.#delayed && !this.skeleton)
      return html`<li class="status loading" role="status" part="loading">
        ${this.loadingContent ? this.loadingContent() : getTranslation(getWarTransferListHost(this), 'loading')}
      </li>`;
    if (this.loadMode === 'paged' && this.dataSource)
      return html`<li class="status pager" role="presentation">
        <button
          class="prev"
          type="button"
          ?disabled=${this.page <= 1}
          @click=${() => this.setPage(this.page - 1)}
        >
          ‹</button
        ><span class="page">${this.page}</span
        ><button
          class="next"
          type="button"
          @click=${() => this.setPage(this.page + 1)}
        >
          ›
        </button>
      </li>`;
    if (
      this.loadMode === 'infinite' &&
      !this.hasMore &&
      this.items.length > 0 &&
      this.endContent
    )
      return html`<li class="status end" role="presentation">
        ${this.endContent()}
      </li>`;
    return nothing;
  }

  #renderText(side: string, e: TransferEntry): WarTransferListTemplateResult {
    const lang = this.getItemLang
      ? this.getItemLang(e.item)
      : e.item && typeof e.item === 'object'
        ? (e.item as Record<string, unknown>)[this.itemLang]
        : undefined;
    return html`<span
      class="text"
      part="item-label"
      dir=${this.itemDir ?? nothing}
      lang=${typeof lang === 'string' && lang ? lang : nothing}
      ?data-isolate=${this.isolateItemText}
      >${this.#renderLabel(side, e)}</span
    >`;
  }
  #renderSummary(side: string): WarTransferListTemplateResult | typeof nothing {
    if (!this.showSelectionSummary) return nothing;
    const sel = (getSideSelection(getWarTransferListHost(this))[side] ?? [])
      .map((k) => this.byCanon.get(getCanonKey(getWarTransferListHost(this), k))?.label)
      .filter((x): x is string => x !== undefined);
    if (!sel.length) return nothing;
    const max = Math.max(1, this.summaryMaxItems);
    const shown = sel.slice(0, max);
    if (sel.length > max)
      shown.push(getTranslation(getWarTransferListHost(this), 'summaryMore', { count: sel.length - max }));
    let text: string;
    try {
      text = new Intl.ListFormat(
        this.loc,
        this.listFormatOptions ?? { style: 'long', type: 'conjunction' },
      ).format(shown);
    } catch {
      text = shown.join(', ');
    }
    return html`<div class="summary" part="summary">${text}</div>`;
  }
  #renderLabel(
    side: string,
    e: TransferEntry,
  ): WarTransferListTemplateResult | string {
    const q = getSideFilter(getWarTransferListHost(this), side).trim();
    if (!this.highlightMatches || !q)
      return this.stripBidiControls ? transferStripBidi(e.label) : e.label;
    const ranges = transferMatchRanges(e.label, q, getSearchOptions(getWarTransferListHost(this), side));
    if (!ranges.length) return e.label;
    if (this.renderHighlight) return this.renderHighlight(e.label, ranges);
    const parts: Array<WarTransferListTemplateResult | string> = [];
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
  #renderToolbar(side: string): WarTransferListTemplateResult | typeof nothing {
    const opts = getSearchOptions(getWarTransferListHost(this), side);
    const raw = this.raw.get(side) ?? getSideFilter(getWarTransferListHost(this), side);
    const title = getSideTitle(getWarTransferListHost(this), side);
    const search = this.#searchEnabled(side)
      ? html`<div class="search" part="search">
          <span class="search-icon" part="search-icon" aria-hidden="true"
            ><slot name="icon-search"
              >${this.icons?.['search'] ?? ''}</slot
            ></span
          >
          <input
            class="search-input"
            data-testid=${this.getTestId(side === 'source' ? 'search-source' : 'search-target')}
            type="search"
            part="search-input"
            .value=${raw}
            placeholder=${opts.placeholder ?? this.filterPlaceholder ?? getTranslation(getWarTransferListHost(this), 'search')}
            aria-label=${this.filterLabel ? transferFormat(this.filterLabel, { title }) : getTranslation(getWarTransferListHost(this), 'searchIn', { title })}
            aria-controls=${`${this.localName}-${side}-list`}
            @input=${(ev: Event) => handleSearchInput(getWarTransferListHost(this), side, (ev.target as HTMLInputElement).value)}
            @keydown=${(ev: KeyboardEvent) => {
              if (ev.key === 'Escape' && this.clearOnEscape && raw) {
                ev.stopPropagation();
                clearSearch(getWarTransferListHost(this), side);
              } else if (ev.key === 'Enter') flushSearch(getWarTransferListHost(this), side);
            }}
          />
          ${
            opts.clearable && raw
              ? html`<button
                  class="clear"
                  part="clear"
                  type="button"
                  aria-label=${getTranslation(getWarTransferListHost(this), 'clearSearch')}
                  @click=${() => clearSearch(getWarTransferListHost(this), side)}
                >
                  ×
                </button>`
              : nothing
          }
        </div>`
      : nothing;
    const chips = (this.filterChips ?? []).map((chip) => {
      const chosen = getSideView(getWarTransferListHost(this), side).chips[chip.field] ?? [];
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
          const on = chosen.some((x) => getCanonKey(getWarTransferListHost(this), x) === getCanonKey(getWarTransferListHost(this), o.value));
          return html`<button
            class="chip"
            part="chip"
            type="button"
            data-field=${chip.field}
            aria-pressed=${on ? 'true' : 'false'}
            @click=${() => {
              const next = on
                ? chosen.filter((x) => getCanonKey(getWarTransferListHost(this), x) !== getCanonKey(getWarTransferListHost(this), o.value))
                : chip.multiple === false
                  ? [o.value]
                  : [...chosen, o.value];
              setChipFilter(getWarTransferListHost(this), side, chip.field, next);
            }}
          >
            ${o.label ?? String(o.value)}
          </button>`;
        })}
      </div>`;
    });
    const sortView = getSideView(getWarTransferListHost(this), side).sort;
    const sort =
      this.sortable && this.sortFields?.length
        ? html`<div class="sort" part="sort">
            <select
              class="sort-field"
              aria-label=${getTranslation(getWarTransferListHost(this), 'sortBy')}
              @change=${(ev: Event) => {
                const field = (ev.target as HTMLSelectElement).value;
                setSort(getWarTransferListHost(this), side,
                  field || undefined,
                  sortView?.direction ?? 'asc',
                );
              }}
            >
              <option value="" ?selected=${!sortView}>
                ${getTranslation(getWarTransferListHost(this), 'unsorted')}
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
              part="sort-direction"
              type="button"
              aria-label=${getTranslation(getWarTransferListHost(this), 'sortDirection')}
              ?disabled=${!sortView}
              @click=${() => sortView && setSort(getWarTransferListHost(this), side, sortView.field, sortView.direction === 'asc' ? 'desc' : 'asc')}
            >
              ${sortView?.direction === 'desc' ? '↓' : '↑'}
            </button>
          </div>`
        : nothing;
    return search === nothing && !chips.length && sort === nothing
      ? nothing
      : html`<div class="toolbar" part="toolbar">
          ${search}${chips}${sort}
        </div>`;
  }
  #emptyReason(side: string, total: number): string {
    if (total > 0) return 'noMatches';
    return side === 'source' && this.items.length > 0
      ? 'allTransferred'
      : 'noData';
  }
  #emptyLabel(side: string, reason: string): string {
    const e = this.emptyText;
    if (typeof e === 'string') return e;
    const own = e?.[side] ?? (side !== 'source' ? e?.['target'] : undefined);
    if (typeof own === 'string') return own;
    if (own)
      return (
        own[reason] ?? getTranslation(getWarTransferListHost(this), reason === 'noMatches' ? 'noResults' : 'empty')
      );
    const generic = e?.[reason];
    return typeof generic === 'string'
      ? generic
      : getTranslation(getWarTransferListHost(this), reason === 'noMatches' ? 'noResults' : 'empty');
  }
  #counterText(side: string): string {
    const c = {
      checked: (getSideSelection(getWarTransferListHost(this))[side] ?? []).length,
      total: getEntriesFor(getWarTransferListHost(this), side).length,
      visible: getVisibleEntries(getWarTransferListHost(this), side).length,
    };
    const f = this.counterFormat;
    if (typeof f === 'function') return f(c);
    return transferFormat(f ?? '{checked}/{total}', c);
  }
  #renderColumnHeaders(
    side: string,
  ): WarTransferListTemplateResult | typeof nothing {
    if (
      this.viewMode !== 'table' ||
      !this.columns?.length ||
      !this.showColumnHeaders
    )
      return nothing;
    return html`<li class="column-headers" role="row">
      ${this.columns.map((c, i) => html`<span class="column-header" role="columnheader" id=${`${this.localName}-${side}-col${i}`} data-align=${c.align ?? nothing}>${c.headerTemplate ? c.headerTemplate(c) : (c.title ?? c.field)}</span>`)}
    </li>`;
  }
  #renderGrouped(
    side: string,
    list: TransferEntry[],
  ): WarTransferListTemplateResult {
    const base = getVisibleCore(getWarTransferListHost(this), side);
    const groups: string[] = [];
    for (const e of base)
      if (!groups.includes(getGroupOf(getWarTransferListHost(this), e))) groups.push(getGroupOf(getWarTransferListHost(this), e));
    const collapsed = getCollapsedGroups(getWarTransferListHost(this), side);
    const sel = new Set((getSideSelection(getWarTransferListHost(this))[side] ?? []).map((k) => getCanonKey(getWarTransferListHost(this), k)));
    return html`${groups.map((g) => {
      const members = base.filter((e) => getGroupOf(getWarTransferListHost(this), e) === g);
      const picked = members.filter((e) => sel.has(e.canon)).length;
      const selectable = members.filter((e) => isSelectable(getWarTransferListHost(this), e));
      const pickedSel = selectable.filter((e) => sel.has(e.canon)).length;
      const isCollapsed = collapsed.has(g);
      const ctx = {
        key: g,
        items: members.map((e) => e.item),
        checkedCount: picked,
        collapsed: isCollapsed,
      };
      return html`<li
          class="group-header"
          part="group-header"
          role="presentation"
          data-group=${g}
        >
          ${
            this.groupSelectable
              ? html`<input
                  type="checkbox"
                  class="group-check"
                  aria-label=${g}
                  .checked=${selectable.length > 0 && pickedSel === selectable.length}
                  .indeterminate=${pickedSel > 0 && pickedSel < selectable.length}
                  @click=${(ev: MouseEvent) => {
                    ev.stopPropagation();
                    const keys = (getSideSelection(getWarTransferListHost(this))[side] ?? []).filter(
                      (k) => !selectable.some((s) => s.canon === getCanonKey(getWarTransferListHost(this), k)),
                    );
                    applySelection(getWarTransferListHost(this), side,
                      pickedSel === selectable.length
                        ? keys
                        : [...keys, ...selectable.map((s) => s.key)],
                      'group',
                    );
                  }}
                />`
              : nothing
          }
          ${
            this.collapsibleGroups
              ? html`<button
                  class="group-toggle"
                  type="button"
                  id=${`${this.localName}-${side}-g${groups.indexOf(g)}`}
                  aria-expanded=${isCollapsed ? 'false' : 'true'}
                  @click=${() => toggleGroup(getWarTransferListHost(this), side, g)}
                >
                  ${isCollapsed ? '▸' : '▾'}
                  ${this.groupHeaderTemplate ? this.groupHeaderTemplate(ctx) : (this.groupLabel?.(g) ?? g)}
                </button>`
              : html`<span
                  class="group-title"
                  id=${`${this.localName}-${side}-g${groups.indexOf(g)}`}
                  >${this.groupHeaderTemplate ? this.groupHeaderTemplate(ctx) : (this.groupLabel?.(g) ?? g)}</span
                >`
          }
          <span class="group-count">${members.length}</span>
        </li>
        ${
          isCollapsed
            ? nothing
            : html`<li role="presentation" class="group-body">
                <ul
                  role="group"
                  aria-labelledby=${`${this.localName}-${side}-g${groups.indexOf(g)}`}
                >
                  ${list.filter((e) => getGroupOf(getWarTransferListHost(this), e) === g).map((e) => this.#renderItem(side, e, list.indexOf(e)))}
                </ul>
              </li>`
        }`;
    })}`;
  }
  #renderFooter(
    side: string,
    checked: number,
    total: number,
  ): WarTransferListTemplateResult | typeof nothing {
    const f = this.footerTemplate;
    if (!f && !this.showFooter) return nothing;
    const ctx = { panel: side, checkedCount: checked, totalCount: total };
    const fn =
      typeof f === 'function'
        ? f
        : (f?.[side] ?? (side !== 'source' ? f?.['target'] : undefined));
    if (fn) return html`<div class="footer" part="footer">${fn(ctx)}</div>`;
    if (this.showFooter && !f)
      return html`<div class="footer" part="footer">${checked}/${total}</div>`;
    return nothing;
  }
  #renderEmpty(side: string, total: number): WarTransferListTemplateResult {
    const ctx = {
      list: side,
      total,
      panel: side,
      reason: this.#emptyReason(side, total),
    };
    if (total === 0)
      return html`<div class="empty" part="empty">
        <span class="empty-icon" part="icon" aria-hidden="true"
          ><slot name="icon-empty">${this.icons?.['empty'] ?? ''}</slot></span
        >
        ${this.emptyTemplate ? this.emptyTemplate(ctx) : this.#emptyLabel(side, ctx.reason)}
      </div>`;
    const actions = this.noResultsActions ?? [];
    return html`<div class="empty no-results" part="no-results" role="status">
      ${this.noResultsTemplate ? this.noResultsTemplate(ctx) : this.#emptyLabel(side, 'noMatches')}
      ${actions.map(
        (a) =>
          html`<button
            class="recover"
            type="button"
            data-action=${a}
            @click=${() => {
              if (a === 'clearSearch') clearSearch(getWarTransferListHost(this), side);
              else if (a === 'removeLastChip') this.#removeLastChip(side);
              else setFiltersReset(getWarTransferListHost(this), side);
            }}
          >
            ${getTranslation(getWarTransferListHost(this), a)}
          </button>`,
      )}
    </div>`;
  }
  #removeLastChip(side: string): void {
    const chips = getSideView(getWarTransferListHost(this), side).chips;
    const field = Object.keys(chips)
      .filter((f) => (chips[f]?.length ?? 0) > 0)
      .at(-1);
    if (field)
      setChipFilter(getWarTransferListHost(this), side, field, (chips[field] ?? []).slice(0, -1));
  }

  #renderPane(side: string): WarTransferListTemplateResult {
    const title = getSideTitle(getWarTransferListHost(this), side);
    const list = getVisibleEntries(getWarTransferListHost(this), side);
    const all = getEntriesFor(getWarTransferListHost(this), side);
    const sel = getSideSelection(getWarTransferListHost(this))[side] ?? [];
    const selectable = (this.selectAllScope === 'all' ? all : list).filter(
      (e) => isSelectable(getWarTransferListHost(this), e),
    );
    const picked = selectable.filter((e) =>
      sel.some((k) => getCanonKey(getWarTransferListHost(this), k) === e.canon),
    ).length;
    const hidden = sel.filter(
      (k) => !list.some((e) => e.canon === getCanonKey(getWarTransferListHost(this), k)),
    ).length;
    const idx = `${this.idPrefix ?? this.localName}-${side}`;
    const max = side !== 'source' ? this.maxTargetItems : undefined;
    const bucketButtons =
      this.multi && side !== 'source'
        ? html`<div class="buttons" part="buttons">
            <button
              class="button"
              part="button bucket-button"
              type="button"
              data-act=${`to:${side}`}
              aria-label=${getTranslation(getWarTransferListHost(this), 'moveToTarget', { title })}
              ?disabled=${this.disabled || getSelectedMovable(getWarTransferListHost(this), 'source').length === 0}
              @click=${() => void moveSelected(getWarTransferListHost(this), { from: 'source', to: side }, 'button')}
            >
              ›
            </button>
            <button
              class="button"
              part="button bucket-button"
              type="button"
              data-act=${`from:${side}`}
              aria-label=${getTranslation(getWarTransferListHost(this), 'moveToSource', { title: getSideTitle(getWarTransferListHost(this), 'source') })}
              ?disabled=${this.disabled || getSelectedMovable(getWarTransferListHost(this), side).length === 0}
              @click=${() => void moveSelected(getWarTransferListHost(this), { from: side, to: 'source' }, 'button')}
            >
              ‹
            </button>
          </div>`
        : nothing;
    return html`<section
      class="pane"
      data-testid=${this.getTestId(side === 'source' ? 'pane-source' : 'pane-target')}
      part=${`pane pane-${side} panel panel-${side === 'source' ? 'source' : 'target'}`}
      data-side=${side}
      ?data-empty=${getVisibleEntries(getWarTransferListHost(this), side).length === 0}
      ?data-drop-target=${this.#over?.host === this && this.#over.side === side}
      dir=${(side === 'source' ? this.panelDir?.source : this.panelDir?.target) ?? nothing}
    >
      <div class="header" part="header">
        ${
          this.showSelectAll && this.selectionMode === 'multiple'
            ? html`<input
                type="checkbox"
                class="all"
                data-testid=${this.getTestId(side === 'source' ? 'select-all-source' : 'select-all-target')}
                part="select-all"
                aria-label=${getTranslation(getWarTransferListHost(this), 'selectAll', { title })}
                .checked=${selectable.length > 0 && picked === selectable.length}
                .indeterminate=${picked > 0 && picked < selectable.length}
                ?disabled=${this.disabled || selectable.length === 0}
                @click=${() => (picked === selectable.length ? clearSelection(getWarTransferListHost(this), side) : selectAll(getWarTransferListHost(this), side))}
              />`
            : nothing
        }
        <span class="title" part="title" id=${`${idx}-title`}>${title}</span>
        ${this.showCounter ? html`<span class="counter" part="counter">${this.#counterText(side)}</span>` : nothing}
        ${this.headerTemplate ? html`<span class="header-extra">${this.headerTemplate({ panel: side, checkedCount: sel.length, totalCount: all.length, filteredCount: list.length })}</span>` : nothing}
        ${this.showCounts ? html`<span class="counts" part="counts">${formatCountText(getWarTransferListHost(this), side)}</span>` : nothing}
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
                >${getTranslation(getWarTransferListHost(this), 'capacity', { count: all.length, max })}</span
              >`
            : nothing
        }
      </div>
      ${this.#renderToolbar(side)}
      ${
        this.showHiddenSelectionHint && hidden > 0
          ? html`<div class="hint" part="hint" role="status">
              ${getTranslation(getWarTransferListHost(this), 'hiddenSelected', { count: hidden })}
              <button
                type="button"
                class="show-hidden"
                @click=${() => setFiltersReset(getWarTransferListHost(this), side)}
              >
                ${getTranslation(getWarTransferListHost(this), 'showHidden')}
              </button>
            </div>`
          : nothing
      }
      <ul
        class="list"
        part="list"
        role=${this.viewMode === 'table' ? 'grid' : 'listbox'}
        aria-multiselectable=${this.selectionMode === 'multiple' ? 'true' : 'false'}
        id=${`${idx}-list`}
        data-testid=${this.getTestId(side === 'source' ? 'list-source' : 'list-target')}
        aria-label=${(side === 'source' ? this.sourceLabel : (this.targetLabel ?? undefined)) ?? nothing}
        aria-labelledby=${(side === 'source' ? this.sourceLabelledBy : this.targetLabelledBy) ?? ((side === 'source' ? this.sourceLabel : this.targetLabel) ? nothing : `${idx}-title`)}
        aria-busy=${this.#loading || this.transferPending ? 'true' : nothing}
        data-virtual=${this.virtualization ? 'true' : nothing}
        style=${cssomStyle({ '--_pane-height': this.virtualization ? `${this.listHeight}px` : undefined })}
        @scroll=${(ev: Event) => this.#onScroll(side, ev.target as HTMLElement)}
      >
        ${this.#renderColumnHeaders(side)}${this.#renderStatus(side)}${
          this.groupBy
            ? this.#renderGrouped(side, list)
            : this.#renderRows(side, list)
        }
      </ul>
      ${this.#renderFooter(side, sel.length, all.length)}
      ${this.#renderSummary(side)}
      ${list.length === 0 ? this.#renderEmpty(side, all.length) : nothing}
      ${this.#renderMoveButtons(side)} ${bucketButtons}
    </section>`;
  }

  protected override render(): WarTransferListTemplateResult {
    syncEntries(getWarTransferListHost(this));
    const buttons = this.multi ? [] : this.#buttonDefs();
    const pos = this.buttonPosition;
    const group = html`<div
      class="buttons"
      part="buttons"
      role="group"
      data-position=${pos}
      data-layout=${this.buttonLayout}
    >
      ${buttons.map(
        (b) =>
          html`<button
            class="button"
            part=${`button button-${this.#iconSlot(b.id)} button-${b.id.endsWith('ToSource') ? 'back' : 'forward'}`}
            type="button"
            data-button=${b.id}
            data-mirror=${this.mirrorIcons && this.icons?.[b.id] && isRtlList(getWarTransferListHost(this)) ? 'true' : nothing}
            data-testid=${this.testIds?.[`button-${b.id}` as TransferTestIdPart] ?? `${this.testIdPrefix ?? 'transfer'}-button-${b.id}`}
            aria-label=${b.label}
            title=${this.showButtonTooltips ? b.label : nothing}
            ?disabled=${b.disabled && !this.focusableWhenDisabled}
            aria-disabled=${b.disabled ? 'true' : 'false'}
            @click=${b.disabled ? undefined : b.run}
          >
            ${
              this.buttonTemplate
                ? this.buttonTemplate({
                    direction: b.id,
                    disabled: b.disabled,
                    count: (
                      getSideSelection(getWarTransferListHost(this))[
                        b.id.endsWith('ToSource')
                          ? (this.ids[0] ?? 'target')
                          : 'source'
                      ] ?? []
                    ).length,
                    execute: b.run,
                  })
                : html`<slot name=${`icon-${this.#iconSlot(b.id)}`}
                    ><span class="icon" part="icon">${b.icon}</span></slot
                  >`
            }
          </button>`,
      )}
      ${this.pendingIndicator && this.transferPending ? html`<span class="pending" role="status">${getTranslation(getWarTransferListHost(this), 'pending')}</span>` : nothing}
    </div>`;
    const tabs =
      this.responsive && this.#narrow && this.collapseMode === 'tabs';
    const stack =
      this.responsive && this.#narrow && this.collapseMode === 'stack';
    const dir = isRtlList(getWarTransferListHost(this)) ? 'rtl' : this.dir === 'ltr' ? 'ltr' : undefined;
    return html`<div
      class="root"
      part="root base"
      dir=${dir ?? nothing}
      data-orientation=${stack ? 'vertical' : this.orientation}
      data-button-position=${pos}
      data-density=${this.density}
      data-overflow=${this.itemOverflow ?? this.textOverflow}
      data-label-overflow=${this.labelOverflow}
      data-animation=${this.animation}
      ?data-transferring=${this.transferPending}
      data-hyphenate=${this.hyphenate ? 'true' : nothing}
      data-drop-position=${this.dropIndicatorPosition}
      data-mode=${tabs ? 'tabs' : nothing}
      data-readonly=${this.readOnly ? 'true' : nothing}
      aria-readonly=${this.readOnly ? 'true' : nothing}
    >
      ${this.#renderHistory()}${this.#renderErrors('top')}
      ${
        tabs
          ? html`<div class="tabs" role="tablist" part="tabs">
              ${['source', ...this.ids.slice(0, 1)].map(
                (id, i) =>
                  html`<button
                    class="tab"
                    role="tab"
                    type="button"
                    data-tab=${i === 0 ? 'source' : 'target'}
                    aria-selected=${(i === 0 ? 'source' : 'target') === this.activeTab ? 'true' : 'false'}
                    @click=${() => this.#setTab(i === 0 ? 'source' : 'target')}
                  >
                    ${getSideTitle(getWarTransferListHost(this), id)}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${pos === 'top' && !this.multi ? group : nothing}
      ${tabs && this.activeTab === 'target' ? nothing : this.#renderPane('source')}
      ${pos === 'center' && !this.multi && !tabs ? group : nothing}
      ${tabs && this.activeTab === 'source' ? nothing : this.ids.map((id) => this.#renderPane(id))}
      ${pos === 'bottom' && !this.multi ? group : nothing}
      ${[...this.#slots].map(([name, render]) => html`<div class="plugin-slot" part="plugin-slot" data-slot=${name}>${render()}</div>`)}
      ${this.#renderErrors('bottom')} ${this.#renderGhost()}
      <div
        class="live"
        part="live"
        data-testid=${this.getTestId('live')}
        role=${this.announcementPoliteness === 'assertive' ? 'alert' : 'status'}
        aria-live=${this.announcementPoliteness}
        aria-atomic="true"
      >
        ${this.#live}
      </div>
    </div>`;
  }
}

export {
  type WarTransferListTemplateResult,
  type WarTransferListAnnouncements,
  type TransferSide,
  type TransferTrigger,
  type TransferDirection,
  type TransferBucket,
  type TransferChangeDetail,
  type TransferBeforeDetail,
  type TransferResult,
  type TransferCustomButton,
  type TransferSelection,
  type TransferViewState,
  type TransferValidity,
  type TransferValidatorContext,
  type TransferValidatorResult,
  type TransferValidator,
  type TransferAsyncValidator,
  type TransferFilterState,
  type TransferDropContext,
  type TransferDropVerdict,
  type TransferBeforeHook,
} from './transfer-types.js';
export {
  TRANSFER_API_VERSION,
  TRANSFER_TEST_ID_PARTS,
  type TransferTestIdPart,
  TRANSFER_WARNING_CODES,
  transferWarningUrl,
  type TransferMiddlewareContext,
  type TransferMiddleware,
  type TransferPluginContext,
  type TransferListPlugin,
  type TransferApi,
  transferApiMethods,
} from './transfer-api-types.js';
export {
  type TransferColumn,
  type TransferWorkerLike,
  type TransferLoadRequest,
  type TransferDataSource,
  type TransferChip,
  type TransferSortField,
  type TransferProviderQuery,
  type TransferProvider,
  type TransferFilterContext,
} from './transfer-data-types.js';

defineWarElement('transfer-list', WarTransferList);

declare global {
  interface HTMLElementTagNameMap {
    'war-transfer-list': WarTransferList;
  }
}
