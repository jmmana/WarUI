import { html, nothing, type PropertyValues } from 'lit';
import { dragHolder } from './transfer-drag-holder.js';

import { defineWarElement } from '../../base/registration.js';

import { WarElement } from '../../base/war-element.js';

import { transferPath, type TransferEntry, type TransferKey, type TransferSkipped } from './transfer-model.js';
import { transferFormat } from './transfer-messages.js';
import { transferListStyles } from './transfer-styles.js';
import { transferTokenInventory, type WarTransferTokenOverrides } from './transfer-theme.js';
import { transferRegisterLocale, transferStripBidi, type TransferMessageBundle } from './transfer-i18n.js';
import { TransferHistory, transferSignature, type TransferSnapshot } from './transfer-state.js';
import { TransferCache } from './transfer-load.js';
import { cssomStyle } from '../../base/cssom-style.js';

import {
  transferAutoScrollSpeed,
  transferReorder,
  transferShift,
} from './transfer-dnd.js';

import { transferMatchRanges, type TransferRange } from './transfer-search.js';
import { defineFeatures } from '../../base/features.js';

import { type WarTransferListTemplateResult, type TransferTrigger, type TransferDirection, type TransferChangeDetail, type TransferResult, type TransferSelection, type TransferViewState, type TransferValidity, type TransferFilterState, type TransferDropContext } from './transfer-types.js';
import { type TransferTestIdPart, type TransferMiddleware, type TransferListPlugin, type TransferApi } from './transfer-api-types.js';
import {
  type DragState,
  type DragOver,
  type TransferWorkerLike,
  type TransferLoadRequest,
  type Buckets,
  type Move,
} from './transfer-data-types.js';

import { isObject } from './transfer-constants.js';
import { TransferDataLoadingProps } from './transfer-props-data-loading.js';

import { getWarTransferListHost } from './transfer-host.js';

import { getCanonKey, resolveItemKey, parseBuckets, getBuckets, formatBuckets, getValue, setValue } from './transfer-value.js';

import { syncEntries, getEntriesFor } from './transfer-entries.js';
import { getSideView, getSideFilter, isRtlList, setSort, setChipFilter, setFiltersReset } from './transfer-view.js';
import { getFilterState, setFilterState, getSearchOptions, handleSearchInput, flushSearch, clearSearch, refilter } from './transfer-filter.js';
import { getVisibleEntries, getVisibleCore, getCounts, formatCountText, getMatchRanges } from './transfer-visible.js';
import { toggleExpanded, getGroupOf, getCollapsedGroups, toggleGroup, expandAllGroups, collapseAllGroups } from './transfer-tree.js';
import { isSelectable, getSideTitle, getTranslation, getMessageKeys, resolveMessage, formatMessage, getFallbackReport, loadLocale, setLocale } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';

import { getSideSelection, getSelection, applySelection, setSelection, clearSelection, selectAll, isDirectionAllowed } from './transfer-selection.js';
import { moveKeys } from './transfer-move-keys.js';

import { getSelectedMovable } from './transfer-commit.js';
import { moveSelected, moveAll, cancelTransfer, moveFiltered, moveToTarget, moveToSource, reset } from './transfer-move-actions.js';
import { setActiveTab, willUpdate, updated } from './transfer-lifecycle.js';
import { getValidationSnapshot, getSideCount, getFormEntries, getValidationErrors, getErrors, setCustomValidity, reportValidity, validate } from './transfer-validation.js';
import { syncShownErrors, renderErrors } from './transfer-validation-run.js';
import { markAsTouched, markAsPristine, markSubmitted } from './transfer-form-state.js';
import { undo, redo, beginTransaction, commitTransaction, transaction, getHistory, clearHistory, renderHistory } from './transfer-history-actions.js';
import { saveState, clearState, restoreState } from './transfer-persist.js';
import { getComputedTokens, setTokens, resetTokens, getActiveStyles } from './transfer-theme-sync.js';
import { moveWithin } from './transfer-api-actions.js';
import { refresh, getState, setState } from './transfer-api-state.js';
import { getApi, getTestId } from './transfer-api-object.js';
import { formResetCallback, formDisabledCallback } from './transfer-form-sync.js';
import { getActiveElement, focusItem } from './transfer-focus.js';
import { moveGroup, getSinglePointerAlternatives, getTypeAheadBuffer, selectRange } from './transfer-move-group.js';

import { getIconSlot, getButtonDefinitions } from './transfer-render-parts.js';
import { renderItem } from './transfer-render-item.js';

import { handleScroll, measureItem, resetMeasurementCache, renderRows, scrollToIndex, scrollToKey } from './transfer-scroll.js';
import { getPerfSnapshot } from './transfer-perf.js';
import { abortPending, reload, retry, loadMore, setPage, getSelectionDescriptor } from './transfer-load-actions.js';
import { isDragEnabled, canReorder, isPinnedEntry, isEntryDraggable, isInBucket, getGroupName, emitAnnouncement, emitAnnounce, getAnnouncementLog } from './transfer-dnd-rules.js';
import { handlePointerDown, applyDragActivation, handlePointerMove, applyAutoScroll, handlePointerUp, applyClickSuppression, closeDrag, handleCancelDrag } from './transfer-dnd-pointer.js';
import { getDropHit, getDropVerdict, applyDropRejection, getDropGuard } from './transfer-dnd-hit.js';
import { handleDrop, applyDrop } from './transfer-dnd-drop.js';
import { applyReorder, applyOrderCommit, applyShift, applyMoveUp, applyMoveDown, applyMoveToTop, applyMoveToBottom, applyMoveItems } from './transfer-reorder.js';
import { handleGrabKey } from './transfer-grab-key.js';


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
  private inited = false;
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
  private valid = true;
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
  private localeInit = false;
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
    if (this.persist && this.stateKey) void restoreState(getWarTransferListHost(this));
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
  override disconnectedCallback(): void {
    this.ready = false;
    this.warned2.clear();
    this.removeEventListener('focusout', this.#onFocusOut);
    this.removeEventListener('keydown', this.#onHostKey);
    this.removeEventListener('keydown', this.#markKbd, true);
    this.removeEventListener('pointerdown', this.#markPointer, true);
    this.#schemeQuery?.removeEventListener?.('change', this.#onScheme);
    this.#themeObserver?.disconnect();
    this.#formEl?.removeEventListener('submit', this.#onSubmit);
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
  private filterInited = false;

  override updated(): void {
    return updated(getWarTransferListHost(this));
  }
  // ---- forms, validation, state (A07) ---------------------------------------

  private touchedInternal = false;
  private submittedInternal = false;
  private custom = '';
  private base: TransferSnapshot | undefined;
  private shown: Array<{ type: string; message: string }> | undefined;
  private vErr: Array<{ type: string; message: string }> = [];
  private aErr: Array<{ type: string; message: string }> = [];
  private vSig = '';
  private vState = '';
  private aSeq = 0;
  private aTimer: ReturnType<typeof setTimeout> | undefined;
  private aPending = false;
  private stateSig = '';
  private hist = new TransferHistory();
  private replaying = false;
  private restoring = false;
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
    if (this.aPending) return 'pending';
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
    return reportValidity(getWarTransferListHost(this));
  }
  /** Runs every validator now and resolves with the validity. */
  async validate(): Promise<boolean> {
    return validate(getWarTransferListHost(this));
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
    return this.touchedInternal;
  }
  get pristine(): boolean {
    return !this.dirty;
  }
  get submitted(): boolean {
    return this.submittedInternal;
  }
  markAsTouched(): void {
    return markAsTouched(getWarTransferListHost(this));
  }
  markAsPristine(): void {
    return markAsPristine(getWarTransferListHost(this));
  }
  /** Marks the form as submitted: shows errors and honours clearOnSubmit. */
  markSubmitted(): void {
    return markSubmitted(getWarTransferListHost(this));
  }
  #onFocusOut = (ev: FocusEvent): void => {
    const to = ev.relatedTarget as Node | null;
    if (to && (this.contains(to) || this.shadowRoot?.contains(to))) return;
    this.touchedInternal = true;
    syncShownErrors(getWarTransferListHost(this), 'blur');
    this.requestUpdate();
    emitTransferEvent(getWarTransferListHost(this), 'blur', 'onBlur', { value: getValue(getWarTransferListHost(this)) });
  };
  #onSubmit = (): void => markSubmitted(getWarTransferListHost(this));
  #onHostKey = (ev: KeyboardEvent): void => {
    if (!this.history || this.undoShortcut === false) return;
    if (!(ev.ctrlKey || ev.metaKey) || this.readOnly || this.disabled) return;
    const k = ev.key.toLowerCase();
    if (k === 'z' && !ev.shiftKey) {
      ev.preventDefault();
      undo(getWarTransferListHost(this));
    } else if ((k === 'z' && ev.shiftKey) || k === 'y') {
      ev.preventDefault();
      redo(getWarTransferListHost(this));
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
    return undo(getWarTransferListHost(this));
  }
  redo(): boolean {
    return redo(getWarTransferListHost(this));
  }
  beginTransaction(): void {
    return beginTransaction(getWarTransferListHost(this));
  }
  commitTransaction(label = 'transaction'): void {
    return commitTransaction(getWarTransferListHost(this), label);
  }
  /** Runs `fn` as one undo step. */
  transaction(fn: () => void, label = 'transaction'): void {
    return transaction(getWarTransferListHost(this), fn, label);
  }
  getHistory(): {
    past: Array<{ label: string; time: number }>;
    future: Array<{ label: string; time: number }>;
  } & Record<string, unknown> {
    return getHistory(getWarTransferListHost(this));
  }
  clearHistory(): void {
    return clearHistory(getWarTransferListHost(this));
  }
  /** Writes the persisted state to the storage adapter. */
  async saveState(): Promise<boolean> {
    return saveState(getWarTransferListHost(this));
  }
  async clearState(): Promise<void> {
    return clearState(getWarTransferListHost(this));
  }
  /** Reads the persisted state and applies it; resolves false when none applies. */
  async restoreState(): Promise<boolean> {
    return restoreState(getWarTransferListHost(this));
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

  private kbd = false;
  private fvCanon: unknown;
  private fvSide = '';
  private entering = new Set<unknown>();
  private appliedTokens = new Set<string>();
  private appliedClasses = new WeakMap<Element, string[]>();
  private resolvedThemeInternal: string | undefined;
  private themeInit = false;
  #schemeQuery: MediaQueryList | undefined;
  #themeObserver: MutationObserver | undefined;
  #onScheme = (): void => this.requestUpdate();
  #markKbd = (): void => {
    this.kbd = true;
  };
  #markPointer = (): void => {
    this.kbd = false;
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
    return resetTokens(getWarTransferListHost(this));
  }
  /** The stylesheets currently in effect (the structural one when unstyled). */
  getActiveStyles(): string[] {
    return getActiveStyles(getWarTransferListHost(this));
  }

  // ---- programmatic API (A11) -------------------------------------------------

  private bus = new Map<string, Set<(...a: unknown[]) => void>>();
  private api: TransferApi | undefined;
  private ready = false;
  private silent = 0;
  private tx = 0;
  private txId = 0;
  private txDirty = false;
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
  private inMw = false;
  private mw: Record<string, TransferMiddleware[]> = {
    validate: [],
    transform: [],
    commit: [],
  };
  private warned = false;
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
    return moveWithin(getWarTransferListHost(this), ids, index);
  }
  /** Reloads derived state after the data changed outside the element. */
  async refresh(
    o: {
      preserveSelection?: boolean;
      preserveScroll?: boolean;
      reload?: boolean;
    } = {},
  ): Promise<void> {
    return refresh(getWarTransferListHost(this), o);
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
    return moveGroup(getWarTransferListHost(this), side, group);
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
    return selectRange(getWarTransferListHost(this), side, fromKey, toKey);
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
  private pinnedKey = (k: TransferKey): boolean =>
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
  #renderGhost(): WarTransferListTemplateResult | typeof nothing {
    const d = this.drag;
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
      style=${cssomStyle({ '--_gx': `${this.ghostX}px`, '--_gy': `${this.ghostY}px` })}
    >
      ${body}
      ${count > 1 && badge !== false ? html`<span class="badge" part="drag-badge">${format}</span>` : nothing}
    </div>`;
  }
  #renderMoveButtons(
    side: string,
  ): WarTransferListTemplateResult | typeof nothing {
    if (!this.showMoveButtons || !canReorder(getWarTransferListHost(this), side)) return nothing;
    const edge = this.moveButtons?.showEdge === true;
    const list = getBuckets(getWarTransferListHost(this))[side] ?? [];
    const chosen = (getSideSelection(getWarTransferListHost(this))[side] ?? []).filter((k) => !this.pinnedKey(k));
    const probe = (step: 'up' | 'down' | 'top' | 'bottom'): boolean => {
      if (!chosen.length) return false;
      const next = transferShift(
        list,
        chosen,
        step,
        (k) => getCanonKey(getWarTransferListHost(this), k),
        this.pinnedKey,
      );
      return next.some((k, i) => getCanonKey(getWarTransferListHost(this), k) !== getCanonKey(getWarTransferListHost(this), list[i]));
    };
    const defs: Array<[string, string, string, () => boolean]> = [
      ...(edge
        ? ([['top', '⇈', 'moveToTop', () => applyMoveToTop(getWarTransferListHost(this), side)]] as Array<
            [string, string, string, () => boolean]
          >)
        : []),
      ['up', '↑', 'moveUp', () => applyMoveUp(getWarTransferListHost(this), side)],
      ['down', '↓', 'moveDown', () => applyMoveDown(getWarTransferListHost(this), side)],
      ...(edge
        ? ([
            ['bottom', '⇊', 'moveToBottom', () => applyMoveToBottom(getWarTransferListHost(this), side)],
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

  private scrollTopInternal = new Map<string, number>();
  private scrolling = false;
  private scrollTimer: ReturnType<typeof setTimeout> | undefined;
  private heights: TransferCache<number> | undefined;
  /** Rows currently mounted in a pane (for tests and instrumentation). */
  mountedCount(side = 'source'): number {
    return this.renderRoot.querySelectorAll(`[data-side="${side}"] .item`)
      .length;
  }
  get isScrolling(): boolean {
    return this.scrolling;
  }
  /** Records a measured row height (dynamic mode). */
  measureItem(key: TransferKey, height: number): void {
    return measureItem(getWarTransferListHost(this), key, height);
  }
  resetMeasurementCache(): void {
    return resetMeasurementCache(getWarTransferListHost(this));
  }
  /** Scrolls a pane so the row at an index is mounted and aligned. */
  async scrollToIndex(
    index: number,
    side = 'source',
    align: 'start' | 'center' | 'end' = this.scrollAlign,
  ): Promise<void> {
    return scrollToIndex(getWarTransferListHost(this), index, side, align);
  }
  async scrollToKey(
    key: TransferKey,
    side = 'source',
    align: 'start' | 'center' | 'end' = this.scrollAlign,
  ): Promise<boolean> {
    return scrollToKey(getWarTransferListHost(this), key, side, align);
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

  private loadingInternal = false;
  private loadError: unknown;
  private requestId = 0;
  private abort: AbortController | undefined;
  private loadedPage = 0;
  private pages: TransferCache<readonly unknown[]> | undefined;
  private lastParams: TransferLoadRequest | undefined;
  private total: number | undefined;
  private loadTimer: ReturnType<typeof setTimeout> | undefined;
  private delayed = false;
  private excluded = new Set<unknown>();
  private allMatching = false;
  private serverTimer: ReturnType<typeof setTimeout> | undefined;
  get totalCount(): number | undefined {
    return this.total;
  }
  /** Aborts the request in flight, if any. */
  abortPending(): void {
    return abortPending(getWarTransferListHost(this));
  }
  /** Reloads the data from the first request. */
  reload(): Promise<void> {
    return reload(getWarTransferListHost(this));
  }
  /** Re-requests the failed request only. */
  retry(): Promise<void> {
    return retry(getWarTransferListHost(this));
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
    if (this.allMatching)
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
  #renderStatus(side: string): WarTransferListTemplateResult | typeof nothing {
    if (side !== 'source') return nothing;
    if (this.loadError !== undefined)
      return html`<li class="status error" role="alert" part="error">
        ${this.errorContent ? this.errorContent(this.loadError) : getTranslation(getWarTransferListHost(this), 'loadError')}<button
          class="retry"
          type="button"
          @click=${() => void retry(getWarTransferListHost(this))}
        >
          ${getTranslation(getWarTransferListHost(this), 'retry')}
        </button>
      </li>`;
    if (this.loadingInternal && this.delayed && !this.skeleton)
      return html`<li class="status loading" role="status" part="loading">
        ${this.loadingContent ? this.loadingContent() : getTranslation(getWarTransferListHost(this), 'loading')}
      </li>`;
    if (this.loadMode === 'paged' && this.dataSource)
      return html`<li class="status pager" role="presentation">
        <button
          class="prev"
          type="button"
          ?disabled=${this.page <= 1}
          @click=${() => setPage(getWarTransferListHost(this), this.page - 1)}
        >
          ‹</button
        ><span class="page">${this.page}</span
        ><button
          class="next"
          type="button"
          @click=${() => setPage(getWarTransferListHost(this), this.page + 1)}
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

  private renderText(side: string, e: TransferEntry): WarTransferListTemplateResult {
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
      >${this.renderLabel(side, e)}</span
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
  private renderLabel(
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
            data-testid=${getTestId(getWarTransferListHost(this), side === 'source' ? 'search-source' : 'search-target')}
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
                  ${list.filter((e) => getGroupOf(getWarTransferListHost(this), e) === g).map((e) => renderItem(getWarTransferListHost(this), side, e, list.indexOf(e)))}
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
      data-testid=${getTestId(getWarTransferListHost(this), side === 'source' ? 'pane-source' : 'pane-target')}
      part=${`pane pane-${side} panel panel-${side === 'source' ? 'source' : 'target'}`}
      data-side=${side}
      ?data-empty=${getVisibleEntries(getWarTransferListHost(this), side).length === 0}
      ?data-drop-target=${this.over?.host === this && this.over.side === side}
      dir=${(side === 'source' ? this.panelDir?.source : this.panelDir?.target) ?? nothing}
    >
      <div class="header" part="header">
        ${
          this.showSelectAll && this.selectionMode === 'multiple'
            ? html`<input
                type="checkbox"
                class="all"
                data-testid=${getTestId(getWarTransferListHost(this), side === 'source' ? 'select-all-source' : 'select-all-target')}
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
        data-testid=${getTestId(getWarTransferListHost(this), side === 'source' ? 'list-source' : 'list-target')}
        aria-label=${(side === 'source' ? this.sourceLabel : (this.targetLabel ?? undefined)) ?? nothing}
        aria-labelledby=${(side === 'source' ? this.sourceLabelledBy : this.targetLabelledBy) ?? ((side === 'source' ? this.sourceLabel : this.targetLabel) ? nothing : `${idx}-title`)}
        aria-busy=${this.loadingInternal || this.transferPending ? 'true' : nothing}
        data-virtual=${this.virtualization ? 'true' : nothing}
        style=${cssomStyle({ '--_pane-height': this.virtualization ? `${this.listHeight}px` : undefined })}
        @scroll=${(ev: Event) => handleScroll(getWarTransferListHost(this), side, ev.target as HTMLElement)}
      >
        ${this.#renderColumnHeaders(side)}${this.#renderStatus(side)}${
          this.groupBy
            ? this.#renderGrouped(side, list)
            : renderRows(getWarTransferListHost(this), side, list)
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
    const buttons = this.multi ? [] : getButtonDefinitions(getWarTransferListHost(this));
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
            part=${`button button-${getIconSlot(getWarTransferListHost(this), b.id)} button-${b.id.endsWith('ToSource') ? 'back' : 'forward'}`}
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
                : html`<slot name=${`icon-${getIconSlot(getWarTransferListHost(this), b.id)}`}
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
      ${renderHistory(getWarTransferListHost(this))}${renderErrors(getWarTransferListHost(this), 'top')}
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
                    @click=${() => setActiveTab(getWarTransferListHost(this), i === 0 ? 'source' : 'target')}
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
      ${[...this.slots].map(([name, render]) => html`<div class="plugin-slot" part="plugin-slot" data-slot=${name}>${render()}</div>`)}
      ${renderErrors(getWarTransferListHost(this), 'bottom')} ${this.#renderGhost()}
      <div
        class="live"
        part="live"
        data-testid=${getTestId(getWarTransferListHost(this), 'live')}
        role=${this.announcementPoliteness === 'assertive' ? 'alert' : 'status'}
        aria-live=${this.announcementPoliteness}
        aria-atomic="true"
      >
        ${this.live}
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
