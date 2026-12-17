import type { PropertyDeclarations, PropertyValues, TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type { CascadingAccessor, CascadingCheckStrategy, CascadingFieldNames, CascadingNode, CascadingProblem, CascadingSearchOptions, CascadingTree, CascadingValueMode } from './cascading-model.js';
import type { CascadingMessageOverrides, CascadingMessages } from './cascading-messages.js';
import { cascadingStyles } from './cascading-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarCascadingSelectTemplateResult, CascadingDisplay, CascadingLoader, CascadingChangeDetail } from './cascading-select-types.js';
import { getCascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import { serialize } from './cascading-select-state.js';
import { load, abortAll } from './cascading-select-loading.js';
import { selectAllMatches } from './cascading-select-search.js';

import { tree, problems, activeNode, expandedPath, searchText, loadedCount, live, dirty, valid, msgs, selectedNodes, selectionSummary, selectedKeys } from './cascading-select-state.js';
import { setValue, clear, reset, formResetCallback, formDisabledCallback, formStateRestoreCallback, checkValidity, reportValidity, validationMessage, removeTag } from './cascading-select-form.js';
import { show, hide, toggle, focus, expand, select, recent, clearRecent, selectBranch, selectAll, expandTo, scrollToOption } from './cascading-select-popup.js';
import { setOptions, loadMore, retry, reload, invalidate, clearCache, cancelPending, whenIdle, dispose, memoryStats, nodeStats, pathValues, pathCacheSize, clearPathCache, getMetrics, renderStats, loadModule, buildIndex, indexStats } from './cascading-select-loading.js';
import { searchAsync, cancel, search } from './cascading-select-search.js';
import { keymapHelp } from './cascading-select-interaction.js';
import { generateTheme, setTheme, getToken, setToken, exportTheme, importTheme, setMessages, setLocale } from './cascading-select-theme.js';
import { willUpdate, updated } from './cascading-select-lifecycle.js';
import { render } from './cascading-select-render.js';

export type { WarCascadingSelectTemplateResult, CascadingDisplay, CascadingPage, CascadingLoadResult, CascadingLoader, CascadingChangeDetail } from './cascading-select-types.js';

/**
 * Cascading select: pick a value from a tree one level at a time.
 *
 * @tag war-cascading-select
 * @fires {CustomEvent} war-change - The selection changed.
 * @fires {CustomEvent} war-expand - A branch was expanded.
 * @fires {CustomEvent} war-openchange - The popup opened or closed.
 * @fires {CustomEvent} war-searchtext - The search text changed.
 * @fires {CustomEvent} war-validitychange - Validity changed.
 * @fires {CustomEvent} war-dataerror - The options had problems.
 * @fires {CustomEvent} war-loaderror - Children could not be loaded.
 * @fires {CustomEvent} war-limitreached - The selection limit was hit.
 * @csspart field - The closed field.
 * @csspart popup - The popup.
 * @csspart column - One column of options.
 * @csspart option - One option.
 * @csspart arrow - The expand or dropdown arrow.
 */
export class WarCascadingSelect extends WarElement {
  static formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: false,
  };

  static override styles = [WarElement.styles, ...cascadingStyles];

  static override features = defineFeatures({
    variant: {
      props: { variant: 'outlined' },
      load: () => import('./features/variant.js'),
    },
  });

  static override properties: PropertyDeclarations = {
    options: { attribute: false },
    fieldNames: { attribute: false },
    labelField: { attribute: 'label-field' },
    valueField: { attribute: 'value-field' },
    childrenField: { attribute: 'children-field' },
    idField: { attribute: 'id-field' },
    parentField: { attribute: 'parent-field' },
    rootValue: { attribute: 'root-value' },
    groupBy: { attribute: 'group-by' },
    selectableLevels: { attribute: false },
    leafOnly: { type: Boolean, attribute: 'leaf-only' },
    isLeaf: { attribute: false },
    visibleWhen: { attribute: false },
    context: { attribute: false },
    sort: { type: Boolean },
    metricsMarks: { type: Boolean, attribute: 'metrics-marks' },
    labelDir: { attribute: 'label-dir' },
    autoDetectDir: { type: Boolean, attribute: 'auto-detect-dir' },
    fallbackLocales: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    labelWrap: { type: Boolean, attribute: 'label-wrap', reflect: true },
    localeSeparators: { attribute: false },
    searchLocale: { attribute: 'search-locale' },
    searchNormalize: { attribute: false },
    columnStyle: { attribute: false },
    stateStyles: { attribute: false },
    themeTransition: {
      type: Boolean,
      attribute: 'theme-transition',
      reflect: true,
    },
    spokenSeparator: { attribute: 'spoken-separator' },
    noResultsText: { attribute: 'no-results-text' },
    contrastMode: { attribute: 'contrast-mode', reflect: true },
    prefetch: { type: Boolean },
    prefetchDelay: { type: Number, attribute: 'prefetch-delay' },
    prefetchLimit: { type: Number, attribute: 'prefetch-limit' },
    expandIcon: { attribute: 'expand-icon' },
    loadingIcon: { attribute: 'loading-icon' },
    scrollToActive: {
      attribute: 'scroll-into-view',
      converter: (v: string | null) => v !== 'false',
    },
    scrollBehavior: { attribute: 'scroll-behavior' },
    controlled: { type: Boolean },
    numericSort: { type: Boolean, attribute: 'numeric-sort' },
    display: { reflect: true },
    columnWidth: { attribute: 'column-width' },
    maxHeight: { attribute: 'max-height' },
    expandTrigger: { attribute: 'expand-trigger' },
    hoverDelay: { type: Number, attribute: 'hover-delay' },
    placement: {},
    flip: { type: Boolean },
    offset: { type: Number },
    compactMode: { attribute: 'compact-mode' },
    breakpoint: { type: Number },
    open: { type: Boolean, reflect: true },
    closeOnSelect: {
      attribute: 'close-on-select',
      converter: (v: string | null) => v !== 'false',
    },
    inline: { type: Boolean, reflect: true },
    height: {},
    pathHeader: { type: Boolean, attribute: 'path-header' },
    expandDisabled: { type: Boolean, attribute: 'expand-disabled' },
    value: { attribute: false },
    defaultValue: { attribute: false },
    valueMode: { attribute: 'value-mode' },
    changeOnSelect: { type: Boolean, attribute: 'change-on-select' },
    multiple: { type: Boolean, reflect: true },
    checkStrictly: { type: Boolean, attribute: 'check-strictly' },
    checkStrategy: { attribute: 'check-strategy' },
    maxSelected: { type: Number, attribute: 'max-selected' },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    resolveValue: { attribute: false },
    separator: {},
    clearable: { type: Boolean },
    required: { type: Boolean, reflect: true },
    validators: { attribute: false },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    placeholder: {},
    label: {},
    size: { reflect: true },
    variant: { reflect: true },
    block: { type: Boolean, reflect: true },
    status: { reflect: true },
    statusMessage: { attribute: 'status-message' },
    showPath: {
      attribute: 'show-path',
      converter: (v: string | null) => v !== 'false',
    },
    displayMode: { attribute: 'display-mode' },
    displayRender: { attribute: false },
    formatPath: { attribute: false },
    levelFormat: { attribute: false },
    tagMode: { attribute: 'tag-mode' },
    maxTagCount: { attribute: 'max-tag-count' },
    truncate: { type: Boolean },
    wrap: { type: Boolean, reflect: true },
    maxLines: { type: Number, attribute: 'max-lines' },
    showSearch: { type: Boolean, attribute: 'show-search' },
    highlight: { type: Boolean },
    ignoreCase: {
      attribute: 'ignore-case',
      converter: (v: string | null) => v !== 'false',
    },
    ignoreAccents: {
      attribute: 'ignore-accents',
      converter: (v: string | null) => v !== 'false',
    },
    resultPath: {
      attribute: 'result-path',
      converter: (v: string | null) => v !== 'false',
    },
    resultSeparator: { attribute: 'result-separator' },
    filter: { attribute: false },
    fuzzy: { type: Boolean },
    searchFields: { attribute: false },
    searchLeavesOnly: { type: Boolean, attribute: 'search-leaves-only' },
    resultLimit: { type: Number, attribute: 'result-limit' },
    sortResults: { type: Boolean, attribute: 'sort-results' },
    typeAhead: {
      attribute: 'type-ahead',
      converter: (v: string | null) => v !== 'false',
    },
    typeAheadDelay: { type: Number, attribute: 'type-ahead-delay' },
    pageSize: { type: Number, attribute: 'page-size' },
    keepSearch: { type: Boolean, attribute: 'keep-search' },
    selectAllMatches: { type: Boolean, attribute: 'select-all-matches' },
    escapeBehavior: { attribute: 'escape-behavior' },
    enterBehavior: { attribute: 'enter-behavior' },
    keymap: { attribute: false },
    focusModel: { attribute: 'focus-model' },
    focusOnOpen: { attribute: 'focus-on-open' },
    returnFocus: { type: Boolean, attribute: 'return-focus' },
    loadData: { attribute: false },
    remoteSearch: { attribute: false },
    searchDelay: { type: Number, attribute: 'search-delay' },
    cache: { converter: (v: string | null) => v !== 'false' },
    cacheTtl: { type: Number, attribute: 'cache-ttl' },
    maxConcurrent: { type: Number, attribute: 'max-concurrent' },
    mode: {},
    resetOnChange: { type: Boolean, attribute: 'reset-on-change' },
    virtualize: { type: Boolean },
    rowHeight: { type: Number, attribute: 'row-height' },
    overscan: { type: Number },
    messages: { attribute: false },
    locale: { reflect: true },
    dir: { reflect: true },
    mirrorArrows: { type: Boolean, attribute: 'mirror-arrows', reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    motion: { reflect: true },
    announce: { converter: (v: string | null) => v !== 'false' },
    brandColor: { attribute: 'brand-color' },
    labelLocale: { attribute: false },
    testMode: { type: Boolean, attribute: 'test-mode' },
    error: { attribute: false },
    emptyTemplate: { attribute: false },
    errorTemplate: { attribute: false },
    optionTemplate: { attribute: false },
    state: { state: true },
  };

  declare options: readonly unknown[];

  declare fieldNames: CascadingFieldNames | undefined;

  declare labelField: CascadingAccessor | undefined;

  declare valueField: CascadingAccessor | undefined;

  declare childrenField: CascadingAccessor | undefined;

  declare idField: string | undefined;

  declare parentField: string | undefined;

  declare rootValue: unknown;

  declare groupBy: string | undefined;

  declare selectableLevels: readonly number[] | undefined;

  declare leafOnly: boolean;

  declare isLeaf: ((raw: Record<string, unknown>) => boolean) | undefined;

  declare visibleWhen:
    ((raw: Record<string, unknown>, context: unknown) => boolean) | undefined;

  declare context: unknown;

  declare sort: boolean;

  declare metricsMarks: boolean;

  declare labelDir: string | undefined;

  declare autoDetectDir: boolean;

  declare fallbackLocales: readonly string[];

  declare numberingSystem: string | undefined;

  declare labelWrap: boolean;

  declare localeSeparators: Record<string, string> | undefined;

  declare searchLocale: string | undefined;

  declare searchNormalize: ((text: string) => string) | undefined;

  declare columnStyle: Record<string, string> | undefined;

  declare stateStyles: Record<string, string> | undefined;

  declare themeTransition: boolean;

  declare spokenSeparator: string;

  declare noResultsText: string | undefined;

  declare contrastMode: string;

  declare prefetch: boolean;

  declare prefetchDelay: number;

  declare prefetchLimit: number;

  declare expandIcon: string;

  declare loadingIcon: string;

  declare scrollToActive: boolean;

  declare scrollBehavior: 'auto' | 'smooth';

  declare controlled: boolean;

  declare numericSort: boolean;

  declare display: CascadingDisplay;

  declare columnWidth: string | undefined;

  declare maxHeight: string | undefined;

  declare expandTrigger: 'click' | 'hover';

  declare hoverDelay: number;

  declare placement: string;

  declare flip: boolean;

  declare offset: number;

  declare compactMode: 'auto' | 'always' | 'never';

  declare breakpoint: number;

  declare open: boolean;

  declare closeOnSelect: boolean;

  declare inline: boolean;

  declare height: string | undefined;

  declare pathHeader: boolean;

  declare expandDisabled: boolean;

  declare value: unknown;

  declare defaultValue: unknown;

  declare valueMode: CascadingValueMode;

  declare changeOnSelect: boolean;

  declare multiple: boolean;

  declare checkStrictly: boolean;

  declare checkStrategy: CascadingCheckStrategy;

  declare maxSelected: number | undefined;

  declare showSelectAll: boolean;

  declare resolveValue:
    | ((value: unknown) => Promise<readonly unknown[]> | readonly unknown[])
    | undefined;

  declare separator: string;

  declare clearable: boolean;

  declare required: boolean;

  declare validators:
    readonly ((value: unknown) => string | null | undefined)[] | undefined;

  declare name: string;

  declare disabled: boolean;

  declare readOnly: boolean;

  declare placeholder: string | undefined;

  declare label: string;

  declare size: string;

  declare variant: string;

  declare block: boolean;

  declare status: string;

  declare statusMessage: string;

  declare showPath: boolean;

  declare displayMode: 'path' | 'leaf';

  declare displayRender:
    ((labels: string[], nodes: CascadingNode[]) => string) | undefined;

  declare formatPath: ((labels: string[]) => string) | undefined;

  declare levelFormat: ((label: string, level: number) => string) | undefined;

  declare tagMode: 'path' | 'leaf' | 'text';

  declare maxTagCount: number | string | undefined;

  declare truncate: boolean;

  declare wrap: boolean;

  declare maxLines: number | undefined;

  declare showSearch: boolean;

  declare highlight: boolean;

  declare ignoreCase: boolean;

  declare ignoreAccents: boolean;

  declare resultPath: boolean;

  declare resultSeparator: string;

  declare filter: CascadingSearchOptions['filter'];

  declare fuzzy: boolean;

  declare searchFields: CascadingSearchOptions['fields'];

  declare searchLeavesOnly: boolean;

  declare resultLimit: number | undefined;

  declare sortResults: boolean;

  declare typeAhead: boolean;

  declare typeAheadDelay: number;

  declare pageSize: number;

  declare keepSearch: boolean;

  declare selectAllMatches: boolean;

  declare escapeBehavior: 'close' | 'back';

  declare enterBehavior: 'select' | 'expand';

  declare keymap: Record<string, string> | undefined;

  declare focusModel: 'descendant' | 'roving';

  declare focusOnOpen: 'search' | 'list' | 'field';

  declare returnFocus: boolean;

  declare loadData: CascadingLoader | undefined;

  declare remoteSearch:
    | ((
        text: string,
        signal: AbortSignal,
      ) => Promise<readonly unknown[]> | readonly unknown[])
    | undefined;

  declare searchDelay: number;

  declare cache: boolean;

  declare cacheTtl: number;

  declare maxConcurrent: number;

  declare mode: 'popup' | 'stepped';

  declare resetOnChange: boolean;

  declare virtualize: boolean;

  declare rowHeight: number;

  declare overscan: number;

  declare messages: CascadingMessageOverrides | undefined;

  declare locale: string;

  declare dir: string;

  declare mirrorArrows: boolean;

  declare theme: string;

  declare density: string;

  declare motion: string;

  declare announce: boolean;

  declare brandColor: string | undefined;

  declare labelLocale: string | undefined;

  declare testMode: boolean;

  declare error: unknown;

  declare emptyTemplate: (() => WarCascadingSelectTemplateResult | string) | undefined;

  declare errorTemplate:
    ((error: unknown) => WarCascadingSelectTemplateResult | string) | undefined;

  declare optionTemplate:
    ((node: CascadingNode) => WarCascadingSelectTemplateResult | string) | undefined;

  declare state: number;

  readonly internals: ElementInternals | undefined;

  constructor() {
    super();
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
    this.options = [];
    this.display = 'columns';
    this.fallbackLocales = ['en'];
    this.spokenSeparator = ', ';
    this.contrastMode = 'auto';
    this.prefetchDelay = 150;
    this.prefetchLimit = 3;
    this.expandIcon = '›';
    this.loadingIcon = '…';
    this.scrollToActive = true;
    this.scrollBehavior = 'smooth';
    this.expandTrigger = 'click';
    this.hoverDelay = 120;
    this.placement = 'bottom-start';
    this.flip = true;
    this.offset = 4;
    this.compactMode = 'auto';
    this.breakpoint = 480;
    this.open = false;
    this.closeOnSelect = true;
    this.valueMode = 'path';
    this.checkStrategy = 'child';
    this.separator = '/';
    this.name = '';
    this.label = '';
    this.size = 'md';
    this.variant = 'outlined';
    this.status = '';
    this.statusMessage = '';
    this.showPath = true;
    this.displayMode = 'path';
    this.tagMode = 'path';
    this.ignoreCase = true;
    this.ignoreAccents = true;
    this.resultPath = true;
    this.resultSeparator = ' / ';
    this.typeAhead = true;
    this.typeAheadDelay = 600;
    this.pageSize = 10;
    this.escapeBehavior = 'close';
    this.enterBehavior = 'select';
    this.focusModel = 'descendant';
    this.focusOnOpen = 'list';
    this.returnFocus = true;
    this.searchDelay = 250;
    this.cache = true;
    this.cacheTtl = 0;
    this.maxConcurrent = 4;
    this.mode = 'popup';
    this.rowHeight = 36;
    this.overscan = 4;
    this.locale = '';
    this.dir = '';
    this.theme = 'auto';
    this.density = '';
    this.motion = 'auto';
    this.announce = true;
    this.state = 0;
  }

  get tree(): CascadingTree { return tree(getCascadingSelectHost(this)); }

  get problems(): readonly CascadingProblem[] { return problems(getCascadingSelectHost(this)); }

  get activeNode(): CascadingNode | undefined { return activeNode(getCascadingSelectHost(this)); }

  get expandedPath(): readonly CascadingNode[] { return expandedPath(getCascadingSelectHost(this)); }

  get searchText(): string { return searchText(getCascadingSelectHost(this)); }

  get loadedCount(): number { return loadedCount(getCascadingSelectHost(this)); }

  get live(): string { return live(getCascadingSelectHost(this)); }

  get dirty(): boolean { return dirty(getCascadingSelectHost(this)); }

  get valid(): boolean { return valid(getCascadingSelectHost(this)); }

  get msgs(): CascadingMessages { return msgs(getCascadingSelectHost(this)); }

  get selectedNodes(): CascadingNode[] { return selectedNodes(getCascadingSelectHost(this)); }

  get selectionSummary(): string { return selectionSummary(getCascadingSelectHost(this)); }

  get selectedKeys(): ReadonlySet<string> { return selectedKeys(getCascadingSelectHost(this)); }

  override connectedCallback(): void {
    const internals = getCascadingSelectInternals(this);
    super.connectedCallback();
    internals.disposed = false;
    this.disposables.add(() => abortAll(getCascadingSelectHost(this)));
    if (this.value === undefined && this.defaultValue !== undefined)
      this.value = this.defaultValue;
  }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getCascadingSelectHost(this), changed); }

  protected override updated(changed: PropertyValues): void { updated(getCascadingSelectHost(this), changed); }

  override disconnectedCallback(): void {
    const internals = getCascadingSelectInternals(this);
    clearTimeout(internals.hover);
    clearTimeout(internals.searchTimer);
    super.disconnectedCallback();
  }

  setValue(value: unknown, source: CascadingChangeDetail['source'] = 'api',): void { setValue(getCascadingSelectHost(this), value, source); }

  clear(): void { clear(getCascadingSelectHost(this)); }

  reset(): void { reset(getCascadingSelectHost(this)); }

  formResetCallback(): void { formResetCallback(getCascadingSelectHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getCascadingSelectHost(this), disabled); }

  formStateRestoreCallback(state: string | File | FormData | null): void { formStateRestoreCallback(getCascadingSelectHost(this), state); }

  /** Text posted for one selected node. */
  serialize: ((node: CascadingNode) => string) | undefined;

  checkValidity(): boolean { return checkValidity(getCascadingSelectHost(this)); }

  reportValidity(): boolean { return reportValidity(getCascadingSelectHost(this)); }

  get validationMessage(): string { return validationMessage(getCascadingSelectHost(this)); }

  show(): void { show(getCascadingSelectHost(this)); }

  hide(): void { hide(getCascadingSelectHost(this)); }

  toggle(): void { toggle(getCascadingSelectHost(this)); }

  override focus(): void { focus(getCascadingSelectHost(this)); }

  async expand(node: CascadingNode, userInitiated = true): Promise<void> { return expand(getCascadingSelectHost(this), node, userInitiated); }

  select(node: CascadingNode): void { select(getCascadingSelectHost(this), node); }

  get recent(): CascadingNode[] { return recent(getCascadingSelectHost(this)); }

  clearRecent(): void { clearRecent(getCascadingSelectHost(this)); }

  selectBranch(path: readonly unknown[]): void { selectBranch(getCascadingSelectHost(this), path); }

  selectAll(): void { selectAll(getCascadingSelectHost(this)); }

  async expandTo(path: readonly unknown[], emit = true,): Promise<CascadingNode | undefined> { return expandTo(getCascadingSelectHost(this), path, emit); }

  scrollToOption(path: readonly unknown[]): void { scrollToOption(getCascadingSelectHost(this), path); }

  setOptions(options: readonly unknown[]): void { setOptions(getCascadingSelectHost(this), options); }

  loadMore(path?: readonly unknown[]): void { loadMore(getCascadingSelectHost(this), path); }

  retry(): void { retry(getCascadingSelectHost(this)); }

  reload(path?: readonly unknown[]): void { reload(getCascadingSelectHost(this), path); }

  invalidate(path?: readonly unknown[]): void { invalidate(getCascadingSelectHost(this), path); }

  clearCache(): void { clearCache(getCascadingSelectHost(this)); }

  cancelPending(): void { cancelPending(getCascadingSelectHost(this)); }

  whenIdle(): Promise<void> { return whenIdle(getCascadingSelectHost(this)); }

  dispose(): void { dispose(getCascadingSelectHost(this)); }

  memoryStats(): { nodes: number; cached: number; controllers: number } { return memoryStats(getCascadingSelectHost(this)); }

  nodeStats(): { built: number; loaded: number } { return nodeStats(getCascadingSelectHost(this)); }

  /** Values of a node's path, cached per node. */
  pathValues(node: CascadingNode): unknown[] { return pathValues(getCascadingSelectHost(this), node); }

  get pathCacheSize(): number { return pathCacheSize(getCascadingSelectHost(this)); }

  clearPathCache(): void { clearPathCache(getCascadingSelectHost(this)); }

  /** Searches in time slices so the page stays responsive; can be cancelled. */
  async searchAsync(text: string, options: { onProgress?: (done: number, total: number) => void } = {},): Promise<CascadingNode[]> { return searchAsync(getCascadingSelectHost(this), text, options); }

  cancel(): void { cancel(getCascadingSelectHost(this)); }

  getMetrics(): { renders: number; nodes: number; indexMs: number } { return getMetrics(getCascadingSelectHost(this)); }

  get renderStats(): { renders: number; lastMs: number } { return renderStats(getCascadingSelectHost(this)); }

  async loadModule(name: string): Promise<void> { return loadModule(getCascadingSelectHost(this), name); }

  buildIndex(): number { return buildIndex(getCascadingSelectHost(this)); }

  get indexStats(): { entries: number; ms: number } { return indexStats(getCascadingSelectHost(this)); }

  search(text: string): void { search(getCascadingSelectHost(this), text); }

  keymapHelp(): { action: string; key: string }[] { return keymapHelp(getCascadingSelectHost(this)); }

  /** Builds a token set from one seed colour using runtime colour mixing. */
  generateTheme(seed: string): Record<string, string> { return generateTheme(getCascadingSelectHost(this), seed); }

  static readonly tokenNames: readonly string[] = [
    '--war-cascading-surface',
    '--war-cascading-text',
    '--war-cascading-muted',
    '--war-cascading-border',
    '--war-cascading-accent',
    '--war-cascading-on-accent',
    '--war-cascading-danger',
    '--war-cascading-radius',
    '--war-cascading-target-size',
    '--war-cascading-row-height',
    '--war-cascading-column-width',
    '--war-cascading-padding',
    '--war-cascading-font-size',
    '--war-cascading-font-weight',
    '--war-cascading-column-surface',
    '--war-cascading-column-border',
    '--war-cascading-option-active',
    '--war-cascading-option-selected',
  ];

  setTheme(theme: string): void { setTheme(getCascadingSelectHost(this), theme); }

  getToken(name: string): string { return getToken(getCascadingSelectHost(this), name); }

  setToken(name: string, value: string): void { setToken(getCascadingSelectHost(this), name, value); }

  exportTheme(): string { return exportTheme(getCascadingSelectHost(this)); }

  importTheme(json: string): void { importTheme(getCascadingSelectHost(this), json); }

  setMessages(messages: CascadingMessageOverrides): void { setMessages(getCascadingSelectHost(this), messages); }

  setLocale(locale: string): void { setLocale(getCascadingSelectHost(this), locale); }

  removeTag(node: CascadingNode): void { removeTag(getCascadingSelectHost(this), node); }

  protected override render(): TemplateResult { return render(getCascadingSelectHost(this)); }
}

defineWarElement('cascading-select', WarCascadingSelect);

declare global {
  interface HTMLElementTagNameMap {
    'war-cascading-select': WarCascadingSelect;
  }
}
