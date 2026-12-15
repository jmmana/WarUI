import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { Messages, type MessageValues } from '@warlockcode/warui-core';
import {
  colorScale,
  createTheme,
  exportTokens,
  type BrandInput,
  type BrandTheme,
  type PaletteName,
} from '@warlockcode/warui-themes';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { defaultTrueConverter } from '../../base/converters.js';
import { pseudoLocalizeText } from '../../base/pseudo-localize.js';
import {
  buildThemeFallbackStyles,
  resolveTheme,
} from '../../base/theme-scope.js';
import {
  matchScore,
  moveValues,
  readText,
  splitMatch,
  toEntries,
  type WarListBoxAdapter,
  type WarListBoxEntry,
  type WarListBoxFilterMode,
  type WarListBoxInput,
  type WarListBoxItem,
  type WarListBoxMatchOptions,
} from './list-box-model.js';
import { listBoxStyles } from './list-box-styles.js';
import { en as listBoxEnglish } from '@warlockcode/warui-core/i18n/messages/list-box';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';

registerMessages('list-box', 'en', listBoxEnglish);

export type WarListBoxSource =
  'pointer' | 'keyboard' | 'api' | 'paste' | 'button';

export interface WarListBoxChangeDetail {
  value: string[];
  items: readonly WarListBoxItem[];
  source: WarListBoxSource;
}

export interface WarListBoxFacet {
  field: string;
  label: string;
}

export interface WarListBoxAction {
  id: string;
  label: string;
}

export type WarListBoxPreset =
  | ''
  | 'people'
  | 'settings'
  | 'files'
  | 'tags'
  | 'activity'
  | 'checklist'
  | 'commands'
  | 'swatches'
  | 'locales'
  | 'slots'
  | 'ranking'
  | 'diff';

export type WarListBoxPalette = PaletteName | '';
export type WarListBoxNumberFormat = Intl.NumberFormatOptions;
export type WarListBoxDateFormat = Intl.DateTimeFormatOptions;
export type WarListBoxItemTemplate = (
  item: WarListBoxItem,
  state: { selected: boolean; active: boolean },
) => TemplateResult | string;
export type WarListBoxFilter = (item: WarListBoxItem, query: string) => boolean;
export type WarListBoxRank = (item: WarListBoxItem, query: string) => number;
export type WarListBoxComparer = (
  a: WarListBoxItem,
  b: WarListBoxItem,
) => number;
export type WarListBoxLoader = (
  query: string,
) => Promise<readonly WarListBoxInput[]>;
export type WarListBoxRule = (
  value: readonly string[],
) => string | null | undefined;

export interface WarListBoxState {
  value: string[];
  query: string;
  active: string | null;
  expandedKeys: string[];
  collapsedGroups: string[];
  scrollTop: number;
}

const catalog = new Messages();
const sizeTargets = new Map<Element, () => void>();
let sizeObserver: ResizeObserver | undefined;
let clipboard = '';

interface Snapshot {
  items: readonly WarListBoxInput[];
  value: string[];
}

const listConverter = {
  fromAttribute: (raw: string | null): string[] =>
    raw
      ? raw
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean)
      : [],
};

/**
 * @tag war-list-box
 *
 * An always visible list of options with selection, search, reordering,
 * virtual scrolling and ready-made row patterns.
 *
 * @fires war-change - The selection changed.
 * @fires war-select - An option was selected or deselected.
 * @fires war-activate - An option was activated (Enter, click or double click).
 * @fires war-items-change - Items were added, removed, edited or moved.
 * @fires war-reorder - The order changed.
 * @fires war-transfer - Options moved or were copied to another list.
 * @fires war-search - The query changed.
 * @fires war-facet-change - A facet was toggled.
 * @fires war-action - A bulk action was chosen.
 * @fires war-run - A command was run.
 * @fires war-toggle - A settings or checklist row was toggled.
 * @fires war-open - A file or folder was opened.
 * @fires war-list-scroll - The list scrolled.
 * @fires war-invalid - Validation failed or a selection was blocked.
 * @fires war-announce - A screen reader message was queued.
 * @fires war-error - A loader or template threw.
 * @csspart base
 * @csspart label
 * @csspart search
 * @csspart list
 * @csspart option
 * @csspart group
 * @csspart summary
 * @slot empty - Content of the empty state.
 * @slot tooltip - Replaces the tooltip of the active option.
 */
export class WarListBox extends WarElement {
  static formAssociated = true;

  static override features = defineFeatures({
    size: {
      props: { size: 'md' },
      load: () => import('./features/size.js'),
    },
  });
  static override styles = [
    WarElement.styles as never,
    buildThemeFallbackStyles(),
    listBoxStyles,
  ];

  static override properties = {
    items: { type: Array },
    valueField: { attribute: 'value-field' },
    textField: { attribute: 'text-field' },
    value: { converter: listConverter },
    multiple: { type: Boolean, reflect: true },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    selectionRule: { attribute: false },
    checkboxes: { type: Boolean },
    selectAllControl: { type: Boolean, attribute: 'select-all' },
    rangeSelect: {
      attribute: 'range-select',
      converter: defaultTrueConverter,
    },
    keymap: { type: Object },
    wrap: { type: Boolean },
    typeahead: { converter: defaultTrueConverter },
    typeaheadDelay: { type: Number, attribute: 'typeahead-delay' },
    activateOn: { attribute: 'activate-on' },
    hoverActivates: { type: Boolean, attribute: 'hover-activates' },
    showSummary: { type: Boolean, attribute: 'summary' },
    summaryTemplate: { attribute: false },
    groupField: { attribute: 'group-field' },
    groupTemplate: { attribute: false },
    itemTemplate: { attribute: false },
    highlight: {},
    matchStyle: { attribute: 'match-style' },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabled: { type: Boolean, reflect: true },
    disabledReason: { attribute: 'disabled-reason' },
    loading: { type: Boolean },
    error: {},
    emptyContent: { attribute: 'empty-content' },
    density: { reflect: true },
    size: { reflect: true },
    indicator: {},
    previewTemplate: { attribute: false },
    searchable: { type: Boolean },
    placeholder: {},
    query: {},
    filterMode: { attribute: 'filter-mode' },
    searchFields: { type: Array, attribute: 'search-fields' },
    filter: { attribute: false },
    rank: { attribute: false },
    loadItems: { attribute: false },
    debounce: { type: Number },
    sortBy: { attribute: 'sort-by' },
    sortDirection: { attribute: 'sort-direction' },
    comparer: { attribute: false },
    showCount: { type: Boolean, attribute: 'show-count' },
    noResults: { attribute: 'no-results' },
    facets: { type: Array },
    pinned: { type: Array },
    recent: { type: Boolean },
    recentLimit: { type: Number, attribute: 'recent-limit' },
    searchGroups: { type: Boolean, attribute: 'search-groups' },
    ignoreAccents: {
      attribute: 'ignore-accents',
      converter: defaultTrueConverter,
    },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    searchHistory: { type: Boolean, attribute: 'search-history' },
    historyLimit: { type: Number, attribute: 'history-limit' },
    findMode: { type: Boolean, attribute: 'find-mode' },
    reorderable: { type: Boolean },
    dragHandle: { type: Boolean, attribute: 'drag-handle' },
    dragGroup: { attribute: 'drag-group' },
    dropRule: { attribute: false },
    copyOnDrop: { type: Boolean, attribute: 'copy-on-drop' },
    transferTo: { attribute: 'transfer-to' },
    editable: { type: Boolean },
    editOnDoubleClick: { type: Boolean, attribute: 'edit-on-double-click' },
    expandedKeys: { type: Array },
    cascade: { type: Boolean },
    pageSize: { type: Number, attribute: 'page-size' },
    totalCount: { type: Number, attribute: 'total-count' },
    loadMore: { attribute: false },
    clipboard: { type: Boolean },
    pasteFormat: { attribute: 'paste-format' },
    actions: { type: Array },
    height: {},
    visibleRows: { type: Number, attribute: 'visible-rows' },
    scrollToSelected: { type: Boolean, attribute: 'scroll-to-selected' },
    virtual: { type: Boolean },
    itemHeight: { type: Number, attribute: 'item-height' },
    buffer: { type: Number },
    name: {},
    required: { type: Boolean },
    invalid: { type: Boolean, reflect: true },
    validate: { attribute: false },
    controlled: { type: Boolean },
    label: {},
    hint: {},
    mobile: {},
    mode: { reflect: true },
    preset: { reflect: true },
    avatarField: { attribute: 'avatar-field' },
    colorField: { attribute: 'color-field' },
    creatable: { type: Boolean },
    timeZone: { attribute: 'time-zone' },
    locale: {},
    messages: { type: Object },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    abbreviate: { type: Boolean },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    bidi: {},
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    announce: { converter: defaultTrueConverter },
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { attribute: 'text-alternative' },
    changeSummary: { type: Boolean, attribute: 'change-summary' },
    showKeymap: { type: Boolean, attribute: 'show-keymap' },
    keyboardAlternatives: { type: Boolean, attribute: 'keyboard-alternatives' },
    showOnFocus: { type: Boolean, attribute: 'show-on-focus' },
    forcedColors: { attribute: 'forced-colors' },
    motion: {},
    touchTargets: { attribute: 'touch-targets' },
    theme: {},
    brand: {},
    palette: {},
    fontScale: { type: Number, attribute: 'font-scale' },
    nonce: {},
    adapter: { attribute: false },
    renderBudget: { type: Number, attribute: 'render-budget' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    loadFeature: { attribute: false },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    testid: { attribute: 'data-testid' },
    clock: { attribute: false },
  };

  declare items: readonly WarListBoxInput[];
  declare valueField: string;
  declare textField: string;
  declare value: string[];
  declare multiple: boolean;
  declare allowDeselect: boolean;
  declare maxSelected: number | null;
  declare minSelected: number;
  declare selectionRule: WarListBoxRule | null;
  declare checkboxes: boolean;
  declare selectAllControl: boolean;
  declare rangeSelect: boolean;
  declare keymap: Record<string, string> | null;
  declare wrap: boolean;
  declare typeahead: boolean;
  declare typeaheadDelay: number;
  declare activateOn: 'click' | 'dblclick';
  declare hoverActivates: boolean;
  declare showSummary: boolean;
  declare summaryTemplate:
    ((items: readonly WarListBoxItem[]) => string) | null;
  declare groupField: string;
  declare groupTemplate: ((name: string, count: number) => string) | null;
  declare itemTemplate: WarListBoxItemTemplate | null;
  declare highlight: string;
  declare matchStyle: 'mark' | 'bold' | 'underline';
  declare readOnly: boolean;
  declare disabled: boolean;
  declare disabledReason: string;
  declare loading: boolean;
  declare error: string;
  declare emptyContent: string;
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare size: 'sm' | 'md' | 'lg';
  declare indicator: 'check' | 'checkbox' | 'highlight';
  declare previewTemplate: WarListBoxItemTemplate | null;
  declare searchable: boolean;
  declare placeholder: string;
  declare query: string;
  declare filterMode: WarListBoxFilterMode;
  declare searchFields: readonly string[] | null;
  declare filter: WarListBoxFilter | null;
  declare rank: WarListBoxRank | null;
  declare loadItems: WarListBoxLoader | null;
  declare debounce: number;
  declare sortBy: string;
  declare sortDirection: 'asc' | 'desc';
  declare comparer: WarListBoxComparer | null;
  declare showCount: boolean;
  declare noResults: string;
  declare facets: readonly WarListBoxFacet[] | null;
  declare pinned: readonly string[] | null;
  declare recent: boolean;
  declare recentLimit: number;
  declare searchGroups: boolean;
  declare ignoreAccents: boolean;
  declare caseSensitive: boolean;
  declare searchHistory: boolean;
  declare historyLimit: number;
  declare findMode: boolean;
  declare reorderable: boolean;
  declare dragHandle: boolean;
  declare dragGroup: string;
  declare dropRule: ((item: WarListBoxItem) => boolean) | null;
  declare copyOnDrop: boolean;
  declare transferTo: string;
  declare editable: boolean;
  declare editOnDoubleClick: boolean;
  declare expandedKeys: readonly string[] | null;
  declare cascade: boolean;
  declare pageSize: number;
  declare totalCount: number | null;
  declare loadMore:
    ((offset: number) => Promise<readonly WarListBoxInput[]>) | null;
  declare clipboard: boolean;
  declare pasteFormat: 'text' | 'value';
  declare actions: readonly WarListBoxAction[] | null;
  declare height: string;
  declare visibleRows: number | null;
  declare scrollToSelected: boolean;
  declare virtual: boolean;
  declare itemHeight: number;
  declare buffer: number;
  declare name: string;
  declare required: boolean;
  declare invalid: boolean;
  declare validate: WarListBoxRule | null;
  declare controlled: boolean;
  declare label: string;
  declare hint: string;
  declare mobile: 'auto' | 'native' | 'list';
  declare mode: 'select' | 'navigate' | 'menu';
  declare preset: WarListBoxPreset;
  declare avatarField: string;
  declare colorField: string;
  declare creatable: boolean;
  declare timeZone: string;
  declare locale: string;
  declare messages: Record<string, string> | null;
  declare numberFormat: WarListBoxNumberFormat | null;
  declare dateFormat: WarListBoxDateFormat | null;
  declare calendar: string;
  declare numberingSystem: string;
  declare currency: string;
  declare unit: string;
  declare unitSystem: 'metric' | 'imperial';
  declare abbreviate: boolean;
  declare pseudoLocale: boolean;
  declare bidi: 'auto' | 'isolate' | 'off';
  declare writingMode: 'horizontal-tb' | 'vertical-rl';
  declare lineHeight: number | null;
  declare announce: boolean;
  declare announceLevel: 'off' | 'minimal' | 'normal' | 'verbose';
  declare textAlternative: 'sr-only' | 'visible' | 'hidden';
  declare changeSummary: boolean;
  declare showKeymap: boolean;
  declare keyboardAlternatives: boolean;
  declare showOnFocus: boolean;
  declare forcedColors: 'auto' | 'active';
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: 'auto' | 'comfortable' | 'large';
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare brand: string;
  declare palette: WarListBoxPalette;
  declare fontScale: number | null;
  declare nonce: string;
  declare adapter: WarListBoxAdapter<never> | null;
  declare renderBudget: number;
  declare lazyParts: boolean;
  declare loadFeature: (() => Promise<WarListBoxItemTemplate>) | null;
  declare resizeMode: 'auto' | 'none';
  declare minSize: number;
  declare testid: string | null;
  declare clock: (() => number) | null;

  /** Last 50 events of this element, for tests and debugging. */
  readonly eventLog: { type: string; at: number; detail: unknown }[] = [];

  private readonly internals =
    typeof this.attachInternals === 'function' ? this.attachInternals() : null;
  private readonly localize = new LocalizeController(this, catalog);
  private readonly live = new LiveRegionController(this);
  private readonly uid = `lb${Math.random().toString(36).slice(2, 8)}`;
  private activeValue: string | null = null;
  private anchor: string | null = null;
  private initial: string[] | null = null;
  private touched = false;
  private disabledByForm = false;
  private collapsed = new Set<string>();
  private facetsOn = new Set<string>();
  private recentValues: string[] = [];
  private searches: string[] = [];
  private undoStack: Snapshot[] = [];
  private redoStack: Snapshot[] = [];
  private editing: string | null = null;
  private menuOpen = false;
  private tooltipFor: string | null = null;
  private dismissedTooltip = false;
  private remote: readonly WarListBoxInput[] | null = null;
  private busy = false;
  private thrown = '';
  private blocked = '';
  private typed = '';
  private matchIndex = 0;
  private pages = 1;
  private scrollTopValue = 0;
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private request = 0;
  private renders = 0;
  private lastRenderMs = 0;
  private renderStart = 0;
  private visible = true;
  private narrow = false;
  private lazyRequested = false;
  private lazyTemplate: WarListBoxItemTemplate | null = null;
  private entriesCache: {
    items: readonly WarListBoxInput[];
    key: string;
    entries: WarListBoxEntry[];
  } | null = null;

  constructor() {
    super();
    this.items = [];
    this.valueField = 'value';
    this.textField = 'text';
    this.value = [];
    this.multiple = this.allowDeselect = false;
    this.maxSelected = null;
    this.minSelected = 0;
    this.selectionRule = null;
    this.checkboxes = this.selectAllControl = false;
    this.rangeSelect = true;
    this.keymap = null;
    this.wrap = false;
    this.typeahead = true;
    this.typeaheadDelay = 500;
    this.activateOn = 'dblclick';
    this.hoverActivates = this.showSummary = false;
    this.summaryTemplate = this.groupTemplate = null;
    this.groupField = this.highlight = '';
    this.itemTemplate = this.previewTemplate = null;
    this.matchStyle = 'mark';
    this.readOnly = this.disabled = this.loading = false;
    this.disabledReason = this.error = this.emptyContent = '';
    this.density = 'comfortable';
    this.size = 'md';
    this.indicator = 'check';
    this.searchable = false;
    this.placeholder = this.query = '';
    this.filterMode = 'contains';
    this.searchFields = null;
    this.filter = this.rank = null;
    this.loadItems = null;
    this.debounce = 150;
    this.sortBy = '';
    this.sortDirection = 'asc';
    this.comparer = null;
    this.showCount = false;
    this.noResults = '';
    this.facets = this.pinned = null;
    this.recent = false;
    this.recentLimit = 3;
    this.searchGroups = this.caseSensitive = this.searchHistory = false;
    this.ignoreAccents = true;
    this.historyLimit = 5;
    this.findMode = this.reorderable = this.dragHandle = false;
    this.dragGroup = this.transferTo = '';
    this.dropRule = null;
    this.copyOnDrop = this.editable = this.editOnDoubleClick = false;
    this.expandedKeys = null;
    this.cascade = false;
    this.pageSize = 0;
    this.totalCount = null;
    this.loadMore = null;
    this.clipboard = false;
    this.pasteFormat = 'text';
    this.actions = null;
    this.height = '';
    this.visibleRows = null;
    this.scrollToSelected = this.virtual = false;
    this.itemHeight = 36;
    this.buffer = 5;
    this.name = this.label = this.hint = '';
    this.required = this.invalid = this.controlled = false;
    this.validate = null;
    this.mobile = 'list';
    this.mode = 'select';
    this.preset = '';
    this.avatarField = 'avatar';
    this.colorField = 'color';
    this.creatable = false;
    this.timeZone = this.locale = this.calendar = '';
    this.messages = this.numberFormat = this.dateFormat = null;
    this.numberingSystem = this.currency = this.unit = '';
    this.unitSystem = 'metric';
    this.abbreviate = this.pseudoLocale = false;
    this.bidi = 'auto';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = null;
    this.announce = true;
    this.announceLevel = 'normal';
    this.textAlternative = 'sr-only';
    this.changeSummary = this.showKeymap = false;
    this.keyboardAlternatives = this.showOnFocus = false;
    this.forcedColors = 'auto';
    this.motion = 'auto';
    this.touchTargets = 'auto';
    this.theme = 'auto';
    this.brand = this.nonce = '';
    this.palette = '';
    this.fontScale = null;
    this.adapter = null;
    this.renderBudget = 16;
    this.lazyParts = false;
    this.loadFeature = null;
    this.resizeMode = 'auto';
    this.minSize = 220;
    this.testid = null;
    this.clock = null;
  }

  static setMessages(
    locale: string,
    messages: Record<string, string>,
  ): Record<string, string[]> {
    return catalog.register(locale, messages);
  }

  static createTheme(brand: BrandInput): BrandTheme {
    const theme = createTheme(brand);
    theme.tokens['--war-list-box-accent'] =
      theme.tokens['--war-color-primary'] ?? '';
    return theme;
  }

  static exportTokens(
    theme: 'light' | 'dark' | 'high-contrast' = 'light',
  ): string {
    const own = [
      'width',
      'height',
      'row-height',
      'accent',
      'selected-bg',
      'radius',
      'font-scale',
      'line-height',
    ]
      .map((name) => `  /* --war-list-box-${name} */`)
      .join('\n');
    return `${exportTokens(theme, ':root', { components: false })}\n:root {\n${own}\n}\n`;
  }

  /** Registers the element again under another tag, for micro-frontends. */
  static registerAs(prefix: string, registry?: CustomElementRegistry): string {
    return defineWarElement('list-box', class extends WarListBox {}, {
      prefix,
      registry,
    });
  }

  static readonly referenceStates: readonly Record<string, string>[] = [
    {},
    { value: 'b' },
    { disabled: '' },
    { readonly: '' },
    { invalid: '' },
    { loading: '' },
  ];

  static getSharedObserverStats(): { observers: number; targets: number } {
    return { observers: sizeObserver ? 1 : 0, targets: sizeTargets.size };
  }

  // ---- model ---------------------------------------------------------------

  private get source(): readonly WarListBoxInput[] {
    return this.remote ?? this.items;
  }

  /** Every item, flattened, in source order. */
  get entries(): WarListBoxEntry[] {
    const items = this.source;
    const key = `${this.valueField}/${this.textField}`;
    if (this.entriesCache?.items !== items || this.entriesCache.key !== key)
      this.entriesCache = {
        items,
        key,
        entries: toEntries(items, this.valueField, this.textField),
      };
    return this.entriesCache.entries;
  }

  private entry(value: string | null): WarListBoxEntry | undefined {
    return value === null
      ? undefined
      : this.entries.find((e) => e.value === value);
  }

  get selectedItems(): WarListBoxItem[] {
    const chosen = new Set(this.value);
    return this.entries.filter((e) => chosen.has(e.value)).map((e) => e.item);
  }

  private get matching(): WarListBoxMatchOptions {
    return {
      mode: this.filterMode,
      ignoreAccents: this.ignoreAccents,
      caseSensitive: this.caseSensitive,
      locale: this.language,
    };
  }

  private score(entry: WarListBoxEntry, query: string): number {
    if (this.filter) return this.filter(entry.item, query) ? 0 : -1;
    const fields = this.searchFields ?? [this.textField];
    let best = -1;
    for (const field of fields) {
      const text =
        field === this.textField ? entry.text : readText(entry.item, field);
      const score = matchScore(text, query, this.matching);
      if (score >= 0 && (best < 0 || score < best)) best = score;
    }
    if (best < 0 && this.searchGroups && this.groupField) {
      const group = readText(entry.item, this.groupField);
      if (matchScore(group, query, this.matching) >= 0) best = 500;
    }
    return best;
  }

  private groupOf(entry: WarListBoxEntry): string {
    if (this.pinned?.includes(entry.value)) return this.text('listBoxPinned');
    if (this.recent && this.recentValues.includes(entry.value))
      return this.text('listBoxRecent');
    return this.groupField ? readText(entry.item, this.groupField) : '';
  }

  /** Entries that pass search, facets, nesting and paging, in display order. */
  get shown(): WarListBoxEntry[] {
    let list = this.entries;
    const expanded = new Set(this.expandedKeys ?? []);
    const query = this.findMode || this.loadItems ? '' : this.query;
    if (query) {
      const scores = new Map<string, number>();
      for (const entry of list) {
        if (entry.separator) continue;
        const score = this.score(entry, query);
        if (score >= 0) scores.set(entry.value, score);
      }
      list = list.filter((e) => scores.has(e.value));
      if (this.rank)
        list = [...list].sort(
          (a, b) => this.rank!(a.item, query) - this.rank!(b.item, query),
        );
      else if (this.filterMode === 'fuzzy')
        list = [...list].sort(
          (a, b) => scores.get(a.value)! - scores.get(b.value)!,
        );
    } else {
      list = list.filter((entry) => {
        let parent = entry.parent;
        while (parent !== null) {
          if (!expanded.has(parent)) return false;
          parent = this.entry(parent)?.parent ?? null;
        }
        return true;
      });
    }
    for (const key of this.facetsOn) {
      const at = key.indexOf('=');
      const field = key.slice(0, at);
      const wanted = [...this.facetsOn]
        .filter((k) => k.startsWith(`${field}=`))
        .map((k) => k.slice(at + 1));
      list = list.filter((e) => wanted.includes(readText(e.item, field)));
    }
    const sortField =
      this.preset === 'files' && !this.sortBy ? this.textField : this.sortBy;
    if (this.comparer || sortField) {
      const collator = new Intl.Collator(this.language, { numeric: true });
      const direction = this.sortDirection === 'desc' ? -1 : 1;
      list = [...list].sort((a, b) => {
        if (this.preset === 'files') {
          const folders =
            Number(Boolean(b.item['folder'])) -
            Number(Boolean(a.item['folder']));
          if (folders) return folders;
        }
        if (this.comparer) return direction * this.comparer(a.item, b.item);
        return (
          direction *
          collator.compare(
            sortField === this.textField ? a.text : readText(a.item, sortField),
            sortField === this.textField ? b.text : readText(b.item, sortField),
          )
        );
      });
    }
    if (this.pinned?.length || (this.recent && this.recentValues.length)) {
      const weight = (e: WarListBoxEntry) =>
        this.pinned?.includes(e.value)
          ? 0
          : this.recent && this.recentValues.includes(e.value)
            ? 1
            : 2;
      list = [...list].sort((a, b) => weight(a) - weight(b));
    }
    if (this.pageSize > 0 && !this.loadMore)
      list = list.slice(0, this.pageSize * this.pages);
    return list;
  }

  private enabled(entry: WarListBoxEntry | undefined): boolean {
    return !!entry && !entry.separator && !entry.item.disabled;
  }

  private get locked(): boolean {
    return this.disabled || this.disabledByForm || this.readOnly;
  }

  private get navigable(): WarListBoxEntry[] {
    return this.shown.filter(
      (e) => !e.separator && !this.collapsed.has(this.groupOf(e)),
    );
  }

  // ---- text ----------------------------------------------------------------

  private get language(): string {
    return this.locale || this.localize.locale;
  }

  private text(key: string, values: MessageValues = {}): string {
    const own = this.messages?.[key];
    let text =
      own === undefined ? catalog.format(key, this.language, values) : own;
    if (own !== undefined)
      for (const [name, value] of Object.entries(values))
        text = text.split(`{${name}}`).join(String(value));
    return this.pseudoLocale
      ? pseudoLocalizeText(text, { expand: true, accent: true })
      : text;
  }

  /** Formats numbers, `Date`s and `{ date }` values with the list's locale. */
  format(value: unknown): string {
    const numbering = this.numberingSystem || undefined;
    try {
      if (value instanceof Date)
        return new Intl.DateTimeFormat(this.language, {
          calendar: this.calendar || undefined,
          numberingSystem: numbering,
          timeZone: this.timeZone || undefined,
          ...(this.dateFormat ?? { dateStyle: 'medium' }),
        }).format(value);
      if (typeof value === 'number') {
        let amount = value;
        let unit = this.unit;
        if (unit === 'kilometer' && this.unitSystem === 'imperial') {
          amount = value * 0.621371;
          unit = 'mile';
        }
        return new Intl.NumberFormat(this.language, {
          numberingSystem: numbering,
          ...(this.currency
            ? { style: 'currency', currency: this.currency }
            : unit
              ? { style: 'unit', unit, maximumFractionDigits: 1 }
              : {}),
          ...(this.abbreviate ? { notation: 'compact' } : {}),
          ...(this.numberFormat ?? {}),
        }).format(amount);
      }
      return typeof value === 'string' ? value : '';
    } catch (error) {
      this.fail(error);
      return String(value);
    }
  }

  private digits(count: number): string {
    return new Intl.NumberFormat(this.language, {
      numberingSystem: this.numberingSystem || undefined,
    }).format(count);
  }

  /** The list and its selection as text. */
  describe(): string {
    const names = this.selectedItems.map(
      (i) => readText(i, this.textField) || String(i.value ?? ''),
    );
    const count = this.entries.filter((e) => !e.separator).length;
    return `${this.text('listBoxCount', { count })}. ${
      names.length
        ? this.text('listBoxSelectedNames', { names: names.join(', ') })
        : this.text('listBoxNoneSelected')
    }`;
  }

  /** What changed in the selection since `markPristine()`. */
  describeChanges(): string {
    const before = new Set(this.initial ?? []);
    const after = new Set(this.value);
    const name = (v: string) => this.entry(v)?.text ?? v;
    const added = [...after].filter((v) => !before.has(v)).map(name);
    const removed = [...before].filter((v) => !after.has(v)).map(name);
    return [
      added.length
        ? this.text('listBoxAdded', { names: added.join(', ') })
        : '',
      removed.length
        ? this.text('listBoxRemoved', { names: removed.join(', ') })
        : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  get dirty(): boolean {
    return !!this.initial && this.initial.join() !== this.value.join();
  }

  markPristine(): void {
    this.initial = [...this.value];
    this.touched = false;
    this.requestUpdate();
  }

  get errors(): string[] {
    const errors: string[] = [];
    if (this.error) errors.push(this.error);
    if (this.required && !this.value.length)
      errors.push(this.text('listBoxRequired'));
    if (this.value.length && this.value.length < this.minSelected)
      errors.push(this.text('listBoxMin', { count: this.minSelected }));
    const custom = this.validate?.(this.value);
    if (custom) errors.push(custom);
    return errors;
  }

  checkValidity(): boolean {
    const errors = this.errors;
    if (!errors.length) return true;
    this.touched = true;
    this.send('invalid', { errors });
    this.requestUpdate();
    return false;
  }

  private now(): number {
    return this.clock ? this.clock() : Date.now();
  }

  private send(name: string, detail: unknown, cancelable = false): boolean {
    this.eventLog.push({ type: `war-${name}`, at: this.now(), detail });
    if (this.eventLog.length > 50) this.eventLog.shift();
    return this.emit(name, detail, { cancelable });
  }

  private fail(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    if (this.thrown === message) return;
    this.thrown = message;
    queueMicrotask(() => {
      this.send('error', { message });
      this.requestUpdate();
    });
  }

  /** Clears an error state and loads again. */
  retry(): void {
    this.thrown = '';
    if (this.loadItems) void this.search(this.query);
    this.requestUpdate();
  }

  private speak(
    message: string,
    level: 'minimal' | 'normal' | 'verbose' = 'normal',
  ): void {
    const order = ['off', 'minimal', 'normal', 'verbose'];
    if (
      !this.announce ||
      order.indexOf(this.announceLevel) < order.indexOf(level)
    )
      return;
    this.live.announce(message);
    this.send('announce', { message });
  }

  private later(key: string, run: () => void, ms: number): void {
    clearTimeout(this.timers.get(key));
    this.timers.set(
      key,
      setTimeout(() => {
        this.timers.delete(key);
        run();
      }, ms),
    );
  }

  // ---- selection -----------------------------------------------------------

  private apply(next: string[], source: WarListBoxSource): boolean {
    if (next.join() === this.value.join()) return false;
    this.blocked = '';
    const max = this.multiple ? this.maxSelected : 1;
    if (max !== null && next.length > max)
      this.blocked = this.text('listBoxMax', { count: max });
    const rule = this.selectionRule?.(next);
    if (rule) this.blocked = rule;
    if (this.blocked) {
      this.send('invalid', { errors: [this.blocked] });
      this.speak(this.blocked, 'minimal');
      this.requestUpdate();
      return false;
    }
    const chosen = new Set(next);
    const detail: WarListBoxChangeDetail = {
      value: next,
      items: this.entries.filter((e) => chosen.has(e.value)).map((e) => e.item),
      source,
    };
    this.touched = true;
    if (this.controlled) {
      // The owner decides: it sets `value` back if it accepts the change.
      this.send('change', detail);
      return false;
    }
    this.value = next;
    this.send('change', detail);
    this.speak(
      this.text('listBoxSelectedCount', { count: next.length }),
      'normal',
    );
    return true;
  }

  private descendants(value: string): string[] {
    const entry = this.entry(value);
    return (entry?.childValues ?? []).flatMap((child) => [
      child,
      ...this.descendants(child),
    ]);
  }

  private toggle(value: string, source: WarListBoxSource): void {
    const entry = this.entry(value);
    if (this.locked || !this.enabled(entry)) return;
    const had = this.value.includes(value);
    const family =
      this.cascade && this.multiple
        ? [value, ...this.descendants(value)]
        : [value];
    let next: string[];
    if (this.multiple)
      next = had
        ? this.value.filter((v) => !family.includes(v))
        : [...this.value, ...family.filter((v) => !this.value.includes(v))];
    else next = had && this.allowDeselect ? [] : [value];
    if (this.apply(next, source)) {
      this.send('select', { value, selected: next.includes(value) });
      if (this.recent && next.includes(value))
        this.recentValues = [
          value,
          ...this.recentValues.filter((v) => v !== value),
        ].slice(0, this.recentLimit);
    }
    this.anchor = value;
  }

  private selectRange(to: string, source: WarListBoxSource): void {
    const list = this.navigable;
    const a = list.findIndex((e) => e.value === (this.anchor ?? to));
    const b = list.findIndex((e) => e.value === to);
    if (a < 0 || b < 0) return;
    const range = list
      .slice(Math.min(a, b), Math.max(a, b) + 1)
      .filter((e) => this.enabled(e))
      .map((e) => e.value);
    this.apply([...new Set([...this.value, ...range])], source);
  }

  select(value: string): void {
    if (!this.value.includes(value)) this.toggle(value, 'api');
  }

  deselect(value: string): void {
    this.apply(
      this.value.filter((v) => v !== value),
      'api',
    );
  }

  selectAll(source: WarListBoxSource = 'api'): void {
    if (!this.multiple || this.locked) return;
    const all = this.shown.filter((e) => this.enabled(e)).map((e) => e.value);
    this.apply([...new Set([...this.value, ...all])], source);
  }

  clear(): void {
    if (!this.locked) this.apply([], 'api');
  }

  invert(): void {
    if (!this.multiple || this.locked) return;
    const next = this.shown
      .filter((e) => this.enabled(e) && !this.value.includes(e.value))
      .map((e) => e.value);
    this.apply(next, 'api');
  }

  /** Index of the active option among the shown ones. */
  get activeIndex(): number {
    return this.navigable.findIndex((e) => e.value === this.activeValue);
  }

  set activeIndex(index: number) {
    const entry = this.navigable[index];
    if (entry) this.setActive(entry.value);
  }

  private setActive(value: string, scroll = true): void {
    this.activeValue = value;
    this.dismissedTooltip = false;
    this.tooltipFor = value;
    this.requestUpdate();
    if (scroll) void this.updateComplete.then(() => this.scrollTo_(value));
  }

  private scrollTo_(value: string): void {
    const list = this.renderRoot.querySelector<HTMLElement>('.list');
    if (!list) return;
    if (this.virtual) {
      const index = this.shown.findIndex((e) => e.value === value);
      const top = index * this.itemHeight;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (top + this.itemHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = top + this.itemHeight - list.clientHeight;
      this.scrollTopValue = list.scrollTop;
      this.requestUpdate();
      return;
    }
    const node = list.querySelector<HTMLElement>(
      `[data-value="${CSS.escape(value)}"]`,
    );
    node?.scrollIntoView?.({ block: 'nearest' });
  }

  /** Scrolls an option into view and makes it active. */
  scrollToValue(value: string): void {
    this.setActive(value);
  }

  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('.list')?.focus(options);
  }

  private activate(value: string, source: WarListBoxSource): void {
    const entry = this.entry(value);
    if (!this.enabled(entry) || this.disabled) return;
    this.send('activate', { value, item: entry!.item, source });
    if (this.preset === 'commands') this.send('run', { value });
    if (this.preset === 'files') this.send('open', { value });
    if (this.preset === 'activity') this.markRead(value);
    if (entry!.childValues.length) this.expand(value);
  }

  expand(value: string, open?: boolean): void {
    const keys = new Set(this.expandedKeys ?? []);
    if (open ?? !keys.has(value)) keys.add(value);
    else keys.delete(value);
    this.expandedKeys = [...keys];
  }

  toggleGroup(name: string): void {
    if (this.collapsed.has(name)) this.collapsed.delete(name);
    else this.collapsed.add(name);
    this.requestUpdate();
  }

  // ---- items ---------------------------------------------------------------

  private snapshot(): void {
    this.undoStack.push({ items: this.items, value: [...this.value] });
    if (this.undoStack.length > 50) this.undoStack.shift();
    this.redoStack = [];
  }

  private setItems(items: readonly WarListBoxInput[], reason: string): void {
    this.snapshot();
    this.items = items;
    this.send('items-change', { reason, items });
  }

  private valueOf(item: WarListBoxInput): string {
    return typeof item === 'string'
      ? item
      : readText(item, this.valueField) || readText(item, this.textField);
  }

  add(item: WarListBoxInput): void {
    this.setItems([...this.items, item], 'add');
  }

  removeItem(value: string): void {
    this.setItems(
      this.items.filter((i) => this.valueOf(i) !== value),
      'remove',
    );
    this.apply(
      this.value.filter((v) => v !== value),
      'api',
    );
  }

  /** Renames an option in place. */
  rename(value: string, text: string): void {
    this.setItems(
      this.items.map((item) => {
        if (this.valueOf(item) !== value) return item;
        return typeof item === 'string'
          ? { value, [this.textField]: text }
          : { ...item, [this.textField]: text };
      }),
      'edit',
    );
  }

  private move(to: 'up' | 'down' | 'top' | 'bottom', value?: string): void {
    if (this.locked) return;
    const order = this.items.map((i) => this.valueOf(i));
    const chosen = new Set(
      value
        ? [value]
        : this.multiple && this.value.length
          ? this.value
          : [this.activeValue ?? this.value[0] ?? ''],
    );
    const next = moveValues(order, chosen, to);
    if (next.join() === order.join()) return;
    const byValue = new Map(this.items.map((i) => [this.valueOf(i), i]));
    this.setItems(
      next.map((v) => byValue.get(v)!),
      'reorder',
    );
    this.send('reorder', { order: next });
    const first = [...chosen][0]!;
    this.speak(
      this.text('listBoxMoved', {
        name: this.entry(first)?.text ?? first,
        position: next.indexOf(first) + 1,
        total: next.length,
      }),
      'minimal',
    );
  }

  moveUp(value?: string): void {
    this.move('up', value);
  }

  moveDown(value?: string): void {
    this.move('down', value);
  }

  moveToTop(value?: string): void {
    this.move('top', value);
  }

  moveToBottom(value?: string): void {
    this.move('bottom', value);
  }

  private dropInto(
    from: WarListBox,
    values: readonly string[],
    before: string | null,
  ): void {
    if (this.locked) return;
    const moving = from.items.filter((i) => values.includes(from.valueOf(i)));
    const allowed = moving.filter(
      (i) =>
        !this.dropRule ||
        this.dropRule(typeof i === 'string' ? { text: i } : i),
    );
    if (!allowed.length) {
      this.speak(this.text('listBoxDropRefused'), 'minimal');
      this.send('invalid', { errors: [this.text('listBoxDropRefused')] });
      return;
    }
    const ids = new Set(allowed.map((i) => from.valueOf(i)));
    const rest = this.items.filter((i) => !ids.has(this.valueOf(i)));
    let at = rest.findIndex((i) => this.valueOf(i) === before);
    if (at < 0) at = rest.length;
    const next = [...rest.slice(0, at), ...allowed, ...rest.slice(at)];
    if (from === this) {
      this.setItems(next, 'reorder');
      this.send('reorder', { order: next.map((i) => this.valueOf(i)) });
      return;
    }
    this.setItems(next, 'transfer');
    const copy = from.copyOnDrop;
    if (!copy) {
      from.setItems(
        from.items.filter((i) => !ids.has(from.valueOf(i))),
        'transfer',
      );
      from.value = from.value.filter((v) => !ids.has(v));
    }
    this.send('transfer', { values: [...ids], copy });
  }

  /** Moves the selected options to another list (an element or an id). */
  transfer(target?: WarListBox | string, all = false): void {
    const id = target ?? this.transferTo;
    const other =
      typeof id === 'string'
        ? (this.getRootNode() as Document).querySelector<WarListBox>(
            `#${CSS.escape(id)}`,
          )
        : id;
    if (!other) return;
    const values = all
      ? this.entries.filter((e) => this.enabled(e)).map((e) => e.value)
      : this.value;
    other.dropInto(this, values, null);
  }

  undo(): boolean {
    const back = this.undoStack.pop();
    if (!back) return false;
    this.redoStack.push({ items: this.items, value: [...this.value] });
    this.items = back.items;
    this.value = back.value;
    this.send('items-change', { reason: 'undo', items: back.items });
    return true;
  }

  redo(): boolean {
    const next = this.redoStack.pop();
    if (!next) return false;
    this.undoStack.push({ items: this.items, value: [...this.value] });
    this.items = next.items;
    this.value = next.value;
    this.send('items-change', { reason: 'redo', items: next.items });
    return true;
  }

  /** Appends the next page from `loadMore`, or reveals the next local page. */
  async more(): Promise<void> {
    if (!this.loadMore) {
      this.pages += 1;
      this.requestUpdate();
      return;
    }
    if (this.busy) return;
    this.busy = true;
    this.requestUpdate();
    try {
      const page = await this.loadMore(this.items.length);
      this.items = [...this.items, ...page];
    } catch (error) {
      this.fail(error);
    } finally {
      this.busy = false;
      this.requestUpdate();
    }
  }

  /** Copies the selected options as text lines. */
  copySelection(): string {
    clipboard = this.selectedItems
      .map((i) =>
        this.pasteFormat === 'value'
          ? String(i.value ?? '')
          : readText(i, this.textField) || String(i.value ?? ''),
      )
      .join('\n');
    void this.ownerDocument.defaultView?.navigator.clipboard
      ?.writeText(clipboard)
      .catch(() => undefined);
    return clipboard;
  }

  /** Selects the options named in pasted text. */
  pasteSelection(text: string = clipboard): number {
    const wanted = text
      .split(/[\n,;\t]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const found = this.entries
      .filter((e) =>
        wanted.includes(this.pasteFormat === 'value' ? e.value : e.text),
      )
      .map((e) => e.value);
    this.apply(this.multiple ? found : found.slice(0, 1), 'paste');
    return found.length;
  }

  // ---- presets -------------------------------------------------------------

  private patch(value: string, changes: WarListBoxItem): void {
    this.items = this.items.map((item) =>
      this.valueOf(item) === value && typeof item !== 'string'
        ? { ...item, ...changes }
        : item,
    );
  }

  /** Settings and checklist rows: flips `checked`. */
  toggleChecked(value: string): void {
    const entry = this.entry(value);
    if (this.locked || !this.enabled(entry)) return;
    const checked = !entry!.item['checked'];
    this.patch(value, { checked });
    this.send('toggle', { value, checked });
  }

  /** Share of checked rows, 0 to 1. */
  get progress(): number {
    const rows = this.entries.filter((e) => !e.separator);
    return rows.length
      ? rows.filter((e) => e.item['checked']).length / rows.length
      : 0;
  }

  markRead(value?: string): void {
    for (const entry of this.entries)
      if (value === undefined || entry.value === value)
        if (!entry.item['read']) this.patch(entry.value, { read: true });
    this.send('items-change', { reason: 'read', items: this.items });
  }

  private create(): void {
    const text = this.query.trim();
    if (!text) return;
    this.add({ [this.valueField]: text, [this.textField]: text });
    this.query = '';
    this.apply(this.multiple ? [...this.value, text] : [text], 'button');
  }

  // ---- search --------------------------------------------------------------

  /** Sets the query; with `loadItems` the results come from the service. */
  async search(query: string): Promise<void> {
    this.query = query;
    this.pages = 1;
    this.matchIndex = 0;
    this.send('search', { query });
    if (this.searchHistory && query.trim().length > 1)
      this.later(
        'history',
        () => {
          this.searches = [
            query,
            ...this.searches.filter((q) => !query.startsWith(q) && q !== query),
          ].slice(0, this.historyLimit);
          this.requestUpdate();
        },
        600,
      );
    if (this.loadItems) {
      const request = ++this.request;
      this.busy = true;
      try {
        const items = await this.loadItems(query);
        if (request !== this.request) return;
        this.remote = items;
        this.thrown = '';
      } catch (error) {
        if (request === this.request) this.fail(error);
      } finally {
        if (request === this.request) this.busy = false;
        this.requestUpdate();
      }
      return;
    }
    await this.updateComplete;
    this.speak(
      this.text('listBoxResults', {
        count: this.shown.filter((e) => !e.separator).length,
      }),
      'normal',
    );
    if (this.findMode) this.showMatch();
  }

  /** Options whose text matches the query. */
  get matchedValues(): string[] {
    const query = this.query || this.highlight;
    return query
      ? this.shown
          .filter((e) => !e.separator && this.score(e, query) >= 0)
          .map((e) => e.value)
      : [];
  }

  private showMatch(): void {
    const value = this.matchedValues[this.matchIndex];
    if (value) this.setActive(value);
    this.requestUpdate();
  }

  /** Jumps to the next match in find mode (negative goes back). */
  nextMatch(step = 1): void {
    const total = this.matchedValues.length;
    if (!total) return;
    this.matchIndex = (this.matchIndex + step + total) % total;
    this.showMatch();
  }

  toggleFacet(field: string, value: string): void {
    const key = `${field}=${value}`;
    if (this.facetsOn.has(key)) this.facetsOn.delete(key);
    else this.facetsOn.add(key);
    this.pages = 1;
    this.send('facet-change', { facets: [...this.facetsOn] });
    this.requestUpdate();
  }

  // ---- state ---------------------------------------------------------------

  getState(): WarListBoxState {
    return {
      value: [...this.value],
      query: this.query,
      active: this.activeValue,
      expandedKeys: [...(this.expandedKeys ?? [])],
      collapsedGroups: [...this.collapsed],
      scrollTop:
        this.renderRoot?.querySelector<HTMLElement>('.list')?.scrollTop ?? 0,
    };
  }

  setState(state: Partial<WarListBoxState>): void {
    if (state.value) this.value = [...state.value];
    if (state.query !== undefined) this.query = state.query;
    if (state.active !== undefined) this.activeValue = state.active;
    if (state.expandedKeys) this.expandedKeys = [...state.expandedKeys];
    if (state.collapsedGroups) this.collapsed = new Set(state.collapsedGroups);
    this.requestUpdate();
    void this.updateComplete.then(() => {
      const list = this.renderRoot.querySelector<HTMLElement>('.list');
      if (list && state.scrollTop !== undefined) {
        list.scrollTop = state.scrollTop;
        this.scrollTopValue = state.scrollTop;
        this.requestUpdate();
      }
    });
  }

  /** The items through `adapter.fromModel`, or the plain array. */
  get model(): unknown {
    return this.adapter ? this.adapter.fromModel(this.items) : this.items;
  }

  set model(source: unknown) {
    this.items = this.adapter
      ? this.adapter.toModel(source as never)
      : (source as WarListBoxInput[]);
  }

  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    items: number;
    nodes: number;
    timers: number;
  } {
    return {
      renders: this.renders,
      lastRenderMs: this.lastRenderMs,
      items: this.entries.length,
      nodes: this.renderRoot.querySelectorAll('[data-value]').length,
      timers: this.timers.size,
    };
  }

  // ---- lifecycle -----------------------------------------------------------

  formResetCallback(): void {
    this.value = [...(this.initial ?? [])];
    this.touched = false;
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
    this.requestUpdate();
  }

  formStateRestoreCallback(state: string): void {
    this.value = listConverter.fromAttribute(state);
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  private readOptions(): void {
    const options = [...this.querySelectorAll(':scope > option')];
    if (!options.length || this.items.length) return;
    this.items = options.map((o) => ({
      [this.valueField]: o.getAttribute('value') ?? o.textContent.trim(),
      [this.textField]: o.textContent.trim(),
      disabled: o.hasAttribute('disabled'),
    }));
    const selected = options
      .filter((o) => o.hasAttribute('selected'))
      .map((o) => o.getAttribute('value') ?? o.textContent.trim());
    if (selected.length && !this.value.length) this.value = selected;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.readOptions();
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      sizeObserver ??= new view.ResizeObserver((entries) => {
        for (const entry of entries) sizeTargets.get(entry.target)?.();
      });
      sizeTargets.set(this, () => {
        const width = this.getBoundingClientRect().width;
        const narrow =
          this.resizeMode === 'auto' && width > 0 && width < this.minSize;
        if (narrow !== this.narrow) {
          this.narrow = narrow;
          requestAnimationFrame(() => this.requestUpdate());
        }
      });
      sizeObserver.observe(this);
      this.disposables.add(() => {
        sizeObserver?.unobserve(this);
        sizeTargets.delete(this);
        if (!sizeTargets.size) {
          sizeObserver?.disconnect();
          sizeObserver = undefined;
        }
      });
    }
    if (this.lazyParts && view?.IntersectionObserver) {
      this.visible = false;
      const observer = new view.IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.visible = true;
          observer.disconnect();
          this.requestUpdate();
        }
      });
      observer.observe(this);
      this.disposables.add(() => observer.disconnect());
    }
    this.disposables.add(() => {
      for (const timer of this.timers.values()) clearTimeout(timer);
      this.timers.clear();
      this.request += 1;
    });
  }

  /** Releases timers, observers and history, and removes the element. */
  destroy(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.eventLog.length = 0;
    this.entriesCache = null;
    this.remove();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.renderStart = performance.now();
    if (!this.hasUpdated) this.initial ??= [...this.value];
    if (changed.has('locale' as never) && this.locale)
      void catalog.load(this.locale).then(
        () => {
          this.requestUpdate();
          this.send('locale-change', { locale: this.locale });
        },
        () => undefined,
      );
    if (changed.has('loadItems' as never) && this.loadItems)
      void this.search(this.query);
  }

  protected override firstUpdated(): void {
    if (this.scrollToSelected && this.value[0]) this.setActive(this.value[0]);
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.renders += 1;
    this.lastRenderMs = performance.now() - this.renderStart;
    if (this.renderBudget > 0 && this.lastRenderMs > this.renderBudget)
      this.send('budget', {
        ms: this.lastRenderMs,
        budget: this.renderBudget,
      });
    if (
      this.scrollToSelected &&
      changed.has('value' as never) &&
      this.value[0] &&
      this.hasUpdated
    )
      this.scrollTo_(this.value[0]);
    const data = new FormData();
    for (const value of this.value) data.append(this.name, value);
    this.internals?.setFormValue?.(
      this.disabled || !this.name ? null : data,
      this.value.join(','),
    );
    const errors = this.errors;
    this.internals?.setValidity?.(
      errors.length ? { customError: true } : {},
      errors[0] ?? '',
    );
    const states = this.internals?.states;
    if (states)
      for (const [name, on] of [
        ['dirty', this.dirty],
        ['selected', this.value.length > 0],
        ['invalid', this.showInvalid],
        ['busy', this.busy || this.loading],
      ] as const) {
        if (on) states.add(name);
        else states.delete(name);
      }
  }

  private get showInvalid(): boolean {
    return (
      this.invalid || !!this.error || (this.touched && this.errors.length > 0)
    );
  }

  // ---- interaction ---------------------------------------------------------

  private onFocus(): void {
    this.loadLazy();
    if (!this.entry(this.activeValue)) {
      const first =
        this.navigable.find((e) => this.value.includes(e.value)) ??
        this.navigable[0];
      if (first) this.setActive(first.value);
    } else this.setActive(this.activeValue!);
  }

  private loadLazy(): void {
    if (!this.loadFeature || this.lazyRequested) return;
    this.lazyRequested = true;
    void this.loadFeature().then(
      (template) => {
        this.lazyTemplate = template;
        this.requestUpdate();
      },
      (error: unknown) => this.fail(error),
    );
  }

  private typeTo(char: string): void {
    this.typed += char.toLocaleLowerCase(this.language);
    this.later('typeahead', () => (this.typed = ''), this.typeaheadDelay);
    const list = this.navigable.filter((e) => this.enabled(e));
    const start = list.findIndex((e) => e.value === this.activeValue);
    const same = [...this.typed].every((c) => c === this.typed[0]);
    const needle = same ? this.typed[0]! : this.typed;
    const from = start + (same ? 1 : 0);
    for (let i = 0; i < list.length; i += 1) {
      const entry = list[(from + i + list.length) % list.length]!;
      if (
        matchScore(entry.text, needle, {
          ...this.matching,
          mode: 'starts-with',
        }) === 0
      ) {
        this.setActive(entry.value);
        return;
      }
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    const list = this.navigable;
    const index = list.findIndex((e) => e.value === this.activeValue);
    const current = list[index];
    const page = this.visibleRows ?? 8;
    const go = (next: number) => {
      const size = list.length;
      const at = this.wrap
        ? (next + size) % size
        : Math.max(0, Math.min(size - 1, next));
      const entry = list[at];
      if (!entry) return;
      this.setActive(entry.value);
      if (event.shiftKey && this.multiple && this.rangeSelect)
        this.selectRange(entry.value, 'keyboard');
    };
    const mapped = this.keymap?.[event.key];
    const mod = event.ctrlKey || event.metaKey;
    let action = mapped ?? '';
    if (!action) {
      if (event.altKey && this.reorderable && event.key === 'ArrowUp')
        action = 'move-up';
      else if (event.altKey && this.reorderable && event.key === 'ArrowDown')
        action = 'move-down';
      else if (event.key === 'ArrowDown') action = 'next';
      else if (event.key === 'ArrowUp') action = 'previous';
      else if (event.key === 'Home') action = 'first';
      else if (event.key === 'End') action = 'last';
      else if (event.key === 'PageDown') action = 'page-down';
      else if (event.key === 'PageUp') action = 'page-up';
      else if (event.key === ' ') action = 'toggle';
      else if (event.key === 'Enter') action = 'activate';
      else if (event.key === 'ArrowRight') action = 'open';
      else if (event.key === 'ArrowLeft') action = 'close';
      else if (event.key === 'Escape') action = 'dismiss';
      else if (event.key === 'Delete' && this.editable) action = 'remove';
      else if (event.key === 'F2' && this.editOnDoubleClick) action = 'edit';
      else if (mod && event.key.toLowerCase() === 'a') action = 'select-all';
      else if (mod && event.key.toLowerCase() === 'c' && this.clipboard)
        action = 'copy';
      else if (mod && event.key.toLowerCase() === 'z') action = 'undo';
      else if (
        (event.key === 'ContextMenu' ||
          (event.shiftKey && event.key === 'F10')) &&
        this.actions
      )
        action = 'menu';
    }
    if (!action) {
      if (this.typeahead && event.key.length === 1 && !mod && !event.altKey) {
        event.preventDefault();
        this.typeTo(event.key);
      }
      return;
    }
    event.preventDefault();
    this.send('keymap', { key: event.key, action });
    if (action === 'next') go(index + 1);
    else if (action === 'previous') go(index - 1);
    else if (action === 'first') go(0);
    else if (action === 'last') go(list.length - 1);
    else if (action === 'page-down')
      go(Math.min(list.length - 1, index + page));
    else if (action === 'page-up') go(Math.max(0, index - page));
    else if (action === 'move-up') this.moveUp(current?.value);
    else if (action === 'move-down') this.moveDown(current?.value);
    else if (action === 'dismiss') {
      this.dismissedTooltip = true;
      this.menuOpen = false;
      this.requestUpdate();
    } else if (action === 'select-all') this.selectAll('keyboard');
    else if (action === 'copy') this.copySelection();
    else if (action === 'undo') this.undo();
    else if (action === 'menu') {
      this.menuOpen = true;
      this.requestUpdate();
    } else if (!current) return;
    else if (action === 'toggle') this.choose(current, 'keyboard');
    else if (action === 'activate') {
      if (this.mode === 'select') this.choose(current, 'keyboard');
      if (this.mode === 'navigate')
        this.renderRoot
          .querySelector<HTMLElement>(
            `a[data-value="${CSS.escape(current.value)}"]`,
          )
          ?.click();
      this.activate(current.value, 'keyboard');
    } else if (action === 'open' && current.childValues.length)
      this.expand(current.value, true);
    else if (action === 'close')
      if (this.expandedKeys?.includes(current.value))
        this.expand(current.value, false);
      else {
        if (current.parent !== null) this.setActive(current.parent);
      }
    else if (action === 'remove') this.removeItem(current.value);
    else if (action === 'edit') this.edit(current.value);
  }

  private choose(entry: WarListBoxEntry, source: WarListBoxSource): void {
    if (this.preset === 'settings' || this.preset === 'checklist')
      this.toggleChecked(entry.value);
    else if (this.mode === 'select') this.toggle(entry.value, source);
  }

  private onClick(event: MouseEvent, entry: WarListBoxEntry): void {
    if (!this.enabled(entry) || this.disabled) {
      if (entry.item.disabledReason)
        this.speak(entry.item.disabledReason, 'minimal');
      return;
    }
    this.loadLazy();
    this.setActive(entry.value, false);
    if (this.multiple && this.rangeSelect && event.shiftKey)
      this.selectRange(entry.value, 'pointer');
    else this.choose(entry, 'pointer');
    if (this.mode !== 'select' || this.activateOn === 'click')
      this.activate(entry.value, 'pointer');
  }

  private edit(value: string): void {
    if (this.locked) return;
    this.editing = value;
    this.requestUpdate();
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLInputElement>('.editor')?.select(),
    );
  }

  private endEdit(text: string | null): void {
    const value = this.editing;
    if (value === null) return;
    this.editing = null;
    if (text?.trim()) this.rename(value, text.trim());
    this.requestUpdate();
  }

  private onScroll(event: Event): void {
    const list = event.target as HTMLElement;
    this.scrollTopValue = list.scrollTop;
    this.send('list-scroll', { top: list.scrollTop });
    if (this.virtual) this.requestUpdate();
    if (
      this.loadMore &&
      list.scrollTop + list.clientHeight >= list.scrollHeight - 4 &&
      (this.totalCount === null || this.items.length < this.totalCount)
    )
      void this.more();
  }

  private onDragStart(event: DragEvent, value: string): void {
    const values = this.value.includes(value) ? this.value : [value];
    event.dataTransfer?.setData(
      'application/x-war-list-box',
      JSON.stringify({ id: this.uid, group: this.dragGroup, values }),
    );
    WarListBox.dragSource = this;
  }

  private static dragSource: WarListBox | null = null;

  private onDrop(event: DragEvent, before: string | null): void {
    const raw = event.dataTransfer?.getData('application/x-war-list-box');
    const from = WarListBox.dragSource;
    if (!raw || !from) return;
    event.preventDefault();
    event.stopPropagation();
    const data = JSON.parse(raw) as { group: string; values: string[] };
    if (from !== this && (!this.dragGroup || data.group !== this.dragGroup))
      return;
    this.dropInto(from, data.values, before);
    WarListBox.dragSource = null;
  }

  // ---- render --------------------------------------------------------------

  private renderText(entry: WarListBoxEntry) {
    const query = this.query || this.highlight;
    const parts = splitMatch(entry.text, query, this.matching);
    const text = parts
      ? html`${parts[0]}<mark part="match">${parts[1]}</mark>${parts[2]}`
      : entry.text;
    return this.bidi === 'off' ? text : html`<bdi>${text}</bdi>`;
  }

  private renderBody(entry: WarListBoxEntry, selected: boolean) {
    const item = entry.item;
    const template = this.itemTemplate ?? this.lazyTemplate;
    if (template) {
      try {
        return template(item, {
          selected,
          active: this.activeValue === entry.value,
        });
      } catch (error) {
        this.fail(error);
        return entry.text;
      }
    }
    if (this.editing === entry.value)
      return html`<input
        class="editor"
        aria-label=${this.text('listBoxEdit', { name: entry.text })}
        .value=${entry.text}
        @click=${(e: Event) => e.stopPropagation()}
        @keydown=${(e: KeyboardEvent) => {
          e.stopPropagation();
          if (e.key === 'Enter')
            this.endEdit((e.target as HTMLInputElement).value);
          if (e.key === 'Escape') this.endEdit(null);
        }}
        @blur=${(e: Event) =>
          this.endEdit((e.target as HTMLInputElement).value)}
      />`;
    const preset = this.preset;
    const avatar = readText(item, this.avatarField);
    const color = readText(item, this.colorField);
    const description =
      preset === 'diff' && item['before'] !== undefined
        ? `${readText(item, 'before')}${item['after'] === undefined ? '' : ` → ${readText(item, 'after')}`}`
        : preset === 'locales'
          ? readText(item, 'native')
          : readText(item, 'description');
    let meta: unknown = item['meta'] ?? item['shortcut'];
    if (item['amount'] !== undefined) meta = item['amount'];
    if (item['date'] !== undefined) meta = new Date(item['date'] as string);
    if (preset === 'slots' && item['start'])
      meta = new Intl.DateTimeFormat(this.language, {
        hour: 'numeric',
        minute: '2-digit',
        timeZone: this.timeZone || undefined,
        timeZoneName: 'short',
      }).format(new Date(item['start'] as string));
    const rank =
      preset === 'ranking'
        ? this.digits(
            this.entries.findIndex((e) => e.value === entry.value) + 1,
          )
        : '';
    return html`
      ${rank ? html`<span class="box">${rank}</span>` : nothing}
      ${
        preset === 'checklist'
          ? html`<span class="box" aria-hidden="true"
              >${item['checked'] ? '☑' : '☐'}</span
            >`
          : nothing
      }
      ${
        preset === 'people'
          ? /^(data:|https?:|\/)/.test(avatar)
            ? html`<img class="avatar" src=${avatar} alt="" />`
            : html`<span class="avatar" aria-hidden="true"
                >${
                  avatar ||
                  entry.text
                    .split(/\s+/)
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')
                }</span
              >`
          : nothing
      }
      ${
        preset === 'swatches'
          ? html`<span
              class="swatch"
              style=${`--swatch:${color}`}
              aria-hidden="true"
            ></span>`
          : nothing
      }
      ${
        preset === 'files'
          ? html`<span class="box" aria-hidden="true"
              >${item['folder'] ? '📁' : '📄'}</span
            >`
          : item.icon
            ? html`<span class="box" aria-hidden="true">${item.icon}</span>`
            : nothing
      }
      <span class="main">
        <span class="text" part="text">${this.renderText(entry)}</span>
        ${
          description
            ? html`<span class="description" part="description"
                >${description}</span
              >`
            : nothing
        }
        ${
          item.disabled && item.disabledReason
            ? html`<span class="description">${item.disabledReason}</span>`
            : nothing
        }
      </span>
      ${
        meta !== undefined
          ? html`<span class="meta" part="meta">${this.format(meta)}</span>`
          : nothing
      }
      ${
        preset === 'settings'
          ? html`<span class="meta" aria-hidden="true"
              >${
                item['checked']
                  ? this.text('listBoxOn')
                  : this.text('listBoxOff')
              }</span
            >`
          : nothing
      }
      ${
        preset === 'activity' && !item['read']
          ? html`<span class="box" title=${this.text('listBoxUnread')}>●</span>`
          : nothing
      }
      ${
        preset === 'diff' && item['change']
          ? html`<span class="meta"
              >${this.text(
                item['change'] === 'added'
                  ? 'listBoxDiffAdded'
                  : item['change'] === 'removed'
                    ? 'listBoxDiffRemoved'
                    : 'listBoxDiffChanged',
              )}</span
            >`
          : nothing
      }
      ${
        entry.childValues.length
          ? html`<span class="box" aria-hidden="true"
              >${this.expandedKeys?.includes(entry.value) ? '▾' : '▸'}</span
            >`
          : nothing
      }
    `;
  }

  private renderOption(
    entry: WarListBoxEntry,
    position: number,
    total: number,
    colors: readonly string[],
  ): TemplateResult {
    if (entry.separator)
      return html`<li class="separator" role="presentation"></li>`;
    const selected = this.value.includes(entry.value);
    const checkable = this.preset === 'settings' || this.preset === 'checklist';
    const id = `${this.uid}-${CSS.escape(entry.value)}`;
    const role =
      this.mode === 'menu'
        ? 'menuitem'
        : this.mode === 'navigate'
          ? nothing
          : 'option';
    const color = colors.length
      ? colors[
          [...new Set(this.entries.map((e) => this.groupOf(e)))].indexOf(
            this.groupOf(entry),
          ) % colors.length
        ]
      : '';
    const mark =
      this.mode === 'select' && !checkable && !this.itemTemplate
        ? this.checkboxes || this.indicator === 'checkbox'
          ? html`<span class="box" aria-hidden="true"
              >${
                selected
                  ? '☑'
                  : this.cascade &&
                      this.descendants(entry.value).some((v) =>
                        this.value.includes(v),
                      )
                    ? '▣'
                    : '☐'
              }</span
            >`
          : this.indicator === 'check'
            ? html`<span class="box" aria-hidden="true"
                >${selected ? '✓' : ''}</span
              >`
            : nothing
        : nothing;
    const content = html`
      ${
        this.reorderable && this.dragHandle
          ? html`<span class="box handle" aria-hidden="true">⠿</span>`
          : nothing
      }
      ${mark}${this.renderBody(entry, selected)}
    `;
    const drag = this.reorderable || !!this.dragGroup;
    const match = this.findMode && this.matchedValues.includes(entry.value);
    const tooltip = entry.item.tooltip ?? '';
    if (this.mode === 'navigate')
      return html`<li role="presentation">
        <a
          class="option"
          part="option"
          id=${id}
          href=${entry.item.href ?? '#'}
          data-value=${entry.value}
          ?data-active=${this.activeValue === entry.value}
          aria-current=${selected ? 'page' : nothing}
          @click=${() => {
            this.activate(entry.value, 'pointer');
            this.apply([entry.value], 'pointer');
          }}
          >${content}</a
        >
      </li>`;
    return html`<li
      class="option"
      part="option"
      id=${id}
      role=${role}
      data-value=${entry.value}
      data-testid=${this.testid ? `${this.testid}-${entry.value}` : nothing}
      data-state=${selected ? 'selected' : 'idle'}
      data-diff=${
        this.preset === 'diff'
          ? readText(entry.item, 'change') || nothing
          : nothing
      }
      ?data-read=${this.preset === 'activity' && !!entry.item['read']}
      ?data-active=${this.activeValue === entry.value}
      ?data-match=${match}
      ?data-current=${
        match && this.matchedValues[this.matchIndex] === entry.value
      }
      title=${this.showOnFocus ? nothing : tooltip || nothing}
      style=${`--level:${entry.level}${color ? `;box-shadow:inset 4px 0 0 ${color}` : ''}`}
      aria-selected=${
        this.mode === 'select' && !checkable ? String(selected) : nothing
      }
      aria-checked=${
        checkable ? String(Boolean(entry.item['checked'])) : nothing
      }
      aria-disabled=${entry.item.disabled || this.disabled ? 'true' : nothing}
      aria-expanded=${
        entry.childValues.length
          ? String(!!this.expandedKeys?.includes(entry.value))
          : nothing
      }
      aria-level=${entry.level ? entry.level + 1 : nothing}
      aria-posinset=${position}
      aria-setsize=${total}
      draggable=${drag && !this.locked ? 'true' : nothing}
      @click=${(e: MouseEvent) => this.onClick(e, entry)}
      @dblclick=${() => {
        if (this.editOnDoubleClick) this.edit(entry.value);
        else if (this.activateOn === 'dblclick')
          this.activate(entry.value, 'pointer');
      }}
      @pointerenter=${() => {
        this.tooltipFor = entry.value;
        this.dismissedTooltip = false;
        if (this.hoverActivates) this.activeValue = entry.value;
        if (this.hoverActivates || tooltip || this.previewTemplate)
          this.requestUpdate();
      }}
      @contextmenu=${(e: Event) => {
        if (!this.actions) return;
        e.preventDefault();
        if (!this.value.includes(entry.value))
          this.toggle(entry.value, 'pointer');
        this.menuOpen = true;
        this.requestUpdate();
      }}
      @dragstart=${(e: DragEvent) => this.onDragStart(e, entry.value)}
      @dragover=${(e: DragEvent) => {
        if (drag) e.preventDefault();
      }}
      @drop=${(e: DragEvent) => this.onDrop(e, entry.value)}
    >
      ${content}
    </li>`;
  }

  private renderList(): TemplateResult {
    const shown = this.shown;
    const options = shown.filter((e) => !e.separator);
    const total = this.totalCount ?? options.length;
    const colors = this.palette ? colorScale(this.palette, 5) : [];
    const positions = new Map(options.map((e, i) => [e.value, i + 1]));
    const height = this.visibleRows
      ? `--war-list-box-height:calc(${this.visibleRows} * var(--_row) + 0.6rem)`
      : this.height
        ? `--war-list-box-height:${this.height}`
        : '';
    let body: unknown;
    const row = (entry: WarListBoxEntry) =>
      this.renderOption(entry, positions.get(entry.value) ?? 0, total, colors);
    if (this.virtual) {
      const view =
        this.renderRoot?.querySelector<HTMLElement>('.list')?.clientHeight ||
        288;
      const start = Math.max(
        0,
        Math.floor(this.scrollTopValue / this.itemHeight) - this.buffer,
      );
      const end = Math.min(
        shown.length,
        start + Math.ceil(view / this.itemHeight) + this.buffer * 2,
      );
      body = html`<li
          role="presentation"
          style=${`block-size:${start * this.itemHeight}px`}
        ></li>
        ${repeat(shown.slice(start, end), (e) => e.value, row)}
        <li
          role="presentation"
          style=${`block-size:${(shown.length - end) * this.itemHeight}px`}
        ></li>`;
    } else if (this.groupField || this.pinned?.length || this.recent) {
      const groups = new Map<string, WarListBoxEntry[]>();
      for (const entry of shown) {
        const name = this.groupOf(entry);
        groups.set(name, [...(groups.get(name) ?? []), entry]);
      }
      body = repeat(
        [...groups],
        ([name]) => name,
        ([name, entries], index) =>
          html`<li role="presentation">
            ${
              name
                ? html`<div
                    class="group"
                    part="group"
                    id=${`${this.uid}-g${index}`}
                    aria-hidden="true"
                    @click=${() => this.toggleGroup(name)}
                  >
                    ${this.collapsed.has(name) ? '▸' : '▾'}
                    ${
                      this.groupTemplate
                        ? this.groupTemplate(name, entries.length)
                        : name
                    }
                  </div>`
                : nothing
            }
            <ul
              role="group"
              aria-label=${name || nothing}
              style="list-style:none;margin:0;padding:0"
            >
              ${
                this.collapsed.has(name)
                  ? nothing
                  : repeat(entries, (e) => e.value, row)
              }
            </ul>
          </li>`,
      );
    } else body = repeat(shown, (e) => e.value, row);
    const active = this.entry(this.activeValue);
    const role =
      this.mode === 'menu'
        ? 'menu'
        : this.mode === 'navigate'
          ? nothing
          : 'listbox';
    return html`<ul
      class=${this.virtual ? 'list virtual' : 'list'}
      part="list"
      role=${role}
      tabindex=${this.disabled || this.disabledByForm ? -1 : 0}
      style=${`${height};--item-height:${this.itemHeight}px`}
      aria-labelledby=${this.getAttribute('aria-label') ? nothing : 'label'}
      aria-label=${this.getAttribute('aria-label') ?? nothing}
      aria-describedby="description"
      aria-multiselectable=${
        this.mode === 'select' && this.multiple ? 'true' : nothing
      }
      aria-readonly=${this.readOnly ? 'true' : nothing}
      aria-disabled=${this.disabled ? 'true' : nothing}
      aria-required=${this.required ? 'true' : nothing}
      aria-invalid=${this.showInvalid ? 'true' : nothing}
      aria-busy=${String(this.busy)}
      aria-activedescendant=${
        active ? `${this.uid}-${CSS.escape(active.value)}` : nothing
      }
      @focus=${() => this.onFocus()}
      @keydown=${(e: KeyboardEvent) => this.onKeyDown(e)}
      @scroll=${(e: Event) => this.onScroll(e)}
      @paste=${(e: ClipboardEvent) => {
        if (!this.clipboard) return;
        e.preventDefault();
        this.pasteSelection(e.clipboardData?.getData('text') ?? '');
      }}
      @dragover=${(e: DragEvent) => {
        if (this.dragGroup || this.reorderable) e.preventDefault();
      }}
      @drop=${(e: DragEvent) => this.onDrop(e, null)}
    >
      ${body}
    </ul>`;
  }

  private button(
    label: string,
    run: () => unknown,
    pressed?: boolean,
  ): TemplateResult {
    return html`<button
      type="button"
      part="button"
      aria-pressed=${pressed === undefined ? nothing : String(pressed)}
      ?disabled=${this.disabled || this.disabledByForm}
      @click=${() => void run()}
    >
      ${label}
    </button>`;
  }

  private renderTools(): TemplateResult {
    const matches = this.findMode ? this.matchedValues : [];
    return html`
      ${
        this.searchable
          ? html`<input
                type="search"
                part="search"
                role="searchbox"
                aria-label=${this.placeholder || this.text('listBoxSearch')}
                placeholder=${this.placeholder || this.text('listBoxSearch')}
                list=${this.searchHistory ? 'history' : nothing}
                .value=${this.query}
                ?disabled=${this.disabled}
                @input=${(e: Event) => {
                  const query = (e.target as HTMLInputElement).value;
                  if (this.loadItems)
                    this.later(
                      'search',
                      () => void this.search(query),
                      this.debounce,
                    );
                  else void this.search(query);
                }}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    this.focus();
                  }
                  if (e.key === 'Enter' && this.findMode)
                    this.nextMatch(e.shiftKey ? -1 : 1);
                }}
              />
              ${
                this.searchHistory
                  ? html`<datalist id="history">
                        ${this.searches.map((q) => html`<option value=${q}></option>`)}
                      </datalist>
                      <div class="tools" part="history">
                        ${this.searches.map((q) =>
                          this.button(q, () => this.search(q)),
                        )}
                      </div>`
                  : nothing
              }`
          : nothing
      }
      ${
        this.findMode && this.query
          ? html`<div class="tools">
              <span
                >${
                  matches.length
                    ? `${this.digits(this.matchIndex + 1)}/${this.digits(matches.length)}`
                    : this.digits(0)
                }</span
              >
              ${this.button('↑', () => this.nextMatch(-1))}
              ${this.button('↓', () => this.nextMatch())}
            </div>`
          : nothing
      }
      ${
        this.facets
          ? html`<div class="tools" part="facets">
              ${this.facets.map(
                (facet) =>
                  html`<span>${facet.label}:</span>${[
                      ...new Set(
                        this.entries
                          .map((e) => readText(e.item, facet.field))
                          .filter(Boolean),
                      ),
                    ].map((v) =>
                      this.button(
                        v,
                        () => this.toggleFacet(facet.field, v),
                        this.facetsOn.has(`${facet.field}=${v}`),
                      ),
                    )}`,
              )}
            </div>`
          : nothing
      }
      ${
        this.selectAllControl && this.multiple
          ? html`<div class="tools">
              ${this.button(this.text('listBoxSelectAll'), () =>
                this.selectAll('button'),
              )}
              ${this.button(this.text('listBoxClear'), () => this.clear())}
              ${this.button(this.text('listBoxInvert'), () => this.invert())}
            </div>`
          : nothing
      }
    `;
  }

  private renderFooter(): TemplateResult {
    const rows = this.shown.filter((e) => !e.separator).length;
    const more = this.loadMore
      ? this.totalCount === null || this.items.length < this.totalCount
      : this.pageSize > 0 && this.entries.length > this.pageSize * this.pages;
    const active = this.entry(this.tooltipFor);
    const tip =
      active && !this.dismissedTooltip
        ? this.previewTemplate
          ? this.previewTemplate(active.item, {
              selected: this.value.includes(active.value),
              active: true,
            })
          : (active.item.tooltip ?? '')
        : '';
    const names = this.selectedItems;
    return html`
      ${
        tip
          ? html`<div class="tip" role="tooltip" part="tooltip">
              <slot name="tooltip">${tip}</slot>
            </div>`
          : nothing
      }
      ${
        this.showCount
          ? html`<div part="count">
              ${this.text('listBoxResults', {
                count: rows,
              })}${
                this.totalCount !== null
                  ? ` / ${this.digits(this.totalCount)}`
                  : ''
              }
            </div>`
          : nothing
      }
      ${
        more
          ? html`<div class="tools">
              ${this.button(
                this.busy
                  ? this.text('listBoxLoading')
                  : this.text('listBoxMore'),
                () => this.more(),
              )}
            </div>`
          : nothing
      }
      ${
        this.preset === 'checklist'
          ? html`<progress
                max="1"
                .value=${this.progress}
                aria-label=${this.text('listBoxProgress')}
              ></progress
              ><span
                >${new Intl.NumberFormat(this.language, {
                  style: 'percent',
                }).format(this.progress)}</span
              >`
          : nothing
      }
      ${
        this.preset === 'activity'
          ? html`<div class="tools">
              ${this.button(this.text('listBoxMarkAll'), () => this.markRead())}
              ${this.button(this.text('listBoxDismiss'), () => {
                if (this.value[0]) this.removeItem(this.value[0]);
              })}
            </div>`
          : nothing
      }
      ${
        this.creatable &&
        this.query.trim() &&
        !this.entries.some((e) => e.text === this.query.trim())
          ? html`<div class="tools">
              ${this.button(
                this.text('listBoxCreate', { name: this.query.trim() }),
                () => this.create(),
              )}
            </div>`
          : nothing
      }
      ${
        this.keyboardAlternatives && this.reorderable
          ? html`<div class="tools">
              ${this.button(this.text('listBoxTop'), () => this.moveToTop())}
              ${this.button(this.text('listBoxUp'), () => this.moveUp())}
              ${this.button(this.text('listBoxDown'), () => this.moveDown())}
              ${this.button(this.text('listBoxBottom'), () =>
                this.moveToBottom(),
              )}
            </div>`
          : nothing
      }
      ${
        this.transferTo
          ? html`<div class="tools">
              ${this.button(this.text('listBoxTransfer'), () => this.transfer())}
              ${this.button(this.text('listBoxTransferAll'), () =>
                this.transfer(undefined, true),
              )}
            </div>`
          : nothing
      }
      ${
        this.actions && (this.menuOpen || this.keyboardAlternatives)
          ? html`<div class="menu" role="menu" part="menu">
              ${this.actions.map(
                (action) =>
                  html`<button
                    type="button"
                    role="menuitem"
                    @click=${() => {
                      this.menuOpen = false;
                      this.send('action', {
                        id: action.id,
                        value: [...this.value],
                      });
                      this.requestUpdate();
                    }}
                  >
                    ${action.label}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${
        this.showSummary
          ? html`<div part="summary">
              ${
                this.summaryTemplate
                  ? this.summaryTemplate(names)
                  : this.text('listBoxSelectedCount', { count: names.length })
              }
            </div>`
          : nothing
      }
    `;
  }

  override render(): TemplateResult {
    const label = this.label || this.text('listBoxLabel');
    const brand = this.brand
      ? WarListBox.createTheme({ color: this.brand }).tokens
      : {};
    const view = this.ownerDocument.defaultView;
    const prefersDark =
      view?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    const native =
      this.mobile === 'native' ||
      (this.mobile === 'auto' &&
        (view?.matchMedia?.('(pointer: coarse)').matches ?? false));
    const style = [
      ...Object.entries(brand).map(([k, v]) => `${k}:${v}`),
      this.fontScale ? `--war-list-box-font-scale:${this.fontScale}` : '',
      this.lineHeight ? `--war-list-box-line-height:${this.lineHeight}` : '',
    ]
      .filter(Boolean)
      .join(';');
    const empty = !this.shown.length;
    let main: TemplateResult;
    if (this.thrown)
      main = html`<div class="state error" role="alert">
        ${this.text('listBoxError')}: ${this.thrown}
        ${this.button(this.text('listBoxRetry'), () => this.retry())}
      </div>`;
    else if (this.loading || (this.busy && empty))
      main = html`<div class="state" role="status">
        ${this.text('listBoxLoading')}
      </div>`;
    else if (!this.visible) main = html`<div class="state"></div>`;
    else if (empty)
      main = html`<div class="state" role="status" part="empty">
        <slot name="empty"
          >${
            this.query || this.facetsOn.size
              ? this.noResults || this.text('listBoxNoResults')
              : this.emptyContent || this.text('listBoxEmpty')
          }</slot
        >
      </div>`;
    else if (native)
      main = html`<select
        part="native"
        aria-label=${label}
        ?multiple=${this.multiple}
        ?disabled=${this.locked}
        @change=${(e: Event) =>
          this.apply(
            [...(e.target as HTMLSelectElement).selectedOptions].map(
              (o) => o.value,
            ),
            'pointer',
          )}
      >
        ${this.shown
          .filter((entry) => !entry.separator)
          .map(
            (entry) =>
              html`<option
                value=${entry.value}
                .selected=${this.value.includes(entry.value)}
                ?disabled=${entry.item.disabled}
              >
                ${entry.text}
              </option>`,
          )}
      </select>`;
    else main = this.renderList();
    const errors = this.showInvalid ? this.errors : [];
    const changes = this.changeSummary ? this.describeChanges() : '';
    return html`<div
      class="base"
      part="base"
      data-testid=${this.testid ?? nothing}
      data-theme=${resolveTheme(this, this.theme, prefersDark)}
      data-density=${this.narrow ? 'compact' : this.density}
      data-size=${this.size}
      data-touch=${this.touchTargets}
      data-indicator=${this.indicator}
      data-match-style=${this.matchStyle}
      data-motion=${this.motion}
      data-forced=${this.forcedColors}
      data-writing=${this.writingMode}
      data-state=${this.value.length ? 'selected' : 'empty'}
      ?data-invalid=${this.showInvalid}
      ?data-disabled=${this.disabled || this.disabledByForm}
      style=${style}
    >
      ${
        this.nonce
          ? html`<style nonce=${this.nonce}>
              :host {
                --war-list-box-nonce: 1;
              }
            </style>`
          : nothing
      }
      <div class="label" part="label" id="label">
        ${this.bidi === 'off' ? label : html`<bdi>${label}</bdi>`}
      </div>
      ${
        this.hint
          ? html`<div class="hint" part="hint" id="hint">${this.hint}</div>`
          : nothing
      }
      ${
        this.disabled && this.disabledReason
          ? html`<div class="hint">${this.disabledReason}</div>`
          : nothing
      }
      ${this.renderTools()}${main}${this.renderFooter()}
      ${
        errors.length || this.blocked
          ? html`<div class="error" role="alert">
              ${[...errors, this.blocked].filter(Boolean).join(' ')}
            </div>`
          : nothing
      }
      ${changes ? html`<div part="changes">${changes}</div>` : nothing}
      ${
        this.showKeymap
          ? html`<small part="keymap">${this.text('listBoxKeys')}</small>`
          : nothing
      }
      <div
        id="description"
        class=${this.textAlternative === 'visible' ? '' : 'sr'}
        ?hidden=${this.textAlternative === 'hidden'}
      >
        ${this.hint} ${this.describe()}
        ${this.getAttribute('aria-description') ?? ''}
      </div>
    </div>`;
  }
}

defineWarElement('list-box', WarListBox);
