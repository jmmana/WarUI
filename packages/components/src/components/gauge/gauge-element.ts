import { themes } from '@warlockcode/warui-themes';
import { html, nothing, svg, type PropertyValues } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { devWarn, WarUITestMode } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  clamp,
  finite,
  fromRatio,
  snap,
  toRatio,
  type WarGaugeDomain,
  type WarGaugeScale,
} from './gauge-core.js';
import { warGaugeLocales, type WarGaugeMessages } from './gauge-messages.js';
import {
  gaugeGeometry,
  type WarGaugeGeometry,
  type WarGaugeShape,
} from './gauge-geometry.js';
import {
  paintGauge,
  resolveGaugeColors,
  type WarGaugePrimitive,
} from './gauge-canvas.js';
import { gaugeStyles } from './gauge-styles.js';

export type WarGaugeType = 'radial' | 'linear';
export type WarGaugeRenderer = 'svg' | 'canvas' | 'auto';
/** `renderer="auto"` switches to canvas above this many drawn primitives. */
export const GAUGE_CANVAS_THRESHOLD = 150;
export type WarGaugeVariant =
  | 'full'
  | 'semicircle'
  | 'arch'
  | 'quadrant-tl'
  | 'quadrant-tr'
  | 'quadrant-bl'
  | 'quadrant-br';
export type WarGaugePreset =
  | 'modern-ring'
  | 'classic-dial'
  | 'semicircle-kpi'
  | 'segmented-led'
  | 'linear-meter';
export type WarGaugeCap = 'butt' | 'round' | 'square';
export type WarGaugeSize = 'sm' | 'md' | 'lg' | 'xl';
export type WarGaugeNeedle = 'tapered' | 'line' | 'arrow' | 'triangle';
export type WarGaugeEasing = 'linear' | 'ease-out' | 'ease-in-out' | 'spring';
export type WarGaugeColor =
  'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
export type WarGaugeTheme = 'auto' | 'light' | 'dark';
export type WarGaugePattern = 'none' | 'stripes' | 'dots' | 'crosshatch';

export interface WarGaugeRange {
  start: number;
  end: number;
  color?: string;
  label?: string;
  pattern?: WarGaugePattern;
}
export interface WarGaugeRing {
  value: number;
  color?: string;
  label?: string;
}
export interface WarGaugeStop {
  /** 0-1 position along the scale. */
  offset: number;
  color: string;
}
export interface WarGaugeMarker {
  value: number;
  label?: string;
  color?: string;
  shape?: 'line' | 'dot' | 'triangle';
}
export interface WarGaugeValueDetail {
  value: number | null;
}
export interface WarGaugeRangeDetail {
  value: number;
  range: WarGaugeRange | null;
  previous: WarGaugeRange | null;
}
export interface WarGaugeThresholdDetail {
  value: number;
  threshold: number;
  direction: 'up' | 'down';
}
export interface WarGaugeOverflowDetail {
  value: number;
  bound: 'min' | 'max';
}
export interface WarGaugeLocaleDetail {
  locale: string;
  direction: 'ltr' | 'rtl';
}

const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
};
const missingShapes = new Set<WarGaugeShape>();

/** Stand-in when a shape's module is not loaded: nothing is drawn. */
function emptyGeometry(linear: boolean, thickness: number): WarGaugeGeometry {
  return {
    linear,
    thickness,
    inner: 0,
    outer: thickness,
    view: { x: 0, y: 0, width: 200, height: linear ? 30 : 120 },
    point: () => [0, 0],
    band: () => '',
    angle: () => 0,
    ratioAt: () => 0,
  };
}
const PRESETS: Record<WarGaugePreset, Record<string, unknown>> = {
  'modern-ring': { variant: 'full', thickness: 12, capStyle: 'round' },
  'classic-dial': {
    variant: 'arch',
    thickness: 6,
    showNeedle: true,
    majorTickInterval: 20,
    minorTicksPerInterval: 3,
    showTickLabels: true,
    tickPosition: 'inside',
  },
  'semicircle-kpi': { variant: 'semicircle', thickness: 22 },
  'segmented-led': { variant: 'arch', segments: 20, thickness: 16 },
  'linear-meter': { type: 'linear' },
};
const EASINGS = {
  linear: (t: number) => t,
  'ease-out': (t: number) => 1 - (1 - t) ** 3,
  'ease-in-out': (t: number) =>
    t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
};

const formatters = new Map<string, Intl.NumberFormat>();
function formatter(
  locale: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = locale + JSON.stringify(options);
  let found = formatters.get(key);
  if (found) formatters.delete(key);
  else {
    try {
      found = new Intl.NumberFormat(locale, options);
    } catch {
      found = new Intl.NumberFormat('en');
    }
    if (formatters.size >= 50)
      formatters.delete(formatters.keys().next().value!);
  }
  formatters.set(key, found);
  return found;
}

const groups = new Map<string, Set<WarGauge>>();
let resizer: ResizeObserver | undefined;
const resized = new Map<Element, WarGauge>();
let ids = 0;

/**
 * Radial and linear gauge with ranges, ticks, needles, readouts, animation,
 * optional slider interaction and form association.
 * @tag war-gauge
 *
 * @slot center - Content inside the dial.
 * @slot value - Replaces the value readout.
 * @slot defs - SVG definitions referenced by `fill-url` and `track-url`.
 * @slot tooltip - Extra tooltip content.
 * @csspart base - Outer box.
 * @csspart track - Background arc.
 * @csspart fill - Value arc.
 * @csspart range - Range band.
 * @csspart needle - Needle.
 * @csspart thumb - Rim knob.
 * @csspart tick - Tick line.
 * @csspart tick-label - Tick text.
 * @csspart value - Value readout.
 * @csspart unit - Unit.
 * @csspart label - Title.
 * @csspart badge - Delta and range badges.
 *
 * @fires {CustomEvent<WarGaugeValueDetail>} war-input - The value moves during interaction.
 * @fires {CustomEvent<WarGaugeValueDetail>} war-change - An interaction committed a value.
 * @fires {CustomEvent<number | null>} war-value-change - The user changed the value; the detail is the value.
 * @fires {CustomEvent<WarGaugeRangeDetail>} war-range-change - The value entered another range.
 * @fires {CustomEvent<WarGaugeThresholdDetail>} war-threshold-crossed - A threshold was crossed.
 * @fires {CustomEvent<WarGaugeValueDetail>} war-activate - A clickable gauge was activated.
 * @fires {CustomEvent<WarGaugeOverflowDetail>} war-out-of-range - The value is outside the scale.
 * @fires {CustomEvent<WarGaugeLocaleDetail>} war-locale-change - Locale or direction changed.
 */
export class WarGauge extends WarElement {
  static override styles = [WarElement.styles, gaugeStyles];
  static readonly formAssociated = true;

  static override properties = {
    value: { type: Number },
    defaultValue: { type: Number, attribute: 'default-value' },
    min: { type: Number },
    max: { type: Number },
    clamp: { converter: defaultTrue },
    type: { type: String, reflect: true },
    orientation: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    preset: { type: String, reflect: true },
    startAngle: { type: Number, attribute: 'start-angle' },
    endAngle: { type: Number, attribute: 'end-angle' },
    sweepDirection: { type: String, attribute: 'sweep-direction' },
    rtlMirrorRadial: { type: Boolean, attribute: 'rtl-mirror-radial' },
    thickness: { type: Number },
    barThickness: { type: Number, attribute: 'bar-thickness' },
    innerRadius: { type: Number, attribute: 'inner-radius' },
    radius: { type: Number },
    capStyle: { type: String, attribute: 'cap-style' },
    cornerRadius: { type: Number, attribute: 'corner-radius' },
    rings: { type: Array },
    ringGap: { type: Number, attribute: 'ring-gap' },
    renderer: { type: String, reflect: true },
    size: { type: String },
    responsive: { type: Boolean, reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    maxSize: { type: Number, attribute: 'max-size' },
    showTrack: { converter: defaultTrue, attribute: 'show-track' },
    trackColor: { type: String, attribute: 'track-color' },
    trackShadow: { type: Boolean, attribute: 'track-shadow' },
    padding: { type: Number },
    autoFitLabels: { converter: defaultTrue, attribute: 'auto-fit-labels' },
    syncGroup: { type: String, attribute: 'sync-group' },
    originValue: { type: Number, attribute: 'origin-value' },
    majorTickInterval: { type: Number, attribute: 'major-tick-interval' },
    minorTicksPerInterval: {
      type: Number,
      attribute: 'minor-ticks-per-interval',
    },
    tickPosition: { type: String, attribute: 'tick-position' },
    majorTickLength: { type: Number, attribute: 'major-tick-length' },
    minorTickLength: { type: Number, attribute: 'minor-tick-length' },
    showTickLabels: { type: Boolean, attribute: 'show-tick-labels' },
    tickLabelOrientation: { type: String, attribute: 'tick-label-orientation' },
    tickLabelOffset: { type: Number, attribute: 'tick-label-offset' },
    hideOverlappingLabels: {
      converter: defaultTrue,
      attribute: 'hide-overlapping-labels',
    },
    ranges: { type: Array },
    rangeMode: { type: String, attribute: 'range-mode' },
    segments: { type: Number },
    segmentGap: { type: Number, attribute: 'segment-gap' },
    partialSegmentFill: { type: Boolean, attribute: 'partial-segment-fill' },
    gradientStops: { type: Array, attribute: 'gradient-stops' },
    gradientMode: { type: String, attribute: 'gradient-mode' },
    markers: { type: Array },
    showPeak: { type: Boolean, attribute: 'show-peak' },
    peakHoldDuration: { type: Number, attribute: 'peak-hold-duration' },
    peakDecayRate: { type: Number, attribute: 'peak-decay-rate' },
    scale: { type: String },
    logBase: { type: Number, attribute: 'log-base' },
    scaleFn: { attribute: false },
    invertScaleFn: { attribute: false },
    showNeedle: { type: Boolean, attribute: 'show-needle' },
    needleShape: { type: String, attribute: 'needle-shape' },
    needleLength: { type: Number, attribute: 'needle-length' },
    needleTailLength: { type: Number, attribute: 'needle-tail-length' },
    needleCapRadius: { type: Number, attribute: 'needle-cap-radius' },
    showThumb: { type: Boolean, attribute: 'show-thumb' },
    thumbRadius: { type: Number, attribute: 'thumb-radius' },
    thumbColor: { type: String, attribute: 'thumb-color' },
    thumbBorderWidth: { type: Number, attribute: 'thumb-border-width' },
    subValue: { type: Number, attribute: 'sub-value' },
    subValueType: { type: String, attribute: 'sub-value-type' },
    subValueLabel: { type: String, attribute: 'sub-value-label' },
    formatOptions: { type: Object, attribute: 'format-options' },
    valueMode: { type: String, attribute: 'value-mode' },
    decimals: { type: Number },
    unit: { type: String },
    unitPosition: { type: String, attribute: 'unit-position' },
    showValue: { converter: defaultTrue, attribute: 'show-value' },
    label: { type: String },
    sublabel: { type: String },
    labelPosition: { type: String, attribute: 'label-position' },
    autoFitText: { type: Boolean, attribute: 'auto-fit-text' },
    minFontSize: { type: Number, attribute: 'min-font-size' },
    maxFontSize: { type: Number, attribute: 'max-font-size' },
    valueFormatter: { attribute: false },
    delta: { type: Number },
    deltaFormat: { type: Object, attribute: 'delta-format' },
    deltaPolarity: { type: String, attribute: 'delta-polarity' },
    colorConvention: { type: String, attribute: 'color-convention' },
    signDisplay: { type: String, attribute: 'sign-display' },
    showRangeBadge: { type: Boolean, attribute: 'show-range-badge' },
    showMinMaxLabels: { type: Boolean, attribute: 'show-min-max-labels' },
    minLabel: { type: String, attribute: 'min-label' },
    maxLabel: { type: String, attribute: 'max-label' },
    valueTemplate: { attribute: false },
    showOverflowIndicator: {
      type: Boolean,
      attribute: 'show-overflow-indicator',
    },
    loading: { type: Boolean, reflect: true },
    emptyText: { type: String, attribute: 'empty-text' },
    error: { type: String },
    showTooltip: { type: Boolean, attribute: 'show-tooltip' },
    tooltipFormatter: { attribute: false },
    tooltipPlacement: {
      type: String,
      attribute: 'tooltip-placement',
      reflect: true,
    },
    animated: { converter: defaultTrue },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    animationEasing: { type: String, attribute: 'animation-easing' },
    animateOnMount: { type: Boolean, attribute: 'animate-on-mount' },
    springStiffness: { type: Number, attribute: 'spring-stiffness' },
    springDamping: { type: Number, attribute: 'spring-damping' },
    interactive: { type: Boolean },
    step: { type: Number },
    largeStep: { type: Number, attribute: 'large-step' },
    smoothingFactor: { type: Number, attribute: 'smoothing-factor' },
    maxFps: { type: Number, attribute: 'max-fps' },
    minRenderDelta: { type: Number, attribute: 'min-render-delta' },
    thresholds: { type: Array },
    clickable: { type: Boolean, reflect: true },
    name: { type: String, reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    pauseOffscreen: { type: Boolean, attribute: 'pause-offscreen' },
    pauseWhenHidden: { converter: defaultTrue, attribute: 'pause-when-hidden' },
    ariaValueText: { type: String, attribute: 'aria-value-text' },
    announceThresholds: { type: Boolean, attribute: 'announce-thresholds' },
    announcePoliteness: { type: String, attribute: 'announce-politeness' },
    announceCooldown: { type: Number, attribute: 'announce-cooldown' },
    respectReducedMotion: {
      converter: defaultTrue,
      attribute: 'respect-reduced-motion',
    },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    describeRanges: { type: Boolean, attribute: 'describe-ranges' },
    tableView: { type: Boolean, attribute: 'table-view', reflect: true },
    tableToggle: { type: Boolean, attribute: 'table-toggle' },
    touchHitSlop: { type: Number, attribute: 'touch-hit-slop' },
    color: { type: String, reflect: true },
    theme: { type: String, reflect: true },
    surface: { type: String, reflect: true },
    fillUrl: { type: String, attribute: 'fill-url' },
    trackUrl: { type: String, attribute: 'track-url' },
    showGridRings: { type: Boolean, attribute: 'show-grid-rings' },
    gridRingCount: { type: Number, attribute: 'grid-ring-count' },
    printPreview: { type: Boolean, attribute: 'print-preview', reflect: true },
    locale: { type: String },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    messages: { type: Object },
    isolateBidi: { converter: defaultTrue, attribute: 'isolate-bidi' },
    showLegend: { type: Boolean, attribute: 'show-legend' },
    legendPosition: { type: String, attribute: 'legend-position' },
    notation: { type: String },
    compactDisplay: { type: String, attribute: 'compact-display' },
    siPrefix: { type: Boolean, attribute: 'si-prefix' },
    ecmaUnit: { type: String, attribute: 'ecma-unit' },
    unitDisplay: { type: String, attribute: 'unit-display' },
    shown: { state: true },
    peak: { state: true },
    tip: { state: true },
    announcement: { state: true },
  };

  declare value: number | null;
  declare defaultValue: number | null;
  declare min: number;
  declare max: number;
  declare clamp: boolean;
  declare type: WarGaugeType;
  declare orientation: 'horizontal' | 'vertical';
  declare variant: WarGaugeVariant | undefined;
  declare preset: WarGaugePreset | undefined;
  declare startAngle: number | undefined;
  declare endAngle: number | undefined;
  declare sweepDirection: 'clockwise' | 'counterclockwise';
  declare rtlMirrorRadial: boolean;
  declare thickness: number | undefined;
  declare barThickness: number | undefined;
  declare innerRadius: number | undefined;
  declare radius: number;
  declare capStyle: WarGaugeCap;
  declare cornerRadius: number;
  declare rings: WarGaugeRing[] | undefined;
  declare ringGap: number;
  declare size: WarGaugeSize | number | undefined;
  declare responsive: boolean;
  declare minSize: number | undefined;
  declare maxSize: number | undefined;
  declare showTrack: boolean;
  declare trackColor: string;
  declare trackShadow: boolean;
  declare padding: number;
  declare autoFitLabels: boolean;
  declare syncGroup: string;
  declare originValue: number | undefined;
  declare majorTickInterval: number | undefined;
  declare minorTicksPerInterval: number;
  declare tickPosition: 'inside' | 'outside' | 'cross';
  declare majorTickLength: number;
  declare minorTickLength: number;
  declare showTickLabels: boolean;
  declare tickLabelOrientation: 'horizontal' | 'radial' | 'tangential';
  declare tickLabelOffset: number;
  declare hideOverlappingLabels: boolean;
  declare ranges: WarGaugeRange[] | undefined;
  declare rangeMode: 'track' | 'band' | 'fill';
  declare segments: number;
  declare segmentGap: number;
  declare partialSegmentFill: boolean;
  declare gradientStops: WarGaugeStop[] | undefined;
  declare gradientMode: 'arc' | 'value';
  declare markers: WarGaugeMarker[] | undefined;
  declare showPeak: boolean;
  declare peakHoldDuration: number;
  declare peakDecayRate: number;
  declare scale: WarGaugeScale;
  declare logBase: number;
  declare scaleFn:
    ((value: number, min: number, max: number) => number) | undefined;
  declare invertScaleFn:
    ((ratio: number, min: number, max: number) => number) | undefined;
  declare showNeedle: boolean;
  declare needleShape: WarGaugeNeedle;
  declare needleLength: number;
  declare needleTailLength: number;
  declare needleCapRadius: number;
  declare showThumb: boolean;
  declare thumbRadius: number | undefined;
  declare thumbColor: string;
  declare thumbBorderWidth: number;
  declare subValue: number | undefined;
  declare subValueType: 'arc' | 'needle' | 'marker';
  declare subValueLabel: string;
  declare formatOptions: Intl.NumberFormatOptions | undefined;
  declare valueMode: 'value' | 'percent';
  declare decimals: number | undefined;
  declare unit: string;
  declare unitPosition: 'suffix' | 'prefix' | 'below';
  declare showValue: boolean;
  declare label: string;
  declare sublabel: string;
  declare labelPosition: 'inside' | 'top' | 'bottom';
  declare autoFitText: boolean;
  declare minFontSize: number;
  declare maxFontSize: number;
  declare valueFormatter: ((value: number) => string) | undefined;
  declare delta: number | undefined;
  declare deltaFormat: Intl.NumberFormatOptions | undefined;
  declare deltaPolarity: 'positive-good' | 'negative-good' | 'neutral';
  declare colorConvention: 'western' | 'east-asian';
  declare signDisplay: 'auto' | 'always' | 'exceptZero';
  declare showRangeBadge: boolean;
  declare showMinMaxLabels: boolean;
  declare minLabel: string;
  declare maxLabel: string;
  declare valueTemplate: ((value: number, text: string) => unknown) | undefined;
  declare showOverflowIndicator: boolean;
  declare loading: boolean;
  declare emptyText: string;
  declare error: string;
  declare showTooltip: boolean;
  declare tooltipFormatter:
    ((value: number, text: string) => string) | undefined;
  declare tooltipPlacement: 'top' | 'bottom';
  declare animated: boolean;
  declare animationDuration: number;
  declare animationEasing: WarGaugeEasing;
  declare animateOnMount: boolean;
  declare springStiffness: number;
  declare springDamping: number;
  declare interactive: boolean;
  declare step: number;
  declare largeStep: number;
  declare smoothingFactor: number;
  declare maxFps: number;
  declare minRenderDelta: number;
  declare thresholds: number[] | undefined;
  declare clickable: boolean;
  declare name: string;
  declare required: boolean;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare pauseOffscreen: boolean;
  declare pauseWhenHidden: boolean;
  declare ariaValueText: string;
  declare announceThresholds: boolean;
  declare announcePoliteness: 'polite' | 'assertive';
  declare announceCooldown: number;
  declare respectReducedMotion: boolean;
  declare forcedColors: boolean;
  declare describeRanges: boolean;
  declare tableView: boolean;
  declare tableToggle: boolean;
  /** `svg` (default for few shapes), `canvas`, or `auto`: canvas above 150 primitives. */
  declare renderer: WarGaugeRenderer;
  declare touchHitSlop: number;
  declare color: WarGaugeColor;
  declare theme: WarGaugeTheme;
  declare surface: 'transparent' | 'solid' | 'glass';
  declare fillUrl: string;
  declare trackUrl: string;
  declare showGridRings: boolean;
  declare gridRingCount: number;
  declare printPreview: boolean;
  declare locale: string;
  declare numberingSystem: string;
  declare messages: Partial<WarGaugeMessages> | undefined;
  declare isolateBidi: boolean;
  declare showLegend: boolean;
  declare legendPosition: 'top' | 'bottom';
  declare notation: 'standard' | 'compact';
  declare compactDisplay: 'short' | 'long';
  declare siPrefix: boolean;
  declare ecmaUnit: string;
  declare unitDisplay: 'short' | 'narrow' | 'long';
  /** Value currently drawn, which trails `value` while animating. */
  declare private shown: number;
  declare private peak: number | null;
  declare private tip: boolean;
  declare private announcement: string;

  constructor() {
    super();
    this.value = null;
    this.defaultValue = null;
    this.min = 0;
    this.max = 100;
    this.clamp = true;
    this.type = 'radial';
    this.orientation = 'horizontal';
    this.sweepDirection = 'clockwise';
    this.rtlMirrorRadial = false;
    this.radius = 90;
    this.capStyle = 'butt';
    this.cornerRadius = 0;
    this.ringGap = 3;
    this.responsive = false;
    this.showTrack = true;
    this.trackColor = '';
    this.trackShadow = false;
    this.padding = 4;
    this.autoFitLabels = true;
    this.syncGroup = '';
    this.minorTicksPerInterval = 0;
    this.tickPosition = 'outside';
    this.majorTickLength = 7;
    this.minorTickLength = 4;
    this.showTickLabels = false;
    this.tickLabelOrientation = 'horizontal';
    this.tickLabelOffset = 9;
    this.hideOverlappingLabels = true;
    this.rangeMode = 'band';
    this.segments = 0;
    this.segmentGap = 2;
    this.partialSegmentFill = false;
    this.gradientMode = 'arc';
    this.showPeak = false;
    this.peakHoldDuration = 0;
    this.peakDecayRate = 0;
    this.scale = 'linear';
    this.logBase = 10;
    this.showNeedle = false;
    this.needleShape = 'tapered';
    this.needleLength = 0.85;
    this.needleTailLength = 12;
    this.needleCapRadius = 6;
    this.showThumb = false;
    this.thumbColor = '';
    this.thumbBorderWidth = 3;
    this.subValueType = 'marker';
    this.subValueLabel = '';
    this.valueMode = 'value';
    this.unit = '';
    this.unitPosition = 'suffix';
    this.showValue = true;
    this.label = '';
    this.sublabel = '';
    this.labelPosition = 'bottom';
    this.autoFitText = false;
    this.minFontSize = 10;
    this.maxFontSize = 48;
    this.deltaPolarity = 'positive-good';
    this.colorConvention = 'western';
    this.signDisplay = 'exceptZero';
    this.showRangeBadge = false;
    this.showMinMaxLabels = false;
    this.minLabel = '';
    this.maxLabel = '';
    this.showOverflowIndicator = false;
    this.loading = false;
    this.emptyText = '';
    this.error = '';
    this.showTooltip = false;
    this.tooltipPlacement = 'top';
    this.animated = true;
    this.animationDuration = 400;
    this.animationEasing = 'ease-out';
    this.animateOnMount = false;
    this.springStiffness = 170;
    this.springDamping = 14;
    this.interactive = false;
    this.step = 1;
    this.largeStep = 10;
    this.smoothingFactor = 1;
    this.maxFps = 0;
    this.minRenderDelta = 0;
    this.clickable = false;
    this.name = '';
    this.required = false;
    this.disabled = false;
    this.readOnly = false;
    this.pauseOffscreen = false;
    this.pauseWhenHidden = true;
    this.ariaValueText = '';
    this.announceThresholds = false;
    this.announcePoliteness = 'polite';
    this.announceCooldown = 1000;
    this.respectReducedMotion = true;
    this.forcedColors = false;
    this.describeRanges = false;
    this.tableView = false;
    this.tableToggle = false;
    this.renderer = 'auto';
    this.touchHitSlop = 0;
    this.color = 'primary';
    this.theme = 'auto';
    this.surface = 'transparent';
    this.fillUrl = '';
    this.trackUrl = '';
    this.showGridRings = false;
    this.gridRingCount = 3;
    this.printPreview = false;
    this.locale = '';
    this.numberingSystem = '';
    this.isolateBidi = true;
    this.showLegend = false;
    this.legendPosition = 'bottom';
    this.notation = 'standard';
    this.compactDisplay = 'short';
    this.siPrefix = false;
    this.ecmaUnit = '';
    this.unitDisplay = 'short';
    this.shown = 0;
    this.peak = null;
    this.tip = false;
    this.announcement = '';
  }

  private readonly uid = `war-gauge-${++ids}`;
  private internals: ElementInternals | undefined;
  private frame = 0;
  private velocity = 0;
  private peakTimer: ReturnType<typeof setTimeout> | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private lastAnnounced = 0;
  private lastPush = 0;
  private rangeIndex: number | undefined;
  private lastValue: number | null = null;
  private lastLocale = '';
  private dragStart: number | null | undefined;
  private offscreen = false;
  private themed: string[] = [];
  private presetKeys = '';
  private group = '';

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.internals && this.attachInternals) {
      try {
        this.internals = this.attachInternals();
      } catch {
        // Scoped subclasses created before upgrade have no internals.
      }
    }
    this.disposables.add(watchLocale(this, () => this.localeChanged()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    const document = this.ownerDocument;
    const visibility = () => {
      if (document.hidden && this.pauseWhenHidden) this.flush();
    };
    document.addEventListener('visibilitychange', visibility);
    this.disposables.add(() =>
      document.removeEventListener('visibilitychange', visibility),
    );
    const view = document.defaultView;
    if (view?.IntersectionObserver) {
      const watcher = new view.IntersectionObserver((entries) => {
        this.offscreen = !entries.at(-1)!.isIntersecting;
        if (this.offscreen && this.pauseOffscreen) this.flush();
      });
      watcher.observe(this);
      this.disposables.add(() => watcher.disconnect());
    }
    if (view?.ResizeObserver) {
      resizer ??= new view.ResizeObserver((entries) => {
        for (const entry of entries)
          resized
            .get(entry.target)
            ?.fit(Math.round(entry.contentRect.width * 2) / 2);
      });
      resized.set(this, this);
      resizer.observe(this);
      this.disposables.add(() => {
        resizer?.unobserve(this);
        resized.delete(this);
      });
    }
    this.disposables.add(() => this.release());
    this.joinGroup();
  }

  private release(): void {
    this.stop();
    clearTimeout(this.peakTimer);
    clearTimeout(this.announceTimer);
    this.leaveGroup();
    this.ratioQuery?.removeEventListener('change', this.onRatioChange);
    this.canvasObserver?.disconnect();
    this.canvasObserver = undefined;
    this.observedCanvas = undefined;
  }

  /** Releases observers and timers; the element works again when re-added. */
  destroy(): void {
    this.remove();
  }

  /** Number of gauges watched by the shared resize observer. */
  static get observedCount(): number {
    return resized.size;
  }

  static clearFormatterCache(): void {
    formatters.clear();
  }

  static get formatterCacheSize(): number {
    return formatters.size;
  }

  private joinGroup(): void {
    if (this.group === this.syncGroup) return;
    this.leaveGroup();
    this.group = this.syncGroup;
    if (!this.group) return;
    const members = groups.get(this.group) ?? new Set();
    members.add(this);
    groups.set(this.group, members);
    for (const member of members) member.requestUpdate();
  }

  private leaveGroup(): void {
    const members = groups.get(this.group);
    members?.delete(this);
    for (const member of members ?? []) member.requestUpdate();
    if (members && !members.size) groups.delete(this.group);
    this.group = '';
  }

  /* ---------- form ---------- */

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }
  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }
  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }
  checkValidity(): boolean {
    return (
      this.internals?.checkValidity?.() ??
      !(this.required && this.value === null)
    );
  }
  reportValidity(): boolean {
    return this.internals?.reportValidity?.() ?? this.checkValidity();
  }
  formResetCallback(): void {
    this.value = this.defaultValue;
  }
  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }

  private syncForm(): void {
    this.internals?.setFormValue?.(
      this.value === null ? null : String(this.value),
    );
    const missing = this.required && this.value === null;
    this.internals?.setValidity?.(
      missing ? { valueMissing: true } : {},
      missing ? this.text.emptyText : '',
      missing
        ? (this.renderRoot.querySelector<HTMLElement>('[part~="base"]') ??
            undefined)
        : undefined,
    );
  }

  /* ---------- public methods ---------- */

  setValue(value: number, options: { animate?: boolean } = {}): void {
    const next = this.limit(value);
    if (options.animate === false) {
      this.value = next;
      this.stop();
      this.shown = next;
    } else this.value = next;
  }
  increment(steps = 1): void {
    this.setValue((this.value ?? this.domain.min) + this.step * steps);
  }
  decrement(steps = 1): void {
    this.increment(-steps);
  }
  reset(): void {
    this.value = this.defaultValue;
    this.peak = null;
  }
  resetPeak(): void {
    this.peak = this.value;
  }

  /** Feeds a telemetry sample through smoothing, deadband and `maxFps`. */
  pushValue(sample: number): boolean {
    if (!Number.isFinite(sample)) return false;
    const previous = this.value ?? sample;
    const next = previous + (sample - previous) * this.smoothingFactor;
    const now = performance.now();
    if (this.maxFps > 0 && now - this.lastPush < 1000 / this.maxFps)
      return false;
    if (this.value !== null && Math.abs(next - previous) < this.minRenderDelta)
      return false;
    this.lastPush = now;
    this.value = next;
    return true;
  }

  /** Draws the target value now, skipping any running animation. */
  flush(): void {
    this.stop();
    this.shown = this.value ?? this.domain.min;
  }

  getAccessibleSummary(): string {
    const { min, max } = this.domain;
    const base =
      this.value === null
        ? this.text.emptyText
        : this.text.summary
            .replace('{value}', this.valueText())
            .replace('{min}', this.format(min))
            .replace('{max}', this.format(max));
    const ranges = this.describeRanges
      ? (this.ranges ?? []).map(
          (r) =>
            `${r.label ?? this.text.range}: ${this.format(r.start)} - ${this.format(r.end)}`,
        )
      : [];
    return [this.label, base, ...ranges].filter(Boolean).join('. ');
  }

  /* ---------- values ---------- */

  private option<K extends keyof this>(key: K): this[K] {
    const preset = this.preset ? PRESETS[this.preset] : undefined;
    const name = key as string;
    return preset && name in preset && !this.presetKeys.includes(`,${name},`)
      ? (preset[name] as this[K])
      : this[key];
  }

  private get domain(): WarGaugeDomain {
    let min = finite(this.min, 0);
    let max = finite(this.max, 100);
    if (this.syncGroup)
      for (const member of groups.get(this.syncGroup) ?? []) {
        min = Math.min(min, finite(member.min, 0));
        max = Math.max(max, finite(member.max, 100));
      }
    if (max <= min) max = min + 1;
    return {
      min,
      max,
      scale: this.scale,
      logBase: this.logBase,
      scaleFn: this.scaleFn,
      invertScaleFn: this.invertScaleFn,
    };
  }

  private limit(value: number): number {
    const { min, max } = this.domain;
    const safe = finite(value, min);
    return this.clamp ? clamp(safe, min, max) : safe;
  }

  private ratio(value: number): number {
    return clamp(finite(toRatio(value, this.domain), 0), 0, 1);
  }

  private rangeOf(value: number): WarGaugeRange | undefined {
    return (this.ranges ?? []).find(
      (r, i, all) =>
        value >= r.start &&
        (value < r.end || (i === all.length - 1 && value <= r.end)),
    );
  }

  private get resolvedLocale(): string {
    return (
      this.locale ||
      WarUIConfig.get().locale ||
      closestAttribute(this, 'lang') ||
      'en'
    );
  }

  private get text(): WarGaugeMessages {
    const locale = this.resolvedLocale.toLowerCase();
    return {
      ...warGaugeLocales['en']!,
      ...(warGaugeLocales[locale] ?? warGaugeLocales[locale.split('-')[0]!]),
      ...WarUIConfig.get().i18n,
      ...this.messages,
    };
  }

  private format(value: number, extra: Intl.NumberFormatOptions = {}) {
    const system = this.numberingSystem ? `-u-nu-${this.numberingSystem}` : '';
    return formatter(this.resolvedLocale + system, {
      maximumFractionDigits: this.decimals ?? 1,
      ...(this.decimals === undefined
        ? {}
        : { minimumFractionDigits: this.decimals }),
      ...extra,
    }).format(value);
  }

  /** The formatted readout of `value`, without the free-text unit. */
  private valueText(value = this.value ?? 0): string {
    if (this.valueFormatter) {
      try {
        return String(this.valueFormatter(value));
      } catch (error) {
        devWarn('war-gauge', `valueFormatter threw: ${String(error)}`);
      }
    }
    if (this.valueMode === 'percent')
      return this.format(toRatio(value, this.domain), {
        style: 'percent',
      });
    if (this.siPrefix && Math.abs(value) >= 1000) {
      const tier = Math.min(4, Math.floor(Math.log10(Math.abs(value)) / 3));
      return `${this.format(value / 1000 ** tier)} ${'kMGT'[tier - 1]}`;
    }
    return this.format(value, {
      ...(this.notation === 'compact'
        ? { notation: 'compact', compactDisplay: this.compactDisplay }
        : {}),
      ...(this.ecmaUnit
        ? {
            style: 'unit',
            unit: this.ecmaUnit,
            unitDisplay: this.unitDisplay,
          }
        : {}),
      ...this.formatOptions,
    });
  }

  private spoken(): string {
    if (this.ariaValueText) return this.ariaValueText;
    if (this.value === null) return this.text.emptyText;
    const range = this.rangeOf(this.value);
    const { min, max } = this.domain;
    return [
      [this.valueText(), this.unit].filter(Boolean).join(' '),
      range?.label ? `${this.text.rangePrefix} ${range.label}` : '',
      this.value > max ? this.text.aboveMax : '',
      this.value < min ? this.text.belowMin : '',
    ]
      .filter(Boolean)
      .join(', ');
  }

  /* ---------- animation ---------- */

  private get still(): boolean {
    const respect =
      WarUIConfig.get().respectReducedMotion ?? this.respectReducedMotion;
    return (
      !this.animated ||
      !this.isConnected ||
      WarUITestMode.instantTransitions ||
      (this.pauseOffscreen && this.offscreen) ||
      (this.pauseWhenHidden && this.ownerDocument.hidden) ||
      (respect &&
        !!this.ownerDocument.defaultView?.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        ).matches)
    );
  }

  private stop(): void {
    if (this.frame)
      this.ownerDocument.defaultView?.cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private tween(target: number): void {
    const view = this.ownerDocument.defaultView;
    this.stop();
    if (this.still || !view || this.dragStart !== undefined) {
      this.shown = target;
      this.velocity = 0;
      return;
    }
    const from = this.shown;
    let start: number | undefined;
    let last: number | undefined;
    const step = (time: number) => {
      start ??= time;
      if (this.animationEasing === 'spring') {
        const dt = Math.min(0.032, (time - (last ?? time - 16)) / 1000);
        last = time;
        this.velocity +=
          (this.springStiffness * (target - this.shown) -
            this.springDamping * this.velocity) *
          dt;
        this.shown += this.velocity * dt;
        const span = this.domain.max - this.domain.min;
        if (
          Math.abs(target - this.shown) < span / 2000 &&
          Math.abs(this.velocity) < span / 200
        ) {
          this.shown = target;
          this.velocity = 0;
          this.frame = 0;
          return;
        }
      } else {
        const t = Math.min(1, (time - start) / this.animationDuration);
        this.shown = from + (target - from) * EASINGS[this.animationEasing](t);
        if (t >= 1) {
          this.frame = 0;
          return;
        }
      }
      this.frame = view.requestAnimationFrame(step);
    };
    this.frame = view.requestAnimationFrame(step);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (!this.hasUpdated) {
      // Remember what the author set, so a preset never overrides it.
      const keys = Object.keys(PRESETS[this.preset!] ?? {}).filter((key) =>
        this.hasAttribute(key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)),
      );
      this.presetKeys = `,${keys.join(',')},`;
      if (this.value === null && this.defaultValue !== null)
        this.value = this.defaultValue;
      else if (this.defaultValue === null) this.defaultValue = this.value;
      this.shown = this.animateOnMount
        ? this.domain.min
        : this.limit(this.value ?? this.domain.min);
    }
    if (changed.has('syncGroup')) this.joinGroup();
    else if (this.syncGroup && (changed.has('min') || changed.has('max')))
      for (const member of groups.get(this.syncGroup) ?? [])
        if (member !== this) member.requestUpdate();
    if (
      (changed.has('value') || changed.has('min') || changed.has('max')) &&
      this.value !== null
    ) {
      const target = this.limit(this.value);
      if (this.hasUpdated || this.animateOnMount) this.tween(target);
      if (this.showPeak && (this.peak === null || target >= this.peak))
        this.holdPeak(target);
    }
  }

  private holdPeak(value: number): void {
    this.peak = value;
    clearTimeout(this.peakTimer);
    if (!(this.peakHoldDuration > 0)) return;
    const decay = () => {
      const floor = this.value ?? this.domain.min;
      if (this.peak === null || this.peak <= floor) return;
      // Without a decay rate the peak simply drops after the hold.
      this.peak =
        this.peakDecayRate > 0
          ? Math.max(floor, this.peak - this.peakDecayRate / 10)
          : floor;
      this.peakTimer = setTimeout(decay, 100);
    };
    this.peakTimer = setTimeout(decay, this.peakHoldDuration);
  }

  protected override updated(changed: PropertyValues): void {
    this.applyStyles();
    this.syncForm();
    if (changed.has('value')) this.valueChanged();
    this.setAttribute(
      'data-war-state',
      this.error
        ? 'error'
        : this.loading
          ? 'loading'
          : this.value === null
            ? 'empty'
            : 'ready',
    );
    if (this.value === null) {
      this.removeAttribute('data-war-percent');
      this.removeAttribute('data-war-range');
    } else {
      this.setAttribute(
        'data-war-percent',
        String(Math.round(this.ratio(this.value) * 100)),
      );
      this.setAttribute(
        'data-war-range',
        this.rangeOf(this.value)?.label ?? '',
      );
    }
    for (const swatch of this.renderRoot.querySelectorAll<HTMLElement>(
      '[part="swatch"]',
    ))
      swatch.style.setProperty('background', swatch.dataset['color']!);
    for (const badge of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-tone]',
    ))
      badge.style.setProperty(
        '--_badge',
        `var(--war-color-${badge.dataset['tone']})`,
      );
    this.fit();
    this.paintCanvas();
    const locale = `${this.resolvedLocale} ${this.direction}`;
    if (this.lastLocale && locale !== this.lastLocale)
      this.emit<WarGaugeLocaleDetail>('locale-change', {
        locale: this.resolvedLocale,
        direction: this.direction,
      });
    this.lastLocale = locale;
  }

  private localeChanged(): void {
    this.requestUpdate();
  }

  private valueChanged(): void {
    const value = this.value;
    const previous = this.lastValue;
    this.lastValue = value;
    if (value === null) return;
    const { min, max } = this.domain;
    if (value > max || value < min)
      this.emit<WarGaugeOverflowDetail>('out-of-range', {
        value,
        bound: value > max ? 'max' : 'min',
      });
    const index = (this.ranges ?? []).indexOf(this.rangeOf(value)!);
    if (this.rangeIndex !== undefined && index !== this.rangeIndex) {
      const range = this.ranges?.[index] ?? null;
      this.emit<WarGaugeRangeDetail>('range-change', {
        value,
        range,
        previous: this.ranges?.[this.rangeIndex] ?? null,
      });
      if (this.announceThresholds) this.queue(this.spoken());
    }
    this.rangeIndex = index;
    if (previous === null) return;
    for (const threshold of this.thresholds ?? []) {
      const up = previous < threshold && value >= threshold;
      if (up || (previous >= threshold && value < threshold)) {
        this.emit<WarGaugeThresholdDetail>('threshold-crossed', {
          value,
          threshold,
          direction: up ? 'up' : 'down',
        });
        if (this.announceThresholds) this.queue(this.spoken());
      }
    }
  }

  /** Announces at most once per cooldown, keeping the latest message. */
  private queue(message: string): void {
    clearTimeout(this.announceTimer);
    const wait = this.lastAnnounced + this.announceCooldown - performance.now();
    const say = () => {
      this.lastAnnounced = performance.now();
      this.announcement = message;
    };
    if (wait <= 0 || !this.lastAnnounced) say();
    else this.announceTimer = setTimeout(say, wait);
  }

  private applyStyles(): void {
    const set = (name: string, value: string) => {
      if (value) this.style.setProperty(name, value);
      else this.style.removeProperty(name);
    };
    const size = this.size ?? WarUIConfig.get().gauge?.size;
    if (typeof size === 'string' && /^[a-z]/.test(size))
      this.setAttribute('data-size', size);
    else this.removeAttribute('data-size');
    if (size !== undefined && Number(size) > 0)
      set('--war-gauge-size', `${Number(size)}px`);
    set('min-inline-size', this.minSize ? `${this.minSize}px` : '');
    set('max-inline-size', this.maxSize ? `${this.maxSize}px` : '');
    set(
      '--war-gauge-hit-slop',
      this.touchHitSlop ? `${this.touchHitSlop}px` : '',
    );
    if (this.option('type') === 'linear')
      this.setAttribute('data-linear', this.orientation);
    else this.removeAttribute('data-linear');
    this.toggleAttribute('data-interactive', this.interactive);
    for (const name of this.themed) this.style.removeProperty(name);
    this.themed = [];
    const theme =
      this.theme === 'auto' ? WarUIConfig.get().gauge?.theme : this.theme;
    if (theme === 'light' || theme === 'dark') {
      for (const [key, value] of Object.entries(
        themes[theme] as Record<string, string>,
      )) {
        this.style.setProperty(`--war-color-${key}`, value);
        this.themed.push(`--war-color-${key}`);
      }
      this.style.setProperty('background', 'var(--war-color-surface)');
      this.themed.push('background');
    }
  }

  /** Shrinks or grows the readout so it fits the hole of the dial. */
  private fit(width?: number): void {
    if (!this.autoFitText) return;
    const value = this.renderRoot.querySelector<HTMLElement>('[part~="value"]');
    const plot = this.renderRoot.querySelector<HTMLElement>('[part~="plot"]');
    if (!value || !plot) return;
    const room = (width ?? plot.clientWidth) * 0.55;
    let size = this.maxFontSize;
    value.style.setProperty('font-size', `${size}px`);
    const needed = value.scrollWidth;
    if (needed > room && needed > 0)
      size = Math.max(this.minFontSize, Math.floor((size * room) / needed));
    value.style.setProperty('font-size', `${size}px`);
  }

  /* ---------- interaction ---------- */

  private get editable(): boolean {
    return this.interactive && !this.disabled && !this.readOnly;
  }

  private commit(value: number, kind: 'input' | 'change'): void {
    const { min, max } = this.domain;
    const next = clamp(snap(value, this.step, min), min, max);
    const changed = next !== this.value;
    this.value = next;
    if (changed) {
      this.emit<WarGaugeValueDetail>('input', { value: next });
      this.emit<number>('value-change', next);
    }
    if (kind === 'change')
      this.emit<WarGaugeValueDetail>('change', { value: next });
  }

  private pointValue(event: PointerEvent): number {
    const drawing = this.renderRoot.querySelector('svg')!;
    const box = drawing.getBoundingClientRect();
    const geometry = this.geometry();
    const view = geometry.view;
    const x = view.x + ((event.clientX - box.left) / box.width) * view.width;
    const y = view.y + ((event.clientY - box.top) / box.height) * view.height;
    return fromRatio(geometry.ratioAt(x, y), this.domain);
  }

  private readonly onPointerDown = (event: PointerEvent) => {
    if (!this.editable || event.button > 0) return;
    event.preventDefault();
    const plot = event.currentTarget as HTMLElement;
    try {
      plot.setPointerCapture?.(event.pointerId);
    } catch {
      // The pointer is already gone.
    }
    this.renderRoot.querySelector<HTMLElement>('[part~="base"]')?.focus();
    this.dragStart = this.value;
    this.commit(this.pointValue(event), 'input');
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    if (this.dragStart !== undefined)
      this.commit(this.pointValue(event), 'input');
  };

  private readonly onPointerUp = () => {
    if (this.dragStart === undefined) return;
    const moved = this.dragStart !== this.value;
    this.dragStart = undefined;
    if (moved) this.emit<WarGaugeValueDetail>('change', { value: this.value });
  };

  private cancelDrag(): void {
    if (this.dragStart === undefined) return;
    const start = this.dragStart;
    this.value = start;
    this.dragStart = undefined;
    this.emit<WarGaugeValueDetail>('input', { value: start });
    this.emit<number | null>('value-change', start);
  }

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return this.cancelDrag();
    if (this.clickable && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      return this.activate();
    }
    if (!this.editable) return;
    const rtl = this.direction === 'rtl';
    const { min, max } = this.domain;
    const current = this.value ?? min;
    const steps: Record<string, number> = {
      ArrowUp: current + this.step,
      ArrowDown: current - this.step,
      ArrowRight: current + (rtl ? -this.step : this.step),
      ArrowLeft: current - (rtl ? -this.step : this.step),
      PageUp: current + this.largeStep,
      PageDown: current - this.largeStep,
      Home: min,
      End: max,
    };
    const next = steps[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.commit(next, 'change');
  };

  private activate(): void {
    if (this.clickable && !this.disabled)
      this.emit<WarGaugeValueDetail>('activate', { value: this.value });
  }

  /* ---------- export ---------- */

  /** Standalone SVG of the dial with computed colours inlined. */
  toSVGString(): string {
    const source = this.renderRoot.querySelector('svg');
    if (!source) return '';
    const view = this.ownerDocument.defaultView!;
    const copy = source.cloneNode(true) as SVGElement;
    const originals = source.querySelectorAll<SVGElement>('*');
    copy.querySelectorAll<SVGElement>('*').forEach((node, i) => {
      const style = view.getComputedStyle(originals[i]!);
      for (const name of ['fill', 'stroke', 'stroke-width', 'font-size']) {
        const value = style.getPropertyValue(name);
        if (value) node.setAttribute(name, value);
      }
    });
    copy.querySelector('slot')?.remove();
    const geometry = this.geometry().view;
    if (this.value !== null) {
      const text = this.ownerDocument.createElementNS(
        'http://www.w3.org/2000/svg',
        'text',
      );
      text.textContent = [this.valueText(), this.unit]
        .filter(Boolean)
        .join(' ');
      text.setAttribute('x', String(geometry.x + geometry.width / 2));
      text.setAttribute('y', String(geometry.y + geometry.height / 2));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('fill', view.getComputedStyle(this).color);
      copy.append(text);
    }
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('width', String(Math.round(geometry.width)));
    copy.setAttribute('height', String(Math.round(geometry.height)));
    return copy.outerHTML.replace(/<!--[\s\S]*?-->/g, '');
  }

  async toDataURL(
    options: { type?: string; scale?: number } = {},
  ): Promise<string> {
    const markup = this.toSVGString();
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    if (options.type === 'image/svg+xml') return url;
    const image = new this.ownerDocument.defaultView!.Image();
    image.src = url;
    await image.decode();
    const canvas = this.ownerDocument.createElement('canvas');
    const scale = options.scale ?? 2;
    canvas.width = image.width * scale;
    canvas.height = image.height * scale;
    const context = canvas.getContext('2d');
    // Without a 2D context (headless DOM) the SVG is the only snapshot.
    if (!context) return url;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL(options.type ?? 'image/png');
  }

  async downloadImage(
    filename = 'gauge.png',
    options: { type?: string; scale?: number } = {},
  ): Promise<void> {
    const link = this.ownerDocument.createElement('a');
    link.href = await this.toDataURL({
      type: filename.endsWith('.svg') ? 'image/svg+xml' : 'image/png',
      ...options,
    });
    link.download = filename;
    link.click();
  }

  /* ---------- geometry ---------- */

  private geometry(): WarGaugeGeometry {
    const pad = this.padding;
    const labels = this.option('showTickLabels');
    const extra =
      this.autoFitLabels && labels && this.option('tickPosition') !== 'inside'
        ? this.tickLabelOffset + 10
        : this.option('majorTickInterval') &&
            this.option('tickPosition') !== 'inside'
          ? this.majorTickLength
          : 0;
    const shape: WarGaugeShape =
      this.option('type') === 'linear' ? 'linear' : 'radial';
    const thickness =
      shape === 'linear'
        ? (this.barThickness ?? 16)
        : (this.option('thickness') ??
          (this.innerRadius !== undefined
            ? this.radius * (1 - this.innerRadius)
            : 14));
    const mirror =
      this.direction === 'rtl' && (shape === 'linear' || this.rtlMirrorRadial);
    const build = gaugeGeometry(shape);
    if (!build) {
      // The module of this shape was not imported: draw nothing, say why.
      if (!missingShapes.has(shape)) {
        missingShapes.add(shape);
        devWarn(
          'war-gauge',
          `type="${shape}" needs its module: import '@warlockcode/warui/components/gauge/${shape}'.`,
        );
      }
      return emptyGeometry(shape === 'linear', thickness);
    }
    return build({
      pad,
      extra,
      thickness,
      mirror,
      reverse: (this.sweepDirection === 'counterclockwise') !== mirror,
      vertical: this.orientation === 'vertical',
      radius: this.radius,
      variant: String(this.option('variant') ?? 'arch'),
      startAngle: this.startAngle,
      endAngle: this.endAngle,
    });
  }

  /* ---------- rendering ---------- */

  private corner(thickness: number): number {
    return this.option('capStyle') === 'round'
      ? thickness / 2
      : this.cornerRadius;
  }

  private mix(ratio: number): string {
    const stops = [...this.gradientStops!].sort((a, b) => a.offset - b.offset);
    const next = stops.findIndex((s) => s.offset >= ratio);
    if (next === 0) return stops[0]!.color;
    if (next < 0) return stops.at(-1)!.color;
    const a = stops[next - 1]!;
    const b = stops[next]!;
    const share = Math.round(
      ((ratio - a.offset) / (b.offset - a.offset)) * 100,
    );
    return `color-mix(in srgb, ${b.color} ${share}%, ${a.color})`;
  }

  /** Shapes collected for the canvas while a canvas render is built. */
  private scene: WarGaugePrimitive[] = [];
  private canvasDraw = false;
  private ratioQuery?: MediaQueryList;
  private onRatioChange = () => this.paintCanvas();

  /** Number of shapes this gauge draws: ticks, labels, ranges, rings and segments. */
  private primitiveCount(): number {
    const { min, max } = this.domain;
    const interval = this.option('majorTickInterval');
    let count = 8 + (this.ranges?.length ?? 0) + (this.rings?.length ?? 0) * 2;
    count += this.option('segments') * 2;
    if (interval && interval > 0) {
      const majors = Math.min(
        201,
        Math.floor((max - min) / interval + 1e-9) + 1,
      );
      const minors = this.option('minorTicksPerInterval') ?? 0;
      count +=
        majors * (1 + minors) + (this.option('showTickLabels') ? majors : 0);
    }
    return count;
  }

  private view = { x: 0, y: 0, width: 1, height: 1 };
  private canvasObserver?: ResizeObserver;
  private observedCanvas?: HTMLCanvasElement;

  /** Paints the collected shapes; also on resize and when the pixel ratio changes. */
  private paintCanvas(): void {
    const canvas = this.renderRoot?.querySelector<HTMLCanvasElement>(
      'canvas[part="canvas"]',
    );
    const win = this.ownerDocument.defaultView;
    if (!canvas || !win) return;
    const ratio = win.devicePixelRatio || 1;
    if (typeof ResizeObserver !== 'undefined') {
      this.canvasObserver ??= new ResizeObserver(() => this.paintCanvas());
      if (this.observedCanvas !== canvas) {
        this.canvasObserver.disconnect();
        this.canvasObserver.observe(canvas);
        this.observedCanvas = canvas;
      }
    }
    paintGauge(canvas, this.view, this.scene, resolveGaugeColors(this), ratio);
    // Moving the window to another screen changes the ratio: repaint then.
    this.ratioQuery?.removeEventListener('change', this.onRatioChange);
    this.ratioQuery = win.matchMedia?.(`(resolution: ${ratio}dppx)`);
    this.ratioQuery?.addEventListener('change', this.onRatioChange, {
      once: true,
    });
  }

  /** The renderer in use now: `auto` promotes to canvas for dense gauges. */
  get activeRenderer(): 'svg' | 'canvas' {
    if (this.renderer === 'canvas') return 'canvas';
    if (this.renderer === 'svg') return 'svg';
    return this.primitiveCount() > GAUGE_CANVAS_THRESHOLD ? 'canvas' : 'svg';
  }

  private path(part: string, d: string, color?: string, extra = '') {
    if (this.canvasDraw) {
      if (d) this.scene.push({ k: 'path', part: `${part} ${extra}`, d, color });
      return nothing;
    }
    return d
      ? svg`<path part=${part} d=${d} style=${color ? `fill:${color}` : nothing} class=${extra || nothing}></path>`
      : nothing;
  }

  /** Track, range bands, guides and ticks: redrawn only when they change. */
  private staticLayer(g: WarGaugeGeometry) {
    const { min, max } = this.domain;
    const cap = this.corner(g.thickness);
    const segments = this.option('segments');
    const out: unknown[] = [];
    if (this.showGridRings && !g.linear)
      for (let i = 1; i <= this.gridRingCount; i++)
        if (this.canvasDraw)
          this.scene.push({
            k: 'circle',
            part: 'ring-guide',
            x: 0,
            y: 0,
            r: (g.inner * i) / (this.gridRingCount + 1),
          });
        else
          out.push(
            svg`<circle part="ring-guide" r=${(g.inner * i) / (this.gridRingCount + 1)}></circle>`,
          );
    if (this.showTrack && !segments && !this.rings) {
      const color = this.trackUrl ? `url(#${this.trackUrl})` : this.trackColor;
      if (this.canvasDraw)
        this.scene.push({
          k: 'path',
          part: 'track',
          d: g.band(0, 1, g.inner, g.outer, cap),
          color: this.trackColor,
        });
      else
        out.push(
          svg`<path part="track" d=${g.band(0, 1, g.inner, g.outer, cap)} style=${
            `${color ? `fill:${color};` : ''}${this.trackShadow ? 'filter:drop-shadow(0 2px 2px color-mix(in srgb, var(--war-color-on-surface) 40%, transparent))' : ''}` ||
            nothing
          }></path>`,
        );
    }
    for (const range of this.ranges ?? []) {
      if (this.rangeMode === 'fill') break;
      const band = this.rangeMode === 'band' && !g.linear;
      const o0 = band ? g.outer + 2 : g.inner;
      const o1 = band ? g.outer + 6 : g.outer;
      const d = g.band(this.ratio(range.start), this.ratio(range.end), o0, o1);
      const color = range.color ?? 'var(--war-color-secondary)';
      out.push(this.path('range', d, color));
      if (range.pattern && range.pattern !== 'none')
        out.push(this.path('pattern', d, `url(#${this.uid}-${range.pattern})`));
    }
    const interval = this.option('majorTickInterval');
    if (interval && interval > 0 && (max - min) / interval <= 200) {
      const position = this.option('tickPosition');
      const minor = this.option('minorTicksPerInterval');
      const base = g.linear
        ? g.thickness
        : position === 'inside'
          ? g.inner
          : g.outer;
      const sign = !g.linear && position === 'inside' ? -1 : 1;
      const line = (value: number, length: number, kind: string) => {
        const r = this.ratio(value);
        const from = position === 'cross' ? base - length / 2 : base + sign * 1;
        const [x1, y1] = g.point(r, from);
        const [x2, y2] = g.point(r, from + sign * length);
        if (this.canvasDraw) {
          this.scene.push({ k: 'line', part: kind, x1, y1, x2, y2 });
          return nothing;
        }
        return svg`<line part="tick ${kind}" x1=${x1} y1=${y1} x2=${x2} y2=${y2}></line>`;
      };
      let previous: [number, number] | undefined;
      const count = Math.floor((max - min) / interval + 1e-9);
      for (let i = 0; i <= count; i++) {
        const value = min + i * interval;
        // A full circle would draw the last tick on top of the first.
        const closes =
          !g.linear && i === count && Math.abs(g.angle(1) - g.angle(0)) >= 360;
        if (!closes) out.push(line(value, this.majorTickLength, 'major'));
        for (let m = 1; m <= minor && i < count; m++)
          out.push(
            line(
              value + (interval * m) / (minor + 1),
              this.minorTickLength,
              'minor',
            ),
          );
        if (!this.option('showTickLabels') || closes) continue;
        const r = this.ratio(value);
        const distance =
          base +
          sign * (this.majorTickLength + this.tickLabelOffset) +
          (g.linear ? 2 : 0);
        const [x, y] = g.point(r, distance);
        if (
          this.hideOverlappingLabels &&
          previous &&
          Math.hypot(x - previous[0], y - previous[1]) < 18
        )
          continue;
        previous = [x, y];
        const turn = g.linear
          ? 0
          : this.tickLabelOrientation === 'tangential'
            ? g.angle(r)
            : this.tickLabelOrientation === 'radial'
              ? g.angle(r) - 90
              : 0;
        if (this.canvasDraw)
          this.scene.push({
            k: 'text',
            x,
            y,
            text: this.format(value),
            rotate: turn,
          });
        else
          out.push(
            svg`<text part="tick-label" x=${x} y=${y} text-anchor="middle" dominant-baseline="middle" transform=${turn ? `rotate(${turn} ${x} ${y})` : nothing}>${this.format(value)}</text>`,
          );
      }
    }
    return out;
  }

  private valueLayer(g: WarGaugeGeometry) {
    const { min } = this.domain;
    const shown = this.shown;
    const to = this.ratio(shown);
    const from =
      this.originValue === undefined ? 0 : this.ratio(this.originValue);
    const cap = this.corner(g.thickness);
    const rangeColor =
      this.rangeMode === 'fill' ? this.rangeOf(shown)?.color : undefined;
    const color = this.fillUrl
      ? `url(#${this.fillUrl})`
      : (rangeColor ??
        (this.gradientStops?.length && this.gradientMode === 'value'
          ? this.mix(to)
          : undefined));
    const out: unknown[] = [];
    const segments = this.option('segments');
    if (this.loading) {
      return [
        g.linear
          ? this.path('fill', g.band(0.35, 0.65, g.inner, g.outer, cap))
          : svg`<g class="busy">${this.path('fill', g.band(0, 0.25, g.inner, g.outer, cap))}</g>`,
      ];
    }
    if (this.value === null || this.error) return out;
    if (this.rings) {
      const width =
        (g.outer - g.inner + 30 - this.ringGap * (this.rings.length - 1)) /
        this.rings.length;
      this.rings.forEach((ring, i) => {
        const o1 = g.outer - i * (width + this.ringGap);
        out.push(
          this.path('track', g.band(0, 1, o1 - width, o1)),
          this.path(
            'fill ring',
            g.band(
              0,
              this.ratio(ring.value),
              o1 - width,
              o1,
              this.corner(width),
            ),
            ring.color,
          ),
        );
      });
      return out;
    }
    if (segments > 0) {
      const gap = this.segmentGap / (g.linear ? 200 : 270);
      for (let i = 0; i < segments; i++) {
        const a = i / segments + (i ? gap / 2 : 0);
        const b = (i + 1) / segments - (i < segments - 1 ? gap / 2 : 0);
        const lit = to >= (i + 1) / segments - 1e-6;
        out.push(
          this.path(
            lit ? 'fill segment' : 'track segment',
            g.band(a, b, g.inner, g.outer, this.cornerRadius),
            lit
              ? this.gradientStops?.length
                ? this.mix((i + 0.5) / segments)
                : color
              : undefined,
          ),
        );
        if (this.partialSegmentFill && !lit && to > a)
          out.push(
            this.path(
              'fill segment',
              g.band(a, Math.min(b, to), g.inner, g.outer),
              color,
            ),
          );
      }
    } else if (this.gradientStops?.length && this.gradientMode === 'arc') {
      const slices = 48;
      for (let i = 0; i < slices; i++) {
        const a = i / slices;
        if (a >= to) break;
        out.push(
          this.path(
            'fill',
            g.band(a, Math.min((i + 1.15) / slices, to), g.inner, g.outer),
            this.mix(a + 0.5 / slices),
          ),
        );
      }
    } else {
      let [a, b] = [Math.min(from, to), Math.max(from, to)];
      if (this.option('capStyle') === 'square' && b > a) {
        const extend = g.thickness / 2 / (g.linear ? 200 : g.outer * 4.7);
        a = Math.max(0, a - extend);
        b = Math.min(1, b + extend);
      }
      out.push(this.path('fill', g.band(a, b, g.inner, g.outer, cap), color));
    }
    const mid = (g.inner + g.outer) / 2;
    if (this.subValue !== undefined) {
      const r = this.ratio(this.subValue);
      if (this.subValueType === 'arc')
        out.push(
          this.path(
            'sub-value',
            g.linear
              ? g.band(0, r, g.outer + 1, g.outer + 5)
              : g.band(0, r, g.inner - 7, g.inner - 3),
            'var(--war-color-secondary)',
          ),
        );
      else {
        const [x1, y1] = g.point(
          r,
          this.subValueType === 'needle' && !g.linear ? 0 : g.inner - 3,
        );
        const [x2, y2] = g.point(r, g.outer + 3);
        out.push(
          svg`<line part="sub-value" x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke="var(--war-color-secondary)" stroke-width="3" stroke-dasharray="3 2"><title>${this.subValueLabel}</title></line>`,
        );
      }
    }
    for (const marker of this.markers ?? []) {
      const r = this.ratio(marker.value);
      const color_ = marker.color ?? 'var(--war-color-on-surface)';
      const title = svg`<title>${marker.label ?? this.text.targetLabel}: ${this.format(marker.value)}</title>`;
      if (marker.shape === 'dot' || marker.shape === 'triangle') {
        const [x, y] = g.point(r, g.linear ? -3 : g.outer + 8);
        out.push(
          marker.shape === 'dot'
            ? svg`<circle part="marker" cx=${x} cy=${y} r="3.5" style="fill:${color_}">${title}</circle>`
            : svg`<path part="marker" d="M ${x} ${y + 5} l -5 -9 h 10 Z" style="fill:${color_}" transform="rotate(${g.linear ? 0 : g.angle(r)} ${x} ${y})">${title}</path>`,
        );
      } else {
        const [x1, y1] = g.point(r, g.linear ? -3 : g.inner - 3);
        const [x2, y2] = g.point(r, g.outer + (g.linear ? 3 : 5));
        out.push(
          svg`<line part="marker" x1=${x1} y1=${y1} x2=${x2} y2=${y2} style="stroke:${color_}" stroke-width="3">${title}</line>`,
        );
      }
    }
    if (this.showPeak && this.peak !== null) {
      const [x1, y1] = g.point(this.ratio(this.peak), g.inner);
      const [x2, y2] = g.point(this.ratio(this.peak), g.outer);
      out.push(
        svg`<line part="peak" x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke="var(--war-color-danger)" stroke-width="2.5"></line>`,
      );
    }
    if (this.showOverflowIndicator) {
      const { max } = this.domain;
      if (this.value > max || this.value < min) {
        const r = this.value > max ? 1 : 0;
        const [x, y] = g.point(r, mid);
        out.push(
          svg`<g part="overflow"><circle cx=${x} cy=${y} r="7" fill="var(--war-color-danger)"></circle><text x=${x} y=${y} text-anchor="middle" dominant-baseline="central" font-size="10" fill="var(--war-color-on-danger)">!</text></g>`,
        );
      }
    }
    if (this.option('showNeedle')) {
      const length = g.linear ? g.thickness + 4 : g.outer * this.needleLength;
      const tail = this.needleTailLength;
      const shape = {
        tapered: `M -3 ${tail} L -1 ${-length} L 1 ${-length} L 3 ${tail} Z`,
        line: `M -1 ${tail} V ${-length} H 1 V ${tail} Z`,
        arrow: `M -1.5 ${tail} V ${-length + 12} H -6 L 0 ${-length} L 6 ${-length + 12} H 1.5 V ${tail} Z`,
        triangle: `M -7 ${tail} L 0 ${-length} L 7 ${tail} Z`,
      }[this.needleShape];
      if (g.linear) {
        const [x, y] = g.point(to, g.thickness + 2);
        const d =
          this.orientation === 'vertical'
            ? `M ${x} ${y} l 9 -6 v 12 Z`
            : `M ${x} ${y} l -6 9 h 12 Z`;
        if (this.canvasDraw) this.scene.push({ k: 'path', part: 'needle', d });
        else out.push(svg`<path part="needle" d=${d}></path>`);
      } else if (this.canvasDraw) {
        this.scene.push(
          { k: 'needle', d: shape, angle: g.angle(to) },
          { k: 'circle', part: 'needle', x: 0, y: 0, r: this.needleCapRadius },
        );
      } else
        out.push(
          svg`<g class="needle" style="transform:rotate(${g.angle(to)}deg);will-change:transform"><path part="needle" d=${shape}></path></g><circle part="needle needle-cap" r=${this.needleCapRadius}></circle>`,
        );
    }
    if (this.option('showThumb') || (this.interactive && !this.showNeedle)) {
      const [x, y] = g.point(to, mid);
      if (this.canvasDraw)
        this.scene.push({
          k: 'circle',
          part: 'thumb',
          x,
          y,
          r: this.thumbRadius ?? g.thickness * 0.65,
          fill: this.thumbColor,
        });
      else
        out.push(
          svg`<circle part="thumb" cx=${x} cy=${y} r=${this.thumbRadius ?? g.thickness * 0.65} stroke-width=${this.thumbBorderWidth} style=${this.thumbColor ? `fill:${this.thumbColor}` : nothing}></circle>`,
        );
    }
    return out;
  }

  private readout() {
    const t = this.text;
    const bidi = (value: string) =>
      this.isolateBidi ? html`<bdi>${value}</bdi>` : value;
    if (this.error)
      return html`<span part="value" role="alert">${this.error}</span>`;
    if (this.loading) return html`<span part="sublabel">${t.loading}</span>`;
    if (this.value === null)
      return html`<span part="sublabel"
        >${this.emptyText || t.emptyText}</span
      >`;
    if (!this.showValue) return nothing;
    const value = this.limit(this.value);
    const current = this.frame ? this.shown : this.clamp ? value : this.value;
    const text = this.valueText(current);
    const unit = this.unit
      ? html`<span part="unit">${bidi(this.unit)}</span>`
      : nothing;
    let custom: unknown;
    try {
      custom = this.valueTemplate?.(current, text);
    } catch (error) {
      devWarn('war-gauge', `valueTemplate threw: ${String(error)}`);
    }
    return html`<slot name="value"
      >${
        custom !== undefined
          ? html`<span part="value">${custom}</span>`
          : html`<span part="value"
                >${this.unitPosition === 'prefix' ? unit : nothing}
                ${bidi(text)}
                ${this.unitPosition === 'suffix' ? unit : nothing}</span
              >${this.unitPosition === 'below' ? unit : nothing}`
      }</slot
    >`;
  }

  private badges() {
    const out = [];
    if (this.delta !== undefined) {
      const up = this.delta > 0;
      const good = this.deltaPolarity === 'positive-good' ? up : !up;
      const eastern = this.colorConvention === 'east-asian';
      const tone =
        this.delta === 0 || this.deltaPolarity === 'neutral'
          ? 'secondary'
          : (eastern ? !good : good)
            ? 'success'
            : 'danger';
      out.push(
        html`<span part="badge delta" data-tone=${tone}
          >${this.delta === 0 ? '' : up ? '▲' : '▼'}
          ${this.format(this.delta, {
            signDisplay: this.signDisplay,
            ...this.deltaFormat,
          })}</span
        >`,
      );
    }
    const range = this.value === null ? undefined : this.rangeOf(this.value);
    if (this.showRangeBadge && range?.label)
      out.push(html`<span part="badge range-badge">${range.label}</span>`);
    return out;
  }

  private legend() {
    const items = this.rings ?? this.ranges ?? [];
    return html`<div part="legend">
      ${items.map(
        (item) =>
          html`<span
            ><span part="swatch" data-color=${item.color ?? ''}></span
            >${item.label}</span
          >`,
      )}
    </div>`;
  }

  private table() {
    const t = this.text;
    return html`<table>
      <caption>
        ${this.getAccessibleSummary()}
      </caption>
      <tr>
        <th>${t.range}</th>
        <th>${t.from}</th>
        <th>${t.to}</th>
      </tr>
      ${(this.ranges ?? []).map(
        (r) =>
          html`<tr>
            <td>${r.label}</td>
            <td>${this.format(r.start)}</td>
            <td>${this.format(r.end)}</td>
          </tr>`,
      )}
    </table>`;
  }

  protected override render() {
    const g = this.geometry();
    this.canvasDraw = this.activeRenderer === 'canvas';
    this.scene = [];
    this.view = g.view;
    const { min, max } = this.domain;
    const role = this.interactive ? 'slider' : 'meter';
    const focusable = (this.interactive || this.clickable) && !this.disabled;
    const labelledby = this.getAttribute('aria-labelledby');
    const rootNode = this.getRootNode() as Document | ShadowRoot;
    const external = (ids_: string | null) =>
      (ids_ ?? '')
        .split(/\s+/)
        .map((id) => id && rootNode.getElementById?.(id)?.textContent?.trim())
        .filter(Boolean)
        .join(' ');
    const name =
      external(labelledby) ||
      this.getAttribute('aria-label') ||
      this.label ||
      this.text.gauge;
    const description = external(this.getAttribute('aria-describedby'));
    const title =
      this.label || this.sublabel
        ? html`<div>
            <div part="label">${this.label}</div>
            <div part="sublabel">${this.sublabel}</div>
          </div>`
        : nothing;
    const view = g.view;
    const center = g.linear
      ? undefined
      : {
          x: ((0 - view.x) / view.width) * 100,
          y: ((0 - view.y) / view.height) * 100,
          width: ((g.inner * 1.6) / view.width) * 100,
          height: ((g.inner * 1.2) / view.height) * 100,
        };
    // Half and quarter dials have no room below the centre.
    const lift = center && center.y > 75 ? -50 : 0;
    // Keep the readout clear of the needle and its cap.
    const needleDrop =
      center && this.option('showNeedle')
        ? ((g.inner * 0.45) / view.height) * 100
        : 0;
    const style = center
      ? `left:${center.x}%;top:${center.y + (lift ? -12 : 0) + needleDrop}%;--war-gauge-inner-width:${center.width}%;--war-gauge-inner-height:${center.height}%`
      : nothing;
    const patterns = (this.ranges ?? []).some((r) => r.pattern);
    return html`<div
        part="base"
        role=${this.tableView ? nothing : this.clickable ? 'button' : role}
        tabindex=${focusable ? '0' : nothing}
        aria-label=${name}
        aria-description=${description || nothing}
        aria-valuemin=${this.clickable ? nothing : String(min)}
        aria-valuemax=${this.clickable ? nothing : String(max)}
        aria-valuenow=${
          this.clickable || this.value === null || this.loading
            ? nothing
            : String(clamp(this.value, min, max))
        }
        aria-valuetext=${this.clickable ? nothing : this.spoken()}
        aria-disabled=${this.disabled ? 'true' : nothing}
        aria-readonly=${this.interactive && this.readOnly ? 'true' : nothing}
        aria-busy=${this.loading ? 'true' : nothing}
        @keydown=${this.onKeyDown}
        @click=${() => this.activate()}
        @pointerenter=${() => (this.tip = true)}
        @pointerleave=${() => (this.tip = false)}
        @focus=${() => (this.tip = true)}
        @blur=${() => (this.tip = false)}
      >
        ${this.labelPosition === 'top' ? title : nothing}
        ${
          this.showLegend && this.legendPosition === 'top'
            ? this.legend()
            : nothing
        }
        ${
          this.tableView
            ? this.table()
            : html`<div
                part="plot"
                @pointerdown=${this.onPointerDown}
                @pointermove=${this.onPointerMove}
                @pointerup=${this.onPointerUp}
                @pointercancel=${this.onPointerUp}
              >
                <svg
                  viewBox="${view.x} ${view.y} ${view.width} ${view.height}"
                  aria-hidden="true"
                >
                  <slot name="defs"></slot>
                  ${
                    patterns
                      ? svg`<defs>
                      <pattern id="${this.uid}-stripes" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.5" height="4" fill="var(--war-color-surface)"></rect></pattern>
                      <pattern id="${this.uid}-dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="var(--war-color-surface)"></circle></pattern>
                      <pattern id="${this.uid}-crosshatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L4 4M4 0L0 4" stroke="var(--war-color-surface)" stroke-width="0.8"></path></pattern>
                    </defs>`
                      : nothing
                  }
                  <g class="static">
                    ${
                      this.canvasDraw
                        ? this.staticLayer(g)
                        : guard(
                            [
                              JSON.stringify([
                                view,
                                min,
                                max,
                                this.ranges,
                                this.resolvedLocale,
                                this.numberingSystem,
                              ]),
                              ...this.staticKeys(),
                            ],
                            () => this.staticLayer(g),
                          )
                    }
                  </g>
                  <g class="dynamic">${this.valueLayer(g)}</g>
                </svg>
                ${this.canvasDraw ? html`<canvas part="canvas" aria-hidden="true"></canvas>` : nothing}
                <div part="center" style=${style}>
                  <slot name="center">
                    ${this.labelPosition === 'inside' ? title : nothing}
                    ${this.readout()} ${this.badges()}
                  </slot>
                </div>
              </div>`
        }
        ${
          this.showMinMaxLabels
            ? html`<div part="minmax" dir=${g.linear ? nothing : 'ltr'}>
                <span>${this.minLabel || this.format(min)}</span
                ><span>${this.maxLabel || this.format(max)}</span>
              </div>`
            : nothing
        }
        ${this.labelPosition === 'bottom' ? title : nothing}
        ${
          this.showLegend && this.legendPosition === 'bottom'
            ? this.legend()
            : nothing
        }
      </div>
      ${
        this.showTooltip && this.tip && this.value !== null
          ? html`<div part="tooltip" role="tooltip">
              ${
                this.tooltipFormatter?.(this.value, this.valueText()) ??
                this.spoken()
              }<slot name="tooltip"></slot>
            </div>`
          : nothing
      }
      ${
        this.tableToggle
          ? html`<button
              type="button"
              part="toggle"
              @click=${() => (this.tableView = !this.tableView)}
            >
              ${this.tableView ? this.text.showGauge : this.text.showTable}
            </button>`
          : nothing
      }
      <div class="sr" role="status" aria-live=${this.announcePoliteness}>
        ${this.announcement}
      </div>`;
  }

  private staticKeys(): unknown[] {
    return [
      this.preset,
      this.showGridRings,
      this.gridRingCount,
      this.showTrack,
      this.trackColor,
      this.trackUrl,
      this.trackShadow,
      this.rangeMode,
      this.majorTickInterval,
      this.minorTicksPerInterval,
      this.tickPosition,
      this.majorTickLength,
      this.minorTickLength,
      this.showTickLabels,
      this.tickLabelOrientation,
      this.tickLabelOffset,
      this.hideOverlappingLabels,
      this.segments,
      this.rings,
      this.capStyle,
      this.cornerRadius,
      this.scale,
      this.scaleFn,
      this.decimals,
    ];
  }
}

defineWarElement('gauge', WarGauge);

/** Registers a scoped copy of the element under another tag name. */
export function defineWarGauge(
  tagName: string,
  registry: CustomElementRegistry = customElements,
): string {
  if (!registry.get(tagName))
    registry.define(tagName, class extends WarGauge {});
  return tagName;
}

declare global {
  interface HTMLElementTagNameMap {
    'war-gauge': WarGauge;
  }
}
