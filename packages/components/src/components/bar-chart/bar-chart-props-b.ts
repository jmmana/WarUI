// Reactive properties, their defaults and documentation.
import { BarChartPropsC } from './bar-chart-props-c.js';
import { type WarBarChartCoerce } from './bar-chart-data.js';
import { type WarBarChartBrush } from './bar-chart-brush.js';
import { type WarBarChartTouch } from './bar-chart-touch.js';
import { type WarWarning as WarBarChartWarning, type WarningLevel as WarBarChartWarningLevel, type WarningSuppression as WarBarChartWarningSuppression } from './bar-chart-warnings.js';
import { type WarBarChartAggregation, type WarBarChartVirtualization } from './bar-chart-aggregate.js';
import { type WarBarChartRemote } from './bar-chart-remote.js';
import { type ThinningStrategy as WarBarChartThinningStrategy, type WarBarChartSchema, type TypedCategories as WarBarChartTypedCategories, type WarBarChartTransform } from './bar-chart-pipeline.js';
import type { WarBarChartBaselineLine, WarBarChartLimits, WarBarChartWaterfall, WarBarChartHover, WarBarChartCategoryAxis, WarBarChartStackLabels, WarBarChartPadding, WarBarChartFilterRule, WarBarChartSync, WarBarChartSort, WarBarChartTopN } from './bar-chart-types.js';
import type { PropertyDeclarations } from 'lit';

/** Reactive properties of the bar chart, group B. */
export class BarChartPropsB extends BarChartPropsC {
  static override properties: PropertyDeclarations = {
    categories: { attribute: false },
    categoryOrder: { attribute: 'category-order' },
    filter: { attribute: false },
    aggregate: {},
    nullPolicy: { attribute: 'null-policy' },
    invalidValueMode: { attribute: 'invalid-value-mode' },
    coerce: {},
    sort: { attribute: false },
    topN: { attribute: false },
    normalizeTo: { attribute: 'normalize' },
    showDataTable: { type: Boolean, attribute: 'show-data-table' },
    layout: {},
    aspectRatio: { type: Number, attribute: 'aspect-ratio' },
    minHeight: { type: Number, attribute: 'min-height' },
    maxHeight: { type: Number, attribute: 'max-height' },
    padding: { type: Number },
    categoryGapRatio: { type: Number, attribute: 'category-gap-ratio' },
    outerPaddingRatio: { type: Number, attribute: 'outer-padding-ratio' },
    barPadding: { type: Number, attribute: 'bar-padding' },
    barOverlap: { type: Number, attribute: 'bar-overlap' },
    barWidth: { type: Number, attribute: 'bar-width' },
    barMinWidth: { type: Number, attribute: 'bar-min-width' },
    barMaxWidth: { type: Number, attribute: 'bar-max-width' },
    cornerRadius: { type: Number, attribute: 'corner-radius' },
    cornerRadiusMode: { attribute: 'corner-radius-mode' },
    minBarLength: { type: Number, attribute: 'min-bar-length' },
    zeroValueDisplay: { attribute: 'zero-value-display' },
    baseline: { type: Number },
    baselineLine: { attribute: false },
    stackTotals: { type: Boolean, attribute: 'stack-totals' },
    waterfall: { attribute: false },
    maxItems: { type: Number, attribute: 'max-items' },
    transforms: { attribute: false },
    categoryType: { attribute: 'category-type' },
    categoryParse: { attribute: false },
    categoryFormat: { attribute: false },
    categoryUtc: { type: Boolean, attribute: 'category-utc' },
    schema: { attribute: false },
    onWarning: { attribute: false },
    warningLevel: { attribute: 'warning-level' },
    suppressWarnings: { attribute: false },
    silenceDeprecations: { type: Boolean, attribute: 'silence-deprecations' },
    barRadius: { type: Number, attribute: 'bar-radius' },
    experimental: { type: Boolean },
    brush: { attribute: false },
    sync: { attribute: false },
    touch: { attribute: false },
    syncZero: { type: Boolean, attribute: 'sync-zero' },
    alignTicks: { type: Boolean, attribute: 'align-ticks' },
    raiseOnHover: { type: Boolean, attribute: 'raise-on-hover' },
    thinning: { attribute: false },
    aggregation: { attribute: false },
    virtualization: { attribute: false },
    thinningStrategy: { attribute: 'thinning-strategy' },
    onRenderComplete: { attribute: false },
    pixelSnap: { type: Boolean, attribute: 'pixel-snap' },
    pixelRatio: { type: Number, attribute: 'pixel-ratio' },
    valueAxisReversed: { type: Boolean, attribute: 'value-axis-reversed' },
    remote: { attribute: false },
    validation: {},
    debugPanel: { type: Boolean, attribute: 'debug-panel' },
    limits: { attribute: false },
    stackOffset: { attribute: 'stack-offset' },
    fillMissing: { attribute: 'fill-missing' },
    neutralSplit: { type: Boolean, attribute: 'neutral-split' },
    stackLabels: { attribute: false },
    stackOrder: { attribute: 'stack-order' },
    collapseEmptySlots: { type: Boolean, attribute: 'collapse-empty-slots' },
    categoryAxis: { attribute: false },
    collapsedGroups: { attribute: false },
    focusedLabel: { state: true },
    hoveredLabel: { state: true },
    hover: { attribute: false },
  };

  /** Category domain: order of the bands, including empty ones. */
  declare categories: string[] | undefined;
  /** Order of the categories. */
  declare categoryOrder:
    | 'data'
    | 'asc'
    | 'desc'
    | 'reverse'
    | ((a: string, b: string) => number)
    | undefined;
  /** Predicate or rules that every record must satisfy. */
  declare filter:
    ((datum: unknown) => boolean) | WarBarChartFilterRule[] | undefined;
  /** Combines the records that share a category. */
  declare aggregate: 'sum' | 'mean' | 'count' | 'min' | 'max' | undefined;
  /** What a missing value does. */
  declare nullPolicy: 'gap' | 'zero' | 'drop';
  /** What a value that is not a number does. */
  declare invalidValueMode: 'gap' | 'zero' | 'drop' | 'throw';
  /** How raw values become numbers: `strict` rejects strings, `number` also parses '1,200'. */
  declare coerce: WarBarChartCoerce | undefined;
  /** Sorts the categories. */
  declare sort: WarBarChartSort | undefined;
  /** Keeps the largest categories and groups the rest. */
  declare topN: WarBarChartTopN | undefined;
  /** Shows shares instead of raw values. */
  declare normalizeTo: 'none' | 'percentOfTotal' | 'percentOfCategory';
  /** Show the processed data as a table. */
  declare showDataTable: boolean;
  /** How the series share a category. */
  declare layout:
    'grouped' | 'stacked' | 'percent' | 'overlapped' | 'waterfall';
  /** Width divided by height; overrides `height`. */
  declare aspectRatio: number | undefined;
  /** Smallest height when `aspectRatio` is set. */
  declare minHeight: number | undefined;
  /** Largest height when `aspectRatio` is set. */
  declare maxHeight: number | undefined;
  /** Extra room around the plot, in pixels. */
  declare padding: number | WarBarChartPadding | undefined;
  /** Gap between categories as a share of the band. */
  declare categoryGapRatio: number | undefined;
  /** Room before the first and after the last band, in bands. */
  declare outerPaddingRatio: number | undefined;
  /** Gap between the bars of a group, 0 to 1. */
  declare barPadding: number | undefined;
  /** Overlap of the bars of a group, 0 to 1. */
  declare barOverlap: number | undefined;
  /** Fixed bar thickness in pixels. */
  declare barWidth: number | undefined;
  /** Smallest bar thickness. */
  declare barMinWidth: number | undefined;
  /** Largest bar thickness. */
  declare barMaxWidth: number | undefined;
  /** Corner radius of the bars. */
  declare cornerRadius: number;
  /** Round every corner or only the value end. */
  declare cornerRadiusMode: 'all' | 'end';
  /** Smallest visible length of a non-zero bar. */
  declare minBarLength: number | undefined;
  /** What a zero value draws. */
  declare zeroValueDisplay: 'none' | 'line' | 'label';
  /** Value the bars grow from. */
  declare baseline: number;
  /** Look of the baseline. */
  declare baselineLine: WarBarChartBaselineLine | undefined;
  /** Print the total over each stack. */
  declare stackTotals: boolean;
  /** Colours, totals and connectors of `layout='waterfall'`. */
  declare waterfall: WarBarChartWaterfall | undefined;
  /** Sliding window: appended data never keeps more than this many records. */
  declare maxItems: number | undefined;
  /** Ordered steps (filter, sort, topN, pivot, unpivot) applied before the chart reads the data. */
  declare transforms: WarBarChartTransform[] | undefined;
  /** `date` parses, sorts and formats the category field as dates. */
  declare categoryType: WarBarChartTypedCategories['categoryType'];
  /** Custom parser that overrides the built-in date parsing. */
  declare categoryParse: WarBarChartTypedCategories['categoryParse'];
  /** Pattern (YYYY, MM, DD, MMM) or function for date categories. */
  declare categoryFormat: WarBarChartTypedCategories['categoryFormat'];
  /** Reads and writes dates in UTC (default) or, when false, local time. */
  declare categoryUtc: boolean | undefined;
  /** Field types, required fields and a unique key to check the data against. */
  declare schema: WarBarChartSchema | undefined;
  /** Receives every warning; without it warnings go to the console. */
  declare onWarning: ((warning: WarBarChartWarning) => void) | undefined;
  /** `off`, `warn` (default) or `error`, which throws in development builds. */
  declare warningLevel: WarBarChartWarningLevel | undefined;
  /** Warning codes to hide; each needs a reason. */
  declare suppressWarnings: WarBarChartWarningSuppression[] | undefined;
  /** Hides deprecation warnings; the aliases keep working. */
  declare silenceDeprecations: boolean;
  /** @deprecated Since 0.2.0, removed in 1.0.0. Use `cornerRadius`. */
  declare barRadius: number | undefined;
  /** Opt in to experimental options without a warning. */
  declare experimental: boolean;
  /** Selects bars by dragging a rectangle over the plot. */
  declare brush: WarBarChartBrush | undefined;
  /** Shares the hovered category with the other charts of a group. */
  declare sync: WarBarChartSync | undefined;
  /** Tap, long press and scroll tolerance of touch input. */
  declare touch: WarBarChartTouch | undefined;
  /** Puts zero at the same relative position on every value axis. */
  declare syncZero: boolean;
  /** Lines the ticks of secondary axes up with the primary ticks. */
  declare alignTicks: boolean;
  /** Paints the hovered or focused series on top; restored on leave or blur. */
  declare raiseOnHover: boolean;
  /** Merges bars narrower than `minBarPx` (default 1) into their run. */
  declare thinning: boolean | { minBarPx?: number } | undefined;
  /** Zoom-out aggregation: buckets labelled as ranges until bars reach `minPixelsPerBar`. */
  declare aggregation: WarBarChartAggregation | undefined;
  /** Windowed rendering: with zoom, only the window is drawn. */
  declare virtualization: WarBarChartVirtualization | undefined;
  /** What a merged run keeps: its `max`, its `min-max` pair or its `average`. */
  declare thinningStrategy: WarBarChartThinningStrategy | undefined;
  /** Called after each render with its duration and drawn element count. */
  declare onRenderComplete:
    ((stats: { duration: number; elements: number }) => void) | undefined;
  /** Rounds bar edges to whole device pixels so edges stay crisp. */
  declare pixelSnap: boolean;
  /** Backing-store scale of the canvas renderer; default is the device ratio. */
  declare pixelRatio: number | undefined;
  /** Flips the growth direction of the bars, independent of text direction. */
  declare valueAxisReversed: boolean;
  /** Loads the data from a URL with parameters, debounce and cancellation. */
  declare remote: WarBarChartRemote | undefined;
  /** `warn` reports data issues, `strict` also refuses to render partial data. */
  declare validation: 'off' | 'warn' | 'strict' | undefined;
  /** Shows the data issues grouped by kind under the chart. */
  declare debugPanel: boolean;
  /** Caps on points, series and label length against hostile input. */
  declare limits: WarBarChartLimits | undefined;
  /** `centered` diverges `series.divergeSide` stacks around zero. */
  declare stackOffset: 'none' | 'centered';
  /** What a missing series value becomes: a gap, a zero, or no slot. */
  declare fillMissing: 'gap' | 'zero' | 'collapse';
  /** Splits the neutral segment of a centred stack across the centre. */
  declare neutralSplit: boolean;
  /** Format, offset and style of the stack totals; setting it shows them. */
  declare stackLabels: WarBarChartStackLabels | undefined;
  /** Order of the segments of a stack. */
  declare stackOrder: 'none' | 'reverse' | 'ascending' | 'descending';
  /** Give the room of missing values to the other bars. */
  declare collapseEmptySlots: boolean;
  /** Category axis options. */
  declare categoryAxis: WarBarChartCategoryAxis | undefined;
  /** Folded groups of `categoryAxis.levels`, as `Parent/Child` paths. */
  declare collapsedGroups: string[];
  protected declare focusedLabel: number;
  protected declare hoveredLabel: number | undefined;
  /** Hover dimming and scope. */
  declare hover: WarBarChartHover | undefined;

  constructor() {
    super();
    this.collapsedGroups = [];
    this.focusedLabel = 0;
    this.layout = 'grouped';
    this.cornerRadius = 0;
    this.cornerRadiusMode = 'all';
    this.zeroValueDisplay = 'none';
    this.baseline = 0;
    this.stackTotals = false;
    this.waterfall = undefined;
    this.stackOffset = 'none';
    this.limits = undefined;
    this.fillMissing = 'gap';
    this.neutralSplit = true;
    this.stackOrder = 'none';
    this.collapseEmptySlots = false;
    this.nullPolicy = 'gap';
    this.invalidValueMode = 'gap';
    this.normalizeTo = 'none';
    this.showDataTable = false;
  }
}
