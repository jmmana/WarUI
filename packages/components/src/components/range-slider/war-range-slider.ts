import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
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
import {
  pseudoLocalizeText,
  type WarSliderDateFormat,
  type WarSliderNumberFormat,
} from '../slider/slider-i18n.js';
import {
  applyMagnetSnap,
  computeTicks,
  defaultTrueConverter,
  formatSliderValue,
  matchesWheelModifier,
  normalizeStops,
  normalizeWheelDelta,
  resolveBounds,
  resolveCoarseStep,
  resolveFineStep,
  resolveKeyAction,
  resolvePrecision,
  resolveStep,
  ticksConverter,
} from '../slider/slider-model.js';
import {
  buildSliderThemeStyles,
  resolveSliderTheme,
} from '../slider/slider-theme.js';
import {
  binData,
  fromRawValue,
  moveThumb,
  normalizePoints,
  parseRangeValue,
  positionOf,
  shiftPoints,
  toRawValue,
  valueAt,
  type WarRangeSliderAdapter,
  type WarRangeSliderCrossing,
  type WarRangeSliderGapMode,
  type WarRangeSliderInput,
  type WarRangeSliderMode,
  type WarRangeSliderRules,
  type WarRangeSliderScale,
  type WarRangeSliderScaleFn,
  type WarRangeSliderType,
  type WarRangeSliderValue,
} from './range-slider-model.js';
import { rangeSliderStyles } from './range-slider-styles.js';
import { en as rangeSliderEnglish } from '@warlockcode/warui-core/i18n/messages/range-slider';
import { registerMessages } from '../../base/messages.js';

registerMessages('range-slider', 'en', rangeSliderEnglish);

export type WarRangeSliderSource =
  | 'pointer'
  | 'track'
  | 'keyboard'
  | 'wheel'
  | 'input'
  | 'button'
  | 'preset'
  | 'api'
  | 'sync'
  | 'restore';

export interface WarRangeSliderChangeDetail {
  value: WarRangeSliderValue;
  /** Internal numbers (dates as milliseconds, times as seconds). */
  raw: readonly number[];
  index: number;
  source: WarRangeSliderSource;
  programmatic: boolean;
}

export type WarRangeSliderNumberFormat = WarSliderNumberFormat;
export type WarRangeSliderDateFormat = WarSliderDateFormat;
export type WarRangeSliderPalette = PaletteName | '';
export type WarRangeSliderThumbTemplate = (
  index: number,
  text: string,
) => TemplateResult | string;

export interface WarRangeSliderBounds {
  min: number | string;
  max: number | string;
}

export interface WarRangeSliderPreset {
  label: string;
  value: WarRangeSliderValue;
}

export interface WarRangeSliderSegment {
  tone?: 'primary' | 'info' | 'success' | 'warning' | 'danger' | 'neutral';
  label?: string;
}

export interface WarRangeSliderMarker {
  value: number | string;
  label?: string;
}

export interface WarRangeSliderZone {
  from: number | string;
  to: number | string;
  label?: string;
}

export type WarRangeSliderValidator = (
  value: WarRangeSliderValue,
) => string | null | undefined;

export type WarRangeSliderTextFormat = (raw: number, locale: string) => string;

export interface WarRangeSliderState {
  value: WarRangeSliderValue;
  raw: readonly number[];
  min: number;
  max: number;
  dirty: boolean;
  touched: boolean;
  pristine: boolean;
  disabled: boolean;
  readOnly: boolean;
  busy: boolean;
  errors: readonly string[];
  warnings: readonly string[];
}

const catalog = new Messages();
const boundsCache = new Map<string, WarRangeSliderBounds>();
const sizeTargets = new Map<Element, () => void>();
let sizeObserver: ResizeObserver | undefined;

const listConverter = {
  fromAttribute: parseRangeValue,
};

/**
 * @tag war-range-slider
 *
 * Two (or more) thumbs on one scale. Built on the value model, formatting,
 * tick and theme helpers of `<war-slider>`.
 *
 * @fires war-input-start - A pointer or key interaction began.
 * @fires war-input - The value is changing.
 * @fires war-before-change - Cancelable, before a committed change.
 * @fires war-change - The committed value changed.
 * @fires war-input-end - The interaction ended.
 * @fires war-clamp - A move was limited by min, max, gap, span or a blocked zone.
 * @fires war-invalid - Validation failed.
 * @fires war-announce - A screen reader message was queued.
 * @fires war-submit - `submit()` was called.
 * @fires war-bounds - Bounds were loaded by `loadBounds`.
 * @fires war-error - A formatter or loader threw.
 * @csspart base
 * @csspart label
 * @csspart output
 * @csspart track
 * @csspart fill
 * @csspart thumb
 * @csspart tooltip
 * @csspart tick
 * @slot tooltip - Replaces the tooltip content of every thumb.
 * @slot empty - Content of the empty state.
 */
export class WarRangeSlider extends WarElement {
  static formAssociated = true;

  static override styles = [
    WarElement.styles as never,
    buildSliderThemeStyles(),
    rangeSliderStyles,
  ];

  static override properties = {
    value: { converter: listConverter },
    defaultValue: { attribute: 'default-value', converter: listConverter },
    min: {},
    max: {},
    step: { type: Number },
    precision: { type: Number },
    type: { reflect: true },
    mode: { reflect: true },
    minGap: { type: Number, attribute: 'min-gap' },
    gapMode: { attribute: 'gap-mode' },
    maxSpan: { type: Number, attribute: 'max-span' },
    pullAlong: { type: Boolean, attribute: 'pull-along' },
    crossing: {},
    openStart: { type: Boolean, attribute: 'open-start' },
    openEnd: { type: Boolean, attribute: 'open-end' },
    allowAdd: { type: Boolean, attribute: 'allow-add' },
    allowRemove: { type: Boolean, attribute: 'allow-remove' },
    maxThumbs: { type: Number, attribute: 'max-thumbs' },
    segments: { type: Array },
    dragRange: { type: Boolean, attribute: 'drag-range', reflect: true },
    trackClick: {
      attribute: 'track-click',
      converter: defaultTrueConverter,
    },
    keymap: { type: Object },
    stops: { type: Array },
    labelField: { attribute: 'label-field' },
    fineStep: { type: Number, attribute: 'fine-step' },
    coarseStep: { type: Number, attribute: 'coarse-step' },
    touchAction: { attribute: 'touch-action' },
    marks: { type: Array },
    magnet: { type: Boolean },
    magnetRadius: { type: Number, attribute: 'magnet-radius' },
    inputs: { type: Boolean },
    wheel: { type: Boolean },
    wheelModifier: { attribute: 'wheel-modifier' },
    ticks: { converter: ticksConverter },
    tickFormat: { attribute: false },
    tooltip: {},
    tooltipFormat: { attribute: false },
    format: {},
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    currency: {},
    displayAs: { attribute: 'display-as' },
    abbreviate: { type: Boolean },
    scale: {},
    scaleExponent: { type: Number, attribute: 'scale-exponent' },
    scaleFn: { attribute: false },
    fill: {},
    markers: { type: Array },
    histogram: { type: Array },
    data: { attribute: false },
    bins: { type: Number },
    maxPoints: { type: Number, attribute: 'max-points' },
    endLabels: { type: Boolean, attribute: 'end-labels' },
    summary: {},
    count: { attribute: false },
    axis: {},
    blockedZones: { type: Array, attribute: 'blocked-zones' },
    orientation: { reflect: true },
    reverse: { type: Boolean },
    size: { reflect: true },
    density: { reflect: true },
    thumbShape: { attribute: 'thumb-shape' },
    thumbTemplate: { attribute: false },
    variant: { reflect: true },
    labelPosition: { attribute: 'label-position' },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    loading: { type: Boolean, reflect: true },
    startIcon: { attribute: 'start-icon' },
    endIcon: { attribute: 'end-icon' },
    callout: { type: Boolean },
    filterPopover: { type: Boolean, attribute: 'filter-popover' },
    popoverOpen: { type: Boolean, attribute: 'popover-open', reflect: true },
    apply: { type: Boolean },
    print: { type: Boolean },
    name: {},
    nameMin: { attribute: 'name-min' },
    nameMax: { attribute: 'name-max' },
    required: { type: Boolean },
    invalid: { type: Boolean, reflect: true },
    error: {},
    validators: { attribute: false },
    syncWith: { attribute: 'sync-with' },
    presets: { type: Array },
    debounce: { type: Number },
    commitOn: { attribute: 'commit-on' },
    chip: { type: Boolean },
    chipTemplate: { attribute: false },
    warn: { type: Array },
    warnMessage: { attribute: 'warn-message' },
    syncUrl: { attribute: 'sync-url' },
    persistKey: { attribute: 'persist-key' },
    submitHandler: { attribute: false },
    busy: { type: Boolean, reflect: true },
    resetButton: { type: Boolean, attribute: 'reset-button' },
    clearButton: { type: Boolean, attribute: 'clear-button' },
    loadBounds: { attribute: false },
    boundsKey: { attribute: 'bounds-key' },
    link: {},
    cascade: { attribute: false },
    brush: { type: Boolean },
    historyLimit: { type: Number, attribute: 'history-limit' },
    throttle: { type: Number },
    paused: { type: Boolean },
    label: {},
    locale: {},
    timeZone: { attribute: 'time-zone' },
    calendar: {},
    numberingSystem: { attribute: 'numbering-system' },
    messages: { type: Object },
    collator: { type: Boolean },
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
    loadFormatter: { attribute: false },
    emptyContent: { attribute: 'empty-content' },
    testid: { attribute: 'data-testid' },
    clock: { attribute: false },
  };

  declare value: readonly (number | string | Date | null)[] | null;
  declare defaultValue: WarRangeSliderValue | null;
  declare min: number | string | null;
  declare max: number | string | null;
  declare step: number | null;
  declare precision: number | null;
  declare type: WarRangeSliderType;
  declare mode: WarRangeSliderMode;
  declare minGap: number;
  declare gapMode: WarRangeSliderGapMode;
  declare maxSpan: number | null;
  declare pullAlong: boolean;
  declare crossing: WarRangeSliderCrossing;
  declare openStart: boolean;
  declare openEnd: boolean;
  declare allowAdd: boolean;
  declare allowRemove: boolean;
  declare maxThumbs: number;
  declare segments: readonly WarRangeSliderSegment[] | null;
  declare dragRange: boolean;
  declare trackClick: boolean;
  declare keymap: Record<string, string> | null;
  declare stops: readonly (string | number | Record<string, unknown>)[] | null;
  declare labelField: string;
  declare fineStep: number | null;
  declare coarseStep: number | null;
  declare touchAction: 'pan-y' | 'pan-x' | 'none' | '';
  declare marks: readonly number[] | null;
  declare magnet: boolean;
  declare magnetRadius: number | null;
  declare inputs: boolean;
  declare wheel: boolean;
  declare wheelModifier: 'none' | 'shift' | 'alt' | 'ctrl' | 'meta';
  declare ticks: number | boolean | null;
  declare tickFormat: WarRangeSliderTextFormat | null;
  declare tooltip: 'auto' | 'always' | 'never';
  declare tooltipFormat: WarRangeSliderTextFormat | null;
  declare format: string;
  declare numberFormat: WarRangeSliderNumberFormat;
  declare dateFormat: WarRangeSliderDateFormat;
  declare unit: string;
  declare unitSystem: 'auto' | 'metric' | 'imperial' | 'us' | 'uk';
  declare currency: string;
  declare displayAs: 'value' | 'percentage';
  declare abbreviate: boolean;
  declare scale: WarRangeSliderScale;
  declare scaleExponent: number;
  declare scaleFn: WarRangeSliderScaleFn | null;
  declare fill: 'range' | 'outside' | 'none';
  declare markers: readonly WarRangeSliderMarker[] | null;
  declare histogram: readonly number[] | null;
  declare data: readonly number[] | null;
  declare bins: number;
  declare maxPoints: number;
  declare endLabels: boolean;
  declare summary: string;
  declare count: ((from: number, to: number) => number) | null;
  declare axis: 'none' | 'date' | 'time' | 'datetime';
  declare blockedZones: readonly WarRangeSliderZone[] | null;
  declare orientation: 'horizontal' | 'vertical';
  declare reverse: boolean;
  declare size: 'sm' | 'md' | 'lg';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare thumbShape: 'circle' | 'square' | 'bar' | 'pill';
  declare thumbTemplate: WarRangeSliderThumbTemplate | null;
  declare variant: 'filled' | 'outlined' | 'minimal';
  declare labelPosition: 'top' | 'bottom' | 'start' | 'inline';
  declare resizeMode: 'auto' | 'none';
  declare minSize: number;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare loading: boolean;
  declare startIcon: string;
  declare endIcon: string;
  declare callout: boolean;
  declare filterPopover: boolean;
  declare popoverOpen: boolean;
  declare apply: boolean;
  declare print: boolean;
  declare name: string;
  declare nameMin: string;
  declare nameMax: string;
  declare required: boolean;
  declare invalid: boolean;
  declare error: string;
  declare validators: readonly WarRangeSliderValidator[] | null;
  declare syncWith: string;
  declare presets: readonly WarRangeSliderPreset[] | null;
  declare debounce: number;
  declare commitOn: 'release' | 'change';
  declare chip: boolean;
  declare chipTemplate: ((text: string) => string) | null;
  declare warn: readonly number[] | null;
  declare warnMessage: string;
  declare syncUrl: string;
  declare persistKey: string;
  declare submitHandler:
    ((value: WarRangeSliderValue) => unknown) | null | undefined;
  declare busy: boolean;
  declare resetButton: boolean;
  declare clearButton: boolean;
  declare loadBounds: (() => Promise<WarRangeSliderBounds>) | null;
  declare boundsKey: string;
  declare link: string;
  declare cascade:
    ((value: WarRangeSliderValue) => WarRangeSliderBounds) | null;
  declare brush: boolean;
  declare historyLimit: number;
  declare throttle: number;
  declare paused: boolean;
  declare label: string;
  declare locale: string;
  declare timeZone: string;
  declare calendar: string;
  declare numberingSystem: string;
  declare messages: Record<string, string> | null;
  declare collator: boolean;
  declare pseudoLocale: boolean;
  declare bidi: 'auto' | 'isolate' | 'off';
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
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
  declare palette: WarRangeSliderPalette;
  declare fontScale: number | null;
  declare nonce: string;
  declare adapter: WarRangeSliderAdapter<never> | null;
  declare renderBudget: number;
  declare lazyParts: boolean;
  declare loadFormatter: (() => Promise<WarRangeSliderTextFormat>) | null;
  declare emptyContent: string;
  declare testid: string | null;
  declare clock: (() => number) | null;

  /** Last 50 events of this element, for tests and debugging. */
  readonly eventLog: { type: string; at: number; detail: unknown }[] = [];

  private readonly internals =
    typeof this.attachInternals === 'function' ? this.attachInternals() : null;
  private readonly localize = new LocalizeController(this, catalog);
  private readonly live = new LiveRegionController(this);
  private points: number[] = [];
  private initial: number[] | null = null;
  private committed: number[] = [];
  private active = 0;
  private dragging: { all: boolean; start: number; from: number[] } | null =
    null;
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private undoStack: number[][] = [];
  private redoStack: number[][] = [];
  private touchedFlag = false;
  private disabledByForm = false;
  private thrown = '';
  private view: [number, number] | null = null;
  private width = 0;
  private visible = true;
  private viewObserver: IntersectionObserver | undefined;
  private lazyFormat: WarRangeSliderTextFormat | null = null;
  private lazyRequested = false;
  private dismissed = false;
  private entry = '';
  private stats: Record<string, number> = {};
  private renders = 0;
  private lastRenderMs = 0;
  private renderStart = 0;
  private streamLast = 0;
  private streamPending: WarRangeSliderValue | null = null;
  private selfUpdate = false;

  constructor() {
    super();
    this.value = null;
    this.defaultValue = null;
    this.min = null;
    this.max = null;
    this.step = null;
    this.precision = null;
    this.type = 'number';
    this.mode = 'range';
    this.minGap = 0;
    this.gapMode = 'block';
    this.maxSpan = null;
    this.pullAlong = false;
    this.crossing = 'stop';
    this.openStart = this.openEnd = this.allowAdd = this.allowRemove = false;
    this.maxThumbs = 5;
    this.segments = null;
    this.dragRange = false;
    this.trackClick = true;
    this.keymap = null;
    this.stops = null;
    this.labelField = 'label';
    this.fineStep = this.coarseStep = null;
    this.touchAction = '';
    this.marks = null;
    this.magnet = false;
    this.magnetRadius = null;
    this.inputs = this.wheel = false;
    this.wheelModifier = 'none';
    this.ticks = null;
    this.tickFormat = this.tooltipFormat = null;
    this.tooltip = 'auto';
    this.format = '';
    this.numberFormat = null;
    this.dateFormat = null;
    this.unit = '';
    this.unitSystem = 'auto';
    this.currency = '';
    this.displayAs = 'value';
    this.abbreviate = false;
    this.scale = 'linear';
    this.scaleExponent = 2;
    this.scaleFn = null;
    this.fill = 'range';
    this.markers = this.histogram = this.data = null;
    this.bins = 20;
    this.maxPoints = 100_000;
    this.endLabels = false;
    this.summary = '';
    this.count = null;
    this.axis = 'none';
    this.blockedZones = null;
    this.orientation = 'horizontal';
    this.reverse = false;
    this.size = 'md';
    this.density = 'comfortable';
    this.thumbShape = 'circle';
    this.thumbTemplate = null;
    this.variant = 'filled';
    this.labelPosition = 'top';
    this.resizeMode = 'auto';
    this.minSize = 240;
    this.disabled = this.readOnly = this.loading = false;
    this.startIcon = this.endIcon = '';
    this.callout = false;
    this.filterPopover = false;
    this.popoverOpen = this.apply = this.print = false;
    this.name = this.nameMin = this.nameMax = '';
    this.required = this.invalid = false;
    this.error = '';
    this.validators = null;
    this.syncWith = '';
    this.presets = null;
    this.debounce = 0;
    this.commitOn = 'release';
    this.chip = false;
    this.chipTemplate = null;
    this.warn = null;
    this.warnMessage = '';
    this.syncUrl = this.persistKey = '';
    this.submitHandler = null;
    this.busy = this.resetButton = this.clearButton = false;
    this.loadBounds = null;
    this.boundsKey = '';
    this.link = '';
    this.cascade = null;
    this.brush = false;
    this.historyLimit = 50;
    this.throttle = 0;
    this.paused = false;
    this.label = this.locale = this.timeZone = this.calendar = '';
    this.numberingSystem = '';
    this.messages = null;
    this.collator = this.pseudoLocale = false;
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
    this.brand = '';
    this.palette = '';
    this.fontScale = null;
    this.nonce = '';
    this.adapter = null;
    this.renderBudget = 16;
    this.lazyParts = false;
    this.loadFormatter = null;
    this.emptyContent = '';
    this.testid = null;
    this.clock = null;
  }

  /** Replaces messages of a language for every range slider. */
  static setMessages(
    locale: string,
    messages: Record<string, string>,
  ): Record<string, string[]> {
    return catalog.register(locale, messages);
  }

  /** Brand theme with contrast results; apply `tokens` or set `brand`. */
  static createTheme(brand: BrandInput): BrandTheme {
    const theme = createTheme(brand);
    theme.tokens['--war-range-slider-fill-color'] =
      theme.tokens['--war-color-primary'] ?? '';
    return theme;
  }

  /** Base theme tokens plus the range slider ones, as CSS text. */
  static exportTokens(
    theme: 'light' | 'dark' | 'high-contrast' = 'light',
  ): string {
    const own = [
      'width',
      'height',
      'gap',
      'thumb-size',
      'track-size',
      'radius',
      'fill-color',
      'track-color',
      'thumb-color',
      'thumb-border',
    ]
      .map((name) => `  /* --war-range-slider-${name} */`)
      .join('\n');
    return `${exportTokens(theme, ':root', { components: false })}\n:root {\n${own}\n}\n`;
  }

  /** Registers the element again under another tag, for micro-frontends. */
  static registerAs(prefix: string, registry?: CustomElementRegistry): string {
    return defineWarElement('range-slider', class extends WarRangeSlider {}, {
      prefix,
      registry,
    });
  }

  /** Attribute sets that cover the visual states, for screenshot tests. */
  static readonly referenceStates: readonly Record<string, string>[] = [
    { value: '20,80' },
    { value: '20,80', disabled: '' },
    { value: '20,80', readonly: '' },
    { value: '20,80', invalid: '' },
    { value: '20,80', orientation: 'vertical' },
    { value: '20,80', loading: '' },
  ];

  /** Number of instances sharing the one resize observer. */
  static getSharedObserverStats(): { observers: number; targets: number } {
    return { observers: sizeObserver ? 1 : 0, targets: sizeTargets.size };
  }

  // ---- model ---------------------------------------------------------------

  private get stopList() {
    return normalizeStops(this.stops, this.labelField);
  }

  private get bounds(): { min: number; max: number } {
    return resolveBounds(this.min, this.max, this.type, this.stopList.length);
  }

  private get shownBounds(): { min: number; max: number } {
    return this.view ? { min: this.view[0], max: this.view[1] } : this.bounds;
  }

  private get rules(): WarRangeSliderRules {
    const { min, max } = this.bounds;
    const stops = this.stopList.length;
    const step = resolveStep(this.step, this.type, stops);
    const unit = this.type === 'date' ? 86_400_000 : 1;
    const parse = (v: number | string) => toRawValue(v, this.type) ?? min;
    return {
      min,
      max,
      step,
      precision: resolvePrecision(this.precision, step, min, this.type),
      minGap: Math.max(0, this.minGap * unit),
      maxSpan: this.maxSpan === null ? null : this.maxSpan * unit,
      gapMode: this.gapMode,
      crossing: this.crossing,
      pullAlong: this.pullAlong,
      blocked: (this.blockedZones ?? []).map((z) => ({
        from: parse(z.from),
        to: parse(z.to),
      })),
    };
  }

  private get single(): boolean {
    return this.mode !== 'range';
  }

  private rawOf(input: WarRangeSliderInput | undefined): number | null {
    const stops = this.stopList;
    if (stops.length) {
      const found = stops.findIndex((s) => String(s.key) === String(input));
      return found >= 0 ? found : null;
    }
    return toRawValue(input, this.type);
  }

  private pointsOf(value: WarRangeSliderValue | null): number[] {
    const { min, max } = this.bounds;
    const list = value ?? [];
    let raw: number[];
    if (this.mode === 'at-most') raw = [this.rawOf(list.at(-1)) ?? max];
    else if (this.single) raw = [this.rawOf(list[0]) ?? min];
    else if (list.length > 2)
      raw = list.map((v) => this.rawOf(v)).filter((v) => v !== null);
    else raw = [this.rawOf(list[0]) ?? min, this.rawOf(list[1]) ?? max];
    return normalizePoints(raw, this.rules);
  }

  private externalOf(points: readonly number[]): WarRangeSliderValue {
    const { min, max } = this.bounds;
    const stops = this.stopList;
    const out = (raw: number) =>
      stops.length
        ? (stops[Math.round(raw)]?.key ?? raw)
        : fromRawValue(raw, this.type);
    if (this.mode === 'at-least') return [out(points[0] ?? min), null];
    if (this.mode === 'at-most') return [null, out(points[0] ?? max)];
    if (this.mode === 'single') return [out(points[0] ?? min)];
    return points.map((p, i) => {
      if (this.openStart && i === 0 && p <= min) return null;
      if (this.openEnd && i === points.length - 1 && p >= max) return null;
      return out(p);
    });
  }

  /** The value through `adapter.fromModel`, or the plain array. */
  get model(): unknown {
    const value = this.externalOf(this.points);
    return this.adapter ? this.adapter.fromModel(value) : value;
  }

  set model(source: unknown) {
    this.value = this.adapter
      ? this.adapter.toModel(source as never)
      : (source as WarRangeSliderValue);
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

  /** Formats one internal number the way the slider shows it. */
  formatValue(raw: number, spoken = false): string {
    const { min, max } = this.bounds;
    const rules = this.rules;
    try {
      if (this.lazyFormat) return this.lazyFormat(raw, this.language);
      return formatSliderValue({
        rawValue: raw,
        min,
        max,
        type: this.type,
        displayAs: this.displayAs,
        relativeBase: min,
        precision: rules.precision,
        precisionExplicit: this.precision !== null,
        locale: this.language,
        timeZone: this.timeZone || (this.type === 'number' ? '' : 'UTC'),
        format: this.format || null,
        numberFormat: this.numberFormat,
        dateFormat: this.dateFormat,
        calendar: this.calendar,
        numberingSystem: this.numberingSystem,
        unit: this.unit,
        unitSystem: this.unitSystem,
        abbreviate: this.abbreviate,
        currency: this.currency,
        stops: this.stopList,
        spoken,
      });
    } catch (error) {
      this.fail(error);
      return String(raw);
    }
  }

  private custom(
    formatter: WarRangeSliderTextFormat | null,
    raw: number,
  ): string | null {
    if (!formatter) return null;
    try {
      return formatter(raw, this.language);
    } catch (error) {
      this.fail(error);
      return null;
    }
  }

  private thumbText(index: number, spoken = false): string {
    const value = this.externalOf(this.points);
    const position =
      this.mode === 'at-least' ? 0 : this.mode === 'at-most' ? 1 : index;
    if (value[position] === null) return this.text('rangeSliderAny');
    return this.formatValue(this.points[index]!, spoken);
  }

  /** The range as one phrase, such as "20 to 80" or "At least 5". */
  describe(): string {
    if (!this.points.length) return this.text('rangeSliderAll');
    const value = this.externalOf(this.points);
    if (this.summary)
      return this.summary
        .replace('{from}', this.thumbText(0))
        .replace('{to}', this.thumbText(this.points.length - 1));
    if (this.mode === 'single') return this.thumbText(0);
    const first = value[0];
    const last = value.at(-1);
    if (first === null && last === null) return this.text('rangeSliderAll');
    if (last === null)
      return this.text('rangeSliderAtLeast', { from: this.thumbText(0) });
    if (first === null)
      return this.text('rangeSliderAtMost', {
        to: this.formatValue(this.points.at(-1)!),
      });
    if (this.points.length > 2)
      return this.points.map((_, i) => this.thumbText(i)).join(', ');
    return this.text('rangeSliderBetween', {
      from: this.thumbText(0),
      to: this.thumbText(1),
    });
  }

  private pointsText(points: readonly number[]): string {
    return points.map((p) => this.formatValue(p)).join(' – ');
  }

  /** Text for the change since the last `markPristine()` or default. */
  describeChanges(): string {
    const before = this.initial ?? this.points;
    if (before.join() === this.points.join()) return '';
    return this.text('rangeSliderChanged', {
      from: this.pointsText(before),
      to: this.pointsText(this.points),
    });
  }

  // ---- state ---------------------------------------------------------------

  get dirty(): boolean {
    return !!this.initial && this.initial.join() !== this.points.join();
  }

  get touched(): boolean {
    return this.touchedFlag;
  }

  get pristine(): boolean {
    return !this.dirty;
  }

  markPristine(): void {
    this.initial = [...this.points];
    this.touchedFlag = false;
    this.requestUpdate();
  }

  get errors(): readonly string[] {
    const errors: string[] = [];
    if (this.error) errors.push(this.error);
    if (this.required && !this.value?.some((v) => v !== null))
      errors.push(this.text('rangeSliderRequired'));
    for (const validator of this.validators ?? []) {
      try {
        const message = validator(this.externalOf(this.points));
        if (message) errors.push(message);
      } catch (error) {
        errors.push(String(error));
      }
    }
    return errors;
  }

  get warnings(): readonly string[] {
    if (!this.warn || this.warn.length < 2) return [];
    const [low, high] = this.warn as [number, number];
    return this.points.some((p) => p < low || p > high)
      ? [this.warnMessage || `${low} – ${high}`]
      : [];
  }

  /** Snapshot for tests and debugging. */
  getState(): WarRangeSliderState {
    return {
      value: this.externalOf(this.points),
      raw: [...this.points],
      ...this.bounds,
      dirty: this.dirty,
      touched: this.touched,
      pristine: this.pristine,
      disabled: this.disabled,
      readOnly: this.readOnly,
      busy: this.busy,
      errors: this.errors,
      warnings: this.warnings,
    };
  }

  /** Local interaction counts per source; nothing is sent anywhere. */
  getStats(): Record<string, number> {
    return { ...this.stats };
  }

  /** Render timings and live resources of this instance. */
  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    timers: number;
    history: number;
    thumbs: number;
  } {
    return {
      renders: this.renders,
      lastRenderMs: this.lastRenderMs,
      timers: this.timers.size,
      history: this.undoStack.length,
      thumbs: this.points.length,
    };
  }

  private now(): number {
    return this.clock ? this.clock() : Date.now();
  }

  private send<T>(name: string, detail: T, cancelable = false): boolean {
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

  /** Clears an error state and renders again. */
  retry(): void {
    this.thrown = '';
    if (this.loadBounds) void this.load();
    this.requestUpdate();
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

  // ---- changes -------------------------------------------------------------

  private detail(
    index: number,
    source: WarRangeSliderSource,
  ): WarRangeSliderChangeDetail {
    return {
      value: this.externalOf(this.points),
      raw: [...this.points],
      index,
      source,
      programmatic: source === 'api' || source === 'sync',
    };
  }

  private setPoints(points: number[]): boolean {
    if (points.join() === this.points.join()) return false;
    this.points = points;
    this.selfUpdate = true;
    this.value = this.externalOf(points);
    this.requestUpdate();
    return true;
  }

  private move(
    index: number,
    target: number,
    source: WarRangeSliderSource,
  ): void {
    const next = moveThumb(this.points, index, target, this.rules);
    this.active = next.index;
    if (next.limit)
      this.send('clamp', { limit: next.limit, index: next.index });
    if (next.limit === 'gap' || next.limit === 'span') {
      const unit = this.type === 'date' ? 86_400_000 : 1;
      this.speak(
        next.limit === 'gap'
          ? this.text('rangeSliderGap', { gap: this.rules.minGap / unit })
          : this.text('rangeSliderSpan', {
              span: (this.rules.maxSpan ?? 0) / unit,
            }),
        'normal',
      );
    }
    if (!this.setPoints(next.points)) return;
    this.dismissed = false;
    this.send('input', this.detail(next.index, source));
    if (this.commitOn === 'change' && !this.dragging) return;
    if (this.commitOn === 'change') this.commit(source);
  }

  private commit(source: WarRangeSliderSource): void {
    if (this.apply && source !== 'button') return;
    if (this.points.join() === this.committed.join()) return;
    if (this.debounce > 0) {
      this.later('debounce', () => this.finish(source), this.debounce);
      return;
    }
    this.finish(source);
  }

  private finish(source: WarRangeSliderSource): void {
    const detail = this.detail(this.active, source);
    if (!this.send('before-change', detail, true)) {
      this.setPoints([...this.committed]);
      return;
    }
    this.undoStack.push([...this.committed]);
    if (this.undoStack.length > this.historyLimit) this.undoStack.shift();
    this.redoStack = [];
    this.committed = [...this.points];
    this.stats[source] = (this.stats[source] ?? 0) + 1;
    this.send('change', detail);
    this.speak(this.describe(), 'normal');
    if (source !== 'sync') this.share();
    this.persist();
  }

  private speak(message: string, level: 'minimal' | 'normal' | 'verbose') {
    const order = ['off', 'minimal', 'normal', 'verbose'];
    if (
      !this.announce ||
      order.indexOf(this.announceLevel) < order.indexOf(level)
    )
      return;
    this.live.announce(
      this.announceLevel === 'verbose' && this.label
        ? `${this.label}: ${message}`
        : message,
    );
    this.send('announce', { message });
  }

  private share(): void {
    if (!this.isConnected) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    const find = (id: string) =>
      root.querySelector<WarRangeSlider>(`#${CSS.escape(id)}`);
    if (this.syncWith) {
      const other = find(this.syncWith);
      other?.applyValue(this.externalOf(this.points), 'sync');
    }
    if (this.link && this.cascade) {
      const other = find(this.link);
      if (other) {
        const next = this.cascade(this.externalOf(this.points));
        other.min = next.min;
        other.max = next.max;
      }
    }
  }

  private persist(): void {
    const text = this.externalOf(this.points)
      .map((v) => v ?? '')
      .join(',');
    try {
      if (this.persistKey) localStorage.setItem(this.persistKey, text);
      if (this.syncUrl) {
        const view = this.ownerDocument.defaultView;
        if (view) {
          const url = new URL(view.location.href);
          url.searchParams.set(this.syncUrl, text);
          view.history.replaceState(view.history.state, '', url);
        }
      }
    } catch (error) {
      this.fail(error);
    }
  }

  private restore(): void {
    try {
      let text: string | null = null;
      if (this.syncUrl)
        text = new URL(
          this.ownerDocument.defaultView!.location.href,
        ).searchParams.get(this.syncUrl);
      if (!text && this.persistKey)
        text = localStorage.getItem(this.persistKey);
      if (text) this.value = parseRangeValue(text);
    } catch {
      // Storage can be blocked; the default value stays.
    }
  }

  private applyValue(
    value: WarRangeSliderValue | null,
    source: WarRangeSliderSource,
  ): void {
    if (this.setPoints(this.pointsOf(value))) this.finish(source);
  }

  /** Sets both ends from code. Invalid entries are ignored. */
  setRange(from: WarRangeSliderInput, to: WarRangeSliderInput): void {
    const next = [from, to].map((v, i) =>
      v !== null && this.rawOf(v) === null
        ? (this.externalOf(this.points)[i] ?? null)
        : v,
    );
    this.applyValue(next, 'api');
  }

  /** Sets one thumb from code. */
  setThumb(index: number, value: WarRangeSliderInput): void {
    const raw = this.rawOf(value);
    if (raw === null || this.points[index] === undefined) return;
    this.move(index, raw, 'api');
    this.commit('api');
  }

  /** Moves a thumb by a number of steps. */
  stepBy(index: number, steps: number): void {
    const at = this.points[index];
    if (at === undefined) return;
    this.move(index, at + steps * this.rules.step, 'api');
    this.commit('api');
  }

  focusThumb(index: number): void {
    void this.updateComplete.then(() => {
      const thumb = this.thumbs()[index];
      if (!thumb) return;
      thumb.focus();
      this.speak(
        `${this.thumbName(index)}: ${this.thumbText(index)}`,
        'normal',
      );
    });
  }

  override focus(options?: FocusOptions): void {
    const thumbs = this.thumbs();
    (thumbs[this.active] ?? thumbs[0])?.focus(options);
  }

  addThumb(value: WarRangeSliderInput): boolean {
    const raw = this.rawOf(value);
    if (this.single || raw === null || this.points.length >= this.maxThumbs)
      return false;
    const next = normalizePoints([...this.points, raw], this.rules);
    this.setPoints(next);
    this.finish('api');
    return true;
  }

  removeThumb(index: number): boolean {
    if (this.points.length <= 2 || this.points[index] === undefined)
      return false;
    this.setPoints(this.points.filter((_, i) => i !== index));
    this.active = Math.max(0, index - 1);
    this.finish('api');
    return true;
  }

  /** Back to `defaultValue`, or the whole scale. */
  reset(): void {
    this.applyValue(this.defaultValue, 'button');
    this.markPristine();
  }

  /** The whole scale. */
  clear(): void {
    this.applyValue([], 'button');
  }

  undo(): boolean {
    const back = this.undoStack.pop();
    if (!back) return false;
    this.redoStack.push([...this.points]);
    this.setPoints(back);
    this.committed = [...back];
    this.send('change', this.detail(this.active, 'api'));
    return true;
  }

  redo(): boolean {
    const next = this.redoStack.pop();
    if (!next) return false;
    this.undoStack.push([...this.points]);
    this.setPoints(next);
    this.committed = [...next];
    this.send('change', this.detail(this.active, 'api'));
    return true;
  }

  /** Past committed ranges, oldest first. */
  get history(): readonly WarRangeSliderValue[] {
    return this.undoStack.map((p) => this.externalOf(p));
  }

  /** Live data feed: applies at most once per `throttle` ms, not while paused. */
  stream(value: WarRangeSliderValue): void {
    if (this.paused || this.dragging) return;
    const wait = this.throttle - (this.now() - this.streamLast);
    this.streamPending = value;
    const run = () => {
      this.streamLast = this.now();
      if (this.streamPending) this.value = this.streamPending;
      this.streamPending = null;
    };
    if (wait <= 0) run();
    else if (!this.timers.has('stream')) this.later('stream', run, wait);
  }

  /** Narrows the visible scale; `zoomOut()` shows everything again. */
  zoomTo(from: WarRangeSliderInput, to: WarRangeSliderInput): void {
    const a = this.rawOf(from);
    const b = this.rawOf(to);
    if (a === null || b === null || a === b) return;
    this.view = [Math.min(a, b), Math.max(a, b)];
    this.requestUpdate();
    this.send('zoom', { view: this.view });
  }

  zoomOut(): void {
    this.view = null;
    this.requestUpdate();
    this.send('zoom', { view: null });
  }

  /** Commits the pending range and awaits `submitHandler`, showing a busy state. */
  async submit(): Promise<void> {
    if (this.busy) return;
    this.touchedFlag = true;
    if (!this.checkValidity()) return;
    this.finish('button');
    this.busy = true;
    try {
      this.send('submit', this.detail(this.active, 'button'));
      await this.submitHandler?.(this.externalOf(this.points));
      this.popoverOpen = false;
    } catch (error) {
      this.fail(error);
    } finally {
      this.busy = false;
    }
  }

  checkValidity(): boolean {
    const errors = this.errors;
    if (!errors.length) return true;
    this.touchedFlag = true;
    this.send('invalid', { errors });
    this.requestUpdate();
    return false;
  }

  reportValidity(): boolean {
    const valid = this.checkValidity();
    if (!valid) this.focus();
    return valid;
  }

  private async load(): Promise<void> {
    if (!this.loadBounds) return;
    const cached = this.boundsKey && boundsCache.get(this.boundsKey);
    try {
      let bounds = cached || null;
      if (!bounds) {
        this.loading = true;
        bounds = await this.loadBounds();
        if (this.boundsKey) boundsCache.set(this.boundsKey, bounds);
      }
      this.min = bounds.min;
      this.max = bounds.max;
      this.thrown = '';
      this.send('bounds', { ...bounds, cached: !!cached });
    } catch (error) {
      this.fail(error);
    } finally {
      this.loading = false;
    }
  }

  // ---- form ----------------------------------------------------------------

  formResetCallback(): void {
    this.reset();
    this.touchedFlag = false;
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
    this.requestUpdate();
  }

  formStateRestoreCallback(state: string): void {
    this.value = parseRangeValue(state);
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  private syncForm(): void {
    const value = this.externalOf(this.points).map((v) => String(v ?? ''));
    let data: FormData | string | null = null;
    if (!this.disabled && (this.nameMin || this.nameMax)) {
      data = new FormData();
      if (this.nameMin) data.append(this.nameMin, value[0] ?? '');
      if (this.nameMax) data.append(this.nameMax, value.at(-1) ?? '');
    } else if (!this.disabled) data = value.join(',');
    this.internals?.setFormValue?.(data, value.join(','));
    const errors = this.errors;
    this.internals?.setValidity?.(
      errors.length ? { customError: true } : {},
      errors[0] ?? '',
    );
  }

  // ---- lifecycle -----------------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      sizeObserver ??= new view.ResizeObserver((entries) => {
        for (const entry of entries) sizeTargets.get(entry.target)?.();
      });
      sizeTargets.set(this, () => {
        const width = this.getBoundingClientRect().width;
        if (
          this.resizeMode === 'auto' &&
          width < this.minSize !== this.width < this.minSize
        )
          requestAnimationFrame(() => this.requestUpdate());
        this.width = width;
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
      this.viewObserver = new view.IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.visible = true;
          this.viewObserver?.disconnect();
          this.requestUpdate();
        }
      });
      this.viewObserver.observe(this);
      this.disposables.add(() => this.viewObserver?.disconnect());
    }
    this.disposables.add(() => {
      for (const timer of this.timers.values()) clearTimeout(timer);
      this.timers.clear();
      this.dragging = null;
    });
  }

  /** Releases timers, observers and history; the element can be removed. */
  destroy(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.eventLog.length = 0;
    this.remove();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.renderStart = performance.now();
    if (!this.hasUpdated) {
      if (this.defaultValue && !this.value) this.value = this.defaultValue;
      if (this.syncUrl || this.persistKey) this.restore();
    }
    const keys = [
      'value',
      'min',
      'max',
      'step',
      'mode',
      'minGap',
      'maxSpan',
      'type',
      'stops',
    ] as const;
    if (!this.selfUpdate && keys.some((k) => changed.has(k as never))) {
      this.points = this.pointsOf(this.value);
      this.committed = [...this.points];
    }
    this.selfUpdate = false;
    this.initial ??= [...this.points];
    if (changed.has('locale' as never) && this.locale)
      void catalog.load(this.locale).then(
        () => {
          this.requestUpdate();
          this.send('locale-change', { locale: this.locale });
        },
        () => undefined,
      );
    if (changed.has('loadBounds' as never)) void this.load();
  }

  protected override updated(): void {
    this.renders += 1;
    this.lastRenderMs = performance.now() - this.renderStart;
    if (this.renderBudget > 0 && this.lastRenderMs > this.renderBudget)
      this.send('budget', {
        ms: this.lastRenderMs,
        budget: this.renderBudget,
      });
    this.toggleAttribute('data-vertical', this.orientation === 'vertical');
    this.syncForm();
    const states = this.internals?.states;
    if (states)
      for (const [name, on] of [
        ['dirty', this.dirty],
        ['touched', this.touched],
        ['invalid', this.showInvalid],
        ['dragging', !!this.dragging],
        ['busy', this.busy],
      ] as const) {
        if (on) states.add(name);
        else states.delete(name);
      }
  }

  private get showInvalid(): boolean {
    return (
      this.invalid || (this.errors.length > 0 && (this.touched || !!this.error))
    );
  }

  // ---- interaction ---------------------------------------------------------

  private thumbs(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('.thumb')];
  }

  private get locked(): boolean {
    return (
      this.disabled ||
      this.disabledByForm ||
      this.readOnly ||
      this.busy ||
      this.loading
    );
  }

  private get flipped(): boolean {
    const rtl = this.orientation === 'horizontal' && this.direction === 'rtl';
    return this.reverse !== rtl;
  }

  private rawAt(event: { clientX: number; clientY: number }): number {
    const track = this.renderRoot.querySelector('.track')!;
    const box = track.getBoundingClientRect();
    const vertical = this.orientation === 'vertical';
    let ratio = vertical
      ? (box.bottom - event.clientY) / (box.height || 1)
      : (event.clientX - box.left) / (box.width || 1);
    if (vertical ? this.reverse : this.flipped) ratio = 1 - ratio;
    const { min, max } = this.shownBounds;
    const raw = valueAt(
      Math.max(0, Math.min(1, ratio)),
      min,
      max,
      this.scale,
      this.scaleExponent,
      this.scaleFn,
    );
    return this.magnetize(raw);
  }

  private magnetize(raw: number): number {
    if (!this.magnet || !this.marks) return raw;
    const { min, max } = this.bounds;
    return applyMagnetSnap(
      raw,
      this.marks.map((rawValue) => ({ rawValue, label: '' })),
      this.magnetRadius ?? (max - min) / 25,
    ).value;
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (this.locked || event.button > 0) return;
    this.touch();
    const target = event.target as HTMLElement;
    const thumb = target.closest<HTMLElement>('.thumb');
    const raw = this.rawAt(event);
    const all = !thumb && this.dragRange && target.classList.contains('fill');
    if (!thumb && !all) {
      if (this.allowAdd && this.addThumb(fromRawValue(raw, this.type))) return;
      if (!this.trackClick) return;
    }
    event.preventDefault();
    if (thumb) this.active = Number(thumb.dataset['index']);
    else if (!all)
      this.active = this.points.reduce(
        (best, p, i) =>
          Math.abs(p - raw) < Math.abs(this.points[best]! - raw) ||
          (p === this.points[best] && raw > p)
            ? i
            : best,
        0,
      );
    this.dragging = { all, start: raw, from: [...this.points] };
    this.send('input-start', this.detail(this.active, 'pointer'));
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    if (!thumb && !all) this.move(this.active, raw, 'track');
    this.thumbs()[this.active]?.focus({ preventScroll: true });
    this.requestUpdate();
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    const drag = this.dragging;
    if (!drag) return;
    const raw = this.rawAt(event);
    if (drag.all) {
      const next = shiftPoints(drag.from, raw - drag.start, this.rules);
      if (this.setPoints(next))
        this.send('input', this.detail(this.active, 'pointer'));
      return;
    }
    this.move(this.active, raw, 'pointer');
    this.thumbs()[this.active]?.focus({ preventScroll: true });
  };

  private readonly onPointerEnd = (event: PointerEvent): void => {
    const drag = this.dragging;
    if (!drag) return;
    this.dragging = null;
    if (event.type === 'pointercancel') this.setPoints(drag.from);
    else this.commit('pointer');
    this.send('input-end', this.detail(this.active, 'pointer'));
    this.requestUpdate();
  };

  private touch(): void {
    this.touchedFlag = true;
    if (this.loadFormatter && !this.lazyRequested) {
      this.lazyRequested = true;
      void this.loadFormatter().then(
        (format) => {
          this.lazyFormat = format;
          this.requestUpdate();
        },
        (error: unknown) => this.fail(error),
      );
    }
  }

  private onKeyDown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Escape') {
      if (this.dragging) {
        this.setPoints(this.dragging.from);
        this.dragging = null;
      }
      this.dismissed = true;
      this.popoverOpen = false;
      this.requestUpdate();
      return;
    }
    if (this.locked) return;
    if (
      this.allowRemove &&
      (event.key === 'Delete' || event.key === 'Backspace')
    ) {
      event.preventDefault();
      if (this.removeThumb(index)) this.focusThumb(this.active);
      return;
    }
    const action = resolveKeyAction(
      event.key,
      this.keymap,
      this.orientation === 'vertical',
      this.orientation === 'vertical' ? this.reverse : this.flipped,
    );
    if (!action) return;
    event.preventDefault();
    this.touch();
    const rules = this.rules;
    const stops = this.stopList.length;
    const coarse = resolveCoarseStep(
      this.coarseStep,
      rules.step,
      rules.max - rules.min,
      stops,
    );
    const fine = resolveFineStep(this.fineStep, rules.step, this.type, stops);
    const size = event.shiftKey ? coarse : event.altKey ? fine : rules.step;
    const at = this.points[index]!;
    const target =
      action === 'increment'
        ? at + size
        : action === 'decrement'
          ? at - size
          : action === 'pageUp'
            ? at + coarse
            : action === 'pageDown'
              ? at - coarse
              : action === 'min'
                ? rules.min
                : action === 'max'
                  ? rules.max
                  : null;
    if (target === null) {
      if (action === 'reset') this.reset();
      return;
    }
    this.send('input-start', this.detail(index, 'keyboard'));
    if (event.altKey) {
      // The fine step is allowed to leave the step grid.
      const exact = moveThumb(this.points, index, target, {
        ...rules,
        step: fine,
        precision: Math.max(rules.precision, 2),
      });
      this.active = exact.index;
      this.setPoints(exact.points);
      this.send('input', this.detail(exact.index, 'keyboard'));
    } else this.move(index, target, 'keyboard');
    this.send('keymap', { key: event.key, action });
    this.commit('keyboard');
    this.send('input-end', this.detail(this.active, 'keyboard'));
    void this.updateComplete.then(() => this.thumbs()[this.active]?.focus());
  }

  private onWheel(event: WheelEvent, index: number): void {
    if (!this.wheel || this.locked) return;
    if (!matchesWheelModifier(event, this.wheelModifier)) return;
    const delta = normalizeWheelDelta(event, this.flipped);
    if (!delta) return;
    event.preventDefault();
    this.move(
      index,
      this.points[index]! + Math.sign(delta) * this.rules.step,
      'wheel',
    );
    this.commit('wheel');
  }

  private onEntry(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const raw = this.stopList.length
      ? this.rawOf(input.value)
      : toRawValue(input.value, this.type);
    if (raw === null) {
      this.entry = this.text('rangeSliderInvalidInput');
      this.requestUpdate();
      return;
    }
    this.entry = '';
    this.touch();
    this.move(index, raw, 'input');
    this.commit('input');
    input.value = String(this.externalOf(this.points)[index] ?? '');
    this.requestUpdate();
  }

  private nudge(index: number, direction: number): void {
    if (this.locked) return;
    this.touch();
    this.move(
      index,
      this.points[index]! + direction * this.rules.step,
      'button',
    );
    this.commit('button');
  }

  // ---- render --------------------------------------------------------------

  private thumbName(index: number): string {
    const label = this.label || this.text('rangeSliderLabel');
    if (this.points.length > 2)
      return this.text('rangeSliderThumb', {
        label,
        index: index + 1,
        count: this.points.length,
      });
    if (this.single) return label;
    return this.text(index === 0 ? 'rangeSliderFrom' : 'rangeSliderTo', {
      label,
    });
  }

  private at(raw: number): number {
    const { min, max } = this.shownBounds;
    return (
      positionOf(raw, min, max, this.scale, this.scaleExponent, this.scaleFn) *
      100
    );
  }

  /** Visual start and length in percent, honouring `reverse`. */
  private span(from: number, to: number): string {
    let a = this.at(from);
    let b = this.at(to);
    if (this.reverse) [a, b] = [100 - b, 100 - a];
    return `--s:${a}%;--w:${Math.max(0, b - a)}%`;
  }

  private spot(raw: number): string {
    const p = this.at(raw);
    return `--s:${this.reverse ? 100 - p : p}%`;
  }

  private renderBars(): TemplateResult[] {
    const { min, max } = this.shownBounds;
    const points = this.points;
    const bar = (from: number, to: number) =>
      html`<span class="fill" part="fill" style=${this.span(from, to)}></span>`;
    if (this.segments?.length || this.palette) {
      const edges = [min, ...points, max];
      const colors = this.palette
        ? colorScale(this.palette, edges.length - 1)
        : [];
      return edges.slice(1).map((to, i) => {
        const segment = this.segments?.[i];
        return html`<span
          class="segment"
          part="segment"
          data-tone=${segment?.tone ?? 'neutral'}
          title=${segment?.label ?? ''}
          style=${`${this.span(edges[i]!, to)}${colors[i] ? `;background:${colors[i]}` : ''}`}
        ></span>`;
      });
    }
    if (this.fill === 'none' || !points.length) return [];
    if (this.mode === 'at-least') return [bar(points[0]!, max)];
    if (this.mode === 'at-most' || this.mode === 'single')
      return [bar(min, points[0]!)];
    if (this.fill === 'outside')
      return [bar(min, points[0]!), bar(points.at(-1)!, max)];
    return [bar(points[0]!, points.at(-1)!)];
  }

  private renderHistogram() {
    if (!this.visible) return nothing;
    const { min, max } = this.shownBounds;
    let counts = this.histogram ?? [];
    let note = '';
    if (!counts.length && this.data?.length) {
      const result = binData(this.data, this.bins, min, max, this.maxPoints);
      counts = result.counts;
      if (this.data.length > counts.length * 100)
        note = this.text('rangeSliderSummarised', {
          total: result.total,
          bins: counts.length,
        });
    }
    if (!counts.length) return nothing;
    const peak = Math.max(...counts, 1);
    const from = this.points[0] ?? min;
    const to = this.points.at(-1) ?? max;
    return html`<div class="histogram" part="histogram" aria-hidden="true">
        ${counts.map((count, i) => {
          const middle = min + ((i + 0.5) / counts.length) * (max - min);
          return html`<span
            ?data-in=${middle >= from && middle <= to}
            style=${`--h:${(count / peak) * 100}%`}
          ></span>`;
        })}
      </div>
      ${note ? html`<small>${note}</small>` : nothing}`;
  }

  private renderTicks() {
    if (!this.visible || this.orientation === 'vertical') return nothing;
    const { min, max } = this.shownBounds;
    const stops = this.stopList;
    let ticks;
    try {
      ticks = stops.length
        ? stops.map((s) => ({
            rawValue: s.index,
            major: true,
            showLabel: true,
            label: s.label,
          }))
        : computeTicks({
            ticks: this.ticks,
            minorTicks: 0,
            min,
            max,
            step: this.rules.step,
            scale: this.scale,
            scaleExponent: this.scaleExponent,
            scaleFn: this.scaleFn,
            axis: this.axis,
            type: this.type,
            locale: this.language,
            timeZone: this.timeZone || 'UTC',
            trackWidth: this.width,
            formatTick: (raw) => this.formatValue(raw),
            tickFormat: this.tickFormat as never,
          });
    } catch (error) {
      this.fail(error);
      return nothing;
    }
    if (!ticks.length) return nothing;
    return html`<div class="ticks" aria-hidden="true">
      ${ticks.map(
        (tick) =>
          html`<span class="tick" part="tick" style=${this.spot(tick.rawValue)}>
            ${
              tick.showLabel
                ? html`<span
                    >${
                      stops.length || !this.tickFormat
                        ? tick.label
                        : this.custom(this.tickFormat, tick.rawValue)
                    }</span
                  >`
                : nothing
            }
          </span>`,
      )}
    </div>`;
  }

  private renderThumb(raw: number, index: number) {
    const rules = this.rules;
    const text = this.thumbText(index);
    const crossing = rules.crossing !== 'stop' || rules.gapMode === 'push';
    const low =
      !crossing && index > 0
        ? this.points[index - 1]! + rules.minGap
        : rules.min;
    const high =
      !crossing && index < this.points.length - 1
        ? this.points[index + 1]! - rules.minGap
        : rules.max;
    const tip = this.custom(this.tooltipFormat, raw) ?? text;
    return html`<span
      class="thumb"
      part="thumb"
      role="slider"
      tabindex=${this.disabled || this.disabledByForm ? -1 : 0}
      data-index=${index}
      data-testid=${this.testid ? `${this.testid}-thumb-${index}` : nothing}
      ?data-dragging=${this.dragging && this.active === index}
      ?data-dismissed=${this.dismissed}
      style=${this.spot(raw)}
      aria-label=${this.thumbName(index)}
      aria-valuemin=${low}
      aria-valuemax=${high}
      aria-valuenow=${raw}
      aria-valuetext=${this.thumbText(index, true)}
      aria-orientation=${this.orientation}
      aria-disabled=${String(this.disabled || this.disabledByForm)}
      aria-readonly=${String(this.readOnly)}
      aria-invalid=${String(this.showInvalid)}
      aria-describedby="description"
      aria-posinset=${index + 1}
      aria-setsize=${this.points.length}
      @keydown=${(e: KeyboardEvent) => this.onKeyDown(e, index)}
      @wheel=${(e: WheelEvent) => this.onWheel(e, index)}
      @focus=${() => {
        this.active = index;
        this.dismissed = false;
        this.touch();
        this.send('focus-change', { index });
        this.requestUpdate();
      }}
    >
      ${this.thumbTemplate ? this.thumbTemplate(index, text) : nothing}
      <span class="bubble" part="tooltip" aria-hidden="true"
        ><slot name=${index === this.active ? 'tooltip' : `tooltip-${index}`}
          >${
            this.callout && this.points.length > 1
              ? `${tip} (${this.pointsText([this.points[0]!, this.points.at(-1)!])})`
              : tip
          }</slot
        ></span
      >
    </span>`;
  }

  private icon(source: string) {
    if (!source) return nothing;
    return html`<span class="icon" part="icon" aria-hidden="true"
      >${
        /^(data:|https?:|\/)/.test(source)
          ? html`<img src=${source} alt="" />`
          : source
      }</span
    >`;
  }

  private renderControl(): TemplateResult {
    const { min, max } = this.shownBounds;
    const edges = this.reverse ? [max, min] : [min, max];
    return html`
      ${this.renderHistogram()}
      <div class="row">
        ${this.icon(this.startIcon)}
        <div class="track-box">
          <div
            class="track"
            part="track"
            style=${
              this.touchAction
                ? `--war-range-slider-touch-action:${this.touchAction}`
                : ''
            }
            @pointerdown=${this.onPointerDown}
            @pointermove=${this.onPointerMove}
            @pointerup=${this.onPointerEnd}
            @pointercancel=${this.onPointerEnd}
          >
            ${this.renderBars()}
            ${(this.blockedZones ?? []).map(
              (z) =>
                html`<span
                  class="zone"
                  part="zone"
                  title=${z.label ?? ''}
                  style=${this.span(
                    toRawValue(z.from, this.type) ?? min,
                    toRawValue(z.to, this.type) ?? max,
                  )}
                ></span>`,
            )}
            ${(this.markers ?? []).map(
              (m) =>
                html`<span
                  class="marker"
                  part="marker"
                  style=${this.spot(toRawValue(m.value, this.type) ?? min)}
                  >${m.label ? html`<span>${m.label}</span>` : nothing}</span
                >`,
            )}
            ${this.points.map((raw, i) => this.renderThumb(raw, i))}
          </div>
        </div>
        ${this.icon(this.endIcon)}
      </div>
      ${this.renderTicks()}
      ${
        this.endLabels
          ? html`<div class="ends" part="end-labels">
              <span>${this.formatValue(edges[0]!)}</span
              ><span>${this.formatValue(edges[1]!)}</span>
            </div>`
          : nothing
      }
    `;
  }

  private renderTools() {
    const presets = this.collator
      ? [...(this.presets ?? [])].sort((a, b) =>
          new Intl.Collator(this.language, { numeric: true }).compare(
            a.label,
            b.label,
          ),
        )
      : (this.presets ?? []);
    const button = (
      label: string,
      run: () => void,
      options: { pressed?: boolean; name?: string; part?: string } = {},
    ) =>
      html`<button
        type="button"
        part=${options.part ?? 'button'}
        aria-pressed=${
          options.pressed === undefined ? nothing : String(options.pressed)
        }
        aria-label=${options.name ?? nothing}
        ?disabled=${this.disabled || this.disabledByForm}
        @click=${run}
      >
        ${label}
      </button>`;
    const current = this.externalOf(this.points).join();
    const results =
      this.count && this.points.length
        ? this.text('rangeSliderResults', {
            count: this.count(this.points[0]!, this.points.at(-1)!),
          })
        : '';
    const pristineValue = this.pointsOf(this.defaultValue).join();
    return html`
      ${
        this.inputs
          ? html`<div class="tools">
              ${this.points.map(
                (_, i) =>
                  html`<input
                    part="input"
                    aria-label=${this.thumbName(i)}
                    type=${
                      this.type === 'date'
                        ? 'date'
                        : this.type === 'time'
                          ? 'time'
                          : 'text'
                    }
                    inputmode=${
                      this.type === 'number' && !this.stopList.length
                        ? 'decimal'
                        : nothing
                    }
                    .value=${String(this.externalOf(this.points)[i] ?? '')}
                    ?disabled=${this.disabled}
                    ?readonly=${this.readOnly}
                    @change=${(e: Event) => this.onEntry(e, i)}
                  />`,
              )}
            </div>`
          : nothing
      }
      ${
        this.keyboardAlternatives
          ? html`<div class="tools">
              ${this.points.map((_, i) => [
                button('−', () => this.nudge(i, -1), {
                  name: this.text('rangeSliderDecrease', {
                    name: this.thumbName(i),
                  }),
                }),
                html`<span>${this.thumbText(i)}</span>`,
                button('+', () => this.nudge(i, 1), {
                  name: this.text('rangeSliderIncrease', {
                    name: this.thumbName(i),
                  }),
                }),
                this.allowRemove && this.points.length > 2
                  ? button(this.text('rangeSliderRemove'), () =>
                      this.removeThumb(i),
                    )
                  : nothing,
              ])}
            </div>`
          : nothing
      }
      ${
        presets.length
          ? html`<div class="tools" part="presets">
              ${presets.map((preset) =>
                button(
                  preset.label,
                  () => {
                    this.touch();
                    this.applyValue(preset.value, 'preset');
                  },
                  {
                    pressed:
                      this.externalOf(this.pointsOf(preset.value)).join() ===
                      current,
                  },
                ),
              )}
            </div>`
          : nothing
      }
      ${
        this.chip && this.points.join() !== pristineValue
          ? html`<div class="tools">
              <button
                type="button"
                class="chip"
                part="chip"
                aria-label=${`${this.text('rangeSliderRemove')}: ${this.describe()}`}
                @click=${() => this.reset()}
              >
                ${
                  this.chipTemplate
                    ? this.chipTemplate(this.describe())
                    : `${this.label || this.text('rangeSliderFilter')}: ${this.describe()}`
                }
                ✕
              </button>
            </div>`
          : nothing
      }
      ${results ? html`<div part="results">${results}</div>` : nothing}
      ${
        this.brush
          ? html`<div class="tools">
              ${button('Zoom to selection', () => {
                const value = this.externalOf(this.points);
                this.zoomTo(value[0] ?? null, value.at(-1) ?? null);
              })}
              ${button('Zoom out', () => this.zoomOut())}
            </div>`
          : nothing
      }
      ${
        this.resetButton || this.clearButton || this.apply
          ? html`<div class="tools" part="actions">
              ${
                this.resetButton
                  ? button(this.text('rangeSliderReset'), () => this.reset())
                  : nothing
              }
              ${
                this.clearButton
                  ? button(this.text('rangeSliderClear'), () => this.clear())
                  : nothing
              }
              ${
                this.apply
                  ? button(
                      this.busy
                        ? this.text('rangeSliderLoading')
                        : this.text('rangeSliderApply'),
                      () => void this.submit(),
                    )
                  : nothing
              }
            </div>`
          : nothing
      }
    `;
  }

  override render(): TemplateResult {
    const label = this.label || this.text('rangeSliderLabel');
    const { min, max } = this.bounds;
    const problem = this.thrown;
    const empty = max <= min || (this.data !== null && !this.data.length);
    const brand = this.brand
      ? WarRangeSlider.createTheme({ color: this.brand }).tokens
      : {};
    const prefersDark =
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      ).matches ?? false;
    const style = [
      ...Object.entries(brand).map(([k, v]) => `${k}:${v}`),
      this.fontScale ? `--war-range-slider-font-scale:${this.fontScale}` : '',
      this.lineHeight
        ? `--war-range-slider-line-height:${this.lineHeight}`
        : '',
      this.writingMode !== 'horizontal-tb'
        ? `--war-range-slider-writing-mode:${this.writingMode}`
        : '',
    ]
      .filter(Boolean)
      .join(';');
    const errors = this.showInvalid ? this.errors : [];
    const tier =
      this.resizeMode === 'auto' && this.width > 0 && this.width < this.minSize
        ? 'compact'
        : 'full';
    const heading = html`<div class="head">
      <span class="label" part="label" id="label"
        >${this.bidi === 'off' ? label : html`<bdi>${label}</bdi>`}</span
      >
      <output part="output" dir=${this.bidi === 'isolate' ? 'auto' : nothing}
        ><bdi>${this.describe()}</bdi></output
      >
    </div>`;
    let body: TemplateResult;
    if (problem)
      body = html`<div class="error" role="alert">
        ${this.text('rangeSliderError')}: ${problem}
        <button type="button" @click=${() => this.retry()}>
          ${this.text('rangeSliderRetry')}
        </button>
      </div>`;
    else if (this.loading)
      body = html`<div role="status">${this.text('rangeSliderLoading')}</div>`;
    else if (empty)
      body = html`<div part="empty">
        <slot name="empty"
          >${this.emptyContent || this.text('rangeSliderEmpty')}</slot
        >
      </div>`;
    else body = html`${this.renderControl()}${this.renderTools()}`;
    const changes = this.changeSummary ? this.describeChanges() : '';
    const content = html`
      <div class="interactive">${body}</div>
      <div class="static">${label}: ${this.describe()}</div>
    `;
    return html`<div
      class="base"
      part="base"
      role="group"
      aria-label=${this.getAttribute('aria-label') ?? label}
      aria-describedby="description"
      aria-busy=${String(this.busy || this.loading)}
      data-testid=${this.testid ?? nothing}
      data-theme=${resolveSliderTheme(this, this.theme, prefersDark)}
      data-orientation=${this.orientation}
      data-size=${this.size}
      data-density=${this.density}
      data-variant=${this.variant}
      data-shape=${this.thumbShape}
      data-label=${this.labelPosition}
      data-tooltip=${this.tooltip}
      data-motion=${this.motion}
      data-forced=${this.forcedColors}
      data-touch=${this.touchTargets}
      data-tier=${tier}
      data-state=${this.dragging ? 'dragging' : this.dirty ? 'dirty' : 'pristine'}
      ?data-focus-only=${this.showOnFocus}
      ?data-disabled=${this.disabled || this.disabledByForm}
      ?data-readonly=${this.readOnly}
      ?data-invalid=${this.showInvalid}
      ?data-print=${this.print}
      style=${style}
    >
      ${
        this.nonce
          ? html`<style nonce=${this.nonce}>
              :host {
                --war-range-slider-nonce: 1;
              }
            </style>`
          : nothing
      }
      ${heading}
      ${
        this.filterPopover
          ? html`<button
                type="button"
                part="trigger"
                aria-expanded=${String(this.popoverOpen)}
                @click=${() => {
                  this.popoverOpen = !this.popoverOpen;
                }}
              >
                ${this.text('rangeSliderFilter')}
              </button>
              ${
                this.popoverOpen
                  ? html`<div class="panel" part="panel" role="group">
                      ${content}
                    </div>`
                  : nothing
              }`
          : html`<div>${content}</div>`
      }
      ${
        errors.length || this.entry
          ? html`<div class="error" role="alert">
              ${[...errors, this.entry].filter(Boolean).join(' ')}
            </div>`
          : nothing
      }
      ${
        this.warnings.length
          ? html`<div class="warning" role="status">
              ${this.warnings.join(' ')}
            </div>`
          : nothing
      }
      ${changes ? html`<div part="changes">${changes}</div>` : nothing}
      ${
        this.showKeymap
          ? html`<small part="keymap">${this.text('rangeSliderKeys')}</small>`
          : nothing
      }
      <div
        id="description"
        class=${this.textAlternative === 'visible' ? '' : 'sr'}
        ?hidden=${this.textAlternative === 'hidden'}
      >
        ${label}:
        ${this.describe()}${
          this.readOnly ? `. ${this.text('rangeSliderReadOnly')}` : ''
        }.
        ${this.getAttribute('aria-description') ?? ''}
      </div>
    </div>`;
  }
}

defineWarElement('range-slider', WarRangeSlider);
