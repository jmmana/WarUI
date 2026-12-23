import type { MultiSelectResolveValues, MultiSelectUnresolvedReason, MultiSelectUnresolvedStrategy } from './ms-resolve.js';
import type { MultiSelectDataSource } from './ms-options.js';
import type { PropertyDeclarations } from 'lit';
import { MultiSelectPropsValueValidation } from './multi-select-props-value-validation.js';

export class MultiSelectPropsSourceTagsFilter extends MultiSelectPropsValueValidation {
  static override properties: PropertyDeclarations = {
    selectAll: { type: Boolean, attribute: 'select-all' },
    allowCreate: { type: Boolean, attribute: 'allow-create' },
    selectAllText: { attribute: 'select-all-text' },
    clearAllText: { attribute: 'clear-all-text' },
    overscan: { type: Number },
    listScroll: { state: true },
    columnPath: { state: true },
    dataSource: { attribute: false },
    debounce: { type: Number },
    loadingText: { attribute: 'loading-text' },
    errorText: { attribute: 'error-text' },
    maxTagCount: { type: Number, attribute: 'max-tag-count' },
    overflowText: { attribute: 'overflow-text' },
    tagOverflow: { attribute: 'tag-overflow', reflect: true },
    tagVariant: { attribute: 'tag-variant', reflect: true },
    tagSize: { attribute: 'tag-size', reflect: true },
    tagShape: { attribute: 'tag-shape', reflect: true },
    tagColor: { attribute: 'tag-color', reflect: true },
    displayMode: { attribute: 'display-mode', reflect: true },
    countText: { attribute: 'count-text' },
    lockedValues: { attribute: false },
    normalizeEntry: { attribute: false },
    validateEntry: { attribute: false },
    entryMinLength: { type: Number, attribute: 'entry-min-length' },
    entryMaxLength: { type: Number, attribute: 'entry-max-length' },
    filterMatcher: { attribute: false },
    filterFields: { attribute: false },
    filterSort: { type: Boolean, attribute: 'filter-sort' },
    filterLocale: { attribute: 'filter-locale' },
    optionsSource: { attribute: false },
    orphans: {},
    resolveValues: { attribute: false },
    unresolvedStrategy: { attribute: 'unresolved-strategy' },
    valueMode: { attribute: 'value-mode' },
    loadOn: { attribute: 'load-on' },
    normalizeOption: { attribute: false },
    filterMatchMode: { attribute: 'filter-match-mode' },
    filterMinLength: { type: Number, attribute: 'filter-min-length' },
    filterMaxResults: { type: Number, attribute: 'filter-max-results' },
    filterResetOn: { attribute: false },
  };

  declare overscan: number;

  declare private listScroll: number;

  declare private columnPath: unknown[];

  declare selectAll: boolean;

  declare allowCreate: boolean;

  declare selectAllText: string;

  declare clearAllText: string;

  /** Function that loads options for the typed text. When set, `options` is ignored. */
  declare dataSource:
    import('@warlockcode/warui-core').DataSourceFn<unknown> | undefined;

  declare debounce: number;

  declare loadingText: string;

  declare errorText: string;

  declare maxTagCount: number | undefined;

  declare overflowText: string;

  declare tagOverflow: 'wrap' | 'scroll' | 'collapse';

  declare tagVariant: 'filled' | 'outlined' | 'soft';

  declare tagSize: 'sm' | 'md' | 'lg';

  declare tagShape: 'rounded' | 'pill' | 'square';

  declare tagColor: string;

  declare displayMode: 'tags' | 'text' | 'count';

  declare countText: string;

  /** Values the user cannot remove. */
  declare lockedValues: readonly unknown[];

  /** 'startsWith' keeps only options whose label begins with the query. */
  declare filterMatchMode: 'default' | 'startsWith';

  /** Filtering waits until the query has this many characters. */
  declare filterMinLength: number;

  /** Caps rendered matches; 0 means no cap. */
  declare filterMaxResults: number;

  /** When the query clears: close (default), select, never. */
  declare filterResetOn: readonly ('close' | 'select' | 'never')[];

  /** Matches hidden by filterMaxResults. */
  hiddenResultCount = 0;

  /** What happens to selected values missing after the options change. */
  declare orphans: 'keep' | 'drop' | 'flag';

  /** Looks up labels for selected values that are not loaded (A10-F20). */
  declare resolveValues: MultiSelectResolveValues | undefined;

  /** What to do with ids the resolver reports missing: keep, flag or drop. */
  declare unresolvedStrategy: MultiSelectUnresolvedStrategy;

  /** Selected values that could not be resolved, with the reason. */
  unresolved: ReadonlyMap<unknown, MultiSelectUnresolvedReason> = new Map();

  /** 'value' emits resolved values; 'option' emits the original option objects in `options` of the change event. */
  declare valueMode: 'value' | 'option';

  /** When an options factory first runs. */
  declare loadOn: 'immediate' | 'open' | 'focus';

  /** Transforms each raw item before the option model sees it. */
  declare normalizeOption: ((raw: unknown) => unknown) | undefined;

  /** Raw items normalizeOption rejected (returned null or undefined). */
  invalidOptions: readonly unknown[] = [];

  private loaded = false;

  /** Unified adapter (load/subscribe) that feeds options live. */
  declare optionsSource: MultiSelectDataSource | undefined;

  private sourceOff: (() => void) | undefined;

  /** Custom predicate (query, option item, label) replacing the built-in match. */
  declare filterMatcher:
    ((query: string, option: unknown, label: string) => boolean) | undefined;

  /** Option object fields searched in addition to the label. */
  declare filterFields: readonly string[];

  /** Orders matches by relevance tier instead of source order. */
  declare filterSort: boolean;

  /** Locale used for case folding in the extra match modes. */
  declare filterLocale: string;

  /** Transforms typed text before validation (trim, lowercase, NFC). */
  declare normalizeEntry: ((raw: string) => string) | undefined;

  /** Returns an error message (or false) to reject a normalized entry. */
  declare validateEntry:
    ((text: string) => string | boolean | void) | undefined;

  declare entryMinLength: number | undefined;

  declare entryMaxLength: number | undefined;

  constructor() {
    super();
    this.overscan = 5;
    this.listScroll = 0;
    this.columnPath = [];
    this.selectAll = false;
    this.allowCreate = false;
    this.selectAllText = 'Select all';
    this.clearAllText = 'Clear all';
    this.dataSource = undefined;
    this.debounce = 250;
    this.loadingText = 'Loading…';
    this.errorText = 'Could not load results';
    this.maxTagCount = undefined;
    this.overflowText = '+{n} more';
    this.tagOverflow = 'wrap';
    this.tagVariant = 'filled';
    this.tagSize = 'md';
    this.tagShape = 'rounded';
    this.tagColor = '';
    this.displayMode = 'tags';
    this.countText = '{n} selected';
    this.lockedValues = [];
    this.filterMatchMode = 'default';
    this.filterMinLength = 0;
    this.filterMaxResults = 0;
    this.filterResetOn = ['close'];
    this.orphans = 'keep';
    this.resolveValues = undefined;
    this.unresolvedStrategy = 'flag';
    this.valueMode = 'value';
    this.loadOn = 'immediate';
    this.normalizeOption = undefined;
    this.optionsSource = undefined;
    this.filterMatcher = undefined;
    this.filterFields = [];
    this.filterSort = false;
    this.filterLocale = '';
    this.normalizeEntry = undefined;
    this.validateEntry = undefined;
    this.entryMinLength = undefined;
    this.entryMaxLength = undefined;
  }
}
