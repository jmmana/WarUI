import type { PropertyDeclarations } from 'lit';
import { AutoCompleteMetrics } from './autocomplete-perf.js';
import type { AutoCompletePlacement } from './autocomplete-position.js';
import { AutocompletePropsFieldAdornments } from './autocomplete-props-field-adornments.js';
import { AutoCompleteAsyncValidation,type AutoCompleteAsyncValidator,type AutoCompleteMessages,type AutoCompleteValidationError,type AutoCompleteValidator } from './autocomplete-validation.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompletePropsValidationPagingPlacement extends AutocompletePropsFieldAdornments {
  static override properties: PropertyDeclarations = {
    validators: { attribute: false },
    asyncValidators: { attribute: false },
    asyncDebounce: { type: Number, attribute: 'async-debounce' },
    pattern: { attribute: false },
    patternMessage: { attribute: 'pattern-message' },
    mustMatch: { type: Boolean, attribute: 'must-match' },
    minItems: { type: Number, attribute: 'min-items' },
    maxItems: { type: Number, attribute: 'max-items' },
    validationMessages: { attribute: false },
    errorTiming: { attribute: 'error-timing' },
    externalErrors: { attribute: false },
    validationContext: { attribute: false },
    autoLoadPageLimit: { type: Number, attribute: 'auto-load-page-limit' },
    totalCountKind: { attribute: 'total-count-kind' },
    preserveScrollOnLoad: {
      type: Boolean,
      attribute: 'preserve-scroll-on-load',
    },
    memoizeFilter: { type: Boolean, attribute: 'memoize-filter' },
    filterCacheSize: { type: Number, attribute: 'filter-cache-size' },
    filterDelayMs: { type: Number, attribute: 'filter-delay-ms' },
    maxRendered: { type: Number, attribute: 'max-rendered' },
    lazyMount: { type: Boolean, attribute: 'lazy-mount' },
    enableMetrics: { type: Boolean, attribute: 'enable-metrics' },
    metricsSampleRate: { type: Number, attribute: 'metrics-sample-rate' },
    scrollRestoration: { type: Boolean, attribute: 'scroll-restoration' },
    itemKey: { attribute: false },
    listPlacement: { attribute: 'list-placement' },
    flip: { type: Boolean },
    flipMinSpace: { type: Number, attribute: 'flip-min-space' },
    shift: { type: Boolean },
    collisionBoundary: { attribute: false },
    collisionPadding: { type: Number, attribute: 'collision-padding' },
    fitToAvailableSpace: { type: Boolean, attribute: 'fit-to-available-space' },
    minPopupHeight: { type: Number, attribute: 'min-popup-height' },
    scrollBehavior: { attribute: 'scroll-behavior' },
    hideWhenDetached: { type: Boolean, attribute: 'hide-when-detached' },
    zIndex: { type: Number, attribute: 'z-index' },
    animation: { reflect: true },
    hint: {},
    errorMessage: { attribute: 'error-message' },
    invalidState: { type: Boolean, attribute: 'invalid', reflect: true },
    spokenMessages: { attribute: false },
    formatResultsMessage: { attribute: false },
    ariaLabelText: { attribute: 'aria-label-text' },
    respectReducedMotion: {
      type: Boolean,
      attribute: 'respect-reduced-motion',
      reflect: true,
    },
    touchTargetMode: {
      type: Boolean,
      attribute: 'touch-target-mode',
      reflect: true,
    },
    homeEndTarget: { attribute: 'home-end-target' },
    pageJump: { type: Number, attribute: 'page-jump' },
    loopNavigation: { type: Boolean, attribute: 'loop-navigation' },
    tabBehavior: { attribute: 'tab-behavior' },
  };

  /** Ordered synchronous validators; each returns `null`, a message or `{ key, message }`. */
  declare validators: readonly AutoCompleteValidator[] | undefined;

  declare asyncValidators: readonly AutoCompleteAsyncValidator[] | undefined;

  declare asyncDebounce: number;

  /** Rule for typed free text (needs `free-solo` or `allow-custom`). */
  declare pattern: RegExp | undefined;

  declare patternMessage: string | undefined;

  /** Typed text must equal an option. */
  declare mustMatch: boolean;

  declare minItems: number | undefined;

  declare maxItems: number | undefined;

  /** Message dictionary with `{min}`, `{max}`, `{count}` placeholders. */
  declare validationMessages: AutoCompleteMessages | undefined;

  /** When errors become visible: `input`, `blur`, `submit` or `touched` (after blur, then on change). */
  declare errorTiming: 'input' | 'blur' | 'submit' | 'touched';

  declare externalErrors: readonly AutoCompleteValidationError[] | undefined;

  /** Values of sibling fields for cross-field validators. */
  declare validationContext: Readonly<Record<string, unknown>> | undefined;

  private asyncRun: AutoCompleteAsyncValidation | undefined;

  private asyncErrors: readonly AutoCompleteValidationError[] = [];

  private isAsyncPending = false;

  private isSubmitAttempted = false;

  /** Pages loaded by scrolling before the list switches to a "Load more" row. */
  declare autoLoadPageLimit: number | undefined;

  /** How the source's `total` reads: exact, `estimate` ("about N") or `lower-bound` ("N+"). */
  declare totalCountKind: 'exact' | 'estimate' | 'lower-bound';

  /** Keep the visible rows still when a page is appended. */
  declare preserveScrollOnLoad: boolean;

  private autoPages = 0;

  /** Reuse filter results per query (cleared when options or matching options change). */
  declare memoizeFilter: boolean;

  declare filterCacheSize: number;

  /** Debounce for local filtering while typing (0 = immediate). */
  declare filterDelayMs: number;

  /** Render budget: options drawn at most; the rest are reported in `war-budget`. */
  declare maxRendered: number | undefined;

  /** Create the option rows only after the first open. */
  declare lazyMount: boolean;

  declare enableMetrics: boolean;

  declare metricsSampleRate: number;

  /** Keep the list scroll offset across close/open. */
  declare scrollRestoration: boolean;

  /** Stable key of an item (kept for recycling the option rows). */
  declare itemKey: ((item: unknown) => unknown) | undefined;

  private readonly metrics = new AutoCompleteMetrics();

  private isEverOpened = false;

  private memoStore:
    | Map<string, ReturnType<WarAutocomplete['engine']['search']>['hits']>
    | undefined;

  private readonly memoStats = { hits: 0, misses: 0 };

  private savedScroll = 0;

  private isFilterPending = false;

  private queryFilterTimer: ReturnType<typeof setTimeout> | undefined;

  /** Where the list opens: `bottom-start` (default), `bottom-end`, `top-start`, `top-end`. */
  declare listPlacement: AutoCompletePlacement;

  /** Open on the opposite side when the preferred one lacks room. */
  declare flip: boolean;

  declare flipMinSpace: number;

  /** Slide the list sideways to stay inside the boundary. */
  declare shift: boolean;

  /** Element whose box limits the list instead of the viewport. */
  declare collisionBoundary: HTMLElement | undefined;

  declare collisionPadding: number;

  declare fitToAvailableSpace: boolean;

  declare minPopupHeight: number;

  /** Page scroll while open: follow the input, close, or leave the list alone. */
  declare scrollBehavior: 'reposition' | 'close' | 'block';

  declare hideWhenDetached: boolean;

  declare zIndex: number | undefined;

  declare animation: 'fade' | 'scale' | 'none';

  private lastPlacement = '';

  /** Helper text linked with `aria-describedby`. */
  declare hint: string;

  /** Error text linked with `aria-errormessage`; shown while `invalid`. */
  declare errorMessage: string;

  declare invalidState: boolean;

  /** Overrides of the spoken strings (`noResults`, `loading`, `error`, `selected`, `results`). */
  declare spokenMessages:
    | Partial<{
        noResults: string;
        loading: string;
        error: string;
        selected: (count: number) => string;
        results: (count: number, locale: string) => string;
      }>
    | undefined;

  declare formatResultsMessage:
    ((count: number, locale: string) => string) | undefined;

  declare ariaLabelText: string;

  declare respectReducedMotion: boolean;

  /** Grow every control to a 44px target. */
  declare touchTargetMode: boolean;

  /** Home/End move the text caret (`caret`) or jump to the first/last option (`list`). */
  declare homeEndTarget: 'caret' | 'list';

  /** Options skipped by PageUp/PageDown (default: the visible rows, at least 5). */
  declare pageJump: number | undefined;

  declare loopNavigation: boolean;

  /** What Tab does with the active option: commit it, discard it or keep the typed text. */
  declare tabBehavior: 'commit' | 'discard' | 'keep' | undefined;

  constructor() {
    super();
    this.asyncDebounce = 300;
    this.errorTiming = 'blur';
    this.totalCountKind = 'exact';
    this.preserveScrollOnLoad = true;
    this.memoizeFilter = false;
    this.filterCacheSize = 50;
    this.filterDelayMs = 0;
    this.lazyMount = false;
    this.enableMetrics = false;
    this.metricsSampleRate = 1;
    this.scrollRestoration = false;
    this.listPlacement = 'bottom-start';
    this.flip = true;
    this.flipMinSpace = 0;
    this.shift = true;
    this.collisionPadding = 8;
    this.fitToAvailableSpace = false;
    this.minPopupHeight = 80;
    this.scrollBehavior = 'reposition';
    this.hideWhenDetached = false;
    this.animation = 'none';
    this.hint = '';
    this.errorMessage = '';
    this.invalidState = false;
    this.ariaLabelText = '';
    this.respectReducedMotion = true;
    this.touchTargetMode = false;
    this.homeEndTarget = 'list';
    this.loopNavigation = true;
  }
}
