import { type PropertyValues } from 'lit';

import { defineWarElement } from '../../base/registration.js';

import { WarElement } from '../../base/war-element.js';

import { type TransferEntry, type TransferKey, type TransferSkipped } from './transfer-model.js';
import { transferListStyles } from './transfer-styles.js';
import { transferTokenInventory, type WarTransferTokenOverrides } from './transfer-theme.js';
import { transferRegisterLocale, type TransferMessageBundle } from './transfer-i18n.js';
import { TransferHistory, transferSignature, type TransferSnapshot } from './transfer-state.js';
import { TransferCache } from './transfer-load.js';


import { type TransferRange } from './transfer-search.js';
import { defineFeatures } from '../../base/features.js';

import { type WarTransferListTemplateResult, type TransferTrigger, type TransferResult, type TransferSelection, type TransferViewState, type TransferValidity, type TransferFilterState } from './transfer-types.js';
import { type TransferTestIdPart, type TransferMiddleware, type TransferListPlugin, type TransferApi } from './transfer-api-types.js';
import { type DragState, type DragOver, type TransferWorkerLike, type TransferLoadRequest, type Buckets, type Move } from './transfer-data-types.js';

import { TransferDataLoadingProps } from './transfer-props-data-loading.js';

import { getWarTransferListHost } from './transfer-host.js';

import { getCanonKey, parseBuckets, formatBuckets, getValue, setValue } from './transfer-value.js';

import { syncEntries } from './transfer-entries.js';
import { setSort, setChipFilter } from './transfer-view.js';
import { getFilterState, setFilterState, applyFlushSearch, applyClearSearch, applyRefilter } from './transfer-filter.js';
import { getCounts, getMatchRanges } from './transfer-visible.js';
import { toggleExpanded, toggleGroup, applyExpandAllGroups, applyCollapseAllGroups } from './transfer-tree.js';
import { getMessageKeys, resolveMessage, formatMessage, getFallbackReport, loadLocale, setLocale } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';

import { getSideSelection, getSelection, setSelection, applyClearSelection, applySelectAll } from './transfer-selection.js';
import { applyMoveKeys } from './transfer-move-keys.js';

import { applyMoveSelected, applyMoveAll, applyCancelTransfer, applyMoveFiltered, applyMoveToTarget, applyMoveToSource, applyReset } from './transfer-move-actions.js';
import { willUpdate, updated } from './transfer-lifecycle.js';
import { getValidationSnapshot, getSideCount, getFormEntries, getValidationErrors, getErrors, setCustomValidity, applyReportValidity, applyValidate } from './transfer-validation.js';
import { syncShownErrors } from './transfer-validation-run.js';
import { applyMarkTouched, applyMarkPristine, applyMarkSubmitted } from './transfer-form-state.js';
import { applyUndo, applyRedo, applyBeginTransaction, applyCommitTransaction, applyBatchTransaction, getHistory, applyClearHistory } from './transfer-history-actions.js';
import { applySaveState, applyClearState, applyRestoreState } from './transfer-persist.js';
import { getComputedTokens, setTokens, applyResetTokens, getActiveStyles } from './transfer-theme-sync.js';
import { applyMoveWithin } from './transfer-api-actions.js';
import { applyRefresh, getState, setState } from './transfer-api-state.js';
import { getApi, getTestId } from './transfer-api-object.js';
import { formResetCallback, formDisabledCallback } from './transfer-form-sync.js';
import { focusItem } from './transfer-focus.js';
import { applyMoveGroup, getSinglePointerAlternatives, getTypeAheadBuffer, applySelectRange } from './transfer-move-group.js';


import { measureItem, applyResetMeasurementCache, applyScrollToIndex, applyScrollToKey } from './transfer-scroll.js';
import { getPerfSnapshot } from './transfer-perf.js';
import { applyAbortPending, applyReload, applyRetry, loadMore, setPage, getSelectionDescriptor } from './transfer-load-actions.js';
import { isPinnedEntry, emitAnnounce, getAnnouncementLog } from './transfer-dnd-rules.js';
import { closeDrag, handleCancelDrag } from './transfer-dnd-pointer.js';
import { applyMoveUp, applyMoveDown, applyMoveToTop, applyMoveToBottom, applyMoveItems } from './transfer-reorder.js';
import { renderTransferList } from './transfer-render-pane.js';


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
  private isStale = true;
  private isInited = false;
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
  private moved = new Set<unknown>();
  private lastIssues = '';
  private lastMissing = '';
  private isCountValid = true;
  private live = '';
  private typed = '';
  private typedAt = 0;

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
  private lastCounts = new Map<string, string>();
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
  private isWorkerFailed = false;
  private workerId = 0;
  private tree = new Map<
    unknown,
    { depth: number; parent: unknown; children: unknown[] }
  >();
  private expandedInternal: Set<unknown> | undefined;
  private collapsedInternal = new Map<string, Set<string>>();
  private isNarrow = false;
  #resize: ResizeObserver | undefined;
  private failedImages = new Set<unknown>();
  /** Opens or closes one tree node. */
  toggleExpanded(key: TransferKey, open?: boolean): void {
    return toggleExpanded(getWarTransferListHost(this), key, open);
  }
  /** Opens or closes one group header of a list. */
  toggleGroup(side: string, group: string, collapse?: boolean): void {
    return toggleGroup(getWarTransferListHost(this), side, group, collapse);
  }
  expandAllGroups(side?: string): void {
    return applyExpandAllGroups(getWarTransferListHost(this), side);
  }
  collapseAllGroups(side?: string): void {
    return applyCollapseAllGroups(getWarTransferListHost(this), side);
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
    return applyRefilter(getWarTransferListHost(this), side);
  }
  /** Applies a pending debounced query now. */
  flushSearch(side = 'source'): void {
    return applyFlushSearch(getWarTransferListHost(this), side);
  }
  /** Empties the search of one list, or of all of them. */
  clearSearch(side?: string): void {
    return applyClearSearch(getWarTransferListHost(this), side);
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
    return getMessageKeys();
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
  private lastLocale: string | undefined;
  private isLocaleInit = false;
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
    return applyClearSelection(getWarTransferListHost(this), side);
  }
  /** Checks every selectable item of a list (the visible ones by default). */
  selectAll(side = 'source'): void {
    return applySelectAll(getWarTransferListHost(this), side);
  }

  /** Moves specific keys; resolves once the hooks have run. */
  moveKeys(
    keys: readonly TransferKey[],
    move: Move,
    trigger: TransferTrigger = 'api',
    action = 'moveKeys',
  ): Promise<TransferResult> {
    return applyMoveKeys(getWarTransferListHost(this), keys, move, trigger, action);
  }
  /** Moves the checked items of the origin list. */
  moveSelected(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    return applyMoveSelected(getWarTransferListHost(this), move, trigger);
  }
  /** Moves every item that is neither disabled nor locked. */
  moveAll(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    return applyMoveAll(getWarTransferListHost(this), move, trigger);
  }
  private isCancelled = false;
  /** Stops a chunked move after the chunk in flight. */
  cancelTransfer(): void {
    return applyCancelTransfer(getWarTransferListHost(this));
  }
  /** Moves the items that match the origin list's filter. */
  moveFiltered(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    return applyMoveFiltered(getWarTransferListHost(this), move, trigger);
  }
  moveToTarget(): Promise<TransferResult> {
    return applyMoveToTarget(getWarTransferListHost(this));
  }
  moveToSource(): Promise<TransferResult> {
    return applyMoveToSource(getWarTransferListHost(this));
  }
  /** Restores the default value and clears the checked keys. */
  reset(): void {
    return applyReset(getWarTransferListHost(this));
  }
  /** True while the target counts are within the minimum and maximum. */
  get isValid(): boolean {
    return this.validity.valid;
  }

  // ---- lifecycle ---------------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('focusout', this.#handleFocusOut);
    this.addEventListener('keydown', this.#handleHostKey);
    this.addEventListener('keydown', this.#applyKeyboardMark, true);
    this.addEventListener('pointerdown', this.#applyPointerMark, true);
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
    this.#formEl?.addEventListener('submit', this.#handleSubmit);
    if (this.persist && this.stateKey) void applyRestoreState(getWarTransferListHost(this));
    if (typeof ResizeObserver !== 'undefined') {
      this.#resize = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? this.clientWidth;
        const narrow =
          this.responsive && width > 0 && width < this.collapseBreakpoint;
        if (narrow !== this.isNarrow) {
          this.isNarrow = narrow;
          this.requestUpdate();
        }
      });
      this.#resize.observe(this);
    }
  }
  override disconnectedCallback(): void {
    this.isReady = false;
    this.warned2.clear();
    this.removeEventListener('focusout', this.#handleFocusOut);
    this.removeEventListener('keydown', this.#handleHostKey);
    this.removeEventListener('keydown', this.#applyKeyboardMark, true);
    this.removeEventListener('pointerdown', this.#applyPointerMark, true);
    this.#schemeQuery?.removeEventListener?.('change', this.#onScheme);
    this.#themeObserver?.disconnect();
    this.#formEl?.removeEventListener('submit', this.#handleSubmit);
    this.#formEl = null;
    clearTimeout(this.aTimer);
    this.#resize?.disconnect();
    closeDrag(getWarTransferListHost(this));
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    return willUpdate(getWarTransferListHost(this), changed);
  }
  private isFilterInited = false;

  override updated(): void {
    return updated(getWarTransferListHost(this));
  }
  // ---- forms, validation, state (A07) ---------------------------------------

  private isTouchedInternal = false;
  private isSubmittedInternal = false;
  private custom = '';
  private base: TransferSnapshot | undefined;
  private shown: Array<{ type: string; message: string }> | undefined;
  private vErr: Array<{ type: string; message: string }> = [];
  private aErr: Array<{ type: string; message: string }> = [];
  private vSig = '';
  private vState = '';
  private aSeq = 0;
  private aTimer: ReturnType<typeof setTimeout> | undefined;
  private isAsyncPending = false;
  private stateSig = '';
  private hist = new TransferHistory();
  private isReplaying = false;
  private isRestoring = false;
  #formEl: HTMLFormElement | null = null;
  private pendingScroll: Record<string, unknown> | undefined;
  private get minN(): number | undefined {
    return this.minItems ?? this.minTargetItems;
  }
  private get maxN(): number | undefined {
    return this.maxItems ?? this.maxTargetItems;
  }

  /** The `[name, value]` pairs the element submits with its form. */
  getFormEntries(): Array<[string, string]> {
    return getFormEntries(getWarTransferListHost(this));
  }

  /** Constraint flags, like `ElementInternals.validity`. */
  get validity(): TransferValidity {
    syncEntries(getWarTransferListHost(this));
    const n = getSideCount(getWarTransferListHost(this));
    const min = this.minN;
    const max = this.maxN;
    const valueMissing = this.required && n === 0;
    const rangeUnderflow = min !== undefined && n < min;
    const rangeOverflow = max !== undefined && n > max;
    const customError = this.custom !== '';
    const validatorError = this.vErr.length + this.aErr.length > 0;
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
  /** Angular-style error map, or null when valid. */
  getErrors(): Record<string, unknown> | null {
    return getErrors(getWarTransferListHost(this));
  }
  get validationMessage(): string {
    return getValidationErrors(getWarTransferListHost(this))[0]?.message ?? '';
  }
  get willValidate(): boolean {
    return !this.disabled && !this.readOnly;
  }
  get validationState(): 'valid' | 'invalid' | 'pending' {
    if (this.isAsyncPending) return 'pending';
    return this.validity.valid ? 'valid' : 'invalid';
  }
  setCustomValidity(message: string): void {
    return setCustomValidity(getWarTransferListHost(this), message);
  }
  checkValidity(): boolean {
    const ok = this.validity.valid;
    if (!ok) this.dispatchEvent(new Event('invalid', { cancelable: true }));
    return ok;
  }
  reportValidity(): boolean {
    return applyReportValidity(getWarTransferListHost(this));
  }
  /** Runs every validator now and resolves with the validity. */
  async validate(): Promise<boolean> {
    return applyValidate(getWarTransferListHost(this));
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
      transferSignature(getValidationSnapshot(getWarTransferListHost(this))) !== transferSignature(getValidationSnapshot(getWarTransferListHost(this), base))
    );
  }
  get touched(): boolean {
    return this.isTouchedInternal;
  }
  get pristine(): boolean {
    return !this.dirty;
  }
  get submitted(): boolean {
    return this.isSubmittedInternal;
  }
  markAsTouched(): void {
    return applyMarkTouched(getWarTransferListHost(this));
  }
  markAsPristine(): void {
    return applyMarkPristine(getWarTransferListHost(this));
  }
  /** Marks the form as submitted: shows errors and honours clearOnSubmit. */
  markSubmitted(): void {
    return applyMarkSubmitted(getWarTransferListHost(this));
  }
  #handleFocusOut = (ev: FocusEvent): void => {
    const to = ev.relatedTarget as Node | null;
    if (to && (this.contains(to) || this.shadowRoot?.contains(to))) return;
    this.isTouchedInternal = true;
    syncShownErrors(getWarTransferListHost(this), 'blur');
    this.requestUpdate();
    emitTransferEvent(getWarTransferListHost(this), 'blur', 'onBlur', { value: getValue(getWarTransferListHost(this)) });
  };
  #handleSubmit = (): void => applyMarkSubmitted(getWarTransferListHost(this));
  #handleHostKey = (ev: KeyboardEvent): void => {
    if (!this.history || this.undoShortcut === false) return;
    if (!(ev.ctrlKey || ev.metaKey) || this.readOnly || this.disabled) return;
    const k = ev.key.toLowerCase();
    if (k === 'z' && !ev.shiftKey) {
      ev.preventDefault();
      applyUndo(getWarTransferListHost(this));
    } else if ((k === 'z' && ev.shiftKey) || k === 'y') {
      ev.preventDefault();
      applyRedo(getWarTransferListHost(this));
    }
  };

  // ---- history ---------------------------------------------------------------

  get canUndo(): boolean {
    return this.hist.canUndo;
  }
  get canRedo(): boolean {
    return this.hist.canRedo;
  }
  undo(): boolean {
    return applyUndo(getWarTransferListHost(this));
  }
  redo(): boolean {
    return applyRedo(getWarTransferListHost(this));
  }
  beginTransaction(): void {
    return applyBeginTransaction(getWarTransferListHost(this));
  }
  commitTransaction(label = 'transaction'): void {
    return applyCommitTransaction(getWarTransferListHost(this), label);
  }
  /** Runs `fn` as one undo step. */
  transaction(fn: () => void, label = 'transaction'): void {
    return applyBatchTransaction(getWarTransferListHost(this), fn, label);
  }
  getHistory(): {
    past: Array<{ label: string; time: number }>;
    future: Array<{ label: string; time: number }>;
  } & Record<string, unknown> {
    return getHistory(getWarTransferListHost(this));
  }
  clearHistory(): void {
    return applyClearHistory(getWarTransferListHost(this));
  }
  /** Writes the persisted state to the storage adapter. */
  async saveState(): Promise<boolean> {
    return applySaveState(getWarTransferListHost(this));
  }
  async clearState(): Promise<void> {
    return applyClearState(getWarTransferListHost(this));
  }
  /** Reads the persisted state and applies it; resolves false when none applies. */
  async restoreState(): Promise<boolean> {
    return applyRestoreState(getWarTransferListHost(this));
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

  private isKeyboard = false;
  private fvCanon: unknown;
  private fvSide = '';
  private entering = new Set<unknown>();
  private appliedTokens = new Set<string>();
  private appliedClasses = new WeakMap<Element, string[]>();
  private resolvedThemeInternal: string | undefined;
  private isThemeInit = false;
  #schemeQuery: MediaQueryList | undefined;
  #themeObserver: MutationObserver | undefined;
  #onScheme = (): void => this.requestUpdate();
  #applyKeyboardMark = (): void => {
    this.isKeyboard = true;
  };
  #applyPointerMark = (): void => {
    this.isKeyboard = false;
    this.fvCanon = undefined;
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
  /** The documented tokens with their current computed values. */
  getComputedTokens(): Array<{
    name: string;
    value: string;
    fallback: string;
    global: string;
  }> {
    return getComputedTokens(getWarTransferListHost(this));
  }
  static get tokenInventory(): typeof transferTokenInventory {
    return transferTokenInventory;
  }
  /** Sets instance-scoped token overrides. */
  setTokens(tokens: WarTransferTokenOverrides): void {
    return setTokens(getWarTransferListHost(this), tokens);
  }
  resetTokens(): void {
    return applyResetTokens(getWarTransferListHost(this));
  }
  /** The stylesheets currently in effect (the structural one when unstyled). */
  getActiveStyles(): string[] {
    return getActiveStyles(getWarTransferListHost(this));
  }

  // ---- programmatic API (A11) -------------------------------------------------

  private bus = new Map<string, Set<(...a: unknown[]) => void>>();
  private api: TransferApi | undefined;
  private isReady = false;
  private silent = 0;
  private tx = 0;
  private txId = 0;
  private isTxDirty = false;
  private txGate: Promise<void> | undefined;
  private txRelease: (() => void) | undefined;
  private pluginMap = new Map<
    string,
    {
      plugin: TransferListPlugin;
      offs: Array<() => void>;
      slots: string[];
      teardown?: () => void;
    }
  >();
  private slots = new Map<string, () => WarTransferListTemplateResult | string>();
  private isInMiddleware = false;
  private mw: Record<string, TransferMiddleware[]> = {
    validate: [],
    transform: [],
    commit: [],
  };
  private isWarned = false;
  private lastQuery = new Map<string, string>();
  private lastPick?: TransferKey;
  private searchSource: 'user' | 'api' = 'user';
  private sortSource: 'user' | 'api' = 'user';

  protected override scheduleUpdate(): void | Promise<unknown> {
    if (this.tx > 0 && this.txGate) return this.txGate;
    return super.scheduleUpdate();
  }
  /** Reorders keys inside their list. */
  moveWithin(ids: readonly TransferKey[], index: number): boolean {
    return applyMoveWithin(getWarTransferListHost(this), ids, index);
  }
  /** Reloads derived state after the data changed outside the element. */
  async refresh(
    o: {
      preserveSelection?: boolean;
      preserveScroll?: boolean;
      reload?: boolean;
    } = {},
  ): Promise<void> {
    return applyRefresh(getWarTransferListHost(this), o);
  }
  /** A JSON-safe snapshot of the value, selection, filters and scroll. */
  getState(): Record<string, unknown> {
    return getState(getWarTransferListHost(this));
  }
  /** Applies part of a snapshot in one render and one state event. */
  setState(
    partial: Record<string, unknown>,
    o: { silent?: boolean; merge?: boolean } = {},
  ): void {
    return setState(getWarTransferListHost(this), partial, o);
  }
  /** The imperative handle: one stable object per element. */
  getApi(): TransferApi {
    return getApi(getWarTransferListHost(this));
  }

  /** The stable data-testid of one part (or of one item when a key is given). */
  getTestId(
    part: TransferTestIdPart | 'item',
    key?: TransferKey,
    side = 'source',
  ): string {
    return getTestId(getWarTransferListHost(this), part, key, side);
  }
  private warned2 = new Set<string>();
  private rootId = '';
  formResetCallback(): void {
    return formResetCallback(getWarTransferListHost(this));
  }
  formDisabledCallback(disabled: boolean): void {
    return formDisabledCallback(getWarTransferListHost(this), disabled);
  }
  /** Moves the roving focus to one item. */
  focusItem(side: string, key: TransferKey): boolean {
    return focusItem(getWarTransferListHost(this), side, key);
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
    return applyMoveGroup(getWarTransferListHost(this), side, group);
  }
  /** The documented single-pointer equivalents of drag and drop. */
  getSinglePointerAlternatives(): string[] {
    return getSinglePointerAlternatives(getWarTransferListHost(this));
  }
  /** The type-ahead buffer while its timeout has not passed. */
  getTypeAheadBuffer(): string {
    return getTypeAheadBuffer(getWarTransferListHost(this));
  }
  /** Checks a range of keys between two items (inclusive). */
  selectRange(
    side: string,
    fromKey: TransferKey,
    toKey: TransferKey,
  ): TransferKey[] {
    return applySelectRange(getWarTransferListHost(this), side, fromKey, toKey);
  }

  // ---- drag and drop -------------------------------------------------------

  private drag: DragState | undefined;
  private over: DragOver | undefined;
  private grab:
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
  private announcedAt = 0;
  #scrollFrame = 0;
  private ghostX = 0;
  private ghostY = 0;
  private listeners: Array<[string, EventListener]> = [];
  private getPinnedKey = (k: TransferKey): boolean =>
    isPinnedEntry(getWarTransferListHost(this), this.byCanon.get(getCanonKey(getWarTransferListHost(this), k)));
  private log: string[] = [];
  /** Speaks a message through the persistent live region. */
  announce(text: string): void {
    return emitAnnounce(getWarTransferListHost(this), text);
  }
  getAnnouncementLog(): string[] {
    return getAnnouncementLog(getWarTransferListHost(this));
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
    return handleCancelDrag(getWarTransferListHost(this), reason);
  }
  moveUp(side = 'target'): boolean {
    return applyMoveUp(getWarTransferListHost(this), side);
  }
  moveDown(side = 'target'): boolean {
    return applyMoveDown(getWarTransferListHost(this), side);
  }
  moveToTop(side = 'target'): boolean {
    return applyMoveToTop(getWarTransferListHost(this), side);
  }
  moveToBottom(side = 'target'): boolean {
    return applyMoveToBottom(getWarTransferListHost(this), side);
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
    return applyMoveItems(getWarTransferListHost(this), request, options);
  }

  // ---- large data ------------------------------------------------------------

  private scrollTopInternal = new Map<string, number>();
  private isListScrolling = false;
  private scrollTimer: ReturnType<typeof setTimeout> | undefined;
  private heights: TransferCache<number> | undefined;
  /** Rows currently mounted in a pane (for tests and instrumentation). */
  mountedCount(side = 'source'): number {
    return this.renderRoot.querySelectorAll(`[data-side="${side}"] .item`)
      .length;
  }
  get isScrolling(): boolean {
    return this.isListScrolling;
  }
  /** Records a measured row height (dynamic mode). */
  measureItem(key: TransferKey, height: number): void {
    return measureItem(getWarTransferListHost(this), key, height);
  }
  resetMeasurementCache(): void {
    return applyResetMeasurementCache(getWarTransferListHost(this));
  }
  /** Scrolls a pane so the row at an index is mounted and aligned. */
  async scrollToIndex(
    index: number,
    side = 'source',
    align: 'start' | 'center' | 'end' = this.scrollAlign,
  ): Promise<void> {
    return applyScrollToIndex(getWarTransferListHost(this), index, side, align);
  }
  async scrollToKey(
    key: TransferKey,
    side = 'source',
    align: 'start' | 'center' | 'end' = this.scrollAlign,
  ): Promise<boolean> {
    return applyScrollToKey(getWarTransferListHost(this), key, side, align);
  }
  private perfLog: Array<Record<string, unknown>> = [];
  private perfN = 0;
  /** The recorded render, filter and transfer samples. */
  getPerfSnapshot(): {
    samples: Array<Record<string, unknown>>;
    enabled: boolean;
  } {
    return getPerfSnapshot(getWarTransferListHost(this));
  }

  // ---- async data ----------------------------------------------------------------

  private isLoadingInternal = false;
  private loadError: unknown;
  private requestId = 0;
  private abort: AbortController | undefined;
  private loadedPage = 0;
  private pages: TransferCache<readonly unknown[]> | undefined;
  private lastParams: TransferLoadRequest | undefined;
  private total: number | undefined;
  private loadTimer: ReturnType<typeof setTimeout> | undefined;
  private isDelayed = false;
  private excluded = new Set<unknown>();
  private isAllMatching = false;
  private serverTimer: ReturnType<typeof setTimeout> | undefined;
  get totalCount(): number | undefined {
    return this.total;
  }
  /** Aborts the request in flight, if any. */
  abortPending(): void {
    return applyAbortPending(getWarTransferListHost(this));
  }
  /** Reloads the data from the first request. */
  reload(): Promise<void> {
    return applyReload(getWarTransferListHost(this));
  }
  /** Re-requests the failed request only. */
  retry(): Promise<void> {
    return applyRetry(getWarTransferListHost(this));
  }
  /** Appends the next batch in infinite mode; one request at a time. */
  async loadMore(): Promise<void> {
    return loadMore(getWarTransferListHost(this));
  }
  /** Shows another page in paged mode. */
  setPage(n: number): void {
    return setPage(getWarTransferListHost(this), n);
  }
  /** How many items a transfer of the current selection covers. */
  get selectedCount(): number {
    if (this.isAllMatching)
      return (this.total ?? this.items.length) - this.excluded.size;
    return (getSideSelection(getWarTransferListHost(this))['source'] ?? []).length;
  }
  /** A payload that describes the selection without listing every key. */
  getSelectionDescriptor(): {
    mode: string;
    filter: string;
    excludedKeys: TransferKey[];
  } {
    return getSelectionDescriptor(getWarTransferListHost(this));
  }

  protected override render(): WarTransferListTemplateResult {
    return renderTransferList(getWarTransferListHost(this));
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
