import { SearchBoxBaseSearchProperties } from './search-box-base-search-properties.js';
import type { BuilderView, WarSearchBoxCondition } from './builder.js';
import { abbreviate, systemClock, type WarSearchBoxClock, type WarSearchBoxDateFormat, type WarSearchBoxDateRange, type WarSearchBoxUnitSystem } from './extras.js';
import type { Suggestion } from './suggest.js';
import type { WarSearchBoxPlace, WarSearchBoxRecognizer } from './search-box-types.js';
import { submit } from './search-box-api.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de herramientas, formato internacional, tema y estado interno. */
export class SearchBoxBaseOptionsProperties extends SearchBoxBaseSearchProperties {
  static override properties: PropertyDeclarations = {
    fetched: { state: true },
    fetching: { state: true },
    fetchError: { state: true },
    findState: { state: true },
    filterCount: { state: true },
    composing: { state: true },
    focused: { state: true },
    voice: { type: Boolean },
    recognizer: { attribute: false },
    page: { type: Number, reflect: true },
    refine: { type: Boolean },
    builder: {},
    followable: { type: Boolean },
    followed: { type: Boolean, reflect: true },
    newCount: { type: Number, attribute: 'new-count' },
    places: { attribute: false },
    dateParsing: { type: Boolean, attribute: 'date-parsing' },
    scan: { type: Boolean },
    imageSearch: { type: Boolean, attribute: 'image-search' },
    dateFormat: { attribute: 'date-format' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    sortSuggestions: { type: Boolean, attribute: 'sort-suggestions' },
    abbreviateAt: { type: Number, attribute: 'abbreviate-at' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode', reflect: true },
    theme: { reflect: true },
    palette: { reflect: true },
    motion: { reflect: true },
    tooltips: { type: Boolean },
    animated: { type: Boolean, reflect: true },
    testId: { attribute: 'test-id' },
    debug: { type: Boolean },
    clock: { attribute: false },
    paused: { state: true },
    listening: { state: true },
    chain: { state: true },
    builderOpen: { state: true },
    builderRows: { state: true },
    builderRender: { state: true },
    image: { state: true },
    pickedRange: { state: true },
    tip: { state: true },
  };

  declare private fetched: readonly Suggestion[] | undefined;

  declare private fetching: boolean;

  declare private fetchError: string;

  declare private findState: { total: number; current: number };

  declare private filterCount: number | undefined;

  declare private composing: boolean;

  declare private focused: boolean;

  /** Shows a microphone button where the browser can recognise speech. */
  declare voice: boolean;

  /** Replaces the browser speech recogniser, for tests or another engine. */
  declare recognizer: (() => WarSearchBoxRecognizer) | undefined;

  /** Current result page; a new query goes back to 1. Unset turns paging off. */
  declare page: number | undefined;

  /** Each submit narrows the previous one and is listed as a step. */
  declare refine: boolean;

  /** Comma-separated field names that turn on the query builder. */
  declare builder: string;

  declare followable: boolean;

  declare followed: boolean;

  /** Number of new results of a followed search, as counted by the host. */
  declare newCount: number | undefined;

  /** Host geocoding service. The library contacts no service itself. */
  declare places:
    | ((
        query: string,
        signal: AbortSignal,
      ) => Promise<readonly WarSearchBoxPlace[]>)
    | undefined;

  declare dateParsing: boolean;

  /** Treats a fast burst of keys ending in Enter as a barcode scan. */
  declare scan: boolean;

  declare imageSearch: boolean;

  declare dateFormat: WarSearchBoxDateFormat;

  declare calendar: string;

  declare timeZone: string;

  declare currency: string;

  declare unit: string;

  declare unitSystem: WarSearchBoxUnitSystem;

  declare sortSuggestions: boolean;

  /** Longest label shown before it is shortened; 0 shows it whole. */
  declare abbreviateAt: number;

  declare pseudoLocale: boolean;

  declare writingMode: '' | 'vertical-rl' | 'vertical-lr';

  declare theme: '' | 'high-contrast';

  declare palette: '' | 'categorical' | 'sequential' | 'diverging';

  declare motion: 'auto' | 'reduce' | 'full';

  declare tooltips: boolean;

  /** Fades new suggestions in. */
  declare animated: boolean;

  /** Adds `data-testid` to the parts, prefixed with this text. */
  declare testId: string;

  declare debug: boolean;

  declare clock: WarSearchBoxClock;

  declare private paused: boolean;

  declare private listening: boolean;

  declare private chain: readonly string[];

  declare private builderOpen: boolean;

  declare private builderRows: readonly WarSearchBoxCondition[];

  declare private builderRender:
    ((view: BuilderView) => unknown) | 'failed' | undefined;

  declare private image: { file: File; url: string } | undefined;

  declare private pickedRange: WarSearchBoxDateRange | undefined;

  declare private tip: { text: string; part: string } | undefined;

  constructor() {
    super();
    this.fetched = undefined;
    this.fetching = false;
    this.fetchError = '';
    this.findState = { total: 0, current: 0 };
    this.filterCount = undefined;
    this.composing = false;
    this.focused = false;
    this.voice = false;
    this.recognizer = undefined;
    this.page = undefined;
    this.refine = false;
    this.builder = '';
    this.followable = false;
    this.followed = false;
    this.newCount = undefined;
    this.places = undefined;
    this.dateParsing = false;
    this.scan = false;
    this.imageSearch = false;
    this.dateFormat = 'medium';
    this.calendar = '';
    this.timeZone = '';
    this.currency = '';
    this.unit = '';
    this.unitSystem = '';
    this.sortSuggestions = false;
    this.abbreviateAt = 0;
    this.pseudoLocale = false;
    this.writingMode = '';
    this.theme = '';
    this.palette = '';
    this.motion = 'auto';
    this.tooltips = false;
    this.animated = false;
    this.testId = '';
    this.debug = false;
    this.clock = systemClock;
    this.paused = false;
    this.listening = false;
    this.chain = [];
    this.builderOpen = false;
    this.builderRows = [];
    this.builderRender = undefined;
    this.image = undefined;
    this.pickedRange = undefined;
    this.tip = undefined;
  }
}
