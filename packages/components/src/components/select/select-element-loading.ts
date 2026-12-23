import type { WarSelectPartStyles, WarSelectClassNames } from './select-parts.js';
import type { WarSelectAsyncValidator } from './select-async-validate.js';
import type { WarSelectValidator, WarSelectSchema } from './select-types.js';
import type { PropertyDeclarations } from 'lit';
import { SelectElementSelection } from './select-element-selection.js';


/** Async loading, validation and panel properties of the select. */
export abstract class SelectElementLoading extends SelectElementSelection {
  static override properties: PropertyDeclarations = {
    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },
    instrument: { type: Boolean },
    unstyled: { type: Boolean, attribute: 'unstyled', reflect: true },
    partStyles: { attribute: false },
    classNames: { attribute: false },
    restoreState: { type: Boolean, attribute: 'restore-state' },
    asyncPolicy: { type: String, attribute: 'async-policy' },
    asyncDebounce: { type: Number, attribute: 'async-debounce' },
    asyncValidators: { attribute: false },
    lazyTemplates: { type: Boolean, attribute: 'lazy-templates' },
    preserveScrollOnUpdate: {
      type: Boolean,
      attribute: 'preserve-scroll-on-update',
    },
    memoizeOptions: { type: Boolean, attribute: 'memoize-options' },
    measureItems: { type: Boolean, attribute: 'measure-items' },
    estimatedItemHeight: { type: Number, attribute: 'estimated-item-height' },
    stickyGroupHeaders: {
      type: Boolean,
      attribute: 'sticky-group-headers',
      reflect: true,
    },
    filterIsMonotonic: { type: Boolean, attribute: 'filter-is-monotonic' },
    incrementalFilter: { type: Boolean, attribute: 'incremental-filter' },
    normalizeSearch: { attribute: false },
    indexSearch: { type: Boolean, attribute: 'index-search' },
    loadMoreThreshold: { type: Number, attribute: 'load-more-threshold' },
    staleAfter: { type: Number, attribute: 'stale-after' },
    preload: { reflect: true },
    preloadDelay: { type: Number, attribute: 'preload-delay' },
    loadRetries: { type: Number, attribute: 'load-retries' },
    retryDelay: { type: Number, attribute: 'retry-delay' },
    loadTimeout: { type: Number, attribute: 'load-timeout' },
    resolveValue: { attribute: false },
    open: { type: Boolean, reflect: true },
    placement: { reflect: true },
    panelWidth: { attribute: 'panel-width' },
    panelOffset: { type: Number, attribute: 'panel-offset' },
    wrap: { type: Boolean },
    pageSize: { type: Number, attribute: 'page-size' },
    typeaheadTimeout: { type: Number, attribute: 'typeahead-timeout' },
    filterDuringComposition: {
      type: Boolean,
      attribute: 'filter-during-composition',
    },
    validators: { attribute: false },
    schema: { attribute: false },
    dependsOn: { attribute: false },
    createValidator: { attribute: false },
    validateOn: { attribute: 'validate-on' },
  };

  /** Reopening returns the list to where it was scrolled. */
  declare restoreScroll: boolean;

  /** Emits `war-perf` with local timings; nothing leaves the page. */
  declare instrument: boolean;

  /** Removes the default visual styles, keeping behaviour and ARIA. */
  declare unstyled: boolean;

  /** Style declarations per part, set through the CSSOM. */
  declare partStyles: WarSelectPartStyles | undefined;

  /** Classes appended to each part, keyed by part name. */
  declare classNames: WarSelectClassNames | undefined;

  /** Restores the value on back navigation and session restore. */
  declare restoreState: boolean;

  /** 'block' keeps the field invalid while checking; 'allow' does not. */
  declare asyncPolicy: 'block' | 'allow';

  /** Milliseconds to debounce async validators. */
  declare asyncDebounce: number;

  /** Async validators; may return a Promise and receive an AbortSignal. */
  declare asyncValidators: readonly WarSelectAsyncValidator[];

  /** Option templates are built only once the list opens. */
  declare lazyTemplates: boolean;

  /** Replacing options keeps the list scroll position. */
  declare preserveScrollOnUpdate: boolean;

  /** Option rows re-render only when their data or state changed. */
  declare memoizeOptions: boolean;

  /** Virtual rows are measured and may differ in height. */
  declare measureItems: boolean;

  /** Height assumed for rows that were not measured; 0 uses rowHeight. */
  declare estimatedItemHeight: number;

  /** Group headers stay pinned while their options scroll. */
  declare stickyGroupHeaders: boolean;

  /** Declares that a custom filter only narrows as the query grows. */
  declare filterIsMonotonic: boolean;

  /** A longer query filters only the previous result. */
  declare incrementalFilter: boolean;

  /** Replaces the built-in text normalisation of the search index. */
  declare normalizeSearch: ((text: string) => string) | undefined;

  /** Matches against keys built once per option. */
  declare indexSearch: boolean;

  /** Rows from the end at which the next page starts loading. */
  declare loadMoreThreshold: number;

  /** Milliseconds a cached result stays fresh; 0 keeps it forever. */
  declare staleAfter: number;

  /** Starts the first load before the list opens. */
  declare preload: 'none' | 'hover' | 'focus' | 'intent';

  /** Milliseconds the pointer rests on the trigger before `hover` preloads. */
  declare preloadDelay: number;

  declare loadRetries: number;

  declare retryDelay: number;

  declare loadTimeout: number;

  /** Fetches the option of a preset value that is not among the options. */
  declare resolveValue: ((value: unknown) => Promise<unknown>) | undefined;

  declare open: boolean;

  declare placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

  declare panelWidth: 'trigger' | 'auto';

  declare panelOffset: number;

  declare wrap: boolean;

  declare pageSize: number;

  /** Pause that ends a type-ahead word; 0 turns type-ahead off. */
  declare typeaheadTimeout: number;

  declare filterDuringComposition: boolean;

  declare validators: readonly WarSelectValidator[];

  /** A Standard Schema object that validates the value. */
  declare schema: WarSelectSchema | undefined;

  /** Names of sibling fields whose change revalidates this one. */
  declare dependsOn: readonly string[];

  /** Returns a message to reject a created value. */
  declare createValidator:
    ((text: string) => string | null | undefined) | undefined;

  declare validateOn: 'submit' | 'blur' | 'change' | 'always';

  /** Sets the loading and styling hook properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, {
      staleAfter: 0,
      restoreScroll: false,
      instrument: false,
      unstyled: false,
      partStyles: undefined,
      classNames: undefined,
      restoreState: true,
      asyncPolicy: 'block',
      asyncDebounce: 300,
      asyncValidators: [],
      lazyTemplates: false,
      preserveScrollOnUpdate: false,
      memoizeOptions: false,
      measureItems: false,
      estimatedItemHeight: 0,
      stickyGroupHeaders: false,
      filterIsMonotonic: false,
      incrementalFilter: false,
      normalizeSearch: undefined,
      indexSearch: false,
      loadMoreThreshold: 3,
      preload: 'none',
      preloadDelay: 150,
      loadRetries: 0,
      retryDelay: 500,
      loadTimeout: 0,
      open: false,
      placement: 'bottom-start',
      panelWidth: 'trigger',
      panelOffset: 4,
      wrap: false,
      pageSize: 10,
      typeaheadTimeout: 500,
      filterDuringComposition: false,
      validators: [],
      schema: undefined,
      dependsOn: [],
      createValidator: undefined,
      validateOn: 'submit',
    });
  }
}
