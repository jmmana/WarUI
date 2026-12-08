import { createTheme, themes } from '@warlockcode/warui-themes';
import { html, nothing, svg, type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  downsample,
  extent,
  fillMissing,
  linePath,
  readPoints,
  rectPath,
  shapePath,
  slicePath,
  stats,
  type WarSparklineCurve,
  type WarSparklineDownsampleMethod,
  type WarSparklineNullHandling,
  type WarSparklinePoint,
  type WarSparklineShape,
  type WarSparklineType,
} from './sparkline-core.js';
import {
  sparklineMessages,
  type WarSparklineMessages,
} from './sparkline-messages.js';
import { sparklineStyles } from './sparkline-styles.js';

export { WarUIConfig };

export type WarSparklineTheme = 'auto' | 'light' | 'dark' | 'high-contrast';
export type WarSparklineSymbolSet = 'arrows' | 'line' | 'sign';

export interface WarSparklineSeries {
  name?: string;
  data: unknown;
  type?: WarSparklineType;
  color?: string;
  dash?: string;
  shape?: WarSparklineShape;
  hidden?: boolean;
  /** Set to `false` to leave the series out of the shared tooltip. */
  tooltip?: boolean;
}

export interface WarSparklineMarker {
  index?: number;
  value?: number;
  when?: (point: WarSparklinePoint) => boolean;
  shape?: WarSparklineShape;
  color?: string;
  size?: number;
}

export interface WarSparklineThreshold {
  value: number;
  color?: string;
  dash?: string;
  label?: string;
}

export interface WarSparklineVerticalMarker {
  x?: number;
  index?: number;
  color?: string;
  dash?: string;
  /** Share of the height where the line starts and ends, from 0 (top) to 1. */
  from?: number;
  to?: number;
}

export interface WarSparklineBand {
  from: number;
  to: number;
  color?: string;
  label?: string;
}

export interface WarSparklineRule {
  /** Match values above, below or equal. */
  above?: number;
  below?: number;
  equals?: number;
  index?: number;
  position?: 'min' | 'max' | 'first' | 'last';
  color?: string;
  shape?: WarSparklineShape;
  size?: number;
  /** Stop evaluating later rules for a matching point. */
  stop?: boolean;
}

export interface WarSparklinePointDetail {
  index: number;
  value: number | null;
  x: number;
  label: string;
  series: string;
  seriesIndex: number;
}

export interface WarSparklineActiveDetail {
  index: number;
  point: WarSparklinePointDetail | null;
  /** How the point became active. */
  source: 'pointer' | 'keyboard' | 'touch' | 'group' | 'api';
}

export interface WarSparklineErrorDetail {
  cause: 'empty' | 'short' | 'invalid' | 'source';
  message: string;
}

export interface WarSparklineThemeDetail {
  theme: WarSparklineTheme;
  resolved: 'light' | 'dark' | 'high-contrast';
}

export interface WarSparklineProgressDetail {
  done: number;
  total: number;
}

export interface WarSparklineThemeFile {
  version: 1;
  tokens: Record<string, string>;
}

export type WarSparklineFormatter = (point: WarSparklinePointDetail) => string;

export interface WarSparklineMetrics {
  /** Milliseconds of the last data, geometry and render steps. */
  data: number;
  geometry: number;
  render: number;
  renders: number;
  points: number;
  drawn: number;
}

export type WarSparklineSource =
  | ((
      push: (value: unknown) => void,
      fail: (error: unknown) => void,
    ) => () => void)
  | { subscribe: (observer: unknown) => unknown }
  | AsyncIterable<unknown>;

interface Shape {
  part: string;
  d: string;
  fill?: string;
  stroke?: string;
  width?: number;
  dash?: string;
  /** Data index, for state attributes and test hooks. */
  index?: number;
}

interface Series {
  name: string;
  type: WarSparklineType;
  color: string;
  dash: string;
  shape?: WarSparklineShape;
  tooltip: boolean;
  /** Windowed data before downsampling. */
  all: WarSparklinePoint[];
  points: WarSparklinePoint[];
}

interface Scene {
  shapes: Shape[];
  /** Pixel position of every drawn point of every series. */
  positions: Map<number, { x: number; y: number }>[];
}

const PALETTE = [
  'currentColor',
  'var(--war-color-primary)',
  'var(--war-color-success)',
  'var(--war-color-warning)',
  'var(--war-color-danger)',
  'var(--war-color-info)',
];
const DASHES = ['', '4 2', '1 2', '6 2 1 2', '8 3', '2 2'];
const SHAPES: readonly WarSparklineShape[] = [
  'circle',
  'square',
  'diamond',
  'triangle',
];
const SYMBOLS = {
  arrows: ['▲', '▼', '▶'],
  line: ['↗', '↘', '→'],
  sign: ['+', '−', '='],
} as const;
const sizes = new Map<string, Record<string, string>>();
const groups = new Map<string, Set<WarSparkline>>();
const live = new Set<WarSparkline>();
let totalRenders = 0;
let ids = 0;

let resizer: ResizeObserver | undefined;
const resized = new Map<Element, WarSparkline>();

/**
 * Compact inline chart: line, area, bar, win/loss, pie and bullet sparklines
 * with markers, tooltips, keyboard exploration, streaming and a text summary.
 * @tag war-sparkline
 *
 * @slot empty - Replaces the empty state text.
 * @slot tooltip - Static content shown inside the tooltip after the value.
 * @slot start - Content before the plot.
 * @slot end - Content after the plot.
 * @csspart plot - Drawing box.
 * @csspart data - Group of data shapes.
 * @csspart line - Line path.
 * @csspart area - Area path.
 * @csspart bar - Bar or column.
 * @csspart marker - Point marker.
 * @csspart band - Range band.
 * @csspart threshold - Threshold line.
 * @csspart tooltip - Tooltip box.
 * @csspart label - Start and end value labels.
 * @csspart trend - Trend indicator.
 * @csspart legend - Band and threshold legend.
 * @csspart empty - Empty or error state.
 *
 * @fires {CustomEvent<WarSparklinePointDetail>} war-point-click - A point was clicked or chosen with Enter.
 * @fires {CustomEvent<null>} war-background-click - The plot was clicked away from any point.
 * @fires {CustomEvent<WarSparklineActiveDetail>} war-active-change - The active point changed.
 * @fires {CustomEvent<WarSparklineErrorDetail>} war-data-error - The data is empty, short or invalid.
 * @fires {CustomEvent<WarSparklineThemeDetail>} war-theme-change - The theme changed.
 * @fires {CustomEvent<WarSparklineProgressDetail>} war-progress - Worker downsampling advanced.
 */
export class WarSparkline extends WarElement {
  static override styles = [WarElement.styles, sparklineStyles];

  static override properties = {
    data: { attribute: 'data' },
    values: { attribute: 'values' },
    series: { type: Array },
    type: { type: String, reflect: true },
    xField: { type: String, attribute: 'x-field' },
    yField: { type: String, attribute: 'y-field' },
    labelField: { type: String, attribute: 'label-field' },
    xType: { type: String, attribute: 'x-type' },
    categories: { type: Array },
    nullHandling: { type: String, attribute: 'null-handling' },
    connectNulls: { type: Boolean, attribute: 'connect-nulls' },
    min: { type: Number },
    max: { type: Number },
    domain: { type: Array },
    domainPadding: { type: Number, attribute: 'domain-padding' },
    baseline: { type: Number },
    baselineValue: { type: Number, attribute: 'baseline-value' },
    windowSize: { type: Number, attribute: 'window-size' },
    window: { type: Array },
    streaming: { type: Boolean },
    paused: { type: Boolean, reflect: true },
    normalise: { type: Boolean },
    normaliseMode: { type: String, attribute: 'normalise-mode' },
    downsample: {
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    downsampleMethod: { type: String, attribute: 'downsample-method' },
    maxPoints: { type: Number, attribute: 'max-points' },
    minPoints: { type: Number, attribute: 'min-points' },
    empty: { type: String },
    emptyTemplate: { attribute: false },
    error: { type: String },
    stroke: { type: String },
    strokeWidth: { type: Number, attribute: 'stroke-width' },
    strokeDasharray: { type: String, attribute: 'stroke-dasharray' },
    fill: { type: String },
    barWidth: { type: Number, attribute: 'bar-width' },
    barGap: { type: Number, attribute: 'bar-gap' },
    threshold: { type: Number },
    drawBand: { type: Number, attribute: 'draw-band' },
    curve: { type: String },
    interpolation: { type: String },
    tension: { type: Number },
    positiveColor: { type: String, attribute: 'positive-color' },
    negativeColor: { type: String, attribute: 'negative-color' },
    target: { type: Number },
    comparative: { type: Number },
    crisp: { type: Boolean },
    renderer: { type: String },
    backend: { type: String },
    autoThreshold: { type: Number, attribute: 'auto-threshold' },
    showStart: { type: Boolean, attribute: 'show-start' },
    showEnd: { type: Boolean, attribute: 'show-end' },
    endMarker: { type: String, attribute: 'end-marker' },
    showMin: { type: Boolean, attribute: 'show-min' },
    showMax: { type: Boolean, attribute: 'show-max' },
    allTies: { type: Boolean, attribute: 'all-ties' },
    markers: { type: Array },
    markerShape: { type: String, attribute: 'marker-shape' },
    thresholds: { type: Array },
    verticalMarkers: { type: Array },
    xMarkers: { type: Array },
    bands: { type: Array },
    spotColors: { type: Object },
    highlightSpots: { type: Boolean, attribute: 'highlight-spots' },
    showTrend: { type: Boolean, attribute: 'show-trend' },
    trendDisplay: { type: String, attribute: 'trend-display' },
    trendFrom: { type: String, attribute: 'trend-from' },
    clipMarkers: {
      attribute: 'clip-markers',
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    showBandLegend: { type: Boolean, attribute: 'show-band-legend' },
    rules: { type: Array },
    tooltip: { type: Boolean },
    tooltipFormat: { attribute: 'tooltip-format' },
    tooltipTemplate: { type: String, attribute: 'tooltip-template' },
    renderLabel: { attribute: false },
    tooltipPlacement: { type: String, attribute: 'tooltip-placement' },
    tooltipBoundary: { attribute: false },
    tooltipTrigger: { type: String, attribute: 'tooltip-trigger' },
    tooltipDismiss: { type: Number, attribute: 'tooltip-dismiss' },
    crosshair: { type: String },
    interactive: {
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    focusable: { type: Boolean },
    wrap: { type: Boolean },
    activeIndex: { type: Number, attribute: 'active-index' },
    group: { type: String },
    pauseOnInteract: { type: Boolean, attribute: 'pause-on-interact' },
    label: { type: String },
    description: { type: String },
    summary: { type: Boolean },
    summaryParts: { type: String, attribute: 'summary-parts' },
    summaryFn: { attribute: false },
    decorative: { type: Boolean, reflect: true },
    tableView: { type: Boolean, reflect: true, attribute: 'table-view' },
    tableToggle: { type: Boolean, attribute: 'table-toggle' },
    announce: { type: String },
    announceFormat: { attribute: false },
    announceDelay: { type: Number, attribute: 'announce-delay' },
    contrastMode: { type: String, reflect: true, attribute: 'contrast-mode' },
    forcedColors: { type: Boolean, attribute: 'forced-colors' },
    motion: { type: String },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    encodings: { type: Boolean },
    dashSet: { type: Array },
    markerShapes: { type: Array },
    sonify: { type: Boolean },
    sonifyRange: { type: Array },
    sonifySpeed: { type: Number, attribute: 'sonify-speed' },
    theme: { type: String, reflect: true },
    themeTransition: { type: Boolean, attribute: 'theme-transition' },
    size: { type: String, reflect: true },
    density: { type: String, reflect: true },
    inline: { type: Boolean, reflect: true },
    color: { type: String },
    trendColors: { type: Boolean, attribute: 'trend-colors' },
    trendThreshold: { type: Number, attribute: 'trend-threshold' },
    invertTrend: { type: Boolean, attribute: 'invert-trend' },
    brandColor: { type: String, attribute: 'brand-color' },
    lineJoin: { type: String, attribute: 'line-join' },
    lineCap: { type: String, attribute: 'line-cap' },
    locale: { type: String },
    messages: { type: Object },
    mirrorSeries: {
      attribute: 'mirror-series',
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    keyDirection: { type: String, attribute: 'key-direction' },
    valueFormat: { attribute: false },
    compact: { type: Boolean, reflect: true },
    unit: { type: String },
    currency: { type: String },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    calendar: { type: String },
    calendarSystem: { type: String, attribute: 'calendar-system' },
    timeZone: { type: String, attribute: 'time-zone' },
    dateFormat: { type: Object },
    showLabels: { type: Boolean, attribute: 'show-labels' },
    startLabel: { type: String, attribute: 'start-label' },
    endLabel: { type: String, attribute: 'end-label' },
    labelDir: { type: String, attribute: 'label-dir' },
    autoDetectDir: { type: Boolean, attribute: 'auto-detect-dir' },
    labelWrap: { type: Boolean, attribute: 'label-wrap' },
    labelMaxLength: { type: Number, attribute: 'label-max-length' },
    trendSymbols: { type: Array },
    symbolSet: { type: String, attribute: 'symbol-set' },
    dataSource: { attribute: false },
    valueGetter: { attribute: false },
    lazy: { type: Boolean },
    rootMargin: { type: String, attribute: 'root-margin' },
    placeholder: { type: String },
    resizeDebounce: { type: Number, attribute: 'resize-debounce' },
    pauseHidden: { type: Boolean, attribute: 'pause-hidden' },
    worker: { type: Boolean },
    testMode: { type: Boolean, attribute: 'test-mode' },
    seed: { type: Number },
    freezeTime: { type: Number, attribute: 'freeze-time' },
    metricsMarks: { type: Boolean, attribute: 'metrics-marks' },
    tip: { state: true },
    announcement: { state: true },
    boxWidth: { state: true },
    boxHeight: { state: true },
    visible: { state: true },
  };

  declare data: unknown;
  declare values: unknown;
  declare series: WarSparklineSeries[] | undefined;
  declare type: WarSparklineType;
  declare xField: string;
  declare yField: string;
  declare labelField: string;
  declare xType: 'linear' | 'category' | 'time';
  declare categories: string[] | undefined;
  declare nullHandling: WarSparklineNullHandling;
  declare connectNulls: boolean;
  declare min: number | undefined;
  declare max: number | undefined;
  declare domain: [number, number] | undefined;
  declare domainPadding: number;
  declare baseline: number | undefined;
  declare baselineValue: number | undefined;
  declare windowSize: number;
  declare window: [number, number] | undefined;
  declare streaming: boolean;
  declare paused: boolean;
  declare normalise: boolean;
  declare normaliseMode: 'unit' | 'percent';
  declare downsample: boolean;
  declare downsampleMethod: WarSparklineDownsampleMethod;
  declare maxPoints: number;
  declare minPoints: number;
  declare empty: string;
  declare emptyTemplate: unknown;
  declare error: string;
  declare stroke: string;
  declare strokeWidth: number | undefined;
  declare strokeDasharray: string;
  declare fill: string;
  declare barWidth: number | undefined;
  declare barGap: number | undefined;
  declare threshold: number | undefined;
  declare drawBand: number;
  declare curve: WarSparklineCurve;
  declare interpolation: WarSparklineCurve | undefined;
  declare tension: number;
  declare positiveColor: string;
  declare negativeColor: string;
  declare target: number | undefined;
  declare comparative: number | undefined;
  declare crisp: boolean;
  declare renderer: 'svg' | 'canvas' | 'auto';
  declare backend: 'svg' | 'canvas' | 'auto' | undefined;
  declare autoThreshold: number;
  declare showStart: boolean;
  declare showEnd: boolean;
  declare endMarker: WarSparklineShape | undefined;
  declare showMin: boolean;
  declare showMax: boolean;
  declare allTies: boolean;
  declare markers: WarSparklineMarker[] | undefined;
  declare markerShape: WarSparklineShape;
  declare thresholds: (WarSparklineThreshold | number)[] | undefined;
  declare verticalMarkers: WarSparklineVerticalMarker[] | undefined;
  declare xMarkers: number[] | undefined;
  declare bands: WarSparklineBand[] | undefined;
  declare spotColors:
    { first?: string; last?: string; min?: string; max?: string } | undefined;
  declare highlightSpots: boolean;
  declare showTrend: boolean;
  declare trendDisplay: 'arrow' | 'delta' | 'both';
  declare trendFrom: 'first' | 'previous';
  declare clipMarkers: boolean;
  declare showBandLegend: boolean;
  declare rules: WarSparklineRule[] | undefined;
  declare tooltip: boolean;
  declare tooltipFormat: WarSparklineFormatter | string | undefined;
  declare tooltipTemplate: string;
  declare renderLabel: WarSparklineFormatter | undefined;
  declare tooltipPlacement: 'auto' | 'top' | 'bottom' | 'start' | 'end';
  declare tooltipBoundary: HTMLElement | undefined;
  declare tooltipTrigger: string;
  declare tooltipDismiss: number;
  declare crosshair: 'none' | 'x' | 'y' | 'both';
  declare interactive: boolean;
  declare focusable: boolean;
  declare wrap: boolean;
  declare activeIndex: number;
  declare group: string;
  declare pauseOnInteract: boolean;
  declare label: string;
  declare description: string;
  declare summary: boolean;
  declare summaryParts: string;
  declare summaryFn: ((points: WarSparklinePoint[]) => string) | undefined;
  declare decorative: boolean;
  declare tableView: boolean;
  declare tableToggle: boolean;
  declare announce: 'off' | 'value' | 'full';
  declare announceFormat: WarSparklineFormatter | undefined;
  declare announceDelay: number;
  declare contrastMode: 'auto' | 'more' | 'forced';
  declare forcedColors: boolean;
  declare motion: 'auto' | 'full' | 'none';
  declare respectReducedMotion: boolean;
  declare encodings: boolean;
  declare dashSet: string[] | undefined;
  declare markerShapes: WarSparklineShape[] | undefined;
  declare sonify: boolean;
  declare sonifyRange: [number, number];
  declare sonifySpeed: number;
  declare theme: WarSparklineTheme | '';
  declare themeTransition: boolean;
  declare size: string;
  declare density: '' | 'compact' | 'comfortable' | 'spacious';
  declare inline: boolean;
  declare color: string;
  declare trendColors: boolean;
  declare trendThreshold: number;
  declare invertTrend: boolean;
  declare brandColor: string;
  declare lineJoin: 'round' | 'miter' | 'bevel' | '';
  declare lineCap: 'round' | 'butt' | 'square' | '';
  declare locale: string;
  declare messages: Partial<WarSparklineMessages> | undefined;
  declare mirrorSeries: boolean;
  declare keyDirection: 'auto' | 'ltr' | 'rtl';
  declare valueFormat:
    Intl.NumberFormatOptions | ((value: number) => string) | undefined;
  declare compact: boolean;
  declare unit: string;
  declare currency: string;
  declare numberingSystem: string;
  declare calendar: string;
  declare calendarSystem: string;
  declare timeZone: string;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare showLabels: boolean;
  declare startLabel: string;
  declare endLabel: string;
  declare labelDir: '' | 'ltr' | 'rtl' | 'auto';
  declare autoDetectDir: boolean;
  declare labelWrap: boolean;
  declare labelMaxLength: number;
  declare trendSymbols: [string, string, string] | undefined;
  declare symbolSet: WarSparklineSymbolSet;
  declare dataSource: WarSparklineSource | undefined;
  declare valueGetter: ((item: unknown) => unknown) | undefined;
  declare lazy: boolean;
  declare rootMargin: string;
  declare placeholder: string;
  declare resizeDebounce: number;
  declare pauseHidden: boolean;
  declare worker: boolean;
  declare testMode: boolean;
  declare seed: number;
  declare freezeTime: number | undefined;
  declare metricsMarks: boolean;
  declare private tip: { text: string; x: number; y: number } | null;
  declare private announcement: string;
  declare private boxWidth: number;
  declare private boxHeight: number;
  declare private visible: boolean;

  private readonly uid = `war-sparkline-${++ids}`;
  private model: Series[] = [];
  private scene: Scene = { shapes: [], positions: [] };
  private metrics: WarSparklineMetrics = {
    data: 0,
    geometry: 0,
    render: 0,
    renders: 0,
    points: 0,
    drawn: 0,
  };
  private pending: unknown[] = [];
  private held: unknown[] = [];
  private frame = 0;
  private interacting = false;
  private stopSource: (() => void) | undefined;
  private resizeTimer: ReturnType<typeof setTimeout> | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private tipTimer: ReturnType<typeof setTimeout> | undefined;
  private lastAnnounce = 0;
  private audio: AudioContext | undefined;
  private seenObserver: IntersectionObserver | undefined;
  private job: { worker: Worker; url: string; done: () => void } | undefined;
  private workerPoints = new Map<number, WarSparklinePoint[]>();
  private errorCause = '';
  private tabIndexSet = false;

  constructor() {
    super();
    this.data = [];
    this.type = 'line';
    this.xField = 'x';
    this.yField = 'y';
    this.labelField = 'label';
    this.xType = 'linear';
    this.nullHandling = 'gap';
    this.connectNulls = false;
    this.domainPadding = 0;
    this.windowSize = 0;
    this.streaming = false;
    this.paused = false;
    this.normalise = false;
    this.normaliseMode = 'unit';
    this.downsample = true;
    this.downsampleMethod = 'lttb';
    this.maxPoints = 500;
    this.minPoints = 1;
    this.empty = '';
    this.error = '';
    this.stroke = '';
    this.strokeDasharray = '';
    this.fill = '';
    this.drawBand = 0;
    this.curve = 'linear';
    this.tension = 1;
    this.positiveColor = '';
    this.negativeColor = '';
    this.crisp = false;
    this.renderer = 'svg';
    this.autoThreshold = 1000;
    this.showStart = false;
    this.showEnd = false;
    this.showMin = false;
    this.showMax = false;
    this.allTies = false;
    this.markerShape = 'circle';
    this.highlightSpots = false;
    this.showTrend = false;
    this.trendDisplay = 'both';
    this.trendFrom = 'first';
    this.clipMarkers = true;
    this.showBandLegend = false;
    this.tooltip = true;
    this.tooltipTemplate = '';
    this.tooltipPlacement = 'auto';
    this.tooltipTrigger = 'hover focus tap';
    this.tooltipDismiss = 0;
    this.crosshair = 'none';
    this.interactive = true;
    this.focusable = true;
    this.wrap = false;
    this.activeIndex = -1;
    this.group = '';
    this.pauseOnInteract = false;
    this.label = '';
    this.description = '';
    this.summary = false;
    this.summaryParts = 'direction extremes last';
    this.decorative = false;
    this.tableView = false;
    this.tableToggle = false;
    this.announce = 'value';
    this.announceDelay = 100;
    this.contrastMode = 'auto';
    this.forcedColors = false;
    this.motion = 'auto';
    this.respectReducedMotion = true;
    this.encodings = false;
    this.sonify = false;
    this.sonifyRange = [220, 880];
    this.sonifySpeed = 8;
    this.theme = '';
    this.themeTransition = false;
    this.size = '';
    this.density = '';
    this.inline = false;
    this.color = '';
    this.trendColors = false;
    this.trendThreshold = 0;
    this.invertTrend = false;
    this.brandColor = '';
    this.lineJoin = '';
    this.lineCap = '';
    this.locale = '';
    this.mirrorSeries = true;
    this.keyDirection = 'auto';
    this.compact = false;
    this.unit = '';
    this.currency = '';
    this.numberingSystem = '';
    this.calendar = '';
    this.calendarSystem = '';
    this.timeZone = '';
    this.showLabels = false;
    this.startLabel = '';
    this.endLabel = '';
    this.labelDir = '';
    this.autoDetectDir = false;
    this.labelWrap = false;
    this.labelMaxLength = 0;
    this.symbolSet = 'arrows';
    this.lazy = false;
    this.rootMargin = '100px';
    this.placeholder = '';
    this.resizeDebounce = 0;
    this.pauseHidden = false;
    this.worker = false;
    this.testMode = false;
    this.seed = 1;
    this.metricsMarks = false;
    this.tip = null;
    this.announcement = '';
    this.boxWidth = 120;
    this.boxHeight = 32;
    this.visible = true;
    this.addEventListener('keydown', (event) => this.onKey(event));
    this.addEventListener('focus', () => {
      if (!this.triggers('focus') || this.activeIndex >= 0) return;
      this.setActive(this.count - 1, 'keyboard');
    });
    this.addEventListener('blur', () => this.leave('keyboard'));
  }

  /** Live instances, shared observers and total renders on this page. */
  static get renderStats(): {
    instances: number;
    observed: number;
    renders: number;
  } {
    return {
      instances: live.size,
      observed: resized.size,
      renders: totalRenders,
    };
  }

  static get memoryStats(): { instances: number; groups: number } {
    return { instances: live.size, groups: groups.size };
  }

  /** Registers a `size` preset made of `--war-sparkline-*` tokens. */
  static registerSize(name: string, tokens: Record<string, string>): void {
    sizes.set(name, tokens);
  }

  /** Light and dark token sets from one brand colour, with contrast results. */
  static generateTheme(brandColor: string) {
    return {
      light: createTheme({ color: brandColor, scheme: 'light' }),
      dark: createTheme({ color: brandColor, scheme: 'dark' }),
    };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    live.add(this);
    this.disposables.add(() => live.delete(this));
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    this.disposables.add(() => this.release());
    this.joinGroup();
    this.observeBox();
    this.subscribeSource();
    const view = this.ownerDocument.defaultView;
    const scheme = view?.matchMedia?.('(prefers-color-scheme: dark)');
    if (scheme?.addEventListener) {
      const changed = () => this.theme === 'auto' && this.themeChanged();
      scheme.addEventListener('change', changed);
      this.disposables.add(() => scheme.removeEventListener('change', changed));
    }
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && this.tip) this.tip = null;
    };
    this.ownerDocument.addEventListener('keydown', dismiss);
    this.disposables.add(() =>
      this.ownerDocument.removeEventListener('keydown', dismiss),
    );
  }

  /** Releases observers, timers, workers and subscriptions; safe to call twice. */
  dispose(): void {
    this.release();
  }

  /** Stops the `dataSource` subscription. */
  unsubscribe(): void {
    this.stopSource?.();
    this.stopSource = undefined;
  }

  private release(): void {
    this.unsubscribe();
    this.cancel();
    this.stop();
    clearTimeout(this.resizeTimer);
    clearTimeout(this.announceTimer);
    clearTimeout(this.tipTimer);
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    const plot = this.renderRoot?.querySelector('[part="plot"]');
    if (plot) {
      resizer?.unobserve(plot);
      resized.delete(plot);
    }
    this.seenObserver?.disconnect();
    this.seenObserver = undefined;
    this.leaveGroup();
    this.workerPoints.clear();
  }

  private observeBox(): void {
    void this.updateComplete.then(() => {
      const plot = this.renderRoot.querySelector('[part="plot"]');
      if (!plot || !this.isConnected) return;
      if (typeof ResizeObserver === 'function') {
        resizer ??= new ResizeObserver((entries) => {
          for (const entry of entries)
            resized.get(entry.target)?.resize(entry.contentRect);
        });
        resized.set(plot, this);
        resizer.observe(plot);
      }
      if (
        (this.lazy || this.pauseHidden) &&
        typeof IntersectionObserver === 'function'
      ) {
        if (this.lazy) this.visible = false;
        this.seenObserver = new IntersectionObserver(
          (entries) => {
            const seen = entries.at(-1)!.isIntersecting;
            if (seen || this.pauseHidden) this.visible = seen;
            if (seen && !this.pauseHidden) this.seenObserver?.disconnect();
          },
          { rootMargin: this.rootMargin },
        );
        this.seenObserver.observe(this);
      }
    });
  }

  private resize(rect: { width: number; height: number }): void {
    const apply = () => {
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (!width || !height) return;
      this.boxWidth = width;
      this.boxHeight = height;
    };
    clearTimeout(this.resizeTimer);
    if (this.resizeDebounce > 0)
      this.resizeTimer = setTimeout(apply, this.resizeDebounce);
    else apply();
  }

  private joinGroup(): void {
    this.leaveGroup();
    if (!this.group) return;
    let members = groups.get(this.group);
    if (!members) groups.set(this.group, (members = new Set()));
    members.add(this);
  }

  private leaveGroup(): void {
    for (const [name, members] of groups) {
      members.delete(this);
      if (!members.size) groups.delete(name);
    }
  }

  private subscribeSource(): void {
    this.unsubscribe();
    const source = this.dataSource;
    if (!source || !this.isConnected) return;
    let active = true;
    const push = (value: unknown) => {
      if (!active) return;
      if (Array.isArray(value) && Array.isArray(value[0])) this.data = value;
      else this.append(value);
    };
    const fail = (error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      this.error = message;
      this.emit<WarSparklineErrorDetail>('data-error', {
        cause: 'source',
        message,
      });
    };
    let stop: (() => void) | undefined;
    if (typeof source === 'function') stop = source(push, fail);
    else if ('subscribe' in source) {
      const handle = source.subscribe({ next: push, error: fail }) as
        (() => void) | { unsubscribe(): void } | undefined;
      stop =
        typeof handle === 'function' ? handle : () => handle?.unsubscribe();
    } else {
      const iterator = source[Symbol.asyncIterator]();
      void (async () => {
        try {
          for (;;) {
            const next = await iterator.next();
            if (!active || next.done) return;
            push(next.value);
          }
        } catch (error) {
          fail(error);
        }
      })();
      stop = () => void iterator.return?.();
    }
    this.stopSource = () => {
      active = false;
      stop?.();
    };
  }

  /** Adds one or more points; they are drawn together in the next frame. */
  append(...points: unknown[]): void {
    if (this.paused || (this.pauseOnInteract && this.interacting)) {
      this.held.push(...points);
      return;
    }
    this.pending.push(...points);
    if (this.frame) return;
    if (typeof requestAnimationFrame !== 'function' || this.testMode) {
      this.flush();
      return;
    }
    this.frame = requestAnimationFrame(() => this.flush());
  }

  /** Alias of `append`. */
  push(...points: unknown[]): void {
    this.append(...points);
  }

  private flush(): void {
    this.frame = 0;
    if (!this.pending.length) return;
    const current = Array.isArray(this.data)
      ? (this.data as unknown[])
      : readPoints(this.data).map((p) => p.y);
    let next = current.concat(this.pending);
    this.pending = [];
    if (this.streaming && this.windowSize > 0)
      next = next.slice(-this.windowSize);
    this.data = next;
  }

  private resume(): void {
    if (this.paused || (this.pauseOnInteract && this.interacting)) return;
    if (!this.held.length) return;
    const held = this.held;
    this.held = [];
    this.append(...held);
  }

  /** The points that are currently shown (after window and missing value handling). */
  get shownPoints(): WarSparklinePoint[] {
    return this.model[0]?.all ?? [];
  }

  private get count(): number {
    return Math.max(0, ...this.model.map((s) => s.points.length));
  }

  private get resolvedLocale(): string {
    const wanted =
      this.locale ||
      WarUIConfig.get().locale ||
      closestAttribute(this, 'lang') ||
      'en';
    try {
      return Intl.getCanonicalLocales(wanted)[0]!;
    } catch {
      return 'en';
    }
  }

  private get text(): WarSparklineMessages {
    return sparklineMessages(this.resolvedLocale, {
      ...WarUIConfig.get().i18n,
      ...this.messages,
    });
  }

  /** Formats a number with the locale, unit, currency, compact and digit settings. */
  formatValue(value: number | null): string {
    if (value === null) return '—';
    if (typeof this.valueFormat === 'function') return this.valueFormat(value);
    const options: Intl.NumberFormatOptions & { numberingSystem?: string } = {
      ...(this.compact ? { notation: 'compact' } : {}),
      ...(this.currency ? { style: 'currency', currency: this.currency } : {}),
      ...(this.unit ? { style: 'unit', unit: this.unit } : {}),
      ...this.valueFormat,
      ...(this.numberingSystem
        ? { numberingSystem: this.numberingSystem }
        : {}),
    };
    try {
      return new Intl.NumberFormat(this.resolvedLocale, options).format(value);
    } catch {
      // An unknown unit identifier is shown as a plain suffix.
      const plain = new Intl.NumberFormat(this.resolvedLocale).format(value);
      return this.unit ? `${plain} ${this.unit}` : plain;
    }
  }

  /** Formats a time with the locale, time zone, calendar and digit settings. */
  formatDate(value: number): string {
    const calendar = this.calendarSystem || this.calendar;
    const locale = new Intl.Locale(this.resolvedLocale, {
      ...(calendar ? { calendar } : {}),
      ...(this.numberingSystem
        ? { numberingSystem: this.numberingSystem }
        : {}),
    }).toString();
    try {
      return new Intl.DateTimeFormat(locale, {
        ...(this.dateFormat ?? { dateStyle: 'medium' }),
        ...(this.timeZone ? { timeZone: this.timeZone } : {}),
      }).format(value);
    } catch {
      return new Date(value).toISOString();
    }
  }

  private build(): void {
    const start = performance.now();
    const defs: WarSparklineSeries[] = this.series?.length
      ? this.series
      : [{ data: this.values ?? this.data }];
    let total = 0;
    this.model = defs.flatMap((def, order) => {
      if (def.hidden) return [];
      const raw = this.valueGetter ? this.valueGetter(def.data) : def.data;
      let all = readPoints(
        raw,
        {
          xField: this.xField,
          yField: this.yField,
          labelField: this.labelField,
        },
        this.categories,
      );
      total += all.length;
      if (this.window) all = all.slice(this.window[0], this.window[1]);
      if (this.windowSize > 0) all = all.slice(-this.windowSize);
      all = fillMissing(
        all,
        this.connectNulls ? 'interpolate' : this.nullHandling,
      ).map((p, index) => ({ ...p, index }));
      if (this.xType === 'category')
        all = all.map((p) => ({ ...p, x: p.index }));
      else if (all.some((p, i) => i && p.x < all[i - 1]!.x))
        all = [...all]
          .sort((a, b) => a.x - b.x)
          .map((p, index) => ({ ...p, index }));
      const limit = this.maxPoints;
      let points = all;
      if (this.downsample && limit > 2 && all.length > limit)
        points = (
          this.workerPoints.get(order) ??
          (this.worker && typeof Worker === 'function'
            ? this.startWorker(order, all, limit)
            : downsample(all, limit, this.downsampleMethod))
        ).map((p, index) => ({ ...p, index }));
      return [
        {
          name: def.name ?? '',
          type: def.type ?? this.type,
          color:
            def.color ??
            (order === 0
              ? this.stroke || this.color || 'currentColor'
              : PALETTE[order % PALETTE.length]!),
          dash:
            def.dash ??
            (this.encodings
              ? (this.dashSet ?? DASHES)[
                  order % (this.dashSet ?? DASHES).length
                ]!
              : ''),
          shape:
            def.shape ??
            (this.encodings
              ? (this.markerShapes ?? SHAPES)[
                  order % (this.markerShapes ?? SHAPES).length
                ]
              : undefined),
          tooltip: def.tooltip !== false,
          all,
          points,
        },
      ];
    });
    this.metrics.data = performance.now() - start;
    this.metrics.points = total;
    this.metrics.drawn = this.model.reduce((n, s) => n + s.points.length, 0);
  }

  private startWorker(
    order: number,
    points: WarSparklinePoint[],
    limit: number,
  ): WarSparklinePoint[] {
    this.cancel();
    // The worker receives the same pure function, so both paths give equal results.
    const source = `const run=${downsample.toString()};onmessage=(e)=>{const{points,max,method}=e.data;postMessage({done:0});const out=run(points,max,method);postMessage({done:1,out})}`;
    const url = URL.createObjectURL(
      new Blob([source], { type: 'text/javascript' }),
    );
    const worker = new Worker(url);
    let finish = () => {};
    const whenDone = new Promise<void>((resolve) => (finish = resolve));
    this.job = { worker, url, done: finish };
    this.working = whenDone;
    worker.onmessage = (event: MessageEvent) => {
      const { done, out } = event.data as {
        done: number;
        out?: WarSparklinePoint[];
      };
      this.emit<WarSparklineProgressDetail>('progress', { done, total: 1 });
      if (!out) return;
      this.workerPoints.set(order, out);
      this.cancel();
      this.requestUpdate('data');
    };
    worker.onerror = () => {
      this.workerPoints.set(
        order,
        downsample(points, limit, this.downsampleMethod),
      );
      this.cancel();
      this.requestUpdate('data');
    };
    worker.postMessage({
      points: points.map((p) => ({ ...p, raw: null })),
      max: limit,
      method: this.downsampleMethod,
    });
    return [];
  }

  private working: Promise<void> | undefined;

  /** Cancels a running worker job. */
  cancel(): void {
    if (!this.job) return;
    this.job.worker.terminate();
    URL.revokeObjectURL(this.job.url);
    this.job.done();
    this.job = undefined;
  }

  private get mirrored(): boolean {
    return this.mirrorSeries && this.direction === 'rtl';
  }

  private draw(): void {
    const start = performance.now();
    const shapes: Shape[] = [];
    const positions: Scene['positions'] = [];
    const width = this.boxWidth;
    const height = this.boxHeight;
    const main = this.model[0];
    this.scene = { shapes, positions };
    if (!main || !this.visible || this.problem()) {
      this.metrics.geometry = performance.now() - start;
      return;
    }
    if (this.type === 'pie') this.drawPie(shapes, positions);
    else if (this.type === 'bullet') this.drawBullet(shapes, positions);
    else this.drawCartesian(shapes, positions, width, height);
    this.metrics.geometry = performance.now() - start;
  }

  private drawPie(shapes: Shape[], positions: Scene['positions']): void {
    const points = this.model[0]!.points;
    const values = points.map((p) => Math.max(0, p.y ?? 0));
    const total = values.reduce((a, b) => a + b, 0);
    if (!total) return;
    const r = Math.min(this.boxWidth, this.boxHeight) / 2 - 1;
    const cx = this.boxWidth / 2;
    const cy = this.boxHeight / 2;
    const map = new Map<number, { x: number; y: number }>();
    let from = 0;
    values.forEach((value, i) => {
      const to = from + value / total;
      const mid = ((from + to) / 2) * 2 * Math.PI;
      map.set(i, {
        x: cx + r * 0.6 * Math.sin(mid),
        y: cy - r * 0.6 * Math.cos(mid),
      });
      shapes.push({
        part: 'slice',
        d: slicePath(cx, cy, r, from, to),
        fill: PALETTE[(i + 1) % PALETTE.length]!,
        stroke: 'var(--war-color-surface)',
        width: 1,
        index: i,
      });
      from = to;
    });
    positions.push(map);
  }

  private drawBullet(shapes: Shape[], positions: Scene['positions']): void {
    const points = this.model[0]!.points;
    const value = points.at(-1)?.y ?? 0;
    const width = this.boxWidth;
    const height = this.boxHeight;
    const top = Math.max(
      this.max ?? 0,
      value,
      this.target ?? 0,
      this.comparative ?? 0,
      ...(this.bands ?? []).map((b) => b.to),
    );
    const low = this.min ?? 0;
    const sx = (v: number) => {
      const x =
        ((Math.min(top, Math.max(low, v)) - low) / (top - low || 1)) * width;
      return this.mirrored ? width - x : x;
    };
    const bar = (from: number, to: number, y: number, h: number) =>
      rectPath(Math.min(sx(from), sx(to)), y, Math.abs(sx(to) - sx(from)), h);
    (this.bands ?? []).forEach((band, i) =>
      shapes.push({
        part: 'band',
        d: bar(band.from, band.to, 0, height),
        fill: band.color ?? PALETTE[(i + 2) % PALETTE.length]!,
      }),
    );
    if (this.comparative !== undefined)
      shapes.push({
        part: 'comparative',
        d: bar(low, this.comparative, height * 0.7, height * 0.15),
        fill: 'var(--war-color-secondary)',
      });
    shapes.push({
      part: 'bar',
      d: bar(low, value, height * 0.3, height * 0.35),
      fill: this.model[0]!.color,
      index: points.length - 1,
    });
    if (this.target !== undefined)
      shapes.push({
        part: 'target',
        d: `M${sx(this.target)} ${height * 0.15}V${height * 0.85}`,
        stroke: 'var(--war-color-on-surface)',
        width: 3,
      });
    positions.push(
      new Map([[points.length - 1, { x: sx(value), y: height / 2 }]]),
    );
  }

  private drawCartesian(
    shapes: Shape[],
    positions: Scene['positions'],
    width: number,
    height: number,
  ): void {
    const bars = ['bar', 'column', 'winLoss'].includes(this.type);
    const wantsMarkers =
      this.showStart ||
      this.showEnd ||
      this.showMin ||
      this.showMax ||
      this.highlightSpots ||
      this.markers?.length ||
      this.rules?.length;
    const pad =
      this.type === 'points' || (wantsMarkers && this.clipMarkers)
        ? 4
        : this.clipMarkers
          ? 1
          : 0;
    const base = this.baselineValue ?? this.baseline;
    const normal = (series: Series) => {
      if (!this.normalise) return (v: number) => v;
      const [a, b] = extent(series.all.map((p) => p.y));
      const top = this.normaliseMode === 'percent' ? 100 : 1;
      return (v: number) => ((v - a) / (b - a || 1)) * top;
    };
    const scaled = this.model.map((s) => {
      const f = normal(s);
      return s.points.map((p) => (p.y === null ? null : f(p.y)));
    });
    let [low, high] = extent(scaled.flat());
    if (bars || this.type === 'area' || base !== undefined) {
      const origin = base ?? 0;
      low = Math.min(low, origin);
      high = Math.max(high, origin);
    }
    const room = (high - low) * this.domainPadding;
    low -= room;
    high += room;
    let lo = this.domain?.[0] ?? this.min ?? low;
    let hi = this.domain?.[1] ?? this.max ?? high;
    if (lo > hi) [lo, hi] = [hi, lo];
    if (lo === hi) {
      lo -= 1;
      hi += 1;
    }
    const sy = (v: number) =>
      height -
      pad -
      ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (height - pad * 2);
    const origin = base ?? Math.min(hi, Math.max(lo, 0));
    const zero = sy(origin);
    const xs = extent(
      (function* (model: Series[]) {
        for (const s of model) for (const p of s.points) yield p.x;
      })(this.model),
    );
    const longest = this.count;
    const gap = this.barGap ?? 1;
    const slot = width / Math.max(1, longest);
    const bw =
      this.barWidth ??
      Math.max(1, slot * (this.type === 'column' ? 0.9 : 0.7) - gap);
    const flip = (x: number) => (this.mirrored ? width - x : x);
    const sx = (p: WarSparklinePoint) => {
      if (bars) return flip(slot * p.index + slot / 2);
      const span = xs[1] - xs[0];
      return flip(
        span ? pad + ((p.x - xs[0]) / span) * (width - pad * 2) : width / 2,
      );
    };

    (this.bands ?? []).forEach((band, i) => {
      const a = sy(band.from);
      const b = sy(band.to);
      shapes.push({
        part: 'band',
        d: rectPath(0, Math.min(a, b), width, Math.abs(a - b)),
        fill: band.color ?? PALETTE[(i + 2) % PALETTE.length]!,
      });
    });

    const signed = (value: number, fallback: string) =>
      value >= origin
        ? this.positiveColor || fallback
        : this.negativeColor || fallback;
    const main = this.model[0]!;
    const info = stats(main.all, this.trendFrom);
    const trend = this.trendColors && info ? this.trendColor(info.delta) : '';

    this.model.forEach((series, order) => {
      const values = scaled[order]!;
      const map = new Map<number, { x: number; y: number }>();
      positions.push(map);
      const color = order === 0 && trend ? trend : series.color;
      const type = series.type;
      const isBar = ['bar', 'column', 'winLoss'].includes(type);
      const runs: { x: number; y: number; v: number; i: number }[][] = [[]];
      series.points.forEach((p, i) => {
        const v = values[i];
        if (v === null || v === undefined) {
          if (runs.at(-1)!.length) runs.push([]);
          return;
        }
        const x = sx(p);
        let y = sy(v);
        if (type === 'winLoss') {
          const cut = this.threshold ?? 0;
          y =
            Math.abs(v - cut) <= this.drawBand && (this.drawBand || v === cut)
              ? height / 2
              : v > cut
                ? pad
                : height - pad;
        }
        map.set(i, { x, y });
        runs.at(-1)!.push({ x, y, v, i });
      });
      for (const run of runs) {
        if (!run.length) continue;
        if (isBar) {
          for (const { x, y, v, i } of run) {
            const left = x - bw / 2 + (this.model.length > 1 ? order * 2 : 0);
            if (type === 'winLoss') {
              const middle = height / 2;
              const cut = this.threshold ?? 0;
              const draw = y === middle;
              const win = v > cut;
              shapes.push({
                part: draw ? 'bar draw' : win ? 'bar win' : 'bar loss',
                d: draw
                  ? rectPath(left, middle - 1, bw, 2)
                  : rectPath(
                      left,
                      Math.min(y, middle),
                      bw,
                      Math.abs(middle - y),
                    ),
                fill: draw
                  ? 'var(--war-color-secondary)'
                  : win
                    ? this.positiveColor || 'var(--war-color-success)'
                    : this.negativeColor || 'var(--war-color-danger)',
                index: i,
              });
              if (this.encodings && !draw)
                shapes.push({
                  part: 'marker',
                  d: shapePath(
                    win ? 'triangle' : 'square',
                    x,
                    win ? pad + 3 : height - pad - 3,
                    2,
                  ),
                  fill: 'var(--war-color-on-surface)',
                });
              continue;
            }
            shapes.push({
              part: 'bar',
              d: rectPath(
                left,
                Math.min(y, zero),
                bw,
                Math.max(1, Math.abs(zero - y)),
              ),
              fill: signed(v, this.fill || color),
              index: i,
            });
          }
          continue;
        }
        if (type === 'points') {
          for (const { x, y, v, i } of run)
            shapes.push({
              part: 'marker point',
              d: shapePath(series.shape ?? this.markerShape, x, y, 2),
              fill: signed(v, color),
              index: i,
            });
          continue;
        }
        const curve = this.interpolation ?? this.curve;
        const d =
          run.length === 1
            ? `M${run[0]!.x - 1} ${run[0]!.y}h2`
            : linePath(
                run.map((p) => [p.x, p.y]),
                curve,
                this.tension,
              );
        const polar = Boolean(this.positiveColor || this.negativeColor);
        if (type === 'area')
          shapes.push({
            part: 'area',
            d: `${d}L${run.at(-1)!.x} ${zero}L${run[0]!.x} ${zero}Z`,
            fill: this.fill || color,
          });
        const line: Shape = {
          part: 'line',
          d,
          stroke: color,
          ...(this.strokeWidth === undefined
            ? {}
            : { width: this.strokeWidth }),
          ...(series.dash || this.strokeDasharray
            ? { dash: series.dash || this.strokeDasharray }
            : {}),
        };
        if (!polar) shapes.push(line);
        else
          for (let k = 1; k < run.length; k++) {
            // Split a segment where it crosses the baseline so each side keeps its colour.
            const a = run[k - 1]!;
            const b = run[k]!;
            const parts =
              a.v >= origin === b.v >= origin
                ? [[a, b] as const]
                : (() => {
                    const t = (origin - a.v) / (b.v - a.v);
                    const m = {
                      x: a.x + (b.x - a.x) * t,
                      y: zero,
                      v: origin,
                      i: a.i,
                    };
                    return [[a, m] as const, [m, b] as const];
                  })();
            for (const [p, q] of parts)
              shapes.push({
                ...line,
                d: `M${p.x} ${p.y}L${q.x} ${q.y}`,
                stroke: signed((p.v + q.v) / 2, color),
              });
          }
      }
      if (series.shape && type === 'line')
        for (const [i, { x, y }] of map)
          shapes.push({
            part: 'marker',
            d: shapePath(series.shape, x, y, 2),
            fill: color,
            index: i,
          });
    });

    if (base !== undefined)
      shapes.push({
        part: 'baseline',
        d: `M0 ${zero}H${width}`,
        stroke: 'var(--war-color-border)',
        width: 1,
      });
    for (const item of this.thresholdList()) {
      shapes.push({
        part: 'threshold',
        d: `M0 ${sy(item.value)}H${width}`,
        stroke: item.color ?? 'var(--war-color-warning)',
        width: 1,
        dash: item.dash ?? '3 2',
      });
    }
    const vertical: WarSparklineVerticalMarker[] = [
      ...(this.verticalMarkers ?? []),
      ...(this.xMarkers ?? []).map((x) => ({ x })),
    ];
    for (const item of vertical) {
      const point =
        item.index !== undefined
          ? main.points[item.index]
          : { x: item.x ?? 0, index: item.x ?? 0 };
      if (!point) continue;
      shapes.push({
        part: 'vertical',
        d: `M${sx(point as WarSparklinePoint)} ${(item.from ?? 0) * height}V${(item.to ?? 1) * height}`,
        stroke: item.color ?? 'var(--war-color-info)',
        width: 1,
        ...(item.dash ? { dash: item.dash } : {}),
      });
    }
    this.drawMarkers(shapes, positions[0]!, main, scaled[0]!);
  }

  private thresholdList(): WarSparklineThreshold[] {
    const list = (this.thresholds ?? []).map((item) =>
      typeof item === 'number' ? { value: item } : item,
    );
    if (this.threshold !== undefined && this.type !== 'winLoss')
      list.unshift({ value: this.threshold });
    return list;
  }

  private trendDirection(delta: number): 'up' | 'down' | 'flat' {
    if (Math.abs(delta) <= this.trendThreshold) return 'flat';
    return delta > 0 ? 'up' : 'down';
  }

  private trendColor(delta: number): string {
    const direction = this.trendDirection(delta);
    if (direction === 'flat')
      return 'var(--war-sparkline-trend-flat, var(--war-color-secondary))';
    const good = (direction === 'up') !== this.invertTrend;
    return good
      ? `var(--war-sparkline-trend-${direction}, var(--war-color-success))`
      : `var(--war-sparkline-trend-${direction}, var(--war-color-danger))`;
  }

  private drawMarkers(
    shapes: Shape[],
    map: Map<number, { x: number; y: number }>,
    main: Series,
    values: (number | null)[],
  ): void {
    const defined = [...map.keys()];
    if (!defined.length) return;
    const first = defined[0]!;
    const last = defined.at(-1)!;
    const [low, high] = extent(values);
    const extremes = (value: number) => {
      const found = defined.filter((i) => values[i] === value);
      return this.allTies ? found : found.slice(0, 1);
    };
    const add = (
      i: number,
      kind: string,
      color: string,
      shape: WarSparklineShape = this.markerShape,
      size = 2.5,
    ) => {
      const at = map.get(i);
      if (at)
        shapes.push({
          part: `marker ${kind}`,
          d: shapePath(shape, at.x, at.y, size),
          fill: color,
          index: i,
        });
    };
    const spot = this.spotColors ?? {};
    const spots = this.highlightSpots;
    if (this.showStart || spots)
      add(first, 'start', spot.first ?? 'var(--war-color-secondary)');
    if (this.showEnd || spots)
      add(
        last,
        'end',
        spot.last ?? 'var(--war-color-primary)',
        this.endMarker ?? this.markerShape,
      );
    if (this.showMin || spots)
      for (const i of extremes(low))
        add(i, 'min', spot.min ?? 'var(--war-color-danger)');
    if (this.showMax || spots)
      for (const i of extremes(high))
        add(i, 'max', spot.max ?? 'var(--war-color-success)');
    for (const marker of this.markers ?? [])
      for (const i of defined) {
        const match =
          marker.index === i ||
          (marker.value !== undefined && values[i] === marker.value) ||
          marker.when?.(main.points[i]!);
        if (match)
          add(
            i,
            'custom',
            marker.color ?? 'var(--war-color-warning)',
            marker.shape ?? 'diamond',
            marker.size ?? 3,
          );
      }
    const stopped = new Set<number>();
    for (const rule of this.rules ?? [])
      for (const i of defined) {
        if (stopped.has(i)) continue;
        const v = values[i]!;
        const position =
          rule.position === 'first'
            ? i === first
            : rule.position === 'last'
              ? i === last
              : rule.position === 'min'
                ? v === low
                : rule.position === 'max'
                  ? v === high
                  : true;
        if (
          !position ||
          (rule.above !== undefined && !(v > rule.above)) ||
          (rule.below !== undefined && !(v < rule.below)) ||
          (rule.equals !== undefined && v !== rule.equals) ||
          (rule.index !== undefined && i !== rule.index)
        )
          continue;
        const color = rule.color ?? 'var(--war-color-warning)';
        const own = shapes.find((s) => s.part === 'bar' && s.index === i);
        if (own) own.fill = color;
        else add(i, 'rule', color, rule.shape, rule.size);
        if (rule.stop) stopped.add(i);
      }
  }

  private problem(): '' | 'empty' | 'short' | 'invalid' {
    if (this.error) return 'invalid';
    const points = this.model.flatMap((s) => s.points);
    const valid = points.filter((p) => p.y !== null).length;
    if (!points.length) return this.job ? '' : 'empty';
    if (!valid) return 'invalid';
    return valid < this.minPoints ? 'short' : '';
  }

  private detail(index: number, order = 0): WarSparklinePointDetail | null {
    const series = this.model[order];
    const point = series?.points[index];
    if (!series || !point) return null;
    return {
      index,
      value: point.y,
      x: point.x,
      label:
        point.label || (this.xType === 'time' ? this.formatDate(point.x) : ''),
      series: series.name,
      seriesIndex: order,
    };
  }

  private pointText(index: number): string {
    return this.model
      .map((series, order) => {
        if (!series.tooltip) return '';
        const detail = this.detail(index, order);
        if (!detail) return '';
        if (this.renderLabel) return this.renderLabel(detail);
        if (typeof this.tooltipFormat === 'function')
          return this.tooltipFormat(detail);
        const template =
          this.tooltipTemplate ||
          (typeof this.tooltipFormat === 'string' ? this.tooltipFormat : '');
        const values: Record<string, string> = {
          value: this.formatValue(detail.value),
          index: String(index + 1),
          label: detail.label,
          series: detail.series,
        };
        if (template)
          return template.replace(
            /\{(value|index|label|series)\}/g,
            (_, key: string) => values[key]!,
          );
        const name = [detail.series, detail.label].filter(Boolean).join(' ');
        return name ? `${name}: ${values['value']}` : values['value']!;
      })
      .filter(Boolean)
      .join('\n');
  }

  private triggers(name: string): boolean {
    return this.interactive && this.tooltipTrigger.split(/\s+/).includes(name);
  }

  /** Makes a point active, or clears it with -1. */
  setActive(
    index: number,
    source: WarSparklineActiveDetail['source'] = 'api',
  ): void {
    const next = Math.max(-1, Math.min(index, this.count - 1));
    if (next === this.activeIndex) {
      if (next >= 0 && !this.tip) this.placeTip();
      return;
    }
    this.activeIndex = next;
    this.placeTip();
    this.emit<WarSparklineActiveDetail>('active-change', {
      index: next,
      point: this.detail(next),
      source,
    });
    if (source !== 'group') {
      if (next >= 0) this.say(next);
      for (const other of groups.get(this.group) ?? [])
        if (other !== this) other.setActive(next, 'group');
    }
  }

  private placeTip(): void {
    clearTimeout(this.tipTimer);
    const index = this.activeIndex;
    if (index < 0 || !this.tooltip || !this.interactive) {
      this.tip = null;
      return;
    }
    const plot = this.renderRoot?.querySelector('[part="plot"]');
    const at = this.scene.positions.find((m) => m.has(index))?.get(index);
    if (!plot || !at) {
      this.tip = null;
      return;
    }
    const rect = plot.getBoundingClientRect();
    this.tip = {
      text: this.pointText(index),
      x: rect.left + (at.x / this.boxWidth) * rect.width,
      y: rect.top + (at.y / this.boxHeight) * rect.height,
    };
    if (this.tooltipDismiss > 0)
      this.tipTimer = setTimeout(() => (this.tip = null), this.tooltipDismiss);
  }

  /** Keeps the rendered tooltip inside the viewport or the boundary element. */
  private fitTip(): void {
    const box = this.renderRoot.querySelector<HTMLElement>('[part="tooltip"]');
    if (!box || !this.tip) return;
    const view = this.ownerDocument.defaultView!;
    const bounds = this.tooltipBoundary?.getBoundingClientRect() ?? {
      left: 0,
      top: 0,
      right: view.innerWidth,
      bottom: view.innerHeight,
    };
    const { width, height } = box.getBoundingClientRect();
    const { x, y } = this.tip;
    let side = this.tooltipPlacement;
    if (side === 'auto') side = 'top';
    if (this.direction === 'rtl' && (side === 'start' || side === 'end'))
      side = side === 'start' ? 'end' : 'start';
    let left = x - width / 2;
    let top = y - height - 8;
    if (side === 'bottom') top = y + 8;
    if (side === 'start' || side === 'end') {
      top = y - height / 2;
      left = side === 'start' ? x - width - 8 : x + 8;
      if (left < bounds.left) left = x + 8;
      if (left + width > bounds.right) left = x - width - 8;
    }
    if (side === 'top' && top < bounds.top) {
      side = 'bottom';
      top = y + 8;
    } else if (side === 'bottom' && top + height > bounds.bottom) {
      side = 'top';
      top = y - height - 8;
    }
    left = Math.max(bounds.left, Math.min(left, bounds.right - width));
    // A transformed ancestor moves the origin of fixed positioning.
    box.style.left = '0px';
    box.style.top = '0px';
    const origin = box.getBoundingClientRect();
    box.style.left = `${left - origin.left}px`;
    box.style.top = `${top - origin.top}px`;
    box.dataset['side'] = side;
  }

  private say(index: number): void {
    if (this.announce === 'off' || this.decorative) return;
    const detail = this.detail(index);
    if (!detail) return;
    let text = this.announceFormat
      ? this.announceFormat(detail)
      : this.pointText(index).replaceAll('\n', '; ');
    if (this.announce === 'full' && !this.announceFormat)
      text += `, ${this.text.position
        .replace('{index}', String(index + 1))
        .replace('{count}', String(this.count))}`;
    // Rapid moves are merged: only the newest message inside the window is spoken.
    clearTimeout(this.announceTimer);
    const wait = this.lastAnnounce + this.announceDelay - Date.now();
    const speak = () => {
      this.lastAnnounce = Date.now();
      this.announcement = text;
    };
    if (wait <= 0) speak();
    else this.announceTimer = setTimeout(speak, wait);
  }

  private nearest(event: { clientX: number; clientY: number }): number {
    const plot = this.renderRoot.querySelector('[part="plot"]')!;
    const rect = plot.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / (rect.width || 1)) * this.boxWidth;
    const y =
      ((event.clientY - rect.top) / (rect.height || 1)) * this.boxHeight;
    let best = -1;
    let distance = Infinity;
    for (const map of this.scene.positions)
      for (const [i, at] of map) {
        const d =
          this.type === 'pie'
            ? Math.hypot(at.x - x, at.y - y)
            : Math.abs(at.x - x);
        if (d < distance) {
          distance = d;
          best = i;
        }
      }
    return best;
  }

  private engage(): void {
    this.interacting = true;
  }

  private leave(source: 'pointer' | 'keyboard' | 'touch'): void {
    this.interacting = false;
    this.setActive(-1, source);
    this.resume();
  }

  private onMove(event: PointerEvent): void {
    const touch = event.pointerType === 'touch';
    if (!this.triggers(touch ? 'tap' : 'hover')) return;
    if (
      touch &&
      !(event.target as Element).hasPointerCapture?.(event.pointerId)
    )
      return;
    this.engage();
    this.setActive(this.nearest(event), touch ? 'touch' : 'pointer');
  }

  private onDown(event: PointerEvent): void {
    if (event.pointerType !== 'touch' || !this.triggers('tap')) return;
    const plot = event.currentTarget as HTMLElement;
    plot.setPointerCapture?.(event.pointerId);
    plot.classList.add('scrubbing');
    this.engage();
    this.setActive(this.nearest(event), 'touch');
  }

  private onUp(event: PointerEvent): void {
    if (event.pointerType !== 'touch') return;
    (event.currentTarget as HTMLElement).classList.remove('scrubbing');
    this.interacting = false;
    this.resume();
    clearTimeout(this.tipTimer);
    if (this.tooltipDismiss >= 0)
      this.tipTimer = setTimeout(
        () => this.setActive(-1, 'touch'),
        this.tooltipDismiss || 1500,
      );
  }

  private onClick(event: MouseEvent): void {
    if (!this.interactive) return;
    const index = this.nearest(event);
    const plot = this.renderRoot.querySelector('[part="plot"]')!;
    const rect = plot.getBoundingClientRect();
    const at = this.scene.positions.find((m) => m.has(index))?.get(index);
    const x = ((event.clientX - rect.left) / (rect.width || 1)) * this.boxWidth;
    const reach = Math.max(8, this.boxWidth / Math.max(1, this.count) / 2);
    const detail = this.detail(index);
    if (!at || !detail || Math.abs(at.x - x) > reach)
      this.emit('background-click', null);
    else this.emit<WarSparklinePointDetail>('point-click', detail);
  }

  private onKey(event: KeyboardEvent): void {
    if (!this.interactive || !this.focusable || event.defaultPrevented) return;
    const rtl =
      this.keyDirection === 'rtl' ||
      (this.keyDirection === 'auto' && this.mirrored);
    const count = this.count;
    const step = (delta: number) => {
      const from = this.activeIndex < 0 ? count - 1 : this.activeIndex;
      const next = from + delta;
      return this.wrap
        ? (next + count) % count
        : Math.max(0, Math.min(count - 1, next));
    };
    let next: number;
    if (event.key === 'ArrowRight') next = step(rtl ? -1 : 1);
    else if (event.key === 'ArrowLeft') next = step(rtl ? 1 : -1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else if (event.key === 'Escape') {
      this.tip = null;
      return;
    } else if (event.key === 'Enter' || event.key === ' ') {
      const detail = this.detail(this.activeIndex);
      if (detail) this.emit<WarSparklinePointDetail>('point-click', detail);
      event.preventDefault();
      return;
    } else return;
    event.preventDefault();
    this.engage();
    this.setActive(next, 'keyboard');
  }

  /** The generated or custom text summary of the data. */
  getSummary(): string {
    this.build();
    return this.summaryText();
  }

  private summaryText(): string {
    const points = this.model[0]?.all ?? [];
    if (this.summaryFn) return this.summaryFn(points);
    const text = this.text;
    const info = stats(points, this.trendFrom);
    if (!info) return text.empty;
    const parts = this.summaryParts.split(/[\s,]+/);
    const category = new Intl.PluralRules(this.resolvedLocale).select(
      info.count,
    );
    const plural =
      category === 'one'
        ? text.pointsOne
        : category === 'few' && text.pointsFew
          ? text.pointsFew
          : category === 'many' && text.pointsMany
            ? text.pointsMany
            : text.pointsOther;
    const values: Record<string, string> = {
      direction: text[this.trendDirection(info.delta)],
      min: this.formatValue(info.min),
      max: this.formatValue(info.max),
      last: this.formatValue(info.last),
      count: this.formatCount(info.count),
    };
    const fill = (template: string) =>
      template.replace(/\{(\w+)\}/g, (all, key: string) => values[key] ?? all);
    return [
      parts.includes('count') ? fill(plural) : '',
      parts.includes('direction') ? fill(text.summaryDirection) : '',
      parts.includes('extremes') ? fill(text.summaryExtremes) : '',
      parts.includes('last') ? fill(text.summaryLast) : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  private formatCount(count: number): string {
    return new Intl.NumberFormat(this.resolvedLocale, {
      ...(this.numberingSystem
        ? { numberingSystem: this.numberingSystem }
        : {}),
    } as Intl.NumberFormatOptions).format(count);
  }

  /** Replaces texts, for example after a language pack was loaded. */
  setMessages(messages: Partial<WarSparklineMessages>): void {
    this.messages = messages;
  }

  /** Switches between the chart and a data table. */
  showTable(show = true): void {
    this.tableView = show;
  }

  /** Plays one tone per point, pitch following the value. Call it from a user action. */
  async play(): Promise<number> {
    this.stop();
    const values = (this.model[0]?.points ?? []).flatMap((p) =>
      p.y === null ? [] : [p.y],
    );
    const Context = this.ownerDocument.defaultView?.AudioContext;
    if (!values.length || !Context) return 0;
    const context = (this.audio = new Context());
    const [low, high] = extent(values);
    const [from, to] = this.sonifyRange;
    const step = 1 / Math.max(1, this.sonifySpeed);
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    gain.gain.value = 0.1;
    oscillator.connect(gain).connect(context.destination);
    values.forEach((value, i) =>
      oscillator.frequency.setValueAtTime(
        from + ((value - low) / (high - low || 1)) * (to - from),
        context.currentTime + i * step,
      ),
    );
    oscillator.start();
    oscillator.stop(context.currentTime + values.length * step);
    oscillator.onended = () => {
      if (this.audio === context) this.stop();
    };
    await context.resume();
    return values.length;
  }

  /** Stops the sound. */
  stop(): void {
    const audio = this.audio;
    this.audio = undefined;
    void audio?.close().catch(() => {});
  }

  /** Value of a `--war-sparkline-*` token as computed on this element. */
  getToken(name: string): string {
    const full = name.startsWith('--') ? name : `--war-sparkline-${name}`;
    return (
      this.ownerDocument.defaultView
        ?.getComputedStyle(this)
        .getPropertyValue(full)
        .trim() ?? ''
    );
  }

  setTheme(theme: WarSparklineTheme | ''): void {
    this.theme = theme;
  }

  /** The `--war-sparkline-*` tokens set on this instance. */
  exportTheme(): WarSparklineThemeFile {
    const tokens: Record<string, string> = {};
    for (const name of Array.from(this.style))
      if (name.startsWith('--war-sparkline-'))
        tokens[name] = this.style.getPropertyValue(name).trim();
    return { version: 1, tokens };
  }

  /** Applies an exported theme; throws a readable error for invalid files. */
  importTheme(file: string | WarSparklineThemeFile): void {
    const parsed = (
      typeof file === 'string' ? JSON.parse(file) : file
    ) as Partial<WarSparklineThemeFile> | null;
    if (!parsed || typeof parsed.tokens !== 'object' || !parsed.tokens)
      throw new TypeError('Theme file needs a "tokens" object.');
    if (parsed.version !== 1)
      throw new TypeError(`Unsupported theme version: ${parsed.version}`);
    for (const [name, value] of Object.entries(parsed.tokens))
      if (!name.startsWith('--war-sparkline-') || typeof value !== 'string')
        throw new TypeError(`Not a sparkline token: ${name}`);
    for (const name of Object.keys(this.exportTheme().tokens))
      this.style.removeProperty(name);
    for (const [name, value] of Object.entries(parsed.tokens))
      this.style.setProperty(name, value);
  }

  /** Index and host-relative position of a drawn point, equal for both backends. */
  getPointAt(
    index: number,
  ): (WarSparklinePointDetail & { px: number; py: number }) | null {
    const detail = this.detail(index);
    const at = this.scene.positions[0]?.get(index);
    return detail && at
      ? {
          ...detail,
          px: Math.round(at.x * 100) / 100,
          py: Math.round(at.y * 100) / 100,
        }
      : null;
  }

  /** Resolves when no update, appended point or worker job is pending. */
  async whenIdle(): Promise<void> {
    for (let round = 0; round < 20; round++) {
      if (this.frame) {
        cancelAnimationFrame(this.frame);
        this.flush();
      }
      await this.working;
      await this.updateComplete;
      if (!this.job && !this.frame && !this.isUpdatePending) return;
    }
  }

  /** Short hash of the drawing; equal data and settings give equal values. */
  checksum(): string {
    let hash = 2166136261 ^ this.seed;
    const text = this.scene.shapes
      .map((s) => `${s.part}${s.d}${s.fill}${s.stroke}`)
      .join('|');
    for (let i = 0; i < text.length; i++)
      hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    return (hash >>> 0).toString(16).padStart(8, '0');
  }

  /** Timings of the last render. Nothing leaves the page. */
  getMetrics(): WarSparklineMetrics {
    return { ...this.metrics };
  }

  private get resolvedTheme(): 'light' | 'dark' | 'high-contrast' | '' {
    if (this.theme !== 'auto') return this.theme;
    return this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-color-scheme: dark)',
    ).matches
      ? 'dark'
      : 'light';
  }

  private themeChanged(): void {
    this.requestUpdate();
    const resolved = this.resolvedTheme;
    if (resolved)
      this.emit<WarSparklineThemeDetail>('theme-change', {
        theme: this.theme || resolved,
        resolved,
      });
  }

  private applied: string[] = [];

  /** Writes theme, brand and size tokens on the host without touching author styles. */
  private applyTokens(): void {
    const tokens: Record<string, string> = {};
    const theme = this.resolvedTheme;
    const colors = theme
      ? (themes as Record<string, Record<string, string>>)[theme]
      : undefined;
    if (colors) {
      for (const [key, value] of Object.entries(colors))
        tokens[`--war-color-${key}`] = value;
      tokens['color'] =
        'var(--war-sparkline-color, var(--war-color-on-surface))';
      tokens['background'] =
        'var(--war-sparkline-background, var(--war-color-surface))';
    }
    if (this.brandColor) {
      try {
        const brand = createTheme({
          color: this.brandColor,
          scheme: theme === 'dark' ? 'dark' : 'light',
        });
        Object.assign(tokens, brand.tokens);
        tokens['color'] =
          'var(--war-sparkline-color, var(--war-color-primary))';
      } catch {
        devWarn('war-sparkline', `invalid brand-color "${this.brandColor}".`);
      }
    }
    if (this.color) tokens['color'] = this.color;
    if (this.lineJoin)
      tokens['--war-sparkline-stroke-linejoin'] = this.lineJoin;
    if (this.lineCap) tokens['--war-sparkline-stroke-linecap'] = this.lineCap;
    Object.assign(tokens, sizes.get(this.size));
    for (const name of this.applied)
      if (!(name in tokens)) this.style.removeProperty(name);
    for (const [name, value] of Object.entries(tokens))
      this.style.setProperty(name, value);
    this.applied = Object.keys(tokens);
  }

  protected override willUpdate(changed: PropertyValues): void {
    const dataKeys = [
      'data',
      'values',
      'series',
      'maxPoints',
      'downsample',
      'downsampleMethod',
      'worker',
      'window',
      'windowSize',
      'nullHandling',
    ];
    if (dataKeys.some((key) => changed.has(key as keyof WarSparkline))) {
      // A worker result belongs to the data that produced it.
      if (!(
        changed.has('data' as keyof WarSparkline) &&
        changed.get('data' as keyof WarSparkline) === undefined
      )) {
        this.cancel();
        this.workerPoints.clear();
      }
    }
    this.build();
    this.draw();
  }

  protected override updated(changed: PropertyValues): void {
    totalRenders++;
    this.metrics.renders++;
    const has = (key: string) => changed.has(key as keyof WarSparkline);
    if (has('group')) this.joinGroup();
    if (has('dataSource')) this.subscribeSource();
    if (has('paused')) this.resume();
    if (
      has('theme') &&
      changed.get('theme' as keyof WarSparkline) !== undefined
    )
      this.themeChanged();
    this.applyTokens();
    const interactive = this.interactive && this.focusable && !this.decorative;
    if (interactive && !this.hasAttribute('tabindex')) {
      this.tabIndex = 0;
      this.tabIndexSet = true;
    } else if (!interactive && this.tabIndexSet) {
      this.removeAttribute('tabindex');
      this.tabIndexSet = false;
    }
    this.toggleAttribute('data-crisp', this.crisp);
    this.toggleAttribute('data-transition', this.themeTransition);
    const motion = this.motion !== 'none' && !this.testMode;
    this.toggleAttribute('data-animate', motion);
    this.toggleAttribute(
      'data-respect-motion',
      this.motion !== 'full' &&
        (WarUIConfig.get().respectReducedMotion ?? this.respectReducedMotion),
    );
    if (this.forcedColors) this.contrastMode = 'forced';
    if (has('activeIndex') && this.activeIndex >= 0 && !this.tip)
      this.placeTip();
    if (!this.interactive && this.tip) this.tip = null;
    this.fitTip();
    if (this.usesCanvas) this.paint();
    const problem = this.visible ? this.problem() : '';
    if (problem !== this.errorCause) {
      this.errorCause = problem;
      if (problem)
        this.emit<WarSparklineErrorDetail>('data-error', {
          cause: problem,
          message: this.error || this.text.empty,
        });
    }
    if (this.metricsMarks)
      performance.mark(`war-sparkline:${this.uid}:rendered`, {
        detail: this.getMetrics(),
      });
  }

  protected override performUpdate(): void {
    const start = performance.now();
    super.performUpdate();
    this.metrics.render = performance.now() - start;
  }

  private get usesCanvas(): boolean {
    const renderer = this.backend ?? this.renderer;
    return (
      renderer === 'canvas' ||
      (renderer === 'auto' && this.metrics.drawn > this.autoThreshold)
    );
  }

  private paint(): void {
    const canvas = this.renderRoot.querySelector('canvas');
    const context = canvas?.getContext('2d');
    if (!canvas || !context || typeof Path2D !== 'function') return;
    const view = this.ownerDocument.defaultView!;
    const ratio = view.devicePixelRatio || 1;
    canvas.width = Math.round(this.boxWidth * ratio);
    canvas.height = Math.round(this.boxHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const probe = this.renderRoot.querySelector<HTMLElement>('.probe')!;
    const cache = new Map<string, string>();
    const resolve = (color: string) => {
      let found = cache.get(color);
      if (!found) {
        probe.style.color = color;
        cache.set(color, (found = view.getComputedStyle(probe).color));
      }
      return found;
    };
    const styles = view.getComputedStyle(this);
    const width =
      parseFloat(styles.getPropertyValue('--war-sparkline-stroke-width')) ||
      1.5;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    for (const shape of this.scene.shapes) {
      const path = new Path2D(shape.d);
      if (shape.fill) {
        context.globalAlpha =
          shape.part === 'area' ? 0.2 : shape.part === 'band' ? 0.18 : 1;
        context.fillStyle = resolve(shape.fill);
        context.fill(path);
      }
      if (shape.stroke) {
        context.globalAlpha = 1;
        context.strokeStyle = resolve(shape.stroke);
        context.lineWidth = shape.width ?? width;
        context.setLineDash(
          shape.dash ? shape.dash.split(/[\s,]+/).map(Number) : [],
        );
        context.stroke(path);
      }
    }
  }

  private renderShapes() {
    return this.scene.shapes.map(
      (s) =>
        svg`<path part=${s.part} d=${s.d} fill=${s.fill ?? 'none'} stroke=${s.stroke ?? 'none'}
          style=${[
            s.width === undefined ? '' : `stroke-width:${s.width}px`,
            s.dash ? `stroke-dasharray:${s.dash}` : '',
          ]
            .filter(Boolean)
            .join(';')}
          data-index=${s.index ?? nothing}
          data-testid=${s.index === undefined ? nothing : `point-${s.index}`}
          ?data-active=${s.index !== undefined && s.index === this.activeIndex}></path>`,
    );
  }

  private renderActive() {
    const index = this.activeIndex;
    if (index < 0) return nothing;
    return this.scene.positions.map((map) => {
      const at = map.get(index);
      if (!at) return nothing;
      const x = this.crosshair === 'x' || this.crosshair === 'both';
      const y = this.crosshair === 'y' || this.crosshair === 'both';
      return svg`${x ? svg`<path part="crosshair" d=${`M${at.x} 0V${this.boxHeight}`} stroke="var(--war-color-border)"></path>` : nothing}${
        y
          ? svg`<path part="crosshair" d=${`M0 ${at.y}H${this.boxWidth}`} stroke="var(--war-color-border)"></path>`
          : nothing
      }<path part="active-marker" d=${shapePath(this.markerShape, at.x, at.y, 3)}></path>`;
    });
  }

  private labelFor(edge: 'start' | 'end') {
    const own = edge === 'start' ? this.startLabel : this.endLabel;
    if (!own && !this.showLabels) return nothing;
    const points = this.model[0]?.points ?? [];
    const point = edge === 'start' ? points[0] : points.at(-1);
    const full = own || this.formatValue(point?.y ?? null);
    const limit = this.labelMaxLength;
    const short =
      limit > 0 && full.length > limit
        ? `${full.slice(0, Math.max(1, limit - 1))}…`
        : full;
    return html`<span
      part="label"
      class="label ${this.labelWrap ? 'wrap' : ''}"
      dir=${this.labelDir || (this.autoDetectDir ? 'auto' : nothing)}
      title=${short === full ? nothing : full}
      >${short}</span
    >`;
  }

  private renderTrend() {
    if (!this.showTrend) return nothing;
    const info = stats(this.model[0]?.all ?? [], this.trendFrom);
    if (!info) return nothing;
    const direction = this.trendDirection(info.delta);
    const set = this.trendSymbols ?? SYMBOLS[this.symbolSet] ?? SYMBOLS.arrows;
    let symbol = set[direction === 'up' ? 0 : direction === 'down' ? 1 : 2]!;
    if (this.direction === 'rtl')
      symbol = symbol.replace(/[▶↗↘→]/, (c) =>
        c === '▶' ? '◀' : c === '↗' ? '↖' : c === '↘' ? '↙' : '←',
      );
    const sign = info.delta > 0 ? '+' : '';
    return html`<span
      part="trend"
      data-trend=${direction}
      style="color:${this.trendColor(info.delta)}"
      ><span aria-hidden="true"
        >${this.trendDisplay === 'delta' ? '' : symbol}</span
      >
      <bdi
        >${
          this.trendDisplay === 'arrow'
            ? ''
            : `${sign}${this.formatValue(info.delta)}`
        }</bdi
      ><span class="sr">${this.text[direction]}</span></span
    >`;
  }

  private renderTable() {
    const text = this.text;
    return html`<table part="table">
      <caption class="sr">
        ${this.label || text.data}
      </caption>
      <thead>
        <tr>
          <th scope="col">${text.point}</th>
          ${this.model.map(
            (s) => html`<th scope="col">${s.name || text.value}</th>`,
          )}
        </tr>
      </thead>
      <tbody>
        ${(this.model[0]?.all ?? []).map(
          (p, i) =>
            html`<tr aria-current=${i === this.activeIndex ? 'true' : nothing}>
              <th scope="row">
                ${
                  p.label ||
                  (this.xType === 'time' ? this.formatDate(p.x) : i + 1)
                }
              </th>
              ${this.model.map(
                (s) => html`<td>${this.formatValue(s.all[i]?.y ?? null)}</td>`,
              )}
            </tr>`,
        )}
      </tbody>
    </table>`;
  }

  protected override render() {
    const text = this.text;
    const problem = this.visible ? this.problem() : '';
    const name = this.label || text.sparkline;
    const series = this.model.map((s) => s.name).filter(Boolean);
    const description = [
      this.description,
      this.summary ? this.summaryText() : '',
      series.join(', '),
      problem
        ? problem === 'invalid'
          ? this.error || text.error
          : text.empty
        : '',
    ]
      .filter(Boolean)
      .join(' ');
    const canvas = this.usesCanvas;
    const legend = [
      ...(this.bands ?? []).map((b, i) => ({
        label: b.label,
        color: b.color ?? PALETTE[(i + 2) % PALETTE.length]!,
      })),
      ...this.thresholdList().map((t) => ({
        label: t.label,
        color: t.color ?? 'var(--war-color-warning)',
      })),
    ].filter((item) => item.label);
    return html`
      <div class="row">
        <slot name="start"></slot>
        ${this.labelFor('start')}
        <div
          part="plot"
          role=${this.decorative ? 'presentation' : 'img'}
          aria-hidden=${this.decorative ? 'true' : nothing}
          aria-label=${this.decorative ? nothing : name}
          aria-describedby=${
            this.decorative || !description ? nothing : `${this.uid}-d`
          }
          ?hidden=${this.tableView}
          data-war-state=${problem || 'ready'}
          @pointermove=${this.onMove}
          @pointerdown=${this.onDown}
          @pointerup=${this.onUp}
          @pointercancel=${this.onUp}
          @pointerleave=${(event: PointerEvent) => {
            if (event.pointerType !== 'touch') this.leave('pointer');
          }}
          @click=${this.onClick}
        >
          <svg
            viewBox="0 0 ${this.boxWidth} ${this.boxHeight}"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <g part="data">${canvas ? nothing : this.renderShapes()}</g>
            <g>${this.renderActive()}</g>
          </svg>
          ${
            canvas
              ? html`<canvas aria-hidden="true"></canvas
                  ><span class="probe" hidden></span>`
              : nothing
          }
          ${
            problem
              ? html`<span part="empty" data-cause=${problem}>
                  <slot name="empty"
                    >${
                      this.emptyTemplate ??
                      (problem === 'invalid'
                        ? this.error || text.error
                        : this.empty || text.empty)
                    }</slot
                  >
                </span>`
              : !this.visible && this.placeholder
                ? html`<span part="empty">${this.placeholder}</span>`
                : nothing
          }
        </div>
        ${this.tableView ? this.renderTable() : nothing} ${this.labelFor('end')}
        ${this.renderTrend()}
        <slot name="end"></slot>
      </div>
      ${
        this.showBandLegend && legend.length && this.boxWidth >= 60
          ? html`<ul part="legend">
              ${legend.map(
                (item) =>
                  html`<li>
                    <span class="swatch" style="background:${item.color}"></span
                    >${item.label}
                  </li>`,
              )}
            </ul>`
          : nothing
      }
      ${
        this.tableToggle
          ? html`<button
              type="button"
              aria-pressed=${this.tableView}
              @click=${() => this.showTable(!this.tableView)}
            >
              ${this.tableView ? text.chart : text.table}
            </button>`
          : nothing
      }
      ${
        this.sonify
          ? html`<button type="button" part="play" @click=${() => this.play()}>
                ▶ <span class="sr">Play</span></button
              ><button type="button" part="stop" @click=${() => this.stop()}>
                ■ <span class="sr">Stop</span>
              </button>`
          : nothing
      }
      <span class="sr" id="${this.uid}-d">${description}</span>
      <span class="sr" aria-live="polite" part="announcer"
        >${this.announcement}</span
      >
      ${
        this.tip
          ? html`<div part="tooltip" role="tooltip">
              ${this.tip.text}<slot name="tooltip"></slot>
            </div>`
          : nothing
      }
    `;
  }
}

defineWarElement('sparkline', WarSparkline);

declare global {
  interface HTMLElementTagNameMap {
    'war-sparkline': WarSparkline;
  }
}
