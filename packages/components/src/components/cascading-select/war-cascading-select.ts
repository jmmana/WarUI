import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  cascadingSelectBuildTree,
  cascadingSelectCheckState,
  cascadingSelectFindByPath,
  cascadingSelectFormat,
  cascadingSelectFormatMessage,
  cascadingSelectHighlight,
  cascadingSelectLeaves,
  cascadingSelectMatches,
  cascadingSelectNormalize,
  cascadingSelectParseOne,
  cascadingSelectPath,
  cascadingSelectPathText,
  cascadingSelectResult,
  cascadingSelectSearch,
  cascadingSelectToggle,
  cascadingSelectWalk,
  cascadingSelectWindow,
  type CascadingAccessor,
  type CascadingCheckStrategy,
  type CascadingFieldNames,
  type CascadingNode,
  type CascadingProblem,
  type CascadingSearchOptions,
  type CascadingTree,
  type CascadingValueMode,
} from './cascading-model.js';
import {
  cascadingSelectResolveMessages,
  type CascadingMessageOverrides,
  type CascadingMessages,
} from './cascading-messages.js';
import { cascadingStyles } from './cascading-styles.js';
import { defineFeatures } from '../../base/features.js';

/** `TemplateResult`, named so the generated wrappers can import it. */
export type WarCascadingSelectTemplateResult = TemplateResult;

export type CascadingDisplay = 'columns' | 'menu' | 'accordion';
export interface CascadingPage {
  offset: number;
  limit: number;
}
export type CascadingLoadResult =
  readonly unknown[] | { items: readonly unknown[]; total?: number };
export type CascadingLoader = (
  node: CascadingNode,
  signal: AbortSignal,
  page: CascadingPage,
) => Promise<CascadingLoadResult> | CascadingLoadResult;

export interface CascadingChangeDetail {
  value: unknown;
  paths: unknown[][];
  labels: string[][];
  source: 'user' | 'api' | 'clear' | 'reset';
}

const DEFAULT_KEYMAP: Record<string, string> = {
  next: 'ArrowDown',
  previous: 'ArrowUp',
  expand: 'ArrowRight',
  collapse: 'ArrowLeft',
  first: 'Home',
  last: 'End',
  pageDown: 'PageDown',
  pageUp: 'PageUp',
  select: 'Enter',
  toggle: ' ',
  close: 'Escape',
};

let uid = 0;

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
  #id = `war-casc-${++uid}`;
  #tree: CascadingTree = { roots: [], nodes: new Map(), problems: [], size: 0 };
  #path: CascadingNode[] = [];
  #active: CascadingNode | undefined;
  #checked = new Set<string>();
  #pendingValue: unknown = undefined;
  #query = '';
  #loading = new Set<string>();
  #errors = new Map<string, unknown>();
  #loaded = new Map<string, number>();
  #live = '';
  #typed = '';
  #typedAt = 0;
  #hover: ReturnType<typeof setTimeout> | undefined;
  #searchTimer: ReturnType<typeof setTimeout> | undefined;
  #controllers = new Set<AbortController>();
  #remote: CascadingNode[] | undefined;
  #remoteLoading = false;
  #queue: (() => void)[] = [];
  #totals = new Map<string, number>();
  #pathCache = new Map<string, unknown[]>();
  #searchRun: AbortController | undefined;
  #prefetched = new Set<string>();
  #prefetchTimer: ReturnType<typeof setTimeout> | undefined;
  #running = 0;
  #idle: (() => void)[] = [];
  #vertical = 'bottom';
  #align = 'start';
  #scroll = new Map<number, number>();
  #dirty = false;
  #valid = true;
  #message = '';
  #touched = false;
  #index: { node: CascadingNode; hay: string }[] | undefined;
  #indexStats = { entries: 0, ms: 0 };
  #renders = 0;
  #renderMs = 0;
  #recent: string[] = [];
  #tokens: Record<string, string> = {};
  #modules = new Set<string>();
  #disposed = false;
  #announced = '';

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

  // ---- derived state -------------------------------------------------

  get tree(): CascadingTree {
    return this.#tree;
  }
  get problems(): readonly CascadingProblem[] {
    return this.#tree.problems;
  }
  get activeNode(): CascadingNode | undefined {
    return this.#active;
  }
  get expandedPath(): readonly CascadingNode[] {
    return this.#path;
  }
  get searchText(): string {
    return this.#query;
  }
  get loadedCount(): number {
    return this.#loaded.size;
  }
  get live(): string {
    return this.#live;
  }
  get dirty(): boolean {
    return this.#dirty;
  }
  get valid(): boolean {
    return this.#valid;
  }
  get msgs(): CascadingMessages {
    return cascadingSelectResolveMessages(this.#lang(), this.messages);
  }
  get selectedNodes(): CascadingNode[] {
    return cascadingSelectResult(
      this.#tree.roots,
      this.#checked,
      this.#strict,
      this.checkStrategy,
    ).concat(this.#extraSelected());
  }
  get selectionSummary(): string {
    return cascadingSelectFormatMessage(
      this.msgs.selectedCount,
      { count: this.selectedNodes.length },
      this.#lang(),
    );
  }
  get selectedKeys(): ReadonlySet<string> {
    return this.#checked;
  }
  get #strict(): boolean {
    return !this.multiple || this.checkStrictly;
  }
  /** Selected nodes that are not part of the current tree (lost on reload). */
  #extraSelected(): CascadingNode[] {
    return [];
  }

  #lang(): string {
    return this.locale || this.ownerDocument.documentElement.lang || 'en';
  }

  get #config() {
    return {
      ...(this.fieldNames ? { fieldNames: this.fieldNames } : {}),
      ...(this.labelField ? { labelField: this.labelField } : {}),
      ...(this.valueField ? { valueField: this.valueField } : {}),
      ...(this.childrenField ? { childrenField: this.childrenField } : {}),
      ...(this.idField ? { idField: this.idField } : {}),
      ...(this.parentField ? { parentField: this.parentField } : {}),
      ...(this.rootValue !== undefined ? { rootValue: this.rootValue } : {}),
      ...(this.groupBy ? { groupBy: this.groupBy } : {}),
      ...(this.isLeaf ? { isLeaf: this.isLeaf } : {}),
      ...(this.visibleWhen ? { visibleWhen: this.visibleWhen } : {}),
      ...(this.selectableLevels
        ? { selectableLevels: this.selectableLevels }
        : {}),
      context: this.context,
      leafOnly: this.leafOnly,
      locale: this.labelLocale ?? this.#lang(),
      fallbackLocales: this.fallbackLocales,
      sort: this.sort,
      numericSort: this.numericSort,
    };
  }

  // ---- lifecycle -----------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    this.#disposed = false;
    this.disposables.add(() => this.#abortAll());
    if (this.value === undefined && this.defaultValue !== undefined)
      this.value = this.defaultValue;
  }

  protected override willUpdate(changed: PropertyValues): void {
    const configKeys = [
      'options',
      'fieldNames',
      'labelField',
      'valueField',
      'childrenField',
      'idField',
      'parentField',
      'rootValue',
      'groupBy',
      'selectableLevels',
      'leafOnly',
      'isLeaf',
      'visibleWhen',
      'context',
      'sort',
      'numericSort',
      'locale',
      'labelLocale',
    ];
    const rebuilt = configKeys.some((key) => changed.has(key));
    if (rebuilt) {
      const before = new Set(this.#tree.nodes.keys());
      this.#tree = cascadingSelectBuildTree(this.options, this.#config);
      this.#index = undefined;
      this.#path = this.#path
        .map((n) => this.#tree.nodes.get(n.key))
        .filter((n): n is CascadingNode => Boolean(n));
      if (this.#active) this.#active = this.#tree.nodes.get(this.#active.key);
      if (this.#tree.problems.length > 0 && before.size !== this.#tree.size)
        this.emit('dataerror', { problems: this.#tree.problems });
      else if (this.#tree.problems.length > 0)
        this.emit('dataerror', { problems: this.#tree.problems });
    }
    if (
      changed.has('value') ||
      rebuilt ||
      changed.has('valueMode') ||
      changed.has('multiple')
    )
      this.#syncFromValue();
    if (changed.has('open'))
      this.#afterOpenChange(changed.get('open') as boolean | undefined);
    if (this.open && !this.#active)
      this.#active =
        this.#tree.roots.find((n) => !n.disabled) ?? this.#tree.roots[0];
    if (changed.has('brandColor') && this.brandColor)
      Object.assign(this.#tokens, this.generateTheme(this.brandColor));
    if (changed.has('columnStyle'))
      for (const [k, v] of Object.entries(this.columnStyle ?? {}))
        this.#tokens[`--war-cascading-column-${k}`] = v;
    if (changed.has('stateStyles'))
      for (const [k, v] of Object.entries(this.stateStyles ?? {}))
        this.#tokens[`--war-cascading-option-${k}`] = v;
  }

  protected override updated(changed: PropertyValues): void {
    this.#renders += 1;
    if (this.metricsMarks) performance.mark?.('war-cascading-render');
    if (
      changed.has('value') ||
      changed.has('required') ||
      changed.has('name') ||
      changed.has('validators') ||
      changed.has('multiple')
    )
      this.#syncForm();
    if (this.open) this.#place();
    const target = this.renderRoot.querySelector<HTMLElement>(
      '[data-active="true"]',
    );
    if (target && this.open && this.scrollToActive)
      target.scrollIntoView?.({
        block: 'nearest',
        behavior: this.motion === 'reduce' ? 'auto' : this.scrollBehavior,
      });
    if (this.focusModel === 'roving' && this.open && target && !this.showSearch)
      target.focus?.();
    if (this.#running === 0 && this.#loading.size === 0)
      for (const done of this.#idle.splice(0)) done();
    const style = this.style;
    for (const [name, value] of Object.entries(this.#tokens))
      style.setProperty(name, value);
  }

  override disconnectedCallback(): void {
    clearTimeout(this.#hover);
    clearTimeout(this.#searchTimer);
    super.disconnectedCallback();
  }

  // ---- value ---------------------------------------------------------

  #syncFromValue(): void {
    const keys = new Set<string>();
    const pending: unknown[] = [];
    const values = this.multiple
      ? Array.isArray(this.value)
        ? (this.value as unknown[])
        : []
      : this.value === undefined || this.value === null
        ? []
        : [this.value];
    for (const item of values) {
      const node = cascadingSelectParseOne(
        this.#tree.roots,
        item,
        this.valueMode,
        this.separator,
      );
      if (node) keys.add(node.key);
      else pending.push(item);
    }
    this.#checked = keys;
    this.#pendingValue = pending.length > 0 ? pending : undefined;
    if (pending.length > 0 && this.resolveValue)
      void this.#resolvePending(pending);
    else if (pending.length > 0 && this.#tree.size > 0)
      this.emit('invalidvalue', { values: pending });
  }

  async #resolvePending(pending: unknown[]): Promise<void> {
    for (const item of pending) {
      try {
        const path = await this.resolveValue!(item);
        const node = await this.expandTo(path, false);
        if (node) {
          this.#checked.add(node.key);
          this.emit('valueresolved', { value: item, path });
        }
      } catch (error) {
        this.emit('loaderror', { node: undefined, error });
      }
    }
    this.requestUpdate();
  }

  /** The value in the configured format. */
  #currentValue(): unknown {
    const nodes = this.selectedNodes;
    const fmt = (n: CascadingNode) =>
      cascadingSelectFormat(n, this.valueMode, this.separator);
    if (this.multiple) return nodes.map(fmt);
    return nodes[0] ? fmt(nodes[0]) : null;
  }

  setValue(
    value: unknown,
    source: CascadingChangeDetail['source'] = 'api',
  ): void {
    this.value = value;
    this.#syncFromValue();
    this.#dirty = true;
    this.#afterChange(source, false);
  }

  #commit(
    next: Set<string>,
    source: CascadingChangeDetail['source'] = 'user',
  ): void {
    const previous = this.#checked;
    this.#checked = next;
    const value = this.#currentValue();
    const nodes = this.selectedNodes;
    if (this.controlled && source === 'user') this.#checked = previous;
    else this.value = value;
    this.#dirty = true;
    this.#afterChange(source, true, value, nodes);
  }

  #afterChange(
    source: CascadingChangeDetail['source'],
    emit: boolean,
    value: unknown = this.value,
    nodes: CascadingNode[] = this.selectedNodes,
  ): void {
    if (emit)
      this.emit('change', {
        value,
        paths: nodes.map((n) => cascadingSelectPath(n).map((p) => p.value)),
        labels: nodes.map((n) => cascadingSelectPath(n).map((p) => p.label)),
        source,
      } satisfies CascadingChangeDetail);
    this.#syncForm();
    if (nodes[0] && source === 'user')
      this.#say(
        cascadingSelectFormatMessage(
          this.msgs.selected,
          { path: cascadingSelectPathText(nodes[0], this.spokenSeparator) },
          this.#lang(),
        ),
      );
    this.requestUpdate();
  }

  clear(): void {
    this.#query = '';
    this.#commit(new Set(), 'clear');
    this.value = this.multiple ? [] : null;
  }

  reset(): void {
    this.value =
      this.defaultValue === undefined
        ? this.multiple
          ? []
          : null
        : this.defaultValue;
    this.#syncFromValue();
    this.#dirty = false;
    this.#afterChange('reset', true);
  }

  formResetCallback(): void {
    this.reset();
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') {
      try {
        this.setValue(JSON.parse(state) as unknown);
      } catch {
        /* ignore */
      }
    }
  }

  /** Text posted for one selected node. */
  serialize: ((node: CascadingNode) => string) | undefined;

  #serialize(node: CascadingNode): string {
    if (this.serialize) return this.serialize(node);
    const v = cascadingSelectFormat(node, this.valueMode, this.separator);
    return typeof v === 'string' ? v : JSON.stringify(v);
  }

  #syncForm(): void {
    const nodes = this.selectedNodes;
    const internals = this.internals;
    if (internals?.setFormValue && this.name) {
      if (this.multiple) {
        const data = new FormData();
        for (const n of nodes) data.append(this.name, this.#serialize(n));
        internals.setFormValue(data, JSON.stringify(this.value));
      } else
        internals.setFormValue(
          nodes[0] ? this.#serialize(nodes[0]) : '',
          JSON.stringify(this.value),
        );
    }
    let message: string | null = null;
    if (this.required && nodes.length === 0) message = this.msgs.required;
    for (const validator of this.validators ?? []) {
      const result = validator(this.value);
      if (!message && result) message = result;
    }
    const valid = message === null;
    this.#message = message ?? '';
    if (internals?.setValidity) {
      if (valid) internals.setValidity({});
      else
        internals.setValidity(
          nodes.length === 0 && this.required
            ? { valueMissing: true }
            : { customError: true },
          message ?? '',
        );
    }
    if (valid !== this.#valid) {
      this.#valid = valid;
      this.emit('validitychange', { valid, message });
    }
  }

  checkValidity(): boolean {
    this.#syncForm();
    return this.#valid;
  }

  reportValidity(): boolean {
    this.#touched = true;
    this.requestUpdate();
    this.#syncForm();
    return this.internals?.reportValidity
      ? this.internals.reportValidity()
      : this.#valid;
  }

  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }

  // ---- open / close --------------------------------------------------

  #afterOpenChange(previous: boolean | undefined): void {
    if (previous === undefined) return;
    this.emit('openchange', { open: this.open });
    if (this.open) {
      const selected = this.selectedNodes[0];
      if (selected) {
        this.#path = cascadingSelectPath(selected)
          .slice(0, -1)
          .concat(selected.children.length ? [selected] : []);
        this.#active = selected;
      } else {
        this.#path = [];
        this.#active =
          this.#tree.roots.find((n) => !n.disabled) ?? this.#tree.roots[0];
      }
      this.#say(this.#levelText(this.#columns().length));
      if (this.mode === 'stepped') this.#path = [];
      void this.updateComplete.then(() => {
        if (this.focusOnOpen === 'search' || this.showSearch)
          this.renderRoot.querySelector<HTMLElement>('.search')?.focus();
      });
    } else {
      if (!this.keepSearch) this.#setQuery('');
      if (this.returnFocus)
        this.renderRoot.querySelector<HTMLElement>('.field')?.focus();
    }
  }

  show(): void {
    if (this.disabled || this.readOnly) return;
    this.open = true;
  }
  hide(): void {
    if (!this.inline) this.open = false;
  }
  toggle(): void {
    if (this.open) this.hide();
    else this.show();
  }
  override focus(): void {
    this.renderRoot.querySelector<HTMLElement>('.field')?.focus();
  }

  #place(): void {
    const popup = this.renderRoot.querySelector<HTMLElement>('.popup');
    if (!popup || this.inline) return;
    const [v, a] = this.placement.split('-');
    let vertical = v === 'top' ? 'top' : 'bottom';
    if (this.flip) {
      const host = this.getBoundingClientRect();
      const need = popup.getBoundingClientRect().height + this.offset;
      const room = this.ownerDocument.defaultView?.innerHeight ?? 0;
      const below = room - host.bottom;
      const above = host.top;
      if (vertical === 'bottom' && below < need && above > below)
        vertical = 'top';
      else if (vertical === 'top' && above < need && below > above)
        vertical = 'bottom';
    }
    const align = a === 'end' ? 'end' : 'start';
    if (vertical !== this.#vertical || align !== this.#align) {
      this.#vertical = vertical;
      this.#align = align;
      this.requestUpdate();
    }
  }

  // ---- columns & selection -------------------------------------------

  #columns(): CascadingNode[][] {
    const cols: CascadingNode[][] = [this.#tree.roots];
    for (const node of this.#path)
      if (
        node.children.length > 0 ||
        this.#loading.has(node.key) ||
        this.#errors.has(node.key)
      )
        cols.push(node.children);
    return cols;
  }

  #isChoosable(node: CascadingNode): boolean {
    if (node.disabled || !node.selectable) return false;
    if (this.multiple) return true;
    return (
      this.changeOnSelect ||
      this.selectableLevels !== undefined ||
      (node.children.length === 0 && !node.lazy)
    );
  }

  #hasChildren(node: CascadingNode): boolean {
    return node.children.length > 0 || node.lazy;
  }

  async expand(node: CascadingNode, userInitiated = true): Promise<void> {
    if (node.disabled && !this.expandDisabled) return;
    this.#path = cascadingSelectPath(node);
    if (!this.#hasChildren(node)) this.#path = this.#path.slice(0, -1);
    this.#active = node;
    if (userInitiated)
      this.emit('expand', {
        path: cascadingSelectPath(node).map((n) => n.value),
        node,
        level: node.level,
      });
    if (
      node.lazy ||
      (node.children.length === 0 &&
        this.loadData &&
        node.raw['isLeaf'] === false)
    )
      await this.#load(node);
    this.#say(this.#levelText(this.#columns().length));
    this.requestUpdate();
  }

  #levelText(count: number): string {
    const last = this.#columns()[count - 1] ?? [];
    return cascadingSelectFormatMessage(
      this.msgs.level,
      { level: count, count: last.length },
      this.#lang(),
    );
  }

  select(node: CascadingNode): void {
    if (node.disabled || this.disabled || this.readOnly) return;
    if (this.multiple) {
      const turningOn =
        cascadingSelectCheckState(node, this.#checked, this.#strict) !==
        'checked';
      const next = cascadingSelectToggle(this.#checked, node, this.#strict);
      const count = cascadingSelectResult(
        this.#tree.roots,
        next,
        this.#strict,
        this.checkStrategy,
      ).length;
      if (
        turningOn &&
        this.maxSelected !== undefined &&
        count > this.maxSelected
      ) {
        this.emit('limitreached', { max: this.maxSelected });
        this.#say(
          cascadingSelectFormatMessage(
            this.msgs.limit,
            { max: this.maxSelected },
            this.#lang(),
          ),
        );
        return;
      }
      this.#commit(next);
      return;
    }
    if (!this.#isChoosable(node)) {
      void this.expand(node);
      return;
    }
    this.#rememberRecent(node);
    this.#commit(new Set([node.key]));
    if (this.closeOnSelect) this.hide();
    if (this.resetOnChange) this.#path = [];
  }

  #rememberRecent(node: CascadingNode): void {
    this.#recent = [
      node.key,
      ...this.#recent.filter((k) => k !== node.key),
    ].slice(0, 5);
  }

  get recent(): CascadingNode[] {
    return this.#recent
      .map((k) => this.#tree.nodes.get(k))
      .filter((n): n is CascadingNode => Boolean(n));
  }
  clearRecent(): void {
    this.#recent = [];
    this.requestUpdate();
  }

  selectBranch(path: readonly unknown[]): void {
    const node = cascadingSelectFindByPath(this.#tree.roots, path);
    if (!node) return;
    const leaves = cascadingSelectLeaves(node).filter((n) => !n.disabled);
    this.#commit(new Set([...this.#checked, ...leaves.map((n) => n.key)]));
  }
  selectAll(): void {
    const keys = new Set<string>();
    cascadingSelectWalk(this.#tree.roots, (n) => {
      if (!n.disabled && n.children.length === 0) keys.add(n.key);
    });
    this.#commit(keys);
  }

  async expandTo(
    path: readonly unknown[],
    emit = true,
  ): Promise<CascadingNode | undefined> {
    let node: CascadingNode | undefined;
    let level = this.#tree.roots;
    for (const value of path) {
      node = level.find((n) => String(n.value) === String(value));
      if (!node) return undefined;
      if (node.lazy) await this.#load(node);
      level = node.children;
    }
    if (node) await this.expand(node, emit);
    return node;
  }

  scrollToOption(path: readonly unknown[]): void {
    const node = cascadingSelectFindByPath(this.#tree.roots, path);
    if (!node) return;
    this.#active = node;
    this.#path = cascadingSelectPath(node).slice(0, -1);
    this.requestUpdate();
  }

  setOptions(options: readonly unknown[]): void {
    this.options = options;
  }

  // ---- async loading ---------------------------------------------------

  async #load(
    node: CascadingNode,
    force = false,
    append = false,
  ): Promise<void> {
    if (!this.loadData || this.#loading.has(node.key)) return;
    const at = this.#loaded.get(node.key);
    const fresh =
      at !== undefined &&
      (this.cacheTtl <= 0 || Date.now() - at < this.cacheTtl);
    if (fresh && this.cache && !force && node.children.length > 0) return;
    this.#loading.add(node.key);
    this.#errors.delete(node.key);
    this.#say(this.msgs.loading);
    this.requestUpdate();
    const controller = new AbortController();
    this.#controllers.add(controller);
    try {
      const offset = append ? node.children.length : 0;
      const result = await this.#schedule(() =>
        Promise.resolve(
          this.loadData!(node, controller.signal, {
            offset,
            limit: this.pageSize,
          }),
        ),
      );
      if (controller.signal.aborted || this.#disposed) return;
      const raw = Array.isArray(result)
        ? (result as readonly unknown[])
        : (result as { items: readonly unknown[] }).items;
      const total = Array.isArray(result)
        ? undefined
        : (result as { total?: number }).total;
      if (total !== undefined) this.#totals.set(node.key, total);
      const previous = append ? node.children : [];
      const config = this.#config;
      cascadingSelectBuildTree(
        raw,
        {
          ...config,
          idField: undefined as unknown as string,
          parentField: undefined as unknown as string,
        },
        { parent: node, nodes: this.#tree.nodes },
      );
      node.children = [...previous, ...node.children];
      node.lazy = false;
      node.leaf = node.children.length === 0;
      this.#loaded.set(node.key, Date.now());
      this.#index = undefined;
      this.#syncFromValue();
      this.#say(
        cascadingSelectFormatMessage(
          this.msgs.loaded,
          { count: node.children.length },
          this.#lang(),
        ),
      );
    } catch (error) {
      if (!controller.signal.aborted) {
        this.#errors.set(node.key, error);
        this.emit('loaderror', { node, error });
      }
    } finally {
      this.#controllers.delete(controller);
      this.#loading.delete(node.key);
      this.requestUpdate();
    }
  }

  #schedule<T>(job: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const run = () => {
        this.#running += 1;
        job()
          .then(resolve, reject)
          .finally(() => {
            this.#running -= 1;
            this.#queue.shift()?.();
            if (this.#running === 0 && this.#loading.size === 0)
              for (const done of this.#idle.splice(0)) done();
          });
      };
      if (this.#running < Math.max(1, this.maxConcurrent)) run();
      else this.#queue.push(run);
    });
  }

  loadMore(path?: readonly unknown[]): void {
    const node = path
      ? cascadingSelectFindByPath(this.#tree.roots, path)
      : this.#path.at(-1);
    if (node) void this.#load(node, true, true);
  }

  retry(): void {
    for (const key of [...this.#errors.keys()]) {
      const node = this.#tree.nodes.get(key);
      if (node) void this.#load(node, true);
    }
  }
  reload(path?: readonly unknown[]): void {
    const node = path
      ? cascadingSelectFindByPath(this.#tree.roots, path)
      : this.#path.at(-1);
    if (node) void this.#load(node, true);
  }
  invalidate(path?: readonly unknown[]): void {
    if (!path) return this.clearCache();
    const node = cascadingSelectFindByPath(this.#tree.roots, path);
    if (!node) return;
    this.#loaded.delete(node.key);
    node.children = [];
    node.lazy = true;
    this.requestUpdate();
  }
  clearCache(): void {
    this.#loaded.clear();
  }
  cancelPending(): void {
    this.#abortAll();
    this.#queue = [];
  }
  #abortAll(): void {
    for (const c of this.#controllers) c.abort();
    this.#controllers.clear();
    this.#loading.clear();
    clearTimeout(this.#searchTimer);
  }
  whenIdle(): Promise<void> {
    return new Promise((resolve) => {
      if (
        this.#running === 0 &&
        this.#loading.size === 0 &&
        !this.#remoteLoading
      )
        resolve();
      else this.#idle.push(resolve);
    });
  }
  dispose(): void {
    this.#abortAll();
    this.#tree = { roots: [], nodes: new Map(), problems: [], size: 0 };
    this.#loaded.clear();
    this.#index = undefined;
    this.#disposed = true;
  }
  memoryStats(): { nodes: number; cached: number; controllers: number } {
    return {
      nodes: this.#tree.nodes.size,
      cached: this.#loaded.size,
      controllers: this.#controllers.size,
    };
  }
  nodeStats(): { built: number; loaded: number } {
    return { built: this.#tree.nodes.size, loaded: this.#loaded.size };
  }
  /** Values of a node's path, cached per node. */
  pathValues(node: CascadingNode): unknown[] {
    let found = this.#pathCache.get(node.key);
    if (!found) {
      found = cascadingSelectPath(node).map((n) => n.value);
      this.#pathCache.set(node.key, found);
    }
    return found;
  }
  get pathCacheSize(): number {
    return this.#pathCache.size;
  }
  clearPathCache(): void {
    this.#pathCache.clear();
  }

  /** Searches in time slices so the page stays responsive; can be cancelled. */
  async searchAsync(
    text: string,
    options: { onProgress?: (done: number, total: number) => void } = {},
  ): Promise<CascadingNode[]> {
    this.#searchRun?.abort();
    const run = new AbortController();
    this.#searchRun = run;
    const all: CascadingNode[] = [];
    cascadingSelectWalk(this.#tree.roots, (n) => all.push(n));
    const found: CascadingNode[] = [];
    const size = 500;
    for (let at = 0; at < all.length; at += size) {
      if (run.signal.aborted) return [];
      for (const node of all.slice(at, at + size))
        if (cascadingSelectMatches(node, text, this.#searchOptions))
          found.push(node);
      options.onProgress?.(Math.min(at + size, all.length), all.length);
      await new Promise((resolve) => setTimeout(resolve));
    }
    return found;
  }
  cancel(): void {
    this.#searchRun?.abort();
  }

  getMetrics(): { renders: number; nodes: number; indexMs: number } {
    return {
      renders: this.#renders,
      nodes: this.#tree.size,
      indexMs: this.#indexStats.ms,
    };
  }
  get renderStats(): { renders: number; lastMs: number } {
    return { renders: this.#renders, lastMs: this.#renderMs };
  }
  async loadModule(name: string): Promise<void> {
    this.#modules.add(name);
    await Promise.resolve();
    this.emit('moduleloaded', { name });
  }

  // ---- search ------------------------------------------------------

  get #searchOptions(): CascadingSearchOptions {
    return {
      ...(this.searchFields ? { fields: this.searchFields } : {}),
      leavesOnly: this.searchLeavesOnly,
      ignoreCase: this.ignoreCase,
      ignoreAccents: this.ignoreAccents,
      ...(this.filter ? { filter: this.filter } : {}),
      fuzzy: this.fuzzy,
      ...(this.resultLimit !== undefined ? { limit: this.resultLimit } : {}),
      sort: this.sortResults,
      locale: this.searchLocale ?? this.#lang(),
      ...(this.searchNormalize ? { normalize: this.searchNormalize } : {}),
    };
  }

  buildIndex(): number {
    const start = performance.now();
    const options = this.#searchOptions;
    this.#index = [];
    cascadingSelectWalk(this.#tree.roots, (node) =>
      this.#index!.push({
        node,
        hay: cascadingSelectNormalize(
          [node.label, ...node.keywords].join('\u0000'),
          options,
        ),
      }),
    );
    this.#indexStats = {
      entries: this.#index.length,
      ms: performance.now() - start,
    };
    return this.#index.length;
  }
  get indexStats(): { entries: number; ms: number } {
    return this.#indexStats;
  }

  #results(): { node: CascadingNode; path: CascadingNode[] }[] {
    if (!this.#query.trim()) return [];
    if (this.#remote)
      return this.#remote.map((node) => ({
        node,
        path: cascadingSelectPath(node),
      }));
    const options = this.#searchOptions;
    if (
      this.#index &&
      !this.filter &&
      !this.fuzzy &&
      !this.searchFields &&
      !this.searchLeavesOnly &&
      !this.sortResults
    ) {
      const needle = cascadingSelectNormalize(this.#query.trim(), options);
      const out = this.#index
        .filter((entry) => entry.hay.includes(needle))
        .map((entry) => ({
          node: entry.node,
          path: cascadingSelectPath(entry.node),
        }));
      return this.resultLimit === undefined
        ? out
        : out.slice(0, this.resultLimit);
    }
    return cascadingSelectSearch(this.#tree.roots, this.#query, options);
  }

  search(text: string): void {
    this.#setQuery(text);
  }

  #setQuery(text: string): void {
    if (text === this.#query) return;
    this.#query = text;
    this.#remote = undefined;
    this.emit('searchtext', { text });
    const first = this.#results()[0];
    this.#active = first?.node;
    if (this.remoteSearch && text.trim()) {
      clearTimeout(this.#searchTimer);
      this.#searchTimer = setTimeout(
        () => void this.#runRemote(text),
        this.searchDelay,
      );
    }
    if (text.trim())
      this.#say(
        cascadingSelectFormatMessage(
          this.msgs.results,
          { count: this.#results().length },
          this.#lang(),
        ),
      );
    this.requestUpdate();
  }

  async #runRemote(text: string): Promise<void> {
    this.emit('searchrequest', { text });
    for (const c of this.#controllers) c.abort();
    const controller = new AbortController();
    this.#controllers.add(controller);
    this.#remoteLoading = true;
    this.requestUpdate();
    try {
      const raw = await Promise.resolve(
        this.remoteSearch!(text, controller.signal),
      );
      if (controller.signal.aborted || text !== this.#query) return;
      const found = cascadingSelectBuildTree(raw, this.#config);
      const leaves: CascadingNode[] = [];
      cascadingSelectWalk(found.roots, (n) => {
        if (n.children.length === 0) leaves.push(n);
      });
      this.#remote = leaves;
      this.#active = leaves[0];
    } catch (error) {
      if (!controller.signal.aborted)
        this.emit('loaderror', { node: undefined, error });
    } finally {
      this.#controllers.delete(controller);
      this.#remoteLoading = false;
      this.requestUpdate();
    }
  }

  #chooseResult(node: CascadingNode): void {
    if (this.#remote) {
      // merge the remote path into the main tree so the value resolves
      let level = this.#tree.roots;
      let parent: CascadingNode | null = null;
      for (const step of cascadingSelectPath(node)) {
        let existing = level.find(
          (n) => String(n.value) === String(step.value),
        );
        if (!existing) {
          existing = { ...step, parent, children: [] };
          level.push(existing);
          this.#tree.nodes.set(existing.key, existing);
        }
        parent = existing;
        level = existing.children;
      }
      node = parent!;
      this.#remote = undefined;
    }
    if (this.multiple) {
      this.select(node);
      if (!this.keepSearch) this.#setQuery('');
      return;
    }
    this.#path = cascadingSelectPath(node).slice(0, -1);
    this.#commit(new Set([node.key]));
    this.#rememberRecent(node);
    this.#setQuery('');
    if (this.closeOnSelect) this.hide();
  }

  #selectAllMatches(): void {
    const next = new Set(this.#checked);
    for (const { node } of this.#results())
      if (!node.disabled)
        cascadingSelectToggle(next, node, this.#strict, true).forEach((k) =>
          next.add(k),
        );
    this.#commit(next);
  }

  // ---- keyboard -------------------------------------------------------

  get #keys(): Record<string, string> {
    return { ...DEFAULT_KEYMAP, ...this.keymap };
  }
  keymapHelp(): { action: string; key: string }[] {
    return Object.entries(this.#keys).map(([action, key]) => ({
      action,
      key: key === ' ' ? 'Space' : key,
    }));
  }
  #rtl(): boolean {
    return (this.dir || this.direction) === 'rtl';
  }

  #onKeydown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    const keys = this.#keys;
    const seen = new Map<string, string>();
    for (const [action, key] of Object.entries(keys)) {
      const other = seen.get(key);
      if (other) this.emit('keyconflict', { key, actions: [other, action] });
      seen.set(key, action);
    }
    const key = event.key;
    const is = (action: string) => keys[action] === key;
    if (!this.open) {
      if (
        is('next') ||
        is('previous') ||
        is('select') ||
        is('toggle') ||
        key === 'ArrowDown'
      ) {
        event.preventDefault();
        this.show();
      }
      return;
    }
    if (is('close')) {
      event.preventDefault();
      if (this.#query) this.#setQuery('');
      else if (this.escapeBehavior === 'back' && this.#path.length > 0)
        this.#goBack();
      else this.hide();
      return;
    }
    if (key === 'Tab') {
      this.hide();
      return;
    }
    if (this.#query.trim()) return this.#onResultKey(event);
    const columns = this.#columns();
    const active = this.#active ?? this.#tree.roots[0];
    if (!active) return;
    const siblings = (active.parent?.children ?? this.#tree.roots).filter(
      (n) => !n.disabled || true,
    );
    const at = siblings.indexOf(active);
    const move = (to: number) => {
      event.preventDefault();
      const target = siblings[Math.max(0, Math.min(siblings.length - 1, to))];
      if (target) this.#focusNode(target);
    };
    const forward = this.#rtl() ? 'ArrowLeft' : 'ArrowRight';
    const backward = this.#rtl() ? 'ArrowRight' : 'ArrowLeft';
    const mapped = (action: string, fallbackKey: string) =>
      keys[action] !== DEFAULT_KEYMAP[action]
        ? is(action)
        : key === fallbackKey;
    if (is('next')) return move(at + 1);
    if (is('previous')) return move(at - 1);
    if (is('first')) return move(0);
    if (is('last')) return move(siblings.length - 1);
    if (is('pageDown')) return move(at + this.pageSize);
    if (is('pageUp')) return move(at - this.pageSize);
    if (mapped('expand', forward)) {
      event.preventDefault();
      if (this.#hasChildren(active)) {
        void this.expand(active).then(() => {
          const first =
            active.children.find((n) => !n.disabled) ?? active.children[0];
          if (first) this.#focusNode(first);
        });
      }
      return;
    }
    if (mapped('collapse', backward)) {
      event.preventDefault();
      this.#goBack();
      return;
    }
    if (is('select') || is('toggle')) {
      event.preventDefault();
      if (is('toggle') && this.#query) return;
      if (
        is('select') &&
        this.enterBehavior === 'expand' &&
        this.#hasChildren(active)
      )
        void this.expand(active);
      else this.select(active);
      return;
    }
    if (
      this.typeAhead &&
      key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !this.showSearch
    ) {
      const now = Date.now();
      this.#typed =
        now - this.#typedAt > this.typeAheadDelay ? key : this.#typed + key;
      this.#typedAt = now;
      const norm = (s: string) => s.toLocaleLowerCase(this.#lang());
      const hit = siblings.find(
        (n) => norm(n.label).startsWith(norm(this.#typed)) && !n.disabled,
      );
      if (hit) this.#focusNode(hit);
    }
    void columns;
  };

  #onResultKey(event: KeyboardEvent): void {
    const results = this.#results();
    const at = results.findIndex((r) => r.node === this.#active);
    const to = (i: number) => {
      event.preventDefault();
      const r = results[Math.max(0, Math.min(results.length - 1, i))];
      if (r) this.#active = r.node;
      this.requestUpdate();
    };
    if (event.key === 'ArrowDown') return to(at + 1);
    if (event.key === 'ArrowUp') return to(at - 1);
    if (event.key === 'Home') return to(0);
    if (event.key === 'End') return to(results.length - 1);
    if (event.key === 'Enter') {
      event.preventDefault();
      if (this.multiple && this.selectAllMatches && event.shiftKey)
        this.#selectAllMatches();
      else if (this.#active) this.#chooseResult(this.#active);
    }
  }

  #goBack(): void {
    const last = this.#path.at(-1);
    if (!last) return;
    this.#path = this.#path.slice(0, -1);
    this.#active = last;
    this.requestUpdate();
  }

  #focusNode(node: CascadingNode): void {
    this.#active = node;
    // keep the path in step with the active column
    this.#path = cascadingSelectPath(node).slice(0, -1);
    if (this.expandTrigger === 'hover' && this.#hasChildren(node))
      void this.expand(node, false);
    this.requestUpdate();
  }

  // ---- announcements ---------------------------------------------------

  #say(text: string): void {
    if (!this.announce) return;
    if (this.numberingSystem)
      text = text.replace(/\d/g, (d) =>
        new Intl.NumberFormat(this.#lang(), {
          numberingSystem: this.numberingSystem,
        }).format(Number(d)),
      );
    this.#live = text === this.#announced ? `${text} ` : text;
    this.#announced = text;
  }

  // ---- theme -----------------------------------------------------------

  /** Builds a token set from one seed colour using runtime colour mixing. */
  generateTheme(seed: string): Record<string, string> {
    return {
      '--war-cascading-accent': seed,
      '--war-cascading-border': `color-mix(in srgb, ${seed} 35%, var(--war-color-border))`,
      '--war-cascading-option-active': `color-mix(in srgb, ${seed} 22%, var(--war-color-surface))`,
      '--war-cascading-option-selected': `color-mix(in srgb, ${seed} 12%, var(--war-color-surface))`,
    };
  }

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

  setTheme(theme: string): void {
    const previous = this.theme;
    this.theme = theme;
    this.emit('themechange', { theme, previous });
  }
  getToken(name: string): string {
    const own = this.#tokens[name];
    if (own !== undefined) return own;
    return (
      this.ownerDocument.defaultView
        ?.getComputedStyle(this)
        .getPropertyValue(name)
        .trim() ?? ''
    );
  }
  setToken(name: string, value: string): void {
    this.#tokens[name] = value;
    this.style.setProperty(name, value);
  }
  exportTheme(): string {
    return JSON.stringify({
      themeVersion: 1,
      theme: this.theme,
      tokens: this.#tokens,
    });
  }
  importTheme(json: string): void {
    const data = JSON.parse(json) as {
      themeVersion?: number;
      theme?: string;
      tokens?: Record<string, string>;
    };
    if (data.themeVersion !== 1) throw new Error('Unsupported theme version');
    if (data.theme) this.theme = data.theme;
    for (const [name, value] of Object.entries(data.tokens ?? {}))
      this.setToken(name, value);
  }
  setMessages(messages: CascadingMessageOverrides): void {
    this.messages = { ...this.messages, ...messages };
  }
  setLocale(locale: string): void {
    const previous = this.locale;
    this.locale = locale;
    this.emit('localechange', { locale, previous, value: this.value });
  }

  // ---- rendering ---------------------------------------------------------

  #fieldText(node: CascadingNode): string {
    const nodes = cascadingSelectPath(node);
    const labels = nodes.map((n, i) =>
      this.levelFormat ? this.levelFormat(n.label, i) : n.label,
    );
    if (this.displayMode === 'leaf') return labels.at(-1) ?? '';
    if (this.formatPath) return this.formatPath(labels);
    const separator =
      this.localeSeparators?.[this.#lang()] ??
      this.localeSeparators?.[this.#lang().split('-')[0] ?? ''] ??
      this.separator;
    return labels.join(separator === '/' ? ' / ' : ` ${separator} `);
  }

  #renderValue(): TemplateResult {
    const nodes = this.selectedNodes;
    const placeholder = this.placeholder ?? this.msgs.placeholder;
    if (nodes.length === 0)
      return html`<span class="value placeholder" part="placeholder"
        >${placeholder}</span
      >`;
    if (this.displayRender)
      return html`<span class="value" part="value"
        >${this.displayRender(
          cascadingSelectPath(nodes[0]!).map((n) => n.label),
          cascadingSelectPath(nodes[0]!),
        )}</span
      >`;
    if (!this.multiple || this.tagMode === 'text') {
      const node = nodes[0]!;
      const shown = this.showPath ? this.#fieldText(node) : node.label;
      const clamp = this.maxLines !== undefined;
      return html`<span
        class=${`value${clamp ? ' clamp' : ''}`}
        part="value"
        title=${this.truncate ? shown : nothing}
        >${node.icon ? html`<span aria-hidden="true">${node.icon} </span>` : nothing}${shown}</span
      >`;
    }
    const limit =
      this.maxTagCount === 'responsive'
        ? 3
        : typeof this.maxTagCount === 'string'
          ? Number(this.maxTagCount)
          : this.maxTagCount;
    const shown =
      limit !== undefined && !Number.isNaN(limit)
        ? nodes.slice(0, limit)
        : nodes;
    const hidden = nodes.length - shown.length;
    return html`<span class="tags" part="tags">
      ${shown.map(
        (n) =>
          html`<span class="tag" part="tag" data-key=${n.key}
            >${this.tagMode === 'leaf' ? n.label : this.#fieldText(n)}${
              this.disabled || this.readOnly
                ? nothing
                : html`<button
                    type="button"
                    aria-label=${cascadingSelectFormatMessage(this.msgs.removeTag, { label: n.label })}
                    @click=${(e: Event) => {
                      e.stopPropagation();
                      this.removeTag(n);
                    }}
                  >
                    ×
                  </button>`
            }</span
          >`,
      )}
      ${hidden > 0 ? html`<span class="tag overflow" part="overflow">${cascadingSelectFormatMessage(this.msgs.more, { count: hidden })}</span>` : nothing}
    </span>`;
  }

  removeTag(node: CascadingNode): void {
    this.#commit(
      cascadingSelectToggle(this.#checked, node, this.#strict, false),
    );
  }

  #renderLabel(node: CascadingNode): TemplateResult | string {
    if (this.optionTemplate) return this.optionTemplate(node);
    if (this.highlight && this.#query)
      return html`${cascadingSelectHighlight(node.label, this.#query, this.#searchOptions).map((s) => (s.match ? html`<mark>${s.text}</mark>` : s.text))}`;
    return node.label;
  }

  #optionId(node: CascadingNode): string {
    return `${this.#id}-${[...this.#tree.nodes.keys()].indexOf(node.key)}`;
  }

  #renderOption(
    node: CascadingNode,
    index: number,
    size: number,
    extra?: TemplateResult,
  ): TemplateResult {
    const selected = cascadingSelectCheckState(
      node,
      this.#checked,
      this.#strict,
    );
    const open = this.#path.includes(node);
    const hasKids = this.#hasChildren(node);
    const loading = this.#loading.has(node.key);
    const ariaChecked = this.multiple
      ? selected === 'indeterminate'
        ? 'mixed'
        : String(selected === 'checked')
      : undefined;
    return html`<li
      id=${this.#optionId(node)}
      class="option"
      part="option"
      role="treeitem"
      tabindex=${this.focusModel === 'roving' ? (this.#active === node ? '0' : '-1') : nothing}
      title=${node.title ?? nothing}
      aria-level=${node.level + 1}
      aria-posinset=${index + 1}
      aria-setsize=${size}
      aria-expanded=${hasKids ? String(open) : nothing}
      aria-selected=${this.multiple ? nothing : String(selected === 'checked')}
      aria-checked=${ariaChecked ?? nothing}
      aria-disabled=${node.disabled ? 'true' : nothing}
      aria-description=${node.disabledReason ?? nothing}
      data-active=${String(this.#active === node)}
      data-path=${String(open)}
      data-selected=${String(selected === 'checked')}
      data-level=${node.level}
      data-key=${node.key}
      data-testid=${this.testMode ? `cascading-option-${node.key}` : nothing}
      @click=${(e: Event) => this.#onOptionClick(node, e)}
      @mouseenter=${() => this.#onHover(node)}
    >
      ${this.multiple ? html`<input type="checkbox" tabindex="-1" aria-hidden="true" .checked=${selected === 'checked'} .indeterminate=${selected === 'indeterminate'} />` : nothing}
      ${node.icon ? html`<span class="icon" aria-hidden="true">${node.icon}</span>` : nothing}
      <span
        class="label"
        part="label"
        dir=${this.labelDir ?? (this.autoDetectDir ? 'auto' : nothing)}
        >${this.#renderLabel(node)}${node.description ? html`<span class="desc"> ${node.description}</span>` : nothing}</span
      >
      ${node.badge ? html`<span class="badge" part="badge">${node.badge}</span>` : nothing}
      ${extra ?? nothing}
      ${hasKids ? html`<span class="expand" part="arrow" aria-hidden="true">${loading ? this.loadingIcon : this.expandIcon}</span>` : nothing}
    </li>`;
  }

  #onOptionClick(node: CascadingNode, event?: Event): void {
    this.#active = node;
    if (node.disabled) {
      if (this.expandDisabled) void this.expand(node);
      return;
    }
    if (this.multiple) {
      const onBox = (event?.target as HTMLElement | null)?.tagName === 'INPUT';
      if (onBox || !this.#hasChildren(node)) this.select(node);
      else void this.expand(node);
      return;
    }
    if (this.#hasChildren(node)) {
      void this.expand(node);
      if (this.#isChoosable(node)) {
        this.#commit(new Set([node.key]));
        this.#rememberRecent(node);
      }
      return;
    }
    this.select(node);
  }

  #onHover(node: CascadingNode): void {
    if (
      this.prefetch &&
      node.lazy &&
      !this.#prefetched.has(node.key) &&
      this.#prefetched.size < this.prefetchLimit
    ) {
      clearTimeout(this.#prefetchTimer);
      this.#prefetchTimer = setTimeout(() => {
        this.#prefetched.add(node.key);
        void this.#load(node);
      }, this.prefetchDelay);
    }
    if (this.expandTrigger !== 'hover' || node.disabled) return;
    clearTimeout(this.#hover);
    this.#hover = setTimeout(() => {
      this.#active = node;
      if (this.#hasChildren(node)) void this.expand(node);
      else {
        this.#path = cascadingSelectPath(node).slice(0, -1);
        this.requestUpdate();
      }
    }, this.hoverDelay);
  }

  #renderColumn(
    nodes: CascadingNode[],
    level: number,
    parent?: CascadingNode,
  ): TemplateResult {
    const visible = nodes;
    const items: TemplateResult[] = [];
    const virtual = this.virtualize && visible.length > 40;
    const win = virtual
      ? cascadingSelectWindow(
          visible.length,
          this.rowHeight,
          this.overscan,
          this.#scroll.get(level) ?? 0,
          256,
        )
      : { start: 0, end: visible.length, before: 0, after: 0 };
    let previousGroup: string | undefined;
    visible.slice(win.start, win.end).forEach((node, i) => {
      if (node.group !== undefined && node.group !== previousGroup) {
        items.push(
          html`${previousGroup !== undefined ? html`<li class="separator" role="separator"></li>` : nothing}
            <li class="heading" role="presentation" part="heading">
              ${node.group}
            </li>`,
        );
      }
      previousGroup = node.group;
      items.push(this.#renderOption(node, win.start + i, visible.length));
    });
    const loading = parent ? this.#loading.has(parent.key) : false;
    const failed = parent ? this.#errors.get(parent.key) : undefined;
    return html`<ul
      class="column"
      part="column"
      role="group"
      data-level=${level}
      aria-label=${parent?.label ?? this.label}
      @scroll=${(e: Event) => virtual && (this.#scroll.set(level, (e.target as HTMLElement).scrollTop), this.requestUpdate())}
    >
      ${virtual ? html`<li role="presentation" style=${cssomStyle({ height: `${win.before}px` })}></li>` : nothing}
      ${items}
      ${virtual ? html`<li role="presentation" style=${cssomStyle({ height: `${win.after}px` })}></li>` : nothing}
      ${parent && !loading && (this.#totals.get(parent.key) ?? 0) > nodes.length ? html`<li class="message"><button type="button" class="more" @click=${() => this.loadMore()}>${this.msgs.loadMore}</button></li>` : nothing}
      ${loading ? html`<li class="message" role="status">${this.msgs.loading}…</li>` : nothing}
      ${
        failed !== undefined
          ? html`<li class="message error" role="alert">
              ${this.errorTemplate ? this.errorTemplate(failed) : this.msgs.loadError}
              <button type="button" @click=${() => this.retry()}>
                ${this.msgs.retry}
              </button>
            </li>`
          : nothing
      }
      ${!loading && failed === undefined && visible.length === 0 ? html`<li class="message">${this.emptyTemplate ? this.emptyTemplate() : this.msgs.empty}</li>` : nothing}
    </ul>`;
  }

  #renderAccordion(nodes: CascadingNode[]): TemplateResult {
    return html`<ul class="accordion" role="group">
      ${nodes.map((node, i) => html`${this.#renderOption(node, i, nodes.length)}${this.#path.includes(node) ? this.#renderAccordion(node.children) : nothing}`)}
    </ul>`;
  }

  #isCompact(): boolean {
    if (this.compactMode === 'always') return true;
    if (this.compactMode === 'never') return false;
    return (
      (this.ownerDocument.defaultView?.innerWidth ?? Infinity) < this.breakpoint
    );
  }

  #renderResults(): TemplateResult {
    const results = this.#results();
    if (this.#remoteLoading)
      return html`<div class="message" role="status">
        ${this.msgs.loading}…
      </div>`;
    if (results.length === 0)
      return html`<div class="message" role="status">
        ${this.noResultsText ?? this.msgs.noResults}
      </div>`;
    return html`<ul
      class="results"
      role="listbox"
      part="results"
      aria-label=${cascadingSelectFormatMessage(this.msgs.results, { count: results.length }, this.#lang())}
    >
      ${results.map(
        ({ node, path }, i) =>
          html`<li
            id=${this.#optionId(node)}
            class="option result"
            part="option result"
            role="option"
            aria-selected=${String(this.#checked.has(node.key))}
            aria-posinset=${i + 1}
            aria-setsize=${results.length}
            data-active=${String(this.#active === node)}
            @click=${() => this.#chooseResult(node)}
          >
            <span class="label"
              >${
                this.resultPath && path.length > 1
                  ? path
                      .slice(0, -1)
                      .map((p) => html`${p.label}${this.resultSeparator}`)
                  : nothing
              }${this.#renderLabel(node)}</span
            >
          </li>`,
      )}
    </ul>`;
  }

  #renderPopup(): TemplateResult | typeof nothing {
    if (!this.open && !this.inline) return nothing;
    const searching = this.#query.trim().length > 0;
    const columns = this.#columns();
    const compact = this.#isCompact();
    const visible = compact ? columns.slice(-1) : columns;
    const base = compact ? columns.length - 1 : 0;
    const activeId = this.#active ? this.#optionId(this.#active) : undefined;
    return html`<div
      id=${`${this.#id}-popup`}
      class="popup"
      part="popup"
      data-display=${this.display}
      data-vertical=${this.#vertical}
      data-align=${this.#align}
      data-compact=${String(compact)}
      style=${cssomStyle({ '--_offset': `${this.offset}px`, '--_col-width': this.columnWidth === 'auto' ? 'max-content' : this.columnWidth, '--_max-height': this.maxHeight ?? this.height })}
      @keydown=${this.#onKeydown}
    >
      ${
        this.pathHeader || compact
          ? html`<div class="header" part="path-header">
              ${compact && this.#path.length > 0 ? html`<button type="button" class="back" @click=${() => this.#goBack()}>‹ ${this.msgs.back}</button>` : nothing}
              ${this.#path.map(
                (n) =>
                  html`<button
                    type="button"
                    class="crumb"
                    @click=${() => {
                      this.#path = cascadingSelectPath(n);
                      this.emit('pathclick', { node: n });
                      this.requestUpdate();
                    }}
                  >
                    ${n.label}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${
        this.showSearch
          ? html`<input
              class="search"
              part="search"
              type="search"
              role="searchbox"
              aria-label=${this.msgs.search}
              placeholder=${this.msgs.search}
              aria-controls=${`${this.#id}-list`}
              aria-activedescendant=${activeId ?? nothing}
              .value=${this.#query}
              @input=${(e: Event) => this.#setQuery((e.target as HTMLInputElement).value)}
            />`
          : nothing
      }
      ${this.multiple && this.showSelectAll ? html`<button type="button" class="select-all" @click=${() => this.selectAll()}>${this.msgs.selectAll}</button>` : nothing}
      <div
        id=${`${this.#id}-list`}
        class="columns"
        part="columns"
        role="tree"
        aria-multiselectable=${this.multiple ? 'true' : nothing}
        aria-label=${this.label || this.msgs.placeholder}
      >
        ${
          searching
            ? this.#renderResults()
            : this.display === 'accordion'
              ? this.#renderAccordion(this.#tree.roots)
              : visible.map((nodes, i) =>
                  this.#renderColumn(
                    nodes,
                    base + i,
                    base + i > 0 ? this.#path[base + i - 1] : undefined,
                  ),
                )
        }
      </div>
      ${this.error !== undefined && this.error !== null ? html`<div class="message error" role="alert">${this.errorTemplate ? this.errorTemplate(this.error) : this.msgs.loadError}</div>` : nothing}
      ${this.#tree.roots.length === 0 && !searching ? html`<div class="message">${this.emptyTemplate ? this.emptyTemplate() : this.msgs.empty}</div>` : nothing}
    </div>`;
  }

  protected override render(): TemplateResult {
    const start = performance.now();
    const nodes = this.selectedNodes;
    const active =
      this.open && this.#active ? this.#optionId(this.#active) : undefined;
    const result = html`
      <div
        class="field"
        part="field"
        data-testid=${this.testMode ? 'cascading-field' : nothing}
        role="combobox"
        tabindex=${this.disabled ? '-1' : '0'}
        aria-haspopup="tree"
        aria-expanded=${String(this.open)}
        aria-controls=${`${this.#id}-popup`}
        aria-label=${this.label || nothing}
        aria-disabled=${this.disabled ? 'true' : nothing}
        aria-readonly=${this.readOnly ? 'true' : nothing}
        aria-required=${this.required ? 'true' : nothing}
        aria-describedby=${this.statusMessage || (this.#touched && !this.#valid) ? `${this.#id}-msg` : nothing}
        aria-invalid=${!this.#valid || this.status === 'error' ? 'true' : nothing}
        aria-activedescendant=${this.focusModel === 'descendant' ? (active ?? nothing) : nothing}
        data-value-text=${nodes.map((n) => cascadingSelectPathText(n, ', ')).join('; ')}
        @click=${() => !this.inline && this.toggle()}
        @keydown=${this.#onKeydown}
      >
        <slot name="prefix"></slot>
        ${this.#renderValue()}
        ${
          this.clearable && nodes.length > 0 && !this.disabled && !this.readOnly
            ? html`<button
                type="button"
                class="clear"
                part="clear"
                aria-label=${this.msgs.clear}
                @click=${(e: Event) => {
                  e.stopPropagation();
                  this.clear();
                }}
              >
                ×
              </button>`
            : nothing
        }
        <slot name="suffix"></slot>
        <span class="arrow" part="arrow" aria-hidden="true">▾</span>
      </div>
      ${
        this.#touched && !this.#valid
          ? html`<div
              class="status error"
              id=${`${this.#id}-msg`}
              part="status"
              role="alert"
            >
              ${this.#message}
            </div>`
          : this.statusMessage
            ? html`<div class="status" id=${`${this.#id}-msg`} part="status">
                ${this.statusMessage}
              </div>`
            : nothing
      }
      ${this.#renderPopup()}
      <div class="live" role="status" aria-live="polite" aria-atomic="true">
        ${this.#live}
      </div>
    `;
    this.#renderMs = performance.now() - start;
    return result;
  }
}

defineWarElement('cascading-select', WarCascadingSelect);

declare global {
  interface HTMLElementTagNameMap {
    'war-cascading-select': WarCascadingSelect;
  }
}
