import {
  adoptStyles,
  html,
  nothing,
  render as litRender,
  svg,
  type CSSResultGroup,
  type CSSResultOrNative,
  type PropertyValues,
} from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  processData,
  rowTotal,
  type DataDiagnostic,
  type WarBarChartCoerce,
} from './bar-chart-data.js';
import { formatDuration, formatTime, toMs } from './bar-chart-time.js';
import {
  brushRect,
  brushed,
  dragLength,
  type BrushRect,
  type WarBarChartBrush,
} from './bar-chart-brush.js';
import {
  Motion,
  countAt,
  exitFrames,
  type ExitType,
} from './bar-chart-motion.js';
import {
  TouchGesture,
  nearestBar,
  type TouchAction,
  type WarBarChartTouch,
} from './bar-chart-touch.js';
import { planTicks } from './bar-chart-ticks.js';
import { glyphPath, suggestBreak } from './bar-chart-breaks.js';
import {
  DeprecationTracker,
  WarningHub,
  buildInfo,
  clamp01,
  conflicts,
  deprecations,
  experimentalUse,
  migrateOptions,
  securityReport,
  stability,
  version,
  type SecurityReport,
  type WarWarning as WarBarChartWarning,
  type WarningLevel as WarBarChartWarningLevel,
  type WarningSuppression as WarBarChartWarningSuppression,
} from './bar-chart-warnings.js';
import * as demo from './bar-chart-demo.js';
import { createStyleElement, trustedHtml } from './bar-chart-csp.js';
import {
  buildDataTable,
  describeLayout,
  type DataTable,
} from './bar-chart-layout-a11y.js';
import {
  Morph,
  barPoly,
  markerPoly,
  morphing,
  type MorphShape,
  type SeriesType as WarBarChartSeriesType,
} from './bar-chart-morph.js';
import {
  customModes,
  modeFor,
  modeNames,
  runMode,
  type InteractionContext,
  type InteractionModeFn,
} from './bar-chart-modes.js';
import { exportCsvLarge } from './bar-chart-bigexport.js';
import { buildPdf, rasterise, type WarBarChartPdf } from './bar-chart-pdf.js';
import {
  autoRows,
  pageCaption,
  pageRanges,
  printDocument,
  printHtml,
  printPages,
  type WarBarChartPrint,
} from './bar-chart-print.js';
import {
  aggregateRows,
  type WarBarChartAggregation,
  type WarBarChartVirtualization,
} from './bar-chart-aggregate.js';
import {
  RemoteController,
  type WarBarChartRemote,
} from './bar-chart-remote.js';
import {
  runTransforms,
  thinRecords,
  type ThinningStrategy as WarBarChartThinningStrategy,
  typeCategories,
  validateRows,
  type DataIssue,
  type TransformResult,
  type WarBarChartSchema,
  type TypedCategories as WarBarChartTypedCategories,
  type WarBarChartTransform,
} from './bar-chart-pipeline.js';
import {
  layoutLabels,
  paintContrast,
  percentages,
  renderLabels,
  type LabelOptions,
  type PlacedLabel,
} from './bar-chart-labels.js';
import { renderTooltipBody, type TooltipRow } from './bar-chart-tooltip.js';
import { renderLegend, responsiveLegend } from './bar-chart-legend.js';
import {
  constrainSelection,
  fillTemplate,
  joinLinks,
  leaveLinks,
  shareLink,
  tooltipPosition,
} from './bar-chart-interaction.js';
import { palettes, renderPattern, ruleFor } from './bar-chart-encoding.js';
import { barChartStyles } from './bar-chart-styles.js';
import {
  classPatterns,
  color,
  encodeBars,
  type Encoded,
} from './bar-chart-conditional.js';
import { barMotion, degradeTier, staggerRank } from './bar-chart-animation.js';
import {
  dateLabel,
  isRtl,
  physicalSide,
  pseudo,
  translate,
} from './bar-chart-i18n.js';
import {
  download,
  fileName,
  printSvg,
  embedAssets,
  toCsv,
  toJsonText,
  toPng,
  toSvgText,
} from './bar-chart-export.js';
import {
  axisGroups,
  collapseRows,
  labelOptions,
  planAxis,
  renderCategoryAxis,
  responsiveAxis,
} from './bar-chart-axis.js';
import { renderGrid, type Geometry } from './bar-chart-annotations.js';
import { AnnotationController } from './bar-chart-annotation-control.js';
import { registerScale, symlogScale } from './bar-chart-scales.js';
import {
  applyLimits,
  cleanOptions,
  type LimitHit,
} from './bar-chart-safety.js';
import {
  waterfallColor,
  waterfallConnectors,
  waterfallRole,
} from './bar-chart-waterfall.js';
import type {
  WarBarChartAnnotation,
  WarBarChartAnnotationMode,
  WarBarChartAnnotationOptions,
  WarBarChartAnnotationState,
  WarBarChartBand,
  WarBarChartGridLines,
  WarBarChartReferenceLine,
  WarBarChartThresholdLines,
  WarBarChartStatBand,
  WarBarChartStatLine,
  WarBarChartValueAxisRef,
} from './bar-chart-annotation-types.js';
import { EditController } from './bar-chart-edit.js';
import type {
  WarBarChartChange,
  WarBarChartEditing,
} from './bar-chart-edit-types.js';
import { StreamController } from './bar-chart-stream.js';
import type {
  WarBarChartBufferInfo,
  WarBarChartLiveOptions,
  WarBarChartLiveRender,
  WarBarChartPlayback,
  WarBarChartRace,
  WarBarChartRecord,
  WarBarChartSnapshot,
  WarBarChartStreaming,
} from './bar-chart-stream-types.js';
import { PerfController } from './bar-chart-perf.js';
import { applyTransaction, visibleLabels } from './bar-chart-perf-rules.js';
import type {
  WarBarChartCapabilities,
  WarBarChartDataPipeline,
  WarBarChartPerformance,
  WarBarChartRenderMode,
  WarBarChartRenderStats,
  WarBarChartTransaction,
} from './bar-chart-perf-types.js';
import { ZoomController } from './bar-chart-zoom.js';
import type { PluginRunner } from './bar-chart-plugins.js';
import {
  barFormatters,
  barPlugins,
  shapePath,
  type WarBarChartPlugin,
  type WarBarChartShape,
} from './bar-chart-registry.js';
import type { ComboController, WarBarChartCombo } from './bar-chart-combo.js';
import type {
  renderSparkline,
  WarBarChartSparkline,
} from './bar-chart-sparkline.js';
import type {
  AccessController,
  AccessBar,
  WarBarChartAccessibility,
} from './bar-chart-access.js';
import type {
  AdaptController,
  WarBarChartResponsive,
} from './bar-chart-adapt.js';
import type {
  LookController,
  WarBarChartAppearance,
} from './bar-chart-look.js';
import type { StateController } from './bar-chart-state-control.js';
import type { ToolbarController } from './bar-chart-toolbar.js';
import type {
  WarBarChartContextMenu,
  WarBarChartMenuTarget,
  WarBarChartToolbar,
  WarBarChartToolState,
} from './bar-chart-toolbar-types.js';
import { DrillController } from './bar-chart-drill.js';
import { barLayout, readPath, type BarShape } from './bar-chart-layout.js';
import type {
  WarBarChartAccessor,
  WarBarChartAnimation,
  WarBarChartEncoding,
  WarBarChartExport,
  WarBarChartMessages,
  WarBarChartState,
  WarBarChartStateOptions,
  WarBarChartDrilldown,
  WarBarChartViewport,
  WarBarChartZoom,
  WarBarChartBarEvent,
  WarBarChartBaselineLine,
  WarBarChartLimits,
  WarBarChartWaterfall,
  WarBarChartBreakpoint,
  WarBarChartColorRule,
  WarBarChartHover,
  WarBarChartInteraction,
  WarBarChartLegendItem,
  WarBarChartCategoryAxis,
  WarBarChartCsvOptions,
  WarBarChartDataLabels,
  WarBarChartKeyboard,
  WarBarChartLabelStyle,
  WarBarChartStackLabels,
  WarBarChartPadding,
  WarBarChartValueAxis,
  WarBarChartFilterRule,
  WarBarChartLegend,
  WarBarChartSync,
  WarBarChartTooltip,
  WarBarChartRow,
  WarBarChartSort,
  WarBarChartTopN,
} from './bar-chart-types.js';

let nextId = 0;

const json = {
  fromAttribute(value: string | null): unknown {
    try {
      const parsed: unknown = JSON.parse(value ?? '[]');
      return typeof parsed === 'object' && parsed ? parsed : [];
    } catch {
      return [];
    }
  },
};

/** CSS results of a (nested) style group as one list. */
function flatStyles(group: CSSResultGroup): CSSResultOrNative[] {
  return Array.isArray(group)
    ? group.flatMap((item) => flatStyles(item))
    : [group];
}

/**
 * Bar and column chart drawn as SVG, with no chart library.
 * @tag war-bar-chart
 * @attr {string} data - JSON rows, `{category: value}` map or column arrays; the property also takes a `Map`.
 * @attr {string} series - JSON array of `{key, label, color, stack}`.
 * @attr {string} category-key - Field path of the category. Default `category`.
 * @attr {string} value-key - Field path of the value when `series` is empty. Default `value`.
 * @attr {string} orientation - `vertical` or `horizontal`.
 * @attr {number} width - Fixed width in pixels; unset follows the container.
 * @attr {number} height - Height in pixels. Default 300.
 * @attr {number} bar-ratio - Share of each category band taken by bars, 0 to 1. Default 0.8.
 * @attr {boolean} stacked - Stack the series.
 * @attr {number} tick-count - Hint for the number of value-axis ticks. Default 5.
 * @attr {string} number-format - `decimal`, `compact`, `percent` or `currency`.
 * @attr {string} currency - ISO currency code for the `currency` format. Default `USD`.
 * @attr {string} locale - Locale of the number formats.
 * @attr {boolean} grid - Show the major value-axis grid lines.
 * @attr {boolean} show-values - Print each value on its bar.
 * @attr {boolean} legend - Show the series legend.
 * @attr {string} tooltip-mode - `item`, `shared` or `none`.
 * @attr {string} color-key - Field path holding a CSS color for each bar.
 * @attr {boolean} no-animation - Disable every animation and transition.
 * @attr {string} label - Accessible name of the chart.
 * @attr {string} description - Accessible description of the chart.
 * @attr {string} series-field - Field naming the series in long-format data.
 * @attr {string} aggregate - Combine records of one category: `sum`, `mean`, `count`, `min`, `max`.
 * @attr {string} null-policy - `gap`, `zero` or `drop`.
 * @attr {string} normalize - `percentOfTotal` or `percentOfCategory`.
 * @attr {boolean} show-data-table - Show the processed data as a table under the chart.
 * @fires war-series-visibility - A series was hidden or shown; detail has `series` and `visible`.
 * @fires war-bar-click - A bar was clicked; detail is a `WarBarChartBarEvent`.
 * @fires war-bar-dblclick - A bar was double-clicked.
 * @fires war-bar-contextmenu - Context menu on a bar; cancel to block the native menu.
 * @fires war-bar-hover-start - The pointer or focus entered a bar.
 * @fires war-bar-hover-end - It left the bar.
 * @fires war-selection-change - Detail has `keys`.
 * @fires war-category-click - A category label was activated; needs `categoryAxis.interactive`.
 * @fires war-category-hover - The pointer entered a category label.
 * @fires war-category-focus - A category label took focus.
 * @fires war-label-layout - The overlap chain changed; detail has `strategy` and `hidden`.
 * @fires war-group-toggle - A parent level was folded or opened.
 * @fires war-label-click - An interactive value label was clicked.
 * @fires war-label-hover - The pointer entered an interactive value label.
 * @fires war-tooltip-show - The tooltip opened or moved to another bar.
 * @fires war-tooltip-hide - The tooltip closed.
 * @fires war-highlight-change - Detail has `keys` and `source`.
 * @fires war-legend-click - A legend entry was activated; cancel to keep visibility.
 * @fires war-cross-filter - Detail has `field` and `values`, or is null when cleared.
 * @fires war-state-change - With `stateOptions`; detail is a `WarBarChartStateChange`.
 * @fires war-toolbar-action - A toolbar, menu or shortcut action ran.
 * @fires war-before-toolbar-action - Cancel, or `waitUntil` a promise, to gate it.
 * @slot toolbar-start - Controls before the built-in tools.
 * @slot toolbar-end - Controls after the built-in tools.
 * @csspart toolbar - The built-in toolbar.
 * @csspart tool - One toolbar button.
 * @csspart context-menu - The context menu.
 * @fires war-theme-change - With `appearance.theme`; detail has `theme`.
 * @fires war-breakpoint-change - With `responsive`; detail has `breakpoint`.
 * @fires war-layout-change - With `responsive`; detail is a `WarBarChartLayoutState`.
 * @csspart bar-selected - A selected bar.
 * @csspart bar-hovered - The bar under the pointer or focus.
 * The `war-render-complete` event fires after each render (exposed to wrappers through the `onRenderComplete` callback property).
 * @fires war-plugin-error - A plugin threw; detail has `id` and `error`.
 * @fires war-resize - The measured width changed; detail has `width`.
 * @cssprop --war-barchart-bar-fill - Fill of the first series.
 * @cssprop --war-barchart-bar-fill-negative - Fill of negative bars.
 * @cssprop --war-barchart-background - Background of the chart.
 * @fires war-limit-exceeded - Input was cut by `limits`; detail has `limits`.
 * @fires war-options-ignored - Unsafe or unknown option keys; detail has `keys`.
 * @fires war-data-warning - Values that are not numbers; detail has `warnings`.
 * @attr {string} layout - `grouped`, `stacked`, `percent` or `overlapped`.
 * @attr {number} corner-radius - Radius of the bar corners.
 * @attr {number} baseline - Value the bars grow from. Default 0.
 * @fires war-animation-start - The first bar started to move.
 * @fires war-animation-end - Every bar settled.
 * @fires war-animation-degrade - Detail has `tier` and `count`.
 * @fires war-export - Cancel to stop an export; detail has `format`.
 * @fires war-export-end - The export finished.
 * @fires war-export-error - Detail has `format` and `error`.
 * @fires war-aggregation-change - Detail has `aggregated`, `bucketSize`, `method` and `rows`.
 * @fires war-threshold-change - Detail has `id` and `value`, while a threshold moves.
 * @fires war-threshold-change-end - Detail has `id` and `value`, once per gesture.
 * @fires war-focused-index-change - Detail has `index`, `series`, `category`, `key` and `previous`.
 * @fires war-export-progress - Detail has `exportId`, `loaded`, `total` and `phase`.
 * @fires war-export-cancel - Detail has `exportId`.
 * @fires war-viewport-change - Detail has `previous` and `viewport`.
 * @fires war-before-drill-down - Cancel to stay on the level.
 * @fires war-drill-down - Detail has `datum`, `category` and `depth`.
 * @fires war-drill-up - Detail has `previousDepth` and `depth`.
 * @fires war-drill-error - Loading children failed.
 * @fires war-drill-through - A leaf was clicked while drill-down is on.
 * @csspart stack-total - Total of one stack.
 * @csspart axis-title - Title of an axis.
 * @cssprop --war-barchart-axis-label-color - Tick label color.
 * @cssprop --war-barchart-axis-line-color - Axis line color.
 * @cssprop --war-barchart-axis-title-color - Axis title color.
 * @cssprop --war-barchart-axis-label-size - Tick label font size.
 * @csspart data-table - The visible data table.
 * @csspart svg - The drawing.
 * @csspart bar - One bar.
 * @csspart grid-line - One grid line.
 * @csspart tick - One axis tick label.
 * @csspart value-label - One value label.
 * @csspart legend - The legend list.
 * @csspart tooltip - The tooltip.
 * @cssprop --war-bar-chart-color-1 - Color of the first series; likewise up to 6.
 */
export class WarBarChart extends WarElement {
  static override properties = {
    plugins: { attribute: false },
    pluginOptions: { attribute: false },
    pluginErrorPolicy: { attribute: 'plugin-error-policy' },
    barShape: { attribute: 'bar-shape' },
    testId: { attribute: 'test-id' },
    testIdAttribute: { attribute: 'test-id-attribute' },
    idSeed: { attribute: 'id-seed' },
    combo: { attribute: false },
    sparkline: { attribute: false },
    appearance: { attribute: false },
    accessibility: { attribute: false },
    responsive: { attribute: false },
    unstyled: { type: Boolean, reflect: true },
    toolbar: { attribute: false },
    contextMenu: { attribute: false },
    toolState: { attribute: false },
    interactionMode: { attribute: false },
    stateOptions: { attribute: false },
    performance: { attribute: false },
    pipeline: { attribute: false },
    streaming: { attribute: false },
    liveRender: { attribute: false },
    race: { attribute: false },
    playback: { attribute: false },
    liveOptions: { attribute: false },
    editing: { attribute: false },
    defaultData: { attribute: false },
    gridLines: { attribute: false },
    referenceLines: { attribute: false },
    thresholdLines: { attribute: false },
    bands: { attribute: false },
    valueAxes: { attribute: false },
    statLines: { attribute: false },
    statBands: { attribute: false },
    annotations: { attribute: false },
    annotationMode: { attribute: false },
    annotationOptions: { attribute: false },
    animation: { attribute: false },
    encoding: { attribute: false },
    numberOptions: { attribute: false },
    dateOptions: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    textDirection: { attribute: 'text-direction' },
    messages: { attribute: false },
    catalogs: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    localeSort: { attribute: 'locale-sort' },
    valueFormatter: { attribute: false },
    exportOptions: { attribute: false },
    zoom: { attribute: false },
    viewport: { attribute: false },
    drilldown: { attribute: false },
    notice: { state: true },
    data: { converter: json },
    series: { converter: json },
    categoryKey: { attribute: 'category-key' },
    valueKey: { attribute: 'value-key' },
    orientation: { reflect: true },
    width: { type: Number },
    height: { type: Number },
    barRatio: { type: Number, attribute: 'bar-ratio' },
    stacked: { type: Boolean },
    seriesField: { attribute: 'series-field' },
    valueFields: { attribute: false },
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
    selectionMode: { attribute: 'selection-mode' },
    selectedKeys: { attribute: false },
    barLabelFormatter: { attribute: false },
    ariaLabelFormatter: { attribute: false },
    print: { attribute: false },
    keyboard: { attribute: false },
    accessibleTable: { type: Boolean, attribute: 'accessible-table' },
    styleMemoKey: { attribute: false },
    incrementalUpdate: { type: Boolean, attribute: 'incremental-update' },
    ariaEncodingSummary: { attribute: false },
    encodingDescription: { attribute: false },
    dataTableView: { attribute: false },
    forcedColors: { attribute: false },
    tableToggle: { type: Boolean, attribute: 'table-toggle' },
    tableSort: { state: true },
    breakpoints: { attribute: false },
    compactBelow: { type: Number, attribute: 'compact-below' },
    palette: {},
    colorRules: { attribute: false },
    valueAxis: { attribute: false },
    categoryFormatter: { attribute: false },
    valueTickFormatter: { attribute: false },
    tickCount: { type: Number, attribute: 'tick-count' },
    numberFormat: { attribute: 'number-format' },
    currency: {},
    locale: {},
    grid: { type: Boolean },
    showValues: { type: Boolean, attribute: 'show-values' },
    valueLabelFormatter: { attribute: false },
    dataLabels: { attribute: false },
    legend: {
      converter: {
        fromAttribute: (value: string | null) => value !== null,
      },
    },
    tooltipOptions: { attribute: false },
    hiddenSeries: { attribute: false },
    interaction: { attribute: false },
    linkGroup: { attribute: 'link-group' },
    highlightedKeys: { attribute: false },
    legendPage: { state: true },
    highlighted: { state: true },
    pinned: { state: true },
    tooltipMode: { attribute: 'tooltip-mode' },
    tooltipFormatter: { attribute: false },
    tooltipLabelFormatter: { attribute: false },
    colorKey: { attribute: 'color-key' },
    barColor: { attribute: false },
    noAnimation: { type: Boolean, attribute: 'no-animation', reflect: true },
    label: {},
    description: {},
    measured: { state: true },
    active: { state: true },
    hovered: { state: true },
  };

  static override styles: CSSResultGroup = [WarElement.styles, barChartStyles];

  /** Render mode, budgets and scheduling of large charts. */
  declare performance: WarBarChartPerformance | undefined;
  /** Reductions, virtualization and paging of large data. */
  declare pipeline: WarBarChartDataPipeline | undefined;
  private perf = new PerfController(this.perfHost());
  private batch: Promise<void> | undefined;

  private perfHost() {
    const chart = () => this;
    return {
      get perf() {
        const { performance, pixelRatio } = chart();
        return pixelRatio ? { ...performance, pixelRatio } : performance;
      },
      get pipeline() {
        return chart().pipeline;
      },
      get categoryKey() {
        return String(chart().categoryKey);
      },
      get valueKey() {
        return String(chart().valueKey);
      },
      get geometry() {
        return chart().notes.geometry;
      },
      get element() {
        return chart();
      },
      get chartWidth() {
        return chart().width || chart().measured || 600;
      },
      emit: (name: string, detail: unknown) => this.emit(name, detail),
      color: (shape: BarShape) => this.colorOf(shape),
      requestUpdate: () => this.requestUpdate(),
    };
  }

  protected override scheduleUpdate(): void | Promise<unknown> {
    if (
      this.animation &&
      this.animation.interrupt === 'queue' &&
      this.moving > 0
    )
      return new Promise<void>((done) =>
        this.addEventListener('war-animation-end', () => done(), {
          once: true,
        }),
      ).then(() => super.scheduleUpdate());
    const wait =
      this.batch ??
      (this.performance?.renderScheduling === 'raf'
        ? new Promise<unknown>((done) => requestAnimationFrame(done))
        : undefined);
    if (!wait) return super.scheduleUpdate();
    return wait.then(() => {
      if (this.isUpdatePending) void super.scheduleUpdate();
    });
  }

  /** Applies every change made by `run` with one render. */
  batchUpdates(run: () => void): void {
    let release!: () => void;
    this.batch = new Promise<void>((done) => (release = done));
    try {
      run();
    } finally {
      this.batch = undefined;
      release();
    }
  }

  getActiveRenderMode(): WarBarChartRenderMode {
    return this.perf.mode;
  }
  getRenderStats(): WarBarChartRenderStats | undefined {
    return this.perf.stats;
  }
  getCapabilities(): WarBarChartCapabilities {
    return this.perf.capabilities();
  }
  getPipelineStats(): { hits: number; misses: number } {
    return { ...this.perf.pipelineStats };
  }
  /** Forgets the cached data stage. */
  invalidate(): void {
    this.perf.invalidate();
  }
  getMemoryStats(): { records: number; bytes: number } {
    const data = this.data as {
      values?: { byteLength?: number; length: number };
      categoryCodes?: { byteLength?: number };
      length?: number;
    };
    if (data.values?.byteLength !== undefined)
      return {
        records: data.values.length,
        bytes: data.values.byteLength + (data.categoryCodes?.byteLength ?? 0),
      };
    return {
      records: data.length ?? 0,
      bytes: JSON.stringify(data).length * 2,
    };
  }
  /** Bar at a point of the drawing, in its coordinates. */
  getBarAtPoint(x: number, y: number): WarBarChartBarEvent | undefined {
    const shape = this.perf.hit(x, y);
    return shape && this.barEvent(shape);
  }
  /** Adds, updates and removes rows by id with one render. */
  applyTransaction(change: WarBarChartTransaction): {
    added: number;
    updated: number;
    removed: number;
  } {
    const id =
      this.pipeline?.getRowId ??
      ((row: unknown) => String(readPath(row, this.categoryKey)));
    const { rows, ...counts } = applyTransaction(
      this.data as unknown[],
      change,
      id,
    );
    this.data = rows;
    this.perf.dataVersion += 1;
    this.emit('transaction-applied', counts);
    return counts;
  }
  /** Scrolls a virtualized axis to a category or index. */
  scrollToCategory(category: string | number): void {
    const index =
      typeof category === 'number'
        ? category
        : (this.data as unknown[]).findIndex(
            (row) => String(readPath(row, this.categoryKey)) === category,
          );
    if (index >= 0) this.perf.scrollTo(index);
  }
  simulateContextLoss(): boolean {
    return this.perf.simulateContextLoss();
  }
  /** CSV built in slices, so a large export does not freeze the page. */
  async exportDataAsync(
    options: { signal?: AbortSignal; chunkSize?: number } = {},
  ): Promise<string> {
    const rows = this.exportRows();
    const size = options.chunkSize ?? 2000;
    const parts: string[] = [];
    for (let at = 0; at < rows.length; at += size) {
      options.signal?.throwIfAborted();
      const text = toCsv(
        this.header(),
        rows.slice(at, at + size),
        this.exportOptions,
      );
      parts.push(at ? text.slice(text.indexOf('\n') + 1) : text);
      this.emit('export-progress', {
        done: Math.min(rows.length, at + size),
        total: rows.length,
      });
      await new Promise((done) => setTimeout(done));
    }
    return parts.join('\n');
  }

  /** Ingest, window, pause and source settings of live data. */
  declare streaming: WarBarChartStreaming | undefined;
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
  /** `warn` reports data issues, `strict` also refuses to render partial data. */
  declare validation: 'off' | 'warn' | 'strict' | undefined;
  /** Shows the data issues grouped by kind under the chart. */
  declare debugPanel: boolean;
  /** Loads the data from a URL with parameters, debounce and cancellation. */
  declare remote: WarBarChartRemote | undefined;
  private fetcher = new RemoteController({
    setData: (rows) => {
      this.data = rows;
    },
    emit: (name, detail) => void this.emit(name, detail),
  });
  /** Cancels the request in flight, if any. */
  abort(): void {
    this.fetcher.abort();
  }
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
  /** Flips the growth direction of the bars, independent of text direction. */
  declare valueAxisReversed: boolean;
  /** Rounds bar edges to whole device pixels so edges stay crisp. */
  declare pixelSnap: boolean;
  /** Backing-store scale of the canvas renderer; default is the device ratio. */
  declare pixelRatio: number | undefined;
  private ratioQuery: MediaQueryList | undefined;
  private ratioWatch = (): void => {
    this.watchRatio();
    this.requestUpdate();
  };
  /** Re-renders when the device ratio changes, for example between monitors. */
  private watchRatio(): void {
    this.ratioQuery?.removeEventListener('change', this.ratioWatch);
    const dpr = globalThis.devicePixelRatio;
    if (!dpr || !globalThis.matchMedia) return;
    this.ratioQuery = globalThis.matchMedia(`(resolution: ${dpr}dppx)`);
    this.ratioQuery.addEventListener('change', this.ratioWatch);
  }
  /** The device pixel ratio the chart snaps and renders to. */
  get effectivePixelRatio(): number {
    return this.pixelRatio || globalThis.devicePixelRatio || 1;
  }
  /** Merges bars narrower than `minBarPx` (default 1) into their run. */
  declare thinning: boolean | { minBarPx?: number } | undefined;
  /** Zoom-out aggregation: buckets labelled as ranges until bars reach `minPixelsPerBar`. */
  declare aggregation: WarBarChartAggregation | undefined;
  /** Windowed rendering: with zoom, only the window is drawn. */
  declare virtualization: WarBarChartVirtualization | undefined;
  /** Last aggregation outcome. */
  private aggregation_state = '';
  /** What a merged run keeps: its `max`, its `min-max` pair or its `average`. */
  declare thinningStrategy: WarBarChartThinningStrategy | undefined;
  /** Called after each render with its duration and drawn element count. */
  declare onRenderComplete:
    ((stats: { duration: number; elements: number }) => void) | undefined;
  private renderStart = 0;
  /** Paints the hovered or focused series on top; restored on leave or blur. */
  declare raiseOnHover: boolean;
  private raisedSeries: number | undefined;
  private motion = new Motion({
    clock: () => (this.animation ? this.animation.clock : undefined),
    reduced: () =>
      this.noAnimation ||
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ===
        true,
  });
  private barClones = new Map<string, { node: SVGElement; shape: BarShape }>();
  private labelMemory = new Map<
    string,
    { value: number; x: number; y: number }
  >();
  private keyOfShape(shape: BarShape): string {
    return `${this.rawCategory(shape.category)}|${shape.series}`;
  }
  private motionMs(fallback = 400): number {
    return this.animation === false
      ? 0
      : (this.animation?.duration ?? fallback);
  }
  /** Exit, sign-change and label motion that needs the previous render. */
  private runMotion(): void {
    const anim = this.animation || undefined;
    const exit =
      anim?.exit?.type && anim.exit.type !== 'none'
        ? anim.exit.type
        : undefined;
    const slide = anim?.stream?.shift === 'slide';
    const update =
      anim && typeof anim.update === 'object' ? anim.update : undefined;
    const through = update?.signChange === 'through-zero';
    const horizontal = this.direct === 'horizontal';
    const dur = anim?.exit?.duration ?? this.motionMs();
    const tooMany = this.shapes.length > (anim?.threshold ?? 300);
    const svgRoot = this.renderRoot.querySelector('svg[part=svg]');
    if ((exit || slide || through) && svgRoot && !tooMany) {
      const current = new Map(this.shapes.map((s) => [this.keyOfShape(s), s]));
      for (const [key, { node, shape }] of this.barClones) {
        const now = current.get(key);
        const crossed =
          through &&
          now &&
          shape.value !== 0 &&
          now.value !== 0 &&
          Math.sign(shape.value) !== Math.sign(now.value);
        if (now && !crossed) continue;
        const type: ExitType = crossed
          ? 'shrink'
          : slide
            ? 'slide'
            : (exit as ExitType);
        const ghost = node.cloneNode(true) as SVGElement;
        ghost.removeAttribute('data-id');
        ghost.setAttribute('aria-hidden', 'true');
        ghost.classList.add('exiting');
        ghost.style.setProperty('--war-bar-motion', 'none');
        ghost.style.setProperty('--war-bar-update', 'none');
        svgRoot.append(ghost);
        const shift = (horizontal ? shape.height : shape.width) * 1.5;
        const half = crossed ? dur / 2 : dur;
        const run = this.motion.play(
          ghost,
          exitFrames(type, horizontal, shift),
          {
            duration: half,
            fill: 'forwards',
          },
        );
        if (run) run.onfinish = () => ghost.remove();
        else ghost.remove();
        if (crossed && now) {
          const fresh = this.renderRoot.querySelector(
            `path.bar[data-id="${now.id}"]`,
          );
          if (fresh)
            this.motion.play(
              fresh,
              exitFrames('shrink', horizontal).reverse(),
              {
                duration: half,
                delay: half,
                fill: 'backwards',
              },
            );
        }
      }
    }
    this.barClones.clear();
    if ((exit || slide || through) && svgRoot && !tooMany)
      for (const shape of this.shapes) {
        const node = this.renderRoot.querySelector(
          `path.bar[data-id="${shape.id}"]`,
        );
        if (node)
          this.barClones.set(this.keyOfShape(shape), {
            node: node as SVGElement,
            shape,
          });
      }
    this.animateLabels();
  }
  private animateLabels(): void {
    const labels = this.dataLabels;
    const mode =
      labels?.animate ?? (labels?.animation?.countUp ? 'count' : 'none');
    const seen = new Map<string, { value: number; x: number; y: number }>();
    const nodes = [
      ...this.renderRoot.querySelectorAll<SVGTextElement>(
        'text.value-label[data-shape]',
      ),
    ];
    for (const node of nodes) {
      const id = node.getAttribute('data-shape')!;
      const value = Number(node.getAttribute('data-value'));
      const x = Number(node.getAttribute('x'));
      const y = Number(node.getAttribute('y'));
      seen.set(id, { value, x, y });
      const before = this.labelMemory.get(id);
      if (!before || mode === 'none') continue;
      const ms = labels?.animation?.duration ?? this.motionMs();
      if (mode === 'count' && before.value !== value) {
        const final = node.textContent;
        const tspan = node.querySelector('tspan');
        const series = this.shapes.find((sh) => sh.id === id)?.series;
        if (
          !tspan ||
          node.querySelectorAll('tspan').length !== 1 ||
          final !== this.formatSeries(series, value)
        )
          continue;
        const text = [...tspan.childNodes].find((n) => n.nodeType === 3);
        if (!text) continue;
        this.motion.tween(ms, (t) => {
          // Only the text node changes, so Lit keeps its markers.
          text.nodeValue =
            t >= 1
              ? final
              : this.formatSeries(series, countAt(before.value, value, t));
        });
      } else if (mode === 'position' && (before.x !== x || before.y !== y))
        this.motion.play(
          node,
          [
            { transform: `translate(${before.x - x}px, ${before.y - y}px)` },
            { transform: 'none' },
          ],
          { duration: ms, easing: 'ease-out' },
        );
    }
    this.labelMemory = seen;
  }
  private layoutIssues: { code: string; axes: string[] }[] = [];
  /** Series with `valueStart` and `valueEnd` read as floating range bars. */
  private timedSeries(): NonNullable<WarBarChart['series']> {
    return (this.series ?? []).map((item) =>
      item.valueEnd
        ? {
            ...item,
            key: item.valueEnd,
            lowKey: item.valueStart ?? item.lowKey,
          }
        : item,
    );
  }
  private focusedShape() {
    return this.matches(':focus-within')
      ? this.shapes.find((s) => s.id === this.active)
      : undefined;
  }
  /** Puts zero at the same relative position on every value axis. */
  declare syncZero: boolean;
  /** Lines the ticks of secondary axes up with the primary ticks. */
  declare alignTicks: boolean;
  /** Shares the hovered category with the other charts of a group. */
  declare sync: WarBarChartSync | undefined;
  get syncGroup(): string | undefined {
    return this.sync?.group;
  }
  /** Selects bars by dragging a rectangle over the plot. */
  declare brush: WarBarChartBrush | undefined;
  private brushDrag:
    | { from: { x: number; y: number }; rect?: BrushRect; active: boolean }
    | undefined;
  private brushing: BrushRect | undefined;
  private brushPoint(event: PointerEvent): { x: number; y: number } {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  private brushStart(event: PointerEvent): boolean {
    if (!this.brush?.enabled || event.button > 0) return false;
    const at = this.brushPoint(event);
    const plot = this.plotBox;
    if (
      at.x < plot.x ||
      at.x > plot.x + plot.width ||
      at.y < plot.y ||
      at.y > plot.y + plot.height
    )
      return false;
    this.brushDrag = { from: at, active: false };
    return true;
  }
  private brushMove(event: PointerEvent): void {
    const drag = this.brushDrag;
    const options = this.brush;
    if (!drag || !options) return;
    const to = this.brushPoint(event);
    if (
      !drag.active &&
      dragLength(drag.from, to, options.mode) < (options.minDragPx ?? 4)
    )
      return;
    drag.active = true;
    const rect = brushRect(drag.from, to, this.plotBox, options.mode);
    drag.rect = rect;
    this.brushing = rect;
    this.hovered = undefined;
    if (options.live) {
      const { shapes, range } = brushed(this.shapes, rect);
      const keys = shapes.map((s) => this.barEvent(s).key);
      this.emit('brush', { range, keys });
      if (this.selectionMode !== 'none') this.setSelection(keys);
    }
    this.requestUpdate();
  }
  private brushEnd(): void {
    const drag = this.brushDrag;
    this.brushDrag = undefined;
    this.brushing = undefined;
    if (!drag?.active || !drag.rect) {
      this.requestUpdate();
      return;
    }
    const { shapes, range } = brushed(this.shapes, drag.rect);
    const keys = shapes.map((s) => this.barEvent(s).key);
    if (this.selectionMode !== 'none') this.setSelection(keys);
    this.emit('brush-end', { range, keys });
    // The click that ends a drag must not toggle a bar.
    this.suppressClick = true;
    setTimeout(() => (this.suppressClick = false), 0);
    this.requestUpdate();
  }
  private suppressClick = false;
  private zoomJump = false;
  private pendingView: WarBarChartViewport | undefined;
  /** Motion of a drill swap: `drilldown.transition` sets the enter motion of the new level. */
  private drillMotion() {
    const t = this.drilldown?.transition;
    const move = this.driller.move;
    if (!move || !t || this.animation === false) return undefined;
    if (t.enabled === false || t.type === 'none') return false as const;
    const type = t.type ?? 'expand';
    const enter: 'grow' | 'fade' | 'slide' =
      move === 'up' && type === 'expand'
        ? 'fade'
        : type === 'expand'
          ? 'grow'
          : type;
    return {
      ...this.animation,
      enter,
      duration: t.duration ?? this.animation?.duration,
      easing: t.easing ?? this.animation?.easing,
      stagger: t.stagger ?? this.animation?.stagger,
    };
  }
  /** Motion of a render caused by zooming: `zoom.animation` overrides the update timing. */
  private zoomMotion() {
    const own = this.zoomOptions?.animation;
    if (!this.zoomJump || !own || !this.animation) return this.animation;
    return {
      ...this.animation,
      updateDuration: own.duration ?? this.animation.updateDuration,
      easing: own.easing ?? this.animation.easing,
    };
  }
  private zoomKey = '';
  /** Tap, long press and scroll tolerance of touch input. */
  declare touch: WarBarChartTouch | undefined;
  private lastPointer: 'mouse' | 'touch' | 'pen' | 'keyboard' = 'mouse';
  private gesture = new TouchGesture(
    {
      pick: (x, y) => this.touchPick(x, y)?.id,
      act: (action) => this.touchAct(action),
    },
    () => ({ ...this.touch, ...this.tooltipOptions?.touch }),
  );
  private get touchConfigured(): boolean {
    return Boolean(this.touch || this.tooltipOptions?.touch);
  }
  private touchPick(x: number, y: number): BarShape | undefined {
    const reach =
      { ...this.touch, ...this.tooltipOptions?.touch }.minHitSize ?? 0;
    return nearestBar(this.shapes, x, y, reach);
  }
  private touchAct(action: TouchAction): void {
    if (action.type === 'clear') {
      this.point(undefined);
      this.pinned = false;
      return;
    }
    const shape = this.touchPick(action.x, action.y);
    if (!shape) return;
    if (action.type === 'hover') {
      this.hovered = shape.id;
      this.emit('bar-hover-start', this.barEvent(shape));
      return;
    }
    this.clickBar(shape, new MouseEvent('click'));
    this.hovered = shape.id;
  }
  private touchPoint(event: PointerEvent): { x: number; y: number } {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  private touchEvent(event: PointerEvent, phase: 'down' | 'move' | 'up'): void {
    const type = event.pointerType;
    this.lastPointer = type === 'touch' || type === 'pen' ? type : 'mouse';
    if (type !== 'touch' || !this.touchConfigured) return;
    const { x, y } = this.touchPoint(event);
    if (phase === 'down') this.gesture.down(x, y);
    else if (phase === 'move') this.gesture.move(x, y);
    else this.gesture.up(x, y);
  }
  /** Opt in to experimental options without a warning. */
  declare experimental: boolean;
  private hub = new WarningHub();
  private tracker = new DeprecationTracker();
  /** Version, stamped at release. */
  static readonly version = version;
  static readonly buildInfo = buildInfo;
  /** Every active deprecation with its lifecycle metadata. */
  static readonly deprecations = deprecations;
  static readonly stability = stability;
  /** Rewrites deprecated option names to their replacements. */
  static migrateOptions = migrateOptions;
  /** Serialisable report of the active security and privacy posture. */
  getSecurityReport(): SecurityReport {
    return securityReport(this.getOptions(), version);
  }
  /** Suppression reasons of the last pass, for a summary. */
  getSuppressedWarnings(): Record<string, string> {
    return Object.fromEntries(this.hub.suppressed);
  }
  private checkWarnings(): void {
    const used = new Set<string>();
    const both = new Set<string>();
    if (this.barRadius !== undefined) {
      used.add('barRadius');
      if (this.cornerRadius && this.cornerRadius !== this.barRadius)
        both.add('barRadius');
    }
    const found = [
      ...conflicts({
        layout: this.layout,
        stacked: this.stacked,
        valueAxis: this.valueAxis,
        barPadding: this.barPadding,
        label: this.label,
        ariaLabelledby: this.getAttribute('aria-labelledby') ?? undefined,
        seriesAxes: (this.series ?? []).map((item, i) => ({
          label: item.label ?? String(item.key ?? i),
          stack: item.stack,
          axis: item.valueAxisId,
        })),
        axisIds: (this.valueAxes ?? []).map((a) => a.id),
        layoutIssues: this.layoutIssues,
      }),
      ...this.tracker.check(used, both, this.silenceDeprecations),
      ...experimentalUse(
        [
          this.transforms?.length ? 'transforms' : '',
          this.remote ? 'remote' : '',
          this.valueAxis?.domainMode ? 'valueAxis.domainMode' : '',
          this.valueAxis?.breaks?.length ? 'valueAxis.breaks' : '',
        ].filter(Boolean),
        this.experimental,
      ),
    ];
    const level = this.warningLevel ?? 'warn';
    const fresh = this.hub.update(found, {
      level,
      suppress: this.suppressWarnings,
      onWarning: this.onWarning,
    });
    for (const warning of fresh) this.emit('warning', warning);
  }
  private dataIssues: DataIssue[] = [];
  private issuesKey = '';
  private transformed: TransformResult | undefined;
  private transformError = '';
  /** How live updates are coalesced into renders. */
  declare liveRender: WarBarChartLiveRender | undefined;
  /** Live re-sorting, bar-race style. */
  declare race: WarBarChartRace | undefined;
  /** Speed and controls of frame playback. */
  declare playback: WarBarChartPlayback | undefined;
  /** Axis, motion and announcement behaviour of live charts. */
  declare liveOptions: WarBarChartLiveOptions | undefined;
  private live = new StreamController(this.streamHost());

  private streamHost() {
    const chart = () => this;
    return {
      get data() {
        return chart().data;
      },
      set data(value) {
        chart().data = value;
      },
      get streaming() {
        const { streaming, maxItems } = chart();
        return maxItems === undefined
          ? streaming
          : { ...streaming, maxPoints: maxItems };
      },
      get liveRender() {
        return chart().liveRender;
      },
      get race() {
        return chart().race;
      },
      get playback() {
        return chart().playback;
      },
      get liveOptions() {
        return chart().liveOptions;
      },
      get categoryKey() {
        return String(chart().categoryKey);
      },
      get numericFields() {
        const list = chart().series ?? [];
        return (list.length ? list.map((s) => s.key) : [chart().valueKey]).map(
          String,
        );
      },
      get geometry() {
        return chart().notes.geometry;
      },
      get element() {
        return chart();
      },
      get updateComplete() {
        return chart().updateComplete;
      },
      emit: (name: string, detail: unknown) => this.emit(name, detail),
      announce: (message: string) => (this.notice = message),
      requestUpdate: () => this.requestUpdate(),
    };
  }

  /** Adds one record, or a batch committed with a single render. */
  appendData(records: WarBarChartRecord | WarBarChartRecord[]): void {
    this.live.append(records);
  }
  shiftData(count?: number): WarBarChartRecord[] {
    return this.live.shift(count);
  }
  updateValues(
    changes: WarBarChartRecord[],
    mode?: 'set' | 'increment',
  ): number {
    return this.live.update(changes, mode);
  }
  /** Renders pending live data now. */
  flush(): void {
    if (this.streaming || this.liveRender || this.race) this.live.flush();
    if (this.isUpdatePending) this.performUpdate();
  }
  pause(): void {
    this.live.pause();
  }
  resume(): void {
    this.live.resume();
  }
  isPaused(): boolean {
    return this.live.paused;
  }
  getBufferInfo(): WarBarChartBufferInfo {
    return this.live.bufferInfo();
  }
  getLastUpdateTime(): number {
    return this.live.lastUpdateTime();
  }
  getSnapshot(source?: 'rendered' | 'latest'): WarBarChartSnapshot {
    return this.live.snapshot(source);
  }
  setFrames(frames: WarBarChartRecord[][]): void {
    this.live.setFrames(frames);
  }
  seekToFrame(index: number): void {
    this.live.seek(index);
  }
  play(): void {
    this.live.play();
  }
  stopPlayback(): void {
    this.live.stop();
  }
  connectSource(): void {
    this.live.connect();
  }
  disconnectSource(): void {
    this.live.disconnect();
  }

  /** Direct manipulation of values and category order. */
  declare editing: WarBarChartEditing | undefined;
  /** Initial rows when the chart owns its data. */
  declare defaultData: unknown;
  private editor = new EditController(this.editHost());

  private editHost() {
    const chart = () => this;
    return {
      get options() {
        return chart().editing;
      },
      get data() {
        return chart().data;
      },
      set data(value) {
        chart().data = value;
      },
      get defaultData() {
        return chart().defaultData;
      },
      get geometry() {
        return chart().notes.geometry;
      },
      get categoryKey() {
        return chart().categoryKey;
      },
      get seriesKeys() {
        const list = chart().series ?? [];
        return list.length ? list.map((s) => s.key) : [chart().valueKey];
      },
      get seriesNames() {
        return chart().seriesList.map((_, i) => chart().seriesLabel(i));
      },
      get seriesEditable() {
        return (chart().series ?? []).map((s) => s.editable ?? true);
      },
      get selectedKeys() {
        return chart().selectedKeys;
      },
      get renderRoot() {
        return chart().renderRoot;
      },
      get updateComplete() {
        return chart().updateComplete;
      },
      emit: (
        name: string,
        detail: unknown,
        options?: { cancelable: boolean },
      ) => this.emit(name, detail, options),
      format: (value: number) => this.format(value),
      announce: (message: string) => (this.notice = message),
      requestUpdate: () => this.requestUpdate(),
    };
  }

  /** Changes one value through bounds, validation, history and events. */
  setValue(
    category: string,
    series: string | undefined,
    value: number,
    options?: { recordHistory?: boolean; validate?: boolean },
  ): Promise<boolean> {
    return this.editor.setValue(category, series, value, options);
  }
  beginEdit(category: string, series?: string): boolean {
    return this.editor.begin(category, series);
  }
  commitEdit(value?: number): Promise<boolean> {
    return this.editor.commit(value);
  }
  cancelEdit(): void {
    this.editor.cancel();
  }
  /** Focuses one bar. */
  focusBar(category: string, series?: string): boolean {
    const shape = this.shapes.find(
      (s) =>
        this.rawCategory(s.category) === category &&
        (series === undefined || this.seriesLabel(s.series) === series),
    );
    if (!shape) return false;
    this.active = shape.id;
    this.renderRoot
      .querySelector<SVGElement>(`[data-id="${shape.id}"]`)
      ?.focus();
    return true;
  }
  undo(): boolean {
    return this.editor.undo();
  }
  redo(): boolean {
    return this.editor.redo();
  }
  get canUndo(): boolean {
    return this.editor.canUndo;
  }
  get canRedo(): boolean {
    return this.editor.canRedo;
  }
  beginTransaction(): void {
    this.editor.beginTransaction();
  }
  endTransaction(): void {
    this.editor.endTransaction();
  }
  /** Groups every change made by `run` into one undo step. */
  transaction(run: () => unknown): Promise<void> {
    return this.editor.transaction(run);
  }
  moveCategory(category: string, to: number): boolean {
    return this.editor.reorder(category, to);
  }
  get isDirty(): boolean {
    return this.editor.isDirty;
  }
  getChanges(): WarBarChartChange[] {
    return this.editor.changes();
  }
  revertChanges(): void {
    this.editor.revert();
  }
  acceptChanges(): void {
    this.editor.acceptChanges();
  }

  /** Major, minor, category and zero grid lines. */
  declare gridLines: WarBarChartGridLines | undefined;
  /** Fixed values drawn as lines, optionally draggable. */
  declare referenceLines: WarBarChartReferenceLine[] | undefined;
  /** Editing of the reference lines that recolor bars: drag, arrows, step and snap. */
  declare thresholdLines: WarBarChartThresholdLines | undefined;
  /** Shaded value or category ranges. */
  declare bands: WarBarChartBand[] | undefined;
  /** Secondary value axes that lines and bands can bind to. */
  declare valueAxes: WarBarChartValueAxisRef[] | undefined;
  /** Mean, median and percentile lines computed from the data. */
  declare statLines: WarBarChartStatLine[] | undefined;
  /** Standard deviation bands. */
  declare statBands: WarBarChartStatBand[] | undefined;
  /** Text, shape and callout annotations. */
  declare annotations: WarBarChartAnnotation[] | undefined;
  /** Lets users add and edit notes. */
  declare annotationMode: WarBarChartAnnotationMode | undefined;
  /** Collision and accessibility settings of the annotations. */
  declare annotationOptions: WarBarChartAnnotationOptions | undefined;
  private notes = new AnnotationController(this.annotationHost());

  private annotationHost() {
    const chart = () => this;
    return {
      get referenceLines() {
        return chart().referenceLines;
      },
      get thresholdLines() {
        return chart().thresholdLines;
      },
      set referenceLines(value) {
        chart().referenceLines = value;
      },
      get bands() {
        return chart().bands;
      },
      set bands(value) {
        chart().bands = value;
      },
      get annotations() {
        return chart().annotations;
      },
      set annotations(value) {
        chart().annotations = value;
      },
      get annotationMode() {
        return chart().annotationMode;
      },
      get annotationOptions() {
        return chart().annotationOptions;
      },
      get statLines() {
        return chart().statLines;
      },
      get statBands() {
        return chart().statBands;
      },
      get valueAxes() {
        return chart().valueAxes;
      },
      get renderRoot() {
        return chart().renderRoot;
      },
      emit: (name: string, detail: unknown) => this.emit(name, detail),
      format: (value: number) => this.format(value),
      requestUpdate: () => this.requestUpdate(),
    };
  }

  /** Adds an annotation and returns its id. */
  addAnnotation(note: Partial<WarBarChartAnnotation>): string {
    return this.notes.add(note);
  }
  updateAnnotation(id: string, patch: Partial<WarBarChartAnnotation>): boolean {
    return this.notes.update(id, patch);
  }
  removeAnnotation(id: string): boolean {
    return this.notes.remove(id);
  }
  /** Moves an editable threshold line; fires `threshold-change` and `threshold-change-end`. */
  setThreshold(id: string, value: number): number | undefined {
    return this.notes.setThreshold(id, value);
  }
  /** Moves a reference line, applying its snap and limits. */
  setReferenceLine(id: string, value: number): number | undefined {
    return this.notes.setLine(id, value);
  }
  /** Reference lines, bands and annotations as plain JSON. */
  getAnnotationState(): WarBarChartAnnotationState {
    return this.notes.state();
  }
  setAnnotationState(state: Partial<WarBarChartAnnotationState>): void {
    this.notes.restore(state);
  }

  /** Adds a value scale usable as `valueAxis.type`. */
  static registerScale = registerScale;

  private layoutInput() {
    return {
      layout: this.layout,
      categories: this.rows.map((r) => r.category),
      series: this.seriesList.map((item, i) => ({
        label: this.seriesLabel(i),
        stack: item.stack,
      })),
      cells: this.shapes.map((s) => ({
        category: s.category,
        series: s.series,
        value: s.value,
      })),
    };
  }

  /** Sentence naming the layout, for example "stacked bar chart, 3 stack groups". */
  describeLayout(): string {
    return describeLayout(this.layoutInput());
  }

  /** Data table mirroring the layout, with totals, shares or running totals. */
  getDataTable(): DataTable {
    return buildDataTable(this.layoutInput());
  }

  /** Demo control schema, code generator and shareable URL state. */
  static demo = demo;
  /** Style element carrying the nonce, or undefined when injection is off. */
  static createStyle = createStyleElement;
  /** Tooltip markup as a Trusted Types value, or a text fallback result. */
  static trustedHtml = trustedHtml;

  /** The element itself, so a React ref, Vue template ref or Angular directive reaches the same API. */
  getInstance(): WarBarChart {
    return this;
  }

  /** Adds an interaction mode usable as `interaction.mode` or `tooltip.mode`. */
  static registerInteractionMode(name: string, fn: InteractionModeFn): void {
    customModes.set(name, fn);
  }
  private modeKeys = new Set<string>();
  private tooltipKeys: string[] = [];

  /** Runs the configured modes at a plot position, for the pointer or the keyboard. */
  private applyMode(
    position: { x: number; y: number } | undefined,
    source: 'pointer' | 'keyboard',
  ): void {
    const names = modeNames(this.interaction?.mode, this.tooltipOptions?.mode);
    if (!names.hover && !names.tooltip) return;
    const context: InteractionContext = {
      pointer: position,
      source,
      intersect: this.interaction?.intersect === true,
      horizontal: this.direct === 'horizontal',
      plot: this.plotBox,
      shapes: this.shapes.map((shape) => ({
        key: this.keyOf(shape),
        category: shape.category,
        series: shape.series,
        value: shape.value,
        x: shape.x,
        y: shape.y,
        width: shape.width,
        height: shape.height,
      })),
    };
    const run = (name: string | undefined) => {
      const fn = modeFor(name);
      if (name && !fn) this.modeWarning(name, 'unknown mode');
      return fn
        ? runMode(fn, context, (value) =>
            this.modeWarning(
              name!,
              `returned ${typeof value === 'string' || typeof value === 'number' ? String(value) : 'an invalid value'}`,
            ),
          )
        : [];
    };
    const hover = run(names.hover);
    const tooltip = names.tooltip === names.hover ? hover : run(names.tooltip);
    this.modeKeys = new Set(hover);
    this.tooltipKeys = tooltip;
    const first = this.shapes.find(
      (s) => this.keyOf(s) === (tooltip[0] ?? hover[0]),
    );
    this.point(first?.id);
    this.requestUpdate();
  }

  private modeWarned = new Set<string>();
  /** Warns once about a series whose layout role cannot be honoured. */
  private roleWarning(series: string, why: string): void {
    const tag = `role:${series}:${why}`;
    if (this.modeWarned.has(tag)) return;
    this.modeWarned.add(tag);
    this.emit('warning', {
      code: 'BARC-W010',
      message: `Series "${series}": ${why}.`,
      level: 'warn',
    });
  }

  private modeWarning(mode: string, why: string): void {
    const tag = `${mode}:${why}`;
    if (this.modeWarned.has(tag)) return;
    this.modeWarned.add(tag);
    const warning = {
      code: 'BARC-W009',
      message: `Interaction mode "${mode}": ${why}. It was treated as an empty result.`,
      level: 'warn',
    };
    this.emit('warning', warning);
  }

  /** Rows, a `{category: value}` map, a `Map` or an object of column arrays. */
  declare data: unknown;
  /** Series to draw; empty draws the single `valueKey` series. */
  declare series: {
    key: WarBarChartAccessor;
    label?: string;
    /** `bar` (default), `line`, `area` or `scatter`; changing it morphs when `animation.morph` is on. */
    type?: WarBarChartSeriesType;
    color?: string;
    stack?: string;
    /** `overlay` draws the series over the stack named by `stack`, without adding to its totals. */
    layoutRole?: 'grouped' | 'stacked' | 'overlay';
    /** Share (0 to 1) of the slot the series fills, centred on it. */
    widthRatio?: number;
    /** Field of the start value, which makes floating range bars. */
    lowKey?: WarBarChartAccessor;
    /** Side of the centre of a `stackOffset='centered'` stack. */
    divergeSide?: 'negative' | 'neutral' | 'positive';
    /** Texture that tells the series apart without color. */
    pattern?: 'diagonal' | 'dots' | 'horizontal';
    /** False starts the series hidden. */
    visible?: boolean;
    /** Id of the `valueAxes` entry this series is measured on. Default: the primary axis. */
    valueAxisId?: string;
    /** Start and end fields of a floating bar on a `time` or `duration` axis. */
    valueStart?: string;
    valueEnd?: string;
    /** Paint order: a higher value paints later, on top. Default 0. */
    zIndex?: number;
    /** Heading under which the legend lists the series. */
    legendGroup?: string;
    /** False hides the value labels of this series; options override. */
    dataLabels?: boolean | WarBarChartDataLabels;
    /** False makes the series read-only while editing. */
    editable?: boolean;
  }[];
  /** Field path or function that gives the category of a datum. */
  declare categoryKey: WarBarChartAccessor;
  /** Field path or function that gives the value when `series` is empty. */
  declare valueKey: WarBarChartAccessor;
  /** Field that names the series of each long-format record. */
  declare seriesField: string | undefined;
  /** Wide-format value columns, one series each. */
  declare valueFields: string[] | undefined;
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
  /** Caps on points, series and label length against hostile input. */
  declare limits: WarBarChartLimits | undefined;
  /** What a missing series value becomes: a gap, a zero, or no slot. */
  declare fillMissing: 'gap' | 'zero' | 'collapse';
  /** `centered` diverges `series.divergeSide` stacks around zero. */
  declare stackOffset: 'none' | 'centered';
  /** Splits the neutral segment of a centred stack across the centre. */
  declare neutralSplit: boolean;
  /** Colours, totals and connectors of `layout='waterfall'`. */
  declare waterfall: WarBarChartWaterfall | undefined;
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
  /** Format, offset and style of the stack totals; setting it shows them. */
  declare stackLabels: WarBarChartStackLabels | undefined;
  private placed: PlacedLabel[] = [];
  /** Order of the segments of a stack. */
  declare stackOrder: 'none' | 'reverse' | 'ascending' | 'descending';
  /** Give the room of missing values to the other bars. */
  declare collapseEmptySlots: boolean;
  /** Hover dimming and scope. */
  declare hover: WarBarChartHover | undefined;
  /** How many bars a click can select. */
  declare selectionMode: 'none' | 'single' | 'multiple';
  /** Selected bars as `category|series` keys. */
  declare selectedKeys: string[];
  /** Accessible name of one bar. */
  /** Key of a datum's style: `encoding.style` only runs again for keys that changed. */
  declare styleMemoKey: ((datum: unknown) => unknown) | undefined;
  /** Restyles only the bars whose value or memo key changed since the last pass. */
  declare incrementalUpdate: boolean;
  private styleMemo = new Map<string, unknown>();
  private identities = new WeakMap<object, number>();
  private identitySerial = 0;
  private identity(datum: object): number {
    const known = this.identities.get(datum);
    if (known !== undefined) return known;
    const next = ++this.identitySerial;
    this.identities.set(datum, next);
    return next;
  }
  private styleMemoFor: unknown;
  private stats = { callbackCalls: 0, memoHits: 0, styleTimeMs: 0, bars: 0 };
  /** Style callback calls, memo hits and time of the last encoding pass. */
  get encodingStats(): {
    callbackCalls: number;
    memoHits: number;
    styleTimeMs: number;
    bars: number;
  } {
    return { ...this.stats };
  }
  /** Wraps `encoding.style` with the memo and the counters. */
  private memoEncoding(encoding: WarBarChartEncoding): WarBarChartEncoding {
    const style = encoding.style;
    this.stats = { callbackCalls: 0, memoHits: 0, styleTimeMs: 0, bars: 0 };
    if (!style) return encoding;
    if (this.styleMemoFor !== style) {
      this.styleMemoFor = style;
      this.styleMemo.clear();
    }
    const keyOf =
      this.styleMemoKey ??
      (this.incrementalUpdate
        ? (datum: unknown) =>
            datum && typeof datum === 'object' ? this.identity(datum) : datum
        : undefined);
    return {
      ...encoding,
      style: (datum, context) => {
        const key = keyOf
          ? JSON.stringify([keyOf(datum), context.value, context.stackTotal])
          : undefined;
        if (key !== undefined && this.styleMemo.has(key)) {
          this.stats.memoHits++;
          return this.styleMemo.get(key) as ReturnType<typeof style>;
        }
        const out = style(datum, context);
        this.stats.callbackCalls++;
        if (key !== undefined) this.styleMemo.set(key, out);
        return out;
      },
    };
  }
  /** Print pagination: pages, repeated axes and legends, captions. */
  declare print: WarBarChartPrint | undefined;
  /** The isolated print document for the current `print` options. */
  printMarkup(): string {
    const options = this.print ?? {};
    const rows = this.exportRows();
    const table = options.includeDataTable
      ? {
          head: this.header(),
          rows: rows.map((row) => [
            row.category,
            ...row.values.map((v) => (v === null ? '' : this.format(v))),
          ]),
        }
      : undefined;
    const legend = options.includeLegend
      ? this.seriesList.map((_, i) => ({
          label: this.seriesLabel(i),
          color: this.seriesColor(i),
        }))
      : undefined;
    return printHtml(
      options,
      this.toSVG(),
      this.exportOptions?.title ?? this.label,
      table,
      legend,
    );
  }
  /** One SVG per printed page, all on the value scale of the whole chart. */
  async getPrintPages(): Promise<{ svg: string; caption: string }[]> {
    const options = this.print ?? {};
    const rows = this.exportRows();
    const perPage = options.paginate
      ? options.rowsPerPage === undefined || options.rowsPerPage === 'auto'
        ? autoRows(720, this.direct === 'horizontal' ? 24 : 12)
        : options.rowsPerPage
      : Math.max(1, rows.length);
    const ranges = pageRanges(rows.length, perPage);
    const [low, high] = this.domainNow;
    const data = Array.isArray(this.driller.data) ? this.driller.data : [];
    const pages: { svg: string; caption: string }[] = [];
    for (const [i, [from, to]] of ranges.entries()) {
      const page = document.createElement('war-bar-chart');
      for (const key of (
        this.constructor as typeof WarBarChart
      ).elementProperties.keys()) {
        const value = (this as unknown as Record<string, unknown>)[String(key)];
        if (value !== undefined)
          (page as unknown as Record<string, unknown>)[String(key)] = value;
      }
      Object.assign(page, {
        data:
          data.length === rows.length
            ? data.slice(from, to)
            : rows.slice(from, to).map((r) => r.datum),
        zoom: undefined,
        viewport: undefined,
        toolbar: undefined,
        animation: false,
        print: undefined,
        drilldown: undefined,
        aggregation: undefined,
        valueAxis: {
          ...(this.valueAxis ?? {}),
          min: low,
          max: high,
          nice: false,
          ...(options.repeatAxes === false && i > 0 ? { hidden: true } : {}),
        },
        legend: options.repeatLegend === false && i > 0 ? false : this.legend,
      });
      page.style.cssText = 'position:fixed;left:-99999px;top:0';
      document.body.append(page);
      await page.updateComplete;
      pages.push({
        svg: page.toSVG(),
        caption: pageCaption(options.pageCaption, i + 1, ranges.length),
      });
      page.remove();
    }
    return pages;
  }
  /** Arrow key mapping of the bars. */
  declare keyboard: WarBarChartKeyboard | undefined;
  /** Keeps a visually hidden data table in the page for assistive technology. */
  declare accessibleTable: boolean;
  /** Fully overrides the accessible name of each bar. */
  declare ariaLabelFormatter:
    ((bar: WarBarChartBarEvent) => string) | undefined;
  /** Adds the encoding (classes, emphasis) to the chart description: `brief` or `verbose`. */
  declare ariaEncodingSummary: boolean | 'brief' | 'verbose' | undefined;
  /** Replaces the generated encoding summary. */
  declare encodingDescription: string | (() => string) | undefined;
  /** Data table with Class and Emphasis columns when an encoding is active. */
  declare dataTableView: boolean | undefined;
  /** How classes stay distinguishable in forced-colors mode; `simulate` forces it for demos. */
  declare forcedColors:
    | {
        strategy?: 'system' | 'patterns' | 'outline' | 'both';
        simulate?: boolean;
      }
    | undefined;
  declare barLabelFormatter: ((bar: WarBarChartBarEvent) => string) | undefined;
  /** Show a button that opens the data table. */
  declare tableToggle: boolean;
  declare private tableSort: { column: number; sign: 1 | -1 } | undefined;
  /** Options applied below a container width. */
  declare breakpoints: WarBarChartBreakpoint[] | undefined;
  /** Use compact numbers below this width. */
  declare compactBelow: number | undefined;
  /** Named set of theme colors for the series. */
  declare palette: 'default' | 'status' | 'cool' | 'mono';
  /** Colors chosen by value; the first match wins. */
  declare colorRules: WarBarChartColorRule[] | undefined;
  /** Category axis options. */
  declare categoryAxis: WarBarChartCategoryAxis | undefined;
  /** Folded groups of `categoryAxis.levels`, as `Parent/Child` paths. */
  declare collapsedGroups: string[];
  declare private focusedLabel: number;
  declare private hoveredLabel: number | undefined;
  private labelLayout = { strategy: '', hidden: [] as number[] };
  private labelsReported = '';
  /** Value axis options. */
  declare valueAxis: WarBarChartValueAxis | undefined;
  /** Direction of the bars. */
  declare orientation: 'vertical' | 'horizontal';
  /** Fixed width in pixels. */
  declare width: number | undefined;
  /** Height in pixels. */
  declare height: number;
  /** Share of the category band taken by bars. */
  declare barRatio: number;
  /** Stack the series. */
  declare stacked: boolean;
  /** Formats category tick labels. */
  declare categoryFormatter:
    ((category: string, index: number) => string) | undefined;
  /** Formats value-axis tick labels. */
  declare valueTickFormatter: ((value: number) => string) | undefined;
  /** Hint for the number of value ticks. */
  declare tickCount: number;
  /** Number format preset. */
  declare numberFormat: 'decimal' | 'compact' | 'percent' | 'currency';
  /** ISO currency code. */
  declare currency: string;
  /** Locale of the number formats. */
  declare locale: string | undefined;
  /** Show grid lines. */
  declare grid: boolean;
  /** Show value labels. */
  declare showValues: boolean;
  /** Formats value labels. */
  declare valueLabelFormatter:
    | ((value: number, datum: unknown, seriesLabel: string) => string)
    | undefined;
  /** Position, format and style of the value labels; setting it shows them. */
  declare dataLabels: WarBarChartDataLabels | undefined;
  /** Show the legend. */
  declare legend: boolean | WarBarChartLegend;
  /** Trigger, content and crosshair of the tooltip. */
  declare tooltipOptions: WarBarChartTooltip | undefined;
  /** Labels of the hidden series. */
  declare hiddenSeries: string[];
  /** Selection, cursor, hit area and filtering behaviour. */
  declare interaction: WarBarChartInteraction | undefined;
  /** Charts with the same group share hover, selection and legend. */
  declare linkGroup: string | undefined;
  /** Bars lit from outside, as `category|series` keys or categories. */
  declare highlightedKeys: string[] | undefined;
  declare private legendPage: number;
  private anchor: string | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private tooltipShown = '';
  declare private highlighted: number | undefined;
  declare private pinned: boolean;
  /** Tooltip behaviour. */
  declare tooltipMode: 'item' | 'shared' | 'none';
  /** Formats tooltip values. */
  declare tooltipFormatter:
    | ((value: number, seriesLabel: string, datum: unknown) => string)
    | undefined;
  /** Formats the tooltip heading. */
  declare tooltipLabelFormatter: ((category: string) => string) | undefined;
  /** Field path holding the color of each bar. */
  declare colorKey: string | undefined;
  /** Returns the color of one bar. */
  declare barColor:
    | ((
        datum: unknown,
        index: number,
        seriesLabel: string,
      ) => string | undefined)
    | undefined;
  /** Disable animation. */
  declare noAnimation: boolean;
  /** Accessible name. */
  declare label: string;
  /** Accessible description. */
  declare description: string;

  declare private measured: number;
  declare private active: string;
  declare private hovered: string | undefined;

  private readonly instance = `war-bar-chart-${++nextId}`;
  /** Prefix of internal ids; `idSeed` keeps it stable between renders. */
  private get uid(): string {
    return this.idSeed ? `war-bar-chart-${this.idSeed}` : this.instance;
  }
  private shapes: BarShape[] = [];
  private rows: WarBarChartRow[] = [];
  private items: WarBarChart['series'] = [];
  private warnings: unknown[] = [];
  private diagnostics: DataDiagnostic[] = [];
  private warned = '';
  private inputRows = 0;
  private limitHits: LimitHit[] = [];
  private limited = '';
  private observer: ResizeObserver | undefined;

  /** Motion options; `false` disables every animation. */
  declare animation: WarBarChartAnimation | false | undefined;
  /** Colors, patterns and emphasis derived from the values. */
  declare encoding: WarBarChartEncoding | undefined;
  private styles_ = new Map<string, Encoded>();
  private moving = 0;
  private degraded = 0;

  /** Freezes the running animations. */
  pauseAnimations(): void {
    this.animations().forEach((a) => a.pause());
  }
  resumeAnimations(): void {
    this.animations().forEach((a) => a.play());
  }
  /** Jumps every animation to its final frame. */
  finishAnimations(): void {
    this.animations().forEach((a) => a.finish());
  }
  private animations(): Animation[] {
    return (
      this.renderRoot.querySelector('svg')?.getAnimations?.({
        subtree: true,
      }) ?? []
    );
  }

  private motionStart = (): void => {
    if (this.moving++ === 0) this.emit('animation-start', {});
  };
  private motionEnd = (): void => {
    if (this.moving > 0 && --this.moving === 0) this.emit('animation-end', {});
  };

  private renderEncodingLegend() {
    const encoding = this.encoding;
    if (!encoding?.legend) return nothing;
    if (encoding.scale) {
      const values = this.shapes.map((s) => s.value);
      const [low, high] = encoding.scale.domain ?? [
        Math.min(...values),
        Math.max(...values),
      ];
      const stops = (
        encoding.scale.colors ?? ['token:surface', 'token:primary']
      ).map(color);
      return html`<div class="scale-key">
        <i style="background:linear-gradient(to right,${stops.join(',')})"></i>
        <span
          >${[low, (low + high) / 2, high].map(
            (v) => html`<b>${this.format(v)}</b>`,
          )}</span
        >
      </div>`;
    }
    const classes = new Map<string, Encoded>();
    for (const style of this.styles_.values())
      if (style.label) classes.set(style.label, style);
    return html`<ul class="class-key">
      ${[...classes].map(
        ([label, style]) =>
          html`<li>
            <span class="swatch" style="background:${style.color}"></span
            >${label}
          </li>`,
      )}
    </ul>`;
  }

  /** Extra `Intl.NumberFormat` options: units, notation, digits. */
  declare numberOptions: Intl.NumberFormatOptions | undefined;
  /** Formats ISO date categories. */
  declare dateOptions: Intl.DateTimeFormatOptions | undefined;
  /** Numbering system, such as `arab` or `thai`. */
  declare numberingSystem: string | undefined;
  declare textDirection: 'ltr' | 'rtl' | 'auto' | undefined;
  /** Replaces built-in strings. */
  declare messages: WarBarChartMessages | undefined;
  /** Strings per locale or language. */
  declare catalogs: Record<string, WarBarChartMessages> | undefined;
  declare pseudoLocale: boolean;
  /** Order categories with the collation rules of the locale. */
  declare localeSort: 'asc' | 'desc' | undefined;
  declare valueFormatter:
    ((value: number, context: { locale: string }) => string) | undefined;
  /** Toolbar and file settings of the exports. */
  declare exportOptions: WarBarChartExport | undefined;

  private header(): string[] {
    return [
      String(this.categoryKey),
      ...this.seriesList.map((_, i) => this.seriesLabel(i)),
    ];
  }

  private exportRows(): WarBarChartRow[] {
    return this.exportOptions?.scope === 'visible' ? this.rows : this.allRows;
  }

  /** CSV of the processed data. */
  toCSV(): string {
    const mode = this.exportOptions?.csv?.valueMode;
    if (mode === 'locale')
      return this.exportCSV({
        localeNumbers: true,
        delimiter: this.exportOptions?.delimiter ?? ',',
      });
    if (mode === 'formatted')
      return toCsv(this.header(), this.exportRows(), {
        ...this.exportOptions,
        numberFormatter: (value) => this.format(value),
      });
    return toCsv(this.header(), this.exportRows(), this.exportOptions);
  }
  /** CSV with locale numbers, an automatic delimiter and translated headers. */
  exportCSV(options: WarBarChartCsvOptions = {}): string {
    const locale = this.tongue || undefined;
    const decimal =
      new Intl.NumberFormat(locale)
        .formatToParts(1.5)
        .find((p) => p.type === 'decimal')?.value ?? '.';
    const wanted = options.delimiter ?? 'auto';
    const delimiter =
      wanted === 'auto'
        ? decimal === ','
          ? ';'
          : (this.exportOptions?.delimiter ?? ',')
        : wanted === 'tab'
          ? '\t'
          : wanted;
    const header = options.translateHeaders
      ? this.header().map((name) => {
          const found = this.text(`header.${name}`);
          return found === `header.${name}` ? name : found;
        })
      : this.header();
    const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 20 });
    return toCsv(header, this.exportRows(), {
      ...this.exportOptions,
      delimiter,
      ...(options.localeNumbers
        ? {
            numberFormatter: (value: number) => format.format(value),
            valueFormatter: undefined,
          }
        : {}),
    });
  }
  /** JSON of the processed data. */
  toJSONText(): string {
    return toJsonText(this.header(), this.exportRows());
  }
  /** Standalone SVG of the drawing on screen. */
  toSVG(): string {
    return toSvgText(this.renderRoot.querySelector('svg')!, this.exportOptions);
  }
  /** The chart in a format, without downloading it. */
  async toBlob(format: 'png' | 'svg' | 'csv' | 'json' | 'pdf'): Promise<Blob> {
    if (format === 'png') return toPng(this.toSVG(), this.exportOptions?.scale);
    if (format === 'pdf') return this.exportPDF();
    if (
      format === 'svg' &&
      (this.exportOptions?.embedFonts || this.exportOptions?.embedImages)
    )
      return new Blob([await embedAssets(this.toSVG(), this.exportOptions)], {
        type: 'image/svg+xml',
      });
    const [body, type] =
      format === 'svg'
        ? [this.toSVG(), 'image/svg+xml']
        : format === 'csv'
          ? [this.toCSV(), 'text/csv;charset=utf-8']
          : [this.toJSONText(), 'application/json'];
    return new Blob([body], { type });
  }

  /** Runs one toolbar action. Resolves to false when cancelled or failed. */
  async exportChart(
    format:
      | 'png'
      | 'svg'
      | 'csv'
      | 'json'
      | 'pdf'
      | 'copy'
      | 'copy-data'
      | 'print'
      | 'share',
  ): Promise<boolean> {
    if (!this.emit('export', { format }, { cancelable: true })) return false;
    try {
      const name = (extension: string) =>
        fileName(this.exportOptions ?? {}, this.label, extension);
      if (format === 'copy')
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': this.toBlob('png') }),
        ]);
      else if (format === 'copy-data')
        await navigator.clipboard.writeText(
          toCsv(this.header(), this.exportRows(), {
            ...this.exportOptions,
            delimiter: '\t',
          }),
        );
      else if (format === 'print' && this.print?.paginate)
        printPages(await this.getPrintPages(), this.label);
      else if (format === 'print' && this.print)
        printDocument(this.printMarkup());
      else if (format === 'print') printSvg(this.toSVG(), this.label);
      else if (format === 'share') {
        const file = new File([await this.toBlob('png')], name('png'), {
          type: 'image/png',
        });
        if (navigator.canShare?.({ files: [file] }))
          await navigator.share({ files: [file], title: this.label });
        else download(file, file.name);
      } else download(await this.toBlob(format), name(format));
      this.announce('exported');
      this.emit('export-end', { format });
      this.emit('export-complete', { format });
      return true;
    } catch (error) {
      this.announce('exportFailed');
      this.emit('export-error', { format, error: String(error) });
      return false;
    }
  }

  /** Plain-language description of the chart: extremes and trend, in the chart locale. */
  generateDescription(): string {
    const values = this.rows
      .map((row) => row.values.find((v) => v !== null) ?? null)
      .filter((v): v is number => v !== null);
    const first = values[0];
    const last = values.at(-1);
    const trend =
      first === undefined || last === undefined || values.length < 2
        ? ''
        : ` ${this.text(last > first ? 'trendUp' : last < first ? 'trendDown' : 'trendFlat')}`;
    return `${this.summary()}${trend}`;
  }

  /** The chart as a PDF 1.7 file built in the browser: vector paths and text, or a raster picture. */
  async exportPDF(options: WarBarChartPdf = {}): Promise<Blob> {
    const pdf: WarBarChartPdf = { ...this.exportOptions?.pdf, ...options };
    await document.fonts?.ready;
    const svgText = this.toSVG();
    const root = new DOMParser().parseFromString(
      svgText,
      'image/svg+xml',
    ).documentElement;
    const width = Number(root.getAttribute('width'));
    const height = Number(root.getAttribute('height'));
    const description =
      pdf.description ??
      this.exportOptions?.accessibility?.description ??
      this.generateDescription();
    const bytes = buildPdf({
      svg: pdf.mode === 'raster' ? undefined : root,
      image:
        pdf.mode === 'raster'
          ? await rasterise(
              svgText,
              width,
              height,
              pdf.scale ?? this.exportOptions?.scale ?? 2,
            )
          : undefined,
      width,
      height,
      options: {
        ...pdf,
        description,
        language: pdf.language ?? (this.tongue || 'en'),
        table: pdf.table,
      },
      title: this.exportOptions?.title ?? this.label,
      date: new Date(),
      locale: this.tongue || undefined,
    });
    return new Blob([bytes as BlobPart], { type: 'application/pdf' });
  }

  private exports = new Map<string, AbortController>();
  private exportSerial = 0;
  /**
   * Starts a large CSV export that serialises in chunks (or in a worker with
   * `export.useWorker`), reports `export-progress` and can be cancelled.
   */
  startExport(): { exportId: string; result: Promise<Blob> } {
    const exportId = `export-${++this.exportSerial}`;
    const controller = new AbortController();
    this.exports.set(exportId, controller);
    const result = exportCsvLarge({
      exportId,
      header: this.header(),
      rows: this.exportRows(),
      options: this.exportOptions ?? {},
      signal: controller.signal,
      workerUrl: this.exportOptions?.workerUrl,
      onProgress: (progress) => this.emit('export-progress', progress),
    })
      .then(({ blob }) => blob)
      .catch((error: unknown) => {
        if (controller.signal.aborted) this.emit('export-cancel', { exportId });
        else this.emit('export-error', { format: 'csv', error: String(error) });
        throw error;
      })
      .finally(() => this.exports.delete(exportId));
    return { exportId, result };
  }
  /** Stops a running export; it settles with an AbortError and fires `export-cancel`. */
  cancelExport(exportId: string): boolean {
    const controller = this.exports.get(exportId);
    if (!controller) return false;
    controller.abort();
    return true;
  }
  /** What each export can do here, with the reason for any gap. */
  exportCapabilities(): Record<
    string,
    { available: boolean; reason?: string }
  > {
    const yes = { available: true };
    const no = (reason: string) => ({ available: false, reason });
    const canvas =
      typeof document !== 'undefined' &&
      document.createElement('canvas').getContext('2d') !== null;
    return {
      svg: yes,
      csv: yes,
      json: yes,
      png: canvas ? yes : no('Canvas is not available.'),
      pdf: typeof Blob === 'function' ? yes : no('Blob is not available.'),
      print:
        typeof window.print === 'function'
          ? yes
          : no('Printing is not available.'),
      copy:
        typeof ClipboardItem === 'function' && navigator.clipboard
          ? yes
          : no('The clipboard cannot write images here.'),
      share:
        typeof navigator.share === 'function'
          ? yes
          : no('Web Share is not available.'),
      worker:
        typeof Worker === 'function' && this.exportOptions?.workerUrl
          ? yes
          : no(
              typeof Worker === 'function'
                ? 'No same-origin workerUrl is set.'
                : 'Workers are not available.',
            ),
    };
  }

  /** Everything the user changed, as plain JSON. */
  /** Every rejected raw value of the last data pass: row, field, raw value, reason and action. */
  getDiagnostics(): DataDiagnostic[] {
    return this.diagnostics.map((d) => ({ ...d }));
  }

  getState(): WarBarChartState {
    return {
      viewport: this.zoomer.enabled ? this.zoomer.view : undefined,
      drill: this.getDrillPath(),
      hidden: [...this.hiddenSeries],
      selected: [...this.selectedKeys],
      orientation: this.orientation,
      table: this.showDataTable,
    };
  }
  /** Applies the given slices; the others stay as they are. */
  async setState(state: WarBarChartState): Promise<void> {
    if (state.orientation) this.orientation = state.orientation;
    if (state.table !== undefined) this.showDataTable = state.table;
    if (state.drill) await this.setDrillPath(state.drill);
    if (state.hidden) this.hiddenSeries = [...state.hidden];
    if (state.selected) this.selectedKeys = [...state.selected];
    if (state.viewport) this.viewport = { ...state.viewport };
  }

  /** Built-in toolbar; `true` shows the default tools. Loaded on demand. */
  declare toolbar: boolean | WarBarChartToolbar | undefined;
  /** Context menu; `true` shows the default items. Loaded on demand. */
  declare contextMenu: boolean | WarBarChartContextMenu | undefined;
  /** Disabled, hidden and badge of each tool. */
  declare toolState: Record<string, WarBarChartToolState>;
  /** Drag behaviour chosen with the zoom-area or pan tool. */
  declare interactionMode: 'zoomSelect' | 'pan' | undefined;
  /** History, persistence, URL sync and controlled state. Loaded on demand. */
  declare stateOptions: WarBarChartStateOptions | undefined;

  private tools?: ToolbarController;
  private store?: StateController;
  private startOrientation?: 'vertical' | 'horizontal';
  private startTable = false;
  private toolsReported = '';
  /** Resolves when the lazy toolbar and state parts are ready. */
  featuresReady: Promise<void> = Promise.resolve();
  private loadingTools = false;
  private loadingState = false;

  /** Theme, palette, gradients, patterns and class names. Loaded on demand. */
  declare appearance: WarBarChartAppearance | undefined;
  /** Extra keys, announcements, sonification and audit. Loaded on demand. */
  declare accessibility: WarBarChartAccessibility | undefined;
  /** Behaviour when space is short. Loaded on demand. */
  declare responsive: WarBarChartResponsive | undefined;
  /** No theme decoration, for your own stylesheet through parts. */
  declare unstyled: boolean;

  /** Line, area, scatter and marker series over the bars. Loaded on demand. */
  declare combo: WarBarChartCombo | undefined;
  /** `combo` plus an overlay for every series whose `type` is not `bar`. */
  private get comboNow(): WarBarChartCombo | undefined {
    const typed = (this.series ?? []).flatMap((item, i) =>
      item.type && item.type !== 'bar' && typeof item.key === 'string'
        ? [
            {
              type: item.type,
              key: item.key,
              label: item.label ?? item.key,
              color: item.color,
              index: i,
            },
          ]
        : [],
    );
    if (!typed.length) return this.combo;
    return {
      ...this.combo,
      series: [
        ...(this.combo?.series ?? []),
        ...typed.map((item) => ({
          type: item.type,
          key: item.key,
          label: item.label,
          color: item.color,
        })),
      ],
    };
  }
  private morph = new Morph();
  private typesNow: WarBarChartSeriesType[] | undefined;

  /** Starts the morph or crossfade for series whose `type` changed. */
  private checkMorph(): void {
    const now = (this.series ?? []).map((item) => item.type ?? 'bar');
    const before = this.typesNow;
    this.typesNow = now;
    if (!before) return;
    const changed = (this.series ?? []).flatMap((_, i) =>
      (before[i] ?? 'bar') !== now[i] ? [i] : [],
    );
    if (!changed.length) return;
    const options = this.animation;
    const done = () => {
      this.removeAttribute('data-morphing');
      this.emit('animation-end', {
        kind: 'morph',
        series: changed.map((i) => this.seriesLabel(i)),
      });
    };
    const svgRoot = this.renderRoot.querySelector('svg');
    const ms = options === false ? 0 : (options?.duration ?? 400);
    const reduced =
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ===
      true;
    if (!svgRoot || ms === 0 || reduced || this.noAnimation) {
      this.morph.cancel();
      done();
      return;
    }
    const bars = morphing(before, now);
    if (options && options.morph === false) {
      this.morph.cancel();
      const targets = [...this.renderRoot.querySelectorAll('.bar, .overlays')];
      const runs = targets
        .map((node) =>
          this.motion.play(node, [{ opacity: 0 }, { opacity: 1 }], {
            duration: ms,
            easing: 'ease-out',
          }),
        )
        .filter((run): run is Animation => Boolean(run));
      void Promise.all(
        runs.map((run) => run.finished.catch(() => undefined)),
      ).then(done);
      if (!runs.length) done();
      return;
    }
    if (!bars.length) {
      // line, area and scatter change into each other: a crossfade of the overlays.
      const run = this.renderRoot.querySelector('.overlays');
      const played =
        run &&
        this.motion.play(run, [{ opacity: 0 }, { opacity: 1 }], {
          duration: ms,
        });
      if (played) void played.finished.catch(() => undefined).then(done);
      else done();
      return;
    }
    const horizontal = this.direct === 'horizontal';
    const shapes: MorphShape[] = this.shapes
      .filter((shape) => bars.includes(shape.series))
      .map((shape) => ({
        key: `${this.rawCategory(shape.category)}|${shape.series}`,
        x: shape.x,
        y: shape.y,
        width: shape.width,
        height: shape.height,
        value: shape.value,
        color: this.seriesColor(shape.series),
      }));
    const forward = (shape: MorphShape) =>
      now[Number(shape.key.split('|').at(-1))] !== 'bar';
    this.setAttribute('data-morphing', '');
    this.morph.run(
      svgRoot,
      shapes,
      (shape) =>
        forward(shape) ? barPoly(shape) : markerPoly(shape, horizontal),
      (shape) =>
        forward(shape) ? markerPoly(shape, horizontal) : barPoly(shape),
      (progress) => this.motion.tween(ms, progress),
      () => {
        done();
        const overlays = this.renderRoot.querySelector('.overlays');
        if (overlays)
          this.motion.play(overlays, [{ opacity: 0 }, { opacity: 1 }], {
            duration: ms / 2,
          });
      },
    );
  }
  /** Word-sized bars without axes. Loaded on demand. */
  declare sparkline: boolean | WarBarChartSparkline | undefined;
  /** License of this component. No key is read or needed. */
  static readonly license = 'Apache-2.0';

  /** Plugins of this chart, besides the registered ones. */
  declare plugins: WarBarChartPlugin[] | undefined;
  /** Options by plugin id; `false` turns a plugin off. */
  declare pluginOptions:
    Record<string, Record<string, unknown> | false> | undefined;
  declare pluginErrorPolicy: 'isolate' | 'throw' | undefined;
  /** A registered shape name or a path function. */
  declare barShape: string | WarBarChartShape | undefined;
  /** Prefix of the test ids added to the chart's parts. */
  declare testId: string | undefined;
  declare testIdAttribute: string | undefined;
  declare idSeed: string | undefined;

  private runner?: PluginRunner;
  private overlays?: ComboController;
  private spark?: typeof renderSparkline;
  private look?: LookController;
  private access?: AccessController;
  private adapt?: AdaptController;
  private requested = new Set<string>();

  private lazy(
    name: string,
    wanted: unknown,
    load: () => Promise<void>,
    waits: Promise<unknown>[],
  ): void {
    if (!wanted || this.requested.has(name)) return;
    this.requested.add(name);
    waits.push(load().then(() => this.requestUpdate()));
  }

  private loadFeatures(): void {
    const waits: Promise<unknown>[] = [this.featuresReady];
    this.lazy(
      'plugins',
      this.plugins?.length || barPlugins.size,
      () =>
        import('./bar-chart-plugins.js').then(({ PluginRunner }) => {
          this.runner = new PluginRunner();
        }),
      waits,
    );
    this.lazy(
      'combo',
      this.comboNow,
      () =>
        import('./bar-chart-combo.js').then(({ ComboController }) => {
          this.overlays = new ComboController();
        }),
      waits,
    );
    this.lazy(
      'spark',
      this.sparkline,
      () =>
        import('./bar-chart-sparkline.js').then(({ renderSparkline }) => {
          this.spark = renderSparkline;
        }),
      waits,
    );
    this.lazy(
      'look',
      this.appearance,
      () =>
        import('./bar-chart-look.js').then(({ LookController }) => {
          this.look = new LookController(this as never);
          this.look.apply();
        }),
      waits,
    );
    this.lazy(
      'access',
      this.accessibility,
      () =>
        import('./bar-chart-access.js').then(({ AccessController }) => {
          this.access = new AccessController(this as never);
        }),
      waits,
    );
    this.lazy(
      'adapt',
      this.responsive,
      () =>
        import('./bar-chart-adapt.js').then(({ AdaptController }) => {
          this.adapt = new AdaptController(this as never);
        }),
      waits,
    );
    if (
      !this.tools &&
      !this.loadingTools &&
      (this.toolbar || this.contextMenu)
    ) {
      this.loadingTools = true;
      waits.push(
        import('./bar-chart-toolbar.js').then(({ ToolbarController }) => {
          this.tools = new ToolbarController(this as never);
          this.requestUpdate();
        }),
      );
    }
    if (!this.store && !this.loadingState && this.stateOptions) {
      this.loadingState = true;
      waits.push(
        import('./bar-chart-state-control.js').then(({ StateController }) => {
          this.store = new StateController(this.stateHost());
          return this.store.start();
        }),
      );
    }
    if (waits.length > 1)
      this.featuresReady = Promise.all(waits).then(() => undefined);
  }

  private stateHost() {
    const chart = () => this;
    return {
      get stateOptions() {
        return chart().stateOptions;
      },
      get updateComplete() {
        return chart().updateComplete;
      },
      getState: () => this.getState(),
      setState: (state: WarBarChartState) => this.setState(state),
      emit: (name: string, detail: unknown) => this.emit(name, detail),
      say: (text: string) => (this.notice = text),
      toggleAttribute: (name: string, force?: boolean) =>
        this.toggleAttribute(name, force),
    };
  }

  private scaleOf?: (value: number) => number;
  private plotBox = { x: 0, y: 0, width: 0, height: 0 };

  private runPlugins(): void {
    if (!this.runner) return;
    const options = this.pluginOptions ?? {};
    const descriptions: string[] = [];
    const plugins = [...barPlugins.values(), ...(this.plugins ?? [])].filter(
      (plugin) => options[plugin.id] !== false,
    );
    this.runner.run(
      plugins,
      (plugin) => ({
        chart: this,
        options: { ...plugin.defaults, ...(options[plugin.id] || {}) },
        plot: { ...this.plotBox },
        bars: this.barList(),
        scale: (value) => this.scaleOf?.(value) ?? 0,
        announce: (text) => this.say(text),
        addDescription: (text) => descriptions.push(text),
      }),
      this.renderRoot.querySelector('.plugin-layer'),
      {
        throw: this.pluginErrorPolicy === 'throw',
        onError: (id, error) => this.emit('plugin-error', { id, error }),
      },
    );
    const described = this.renderRoot.querySelector('.plugin-summary');
    if (described) described.textContent = descriptions.join('. ');
  }

  getPluginHealth() {
    return this.runner?.getHealth() ?? [];
  }

  private markTestIds(): void {
    if (!this.testId) return;
    const name = this.testIdAttribute || 'data-testid';
    const mark = (selector: string, id: (node: Element) => string) => {
      for (const node of this.renderRoot.querySelectorAll(selector))
        node.setAttribute(name, `${this.testId}-${id(node)}`);
    };
    this.setAttribute(name, this.testId);
    const bars = new Map(this.barList().map((bar) => [bar.id, bar]));
    mark('path.bar', (node) => {
      const bar = bars.get(node.getAttribute('data-id') ?? '');
      return `bar-${bar?.series}-${bar?.category}`;
    });
    mark('svg[part=svg]', () => 'plot');
    mark('.legend', () => 'legend');
    mark('.tooltip', () => 'tooltip');
    mark('table', () => 'table');
  }

  /** Data of one bar per category matching the test. */
  getBars(test?: (bar: AccessBar) => boolean): AccessBar[] {
    return test ? this.barList().filter(test) : this.barList();
  }
  getPlotArea() {
    return { ...this.plotBox };
  }
  private domainOverride: [number, number] | undefined;
  private domainHeld: [number, number] | undefined;
  private domainAnim:
    | { ms: number; ratio: number; origin: number; horizontal: boolean }
    | undefined;
  /** Bars and tick labels ease from the old domain to the new one. */
  private playDomainTransition(): void {
    const job = this.domainAnim;
    this.domainAnim = undefined;
    if (!job || !Number.isFinite(job.ratio) || job.ratio === 1) return;
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      return;
    const origin = job.horizontal ? `${job.origin}px 0` : `0 ${job.origin}px`;
    const from = job.horizontal
      ? `scale(${job.ratio}, 1)`
      : `scale(1, ${job.ratio})`;
    for (const bar of this.shadowRoot?.querySelectorAll('.bar') ?? [])
      this.motion.play(
        bar,
        [
          { transform: from, transformOrigin: origin },
          { transform: 'none', transformOrigin: origin },
        ],
        { duration: job.ms, easing: 'ease-out' },
      );
    for (const tick of this.shadowRoot?.querySelectorAll('.value-tick') ?? [])
      this.motion.play(tick, [{ opacity: 0 }, { opacity: 1 }], {
        duration: job.ms,
      });
  }
  private domainReason = 'data';
  private domainNow: [number, number] = [0, 0];
  private domainTicks: number[] = [];
  private domainReported = '';
  /** Domain, ticks and pixel range of a value axis (`value` is the only id). */
  getValueScale(axisId = 'value') {
    if (axisId !== 'value') return undefined;
    const horizontal = this.plotDirection === 'horizontal';
    const box = this.plotBox;
    const range: [number, number] = horizontal
      ? [box.x, box.x + box.width]
      : [box.y + box.height, box.y];
    return {
      id: axisId,
      type: this.valueAxis?.type ?? 'linear',
      domain: [this.domainNow[0], this.domainNow[1]] as [number, number],
      ticks: [...this.domainTicks],
      range: range,
    };
  }
  /** Fixes the domain until `resetValueDomain`; returns false for bad input. */
  setValueDomain(axisId: string, domain: [number, number]): boolean {
    const [min, max] = domain;
    if (
      axisId !== 'value' ||
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      min >= max
    )
      return false;
    this.domainOverride = [min, max];
    this.domainReason = 'api';
    this.requestUpdate();
    return true;
  }
  resetValueDomain(axisId = 'value'): void {
    if (axisId !== 'value') return;
    this.domainOverride = undefined;
    this.domainHeld = undefined;
    this.domainReason = 'api';
    this.requestUpdate();
  }
  /** Value at a pixel position of the value axis, honouring log and custom scales. */
  invertValue(axisId: string, pixel: number): number {
    const scale = this.getValueScale(axisId);
    if (!scale || !this.scaleOf) return NaN;
    let lo = scale.domain[0];
    let hi = scale.domain[1];
    const at = (v: number) => this.scaleOf!(v);
    const rising = at(hi) > at(lo);
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (at(mid) < pixel === rising) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }
  valueToPixel(value: number): number {
    return this.scaleOf?.(value) ?? NaN;
  }
  pixelToValue(pixel: number): number {
    const zero = this.valueToPixel(0);
    return (pixel - zero) / (this.valueToPixel(1) - zero);
  }

  private keyed(key: string, change: (rows: unknown[], at: number) => void) {
    const rows = [...(this.data as unknown[])];
    const at = rows.findIndex(
      (row) => `${readPath(row, this.categoryKey) as string}` === key,
    );
    if (at < 0) return false;
    change(rows, at);
    this.data = rows;
    this.emit('data-change', { key });
    return true;
  }
  /** Replaces the rows. */
  setData(data: unknown[]): void {
    this.data = data;
    this.emit('data-change', {});
  }
  appendBars(items: unknown[]): void {
    this.setData([...(this.data as unknown[]), ...items]);
  }
  /** Merges a patch into the row of a category. */
  updateBar(category: string, patch: object): boolean {
    return this.keyed(category, (rows, at) => {
      rows[at] = { ...(rows[at] as object), ...patch };
    });
  }
  removeBar(category: string): boolean {
    return this.keyed(category, (rows, at) => rows.splice(at, 1));
  }

  private initialOptions = new Map<string, unknown>();

  /** Assigns several properties; `replace` first restores the others. */
  setOptions(
    options: Record<string, unknown>,
    { mode = 'merge' }: { mode?: 'merge' | 'replace' } = {},
  ): void {
    const known = WarBarChart.properties as Record<string, unknown>;
    const self = this as unknown as Record<string, unknown>;
    const ignored: string[] = [];
    options = cleanOptions(options, ignored);
    if (mode === 'replace')
      for (const [key, value] of this.initialOptions)
        if (!(key in options)) self[key] = value;
    for (const [key, value] of Object.entries(options)) {
      if (!Object.hasOwn(known, key)) {
        console.warn(`war-bar-chart: unknown option "${key}"`);
        ignored.push(key);
        continue;
      }
      if (!this.initialOptions.has(key))
        this.initialOptions.set(key, self[key]);
      self[key] = value;
    }
    if (ignored.length) this.emit('options-ignored', { keys: ignored });
    this.emit('options-change', { keys: Object.keys(options), mode });
  }

  /** Current value of every option that is set. */
  getOptions(): Record<string, unknown> {
    const self = this as unknown as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(WarBarChart.properties)
        .map((key) => [key, self[key]] as const)
        .filter(([, value]) => value !== undefined),
    );
  }

  /** Values of a new chart. */
  static get defaults(): Record<string, unknown> {
    return new WarBarChart().getOptions();
  }

  /** Problems with the given options, without applying them. */
  static validate(
    options: Record<string, unknown>,
  ): { option: string; problem: string }[] {
    const defaults = WarBarChart.defaults;
    return Object.entries(options).flatMap(([option, value]) => {
      if (!Object.hasOwn(WarBarChart.properties, option))
        return [{ option, problem: 'unknown option' }];
      const expected = typeof defaults[option];
      return option === 'data' ||
        defaults[option] === undefined ||
        typeof value === expected
        ? []
        : [{ option, problem: `expected ${expected}, got ${typeof value}` }];
    });
  }

  /** Options as JSON. Functions cannot be saved and are listed. */
  toConfig(): { json: string; skipped: string[] } {
    const skipped: string[] = [];
    const json = JSON.stringify(
      { configVersion: 1, options: this.getOptions(), state: this.getState() },
      (key, value: unknown) => {
        if (typeof value !== 'function') return value;
        skipped.push(key);
        return undefined;
      },
    );
    return { json, skipped };
  }
  async fromConfig(json: string): Promise<void> {
    const config = JSON.parse(json) as {
      options: Record<string, unknown>;
      state?: WarBarChartState;
    };
    this.setOptions(config.options);
    await this.updateComplete;
    if (config.state) await this.setState(config.state);
  }

  /** Subscribes to `war-<name>`; returns the unsubscribe function. */
  on(name: string, handler: (event: CustomEvent) => void): () => void {
    this.addEventListener(`war-${name}`, handler as EventListener);
    return () => this.off(name, handler);
  }
  off(name: string, handler: (event: CustomEvent) => void): void {
    this.removeEventListener(`war-${name}`, handler as EventListener);
  }
  once(name: string, handler: (event: CustomEvent) => void): void {
    this.addEventListener(`war-${name}`, handler as EventListener, {
      once: true,
    });
  }

  private held = false;
  /** Holds rendering; changes apply together on `resume`. */
  suspendUpdates(): void {
    this.held = true;
  }
  resumeUpdates(): void {
    this.held = false;
    this.requestUpdate();
  }
  protected override shouldUpdate(): boolean {
    return !this.held;
  }
  /** Removes the chart from the page and releases its observers. */
  destroy(): void {
    this.emit('destroy', {});
    this.remove();
  }

  /** The bars on screen, in drawing order. */
  barList(): AccessBar[] {
    return this.shapes.map((shape) => ({
      id: shape.id,
      category: this.rawCategory(shape.category),
      series: this.seriesLabel(shape.series),
      value: shape.value,
      categoryIndex: shape.category,
      seriesIndex: shape.series,
    }));
  }
  /** Reads a message to screen readers. */
  say(text: string): void {
    this.notice = text;
  }
  /** Needs `accessibility`. */
  audit() {
    return this.access?.audit() ?? [];
  }
  focusMax(): boolean {
    return this.access?.focusExtreme(true) ?? false;
  }
  focusMin(): boolean {
    return this.access?.focusExtreme(false) ?? false;
  }
  /** Plays the series through `accessibility.sonification`. */
  playSeries(): void {
    this.access?.play();
  }
  pauseSeries(): void {
    this.access?.pause();
  }
  stopSeries(): void {
    this.access?.stop();
  }
  getLayoutState() {
    return this.adapt && structuredClone(this.adapt.state);
  }
  getActiveBreakpoint(): string {
    return this.adapt?.state.breakpoint ?? '';
  }
  suspendLayout(): void {
    this.adapt?.suspend();
  }
  resumeLayout(): void {
    this.adapt?.resume();
  }
  /** Measures the container again, for charts shown after being hidden. */
  refreshLayout(): void {
    this.measured = Math.round(this.getBoundingClientRect().width);
    this.requestUpdate();
  }
  /** An image in another theme, leaving the chart on screen as it is. */
  exportImage(
    format: 'png' | 'svg' = 'png',
    options: { theme?: 'light' | 'dark' | 'high-contrast' } = {},
  ): Promise<Blob> {
    const own = this.dataset.warTheme;
    if (options.theme) this.dataset.warTheme = options.theme;
    // `toBlob` reads the markup and its computed paint before it first waits.
    const blob = this.toBlob(format);
    if (own) this.dataset.warTheme = own;
    else delete this.dataset.warTheme;
    return blob;
  }

  /** Changes state with a source of `api` and an optional correlation id. */
  async updateState(
    state: WarBarChartState,
    options?: { correlationId?: string },
  ): Promise<void> {
    await this.featuresReady;
    await (this.store?.set(state, options) ?? this.setState(state));
  }
  /** Returns the given slices, or all of them, to their starting values. */
  async resetState(slices?: (keyof WarBarChartState)[]): Promise<void> {
    await this.featuresReady;
    await this.store?.reset(slices);
  }
  async undoState(): Promise<boolean> {
    await this.featuresReady;
    return this.store?.undo() ?? false;
  }
  async redoState(): Promise<boolean> {
    await this.featuresReady;
    return this.store?.redo() ?? false;
  }
  /** Recorded state changes; needs `stateOptions`. */
  getEventLog() {
    return this.store?.eventLog() ?? { start: {}, changes: [] };
  }
  async replayEvents(
    log: ReturnType<WarBarChart['getEventLog']>,
    options?: {
      speed?: number;
      stopAt?: number;
      onProgress?: (step: number, total: number) => void;
    },
  ): Promise<void> {
    await this.featuresReady;
    await this.store?.replay(log, options);
  }
  /** Removes the state saved under `persistKey`. */
  async clearPersistedState(): Promise<void> {
    await this.featuresReady;
    await this.store?.clearPersisted();
  }

  /** Orientation on screen, after breakpoints. */
  get plotDirection(): 'vertical' | 'horizontal' {
    return this.direct;
  }
  get zoomInfo() {
    const total = this.allRows.length;
    const view = this.zoomer.enabled
      ? this.zoomer.view
      : { start: 0, end: total };
    return { view, total, min: this.zoomOptions?.minSpan ?? 1 };
  }
  setOrientation(value: 'vertical' | 'horizontal'): void {
    const from = this.orientation;
    if (from === value) return;
    this.orientation = value;
    this.emit('orientation-change', { from, to: value });
  }
  toggleDataTable(force = !this.showDataTable): void {
    if (force === this.showDataTable) return;
    this.showDataTable = force;
    this.emit('data-table-toggle', { visible: force });
  }
  setInteractionMode(mode: 'zoomSelect' | 'pan' | undefined): void {
    if (mode === this.interactionMode) return;
    this.interactionMode = mode;
    this.emit('interaction-mode-change', { mode });
  }
  private changedAspects(scope = ['zoom']): string[] {
    const changed: Record<string, boolean> = {
      zoom: this.zoomer.enabled && this.zoomer.changed,
      orientation: this.orientation !== this.startOrientation,
      table: this.showDataTable !== this.startTable,
      series: this.hiddenSeries.length > 0,
      selection: this.selectedKeys.length > 0,
    };
    return scope.filter((aspect) => changed[aspect]);
  }
  /** True when `resetView` with this scope would change something. */
  viewChanged(scope?: string[]): boolean {
    return this.changedAspects(scope).length > 0;
  }
  /** Restores the aspects in scope: zoom, orientation, table, series, selection. */
  resetView(scope?: string[]): string[] {
    const aspects = this.changedAspects(scope);
    if (aspects.includes('zoom')) this.resetZoom();
    if (aspects.includes('orientation'))
      this.setOrientation(this.startOrientation!);
    if (aspects.includes('table')) this.toggleDataTable(this.startTable);
    if (aspects.includes('series')) this.showAllSeries();
    if (aspects.includes('selection')) this.clearSelection();
    this.emit('view-reset', { aspects });
    return aspects;
  }
  async toggleFullscreen(): Promise<boolean> {
    const options = typeof this.toolbar === 'object' ? this.toolbar : {};
    const active =
      document.fullscreenElement === this ||
      this.hasAttribute('data-fullscreen');
    if (active) {
      if (document.fullscreenElement === this) await document.exitFullscreen();
      this.removeAttribute('data-fullscreen');
    } else {
      try {
        await this.requestFullscreen();
        this.setAttribute('data-fullscreen', 'native');
        this.addEventListener(
          'fullscreenchange',
          () => {
            if (document.fullscreenElement === this) return;
            this.removeAttribute('data-fullscreen');
            this.requestUpdate();
            this.emit('fullscreen-change', { active: false });
          },
          { once: true },
        );
      } catch {
        if (options.fullscreen?.fallback === 'none') return false;
        this.setAttribute('data-fullscreen', 'overlay');
      }
    }
    this.requestUpdate();
    this.emit('fullscreen-change', { active: !active });
    return !active;
  }
  setToolState(id: string, state: WarBarChartToolState): void {
    this.toolState = {
      ...this.toolState,
      [id]: { ...this.toolState[id], ...state },
    };
  }
  getToolState(id: string): WarBarChartToolState {
    return { ...this.toolState[id] };
  }
  /** Disabled and pressed tools, for a toolbar of your own. */
  getToolbarState() {
    return this.tools?.state() ?? {};
  }
  /** Runs a tool as the toolbar would, with its cancellable events. */
  async runTool(id: string): Promise<boolean> {
    await this.featuresReady;
    return this.tools?.run(id) ?? false;
  }
  describeBar(id: string): WarBarChartMenuTarget | undefined {
    const shape = this.shapes.find((s) => s.id === id);
    return (
      shape && {
        type: 'bar',
        category: this.rawCategory(shape.category),
        series: this.seriesLabel(shape.series),
        value: shape.value,
      }
    );
  }

  private renderExportTools() {
    const items = this.exportOptions?.toolbar;
    if (!items?.length) return nothing;
    return html`<div class="tools export">
      ${items.map((item) =>
        typeof item === 'string'
          ? html`<button
              type="button"
              data-export=${item}
              @click=${() => this.exportChart(item)}
            >
              ${this.text(item)}
            </button>`
          : html`<button type="button" @click=${item.run}>
              ${item.label}
            </button>`,
      )}
    </div>`;
  }

  /** Category zoom and pan options. */
  declare zoom: WarBarChartZoom | undefined;
  /** Visible window of categories. */
  declare viewport: WarBarChartViewport | undefined;
  /** Drill-down options for hierarchical data. */
  declare drilldown: WarBarChartDrilldown | undefined;
  declare notice: string;
  private allRows: WarBarChartRow[] = [];

  private readonly zoomer = new ZoomController(this.zoomHost());
  private readonly driller = new DrillController(this.drillHost());

  private zoomHost() {
    const chart = () => this;
    return {
      get zoom() {
        return chart().zoomOptions;
      },
      get viewport() {
        return chart().viewport;
      },
      set viewport(view) {
        chart().zoomJump = true;
        chart().viewport = view;
      },
      get total() {
        return chart().allRows.length;
      },
      get horizontalBars() {
        return chart().direct === 'horizontal';
      },
      get mirrored() {
        return chart().mirrored;
      },
      get reversed() {
        return Boolean(chart().categoryAxis?.reverse);
      },
      announce: (key: string) => this.announce(key),
      emit: (name: string, detail: unknown) => this.emit(name, detail),
      requestUpdate: () => this.requestUpdate(),
    };
  }

  private drillHost() {
    const chart = () => this;
    return {
      get drilldown() {
        return chart().drilldown;
      },
      get categoryKey() {
        return chart().categoryKey;
      },
      get valueKey() {
        return chart().valueKey;
      },
      get rootData() {
        return chart().data;
      },
      emit: (
        name: string,
        detail: unknown,
        options?: { cancelable: boolean },
      ) => this.emit(name, detail, options),
      announce: (key: string, values?: Record<string, unknown>) =>
        this.announce(key, values),
      captureState: () => {
        const keys = this.drilldown?.preserveKeys ?? [
          'selection',
          'legend',
          'sort',
          'zoom',
        ];
        const all: Record<string, unknown> = {
          selection: [...this.selectedKeys],
          legend: [...this.hiddenSeries],
          sort: this.sort,
          zoom: this.zoomer.enabled ? { ...this.zoomer.view } : undefined,
        };
        return Object.fromEntries(keys.map((k) => [k, all[k]]));
      },
      restoreState: (state: Record<string, unknown>) => {
        this.selectedKeys = (state.selection as string[] | undefined) ?? [];
        this.hiddenSeries = (state.legend as string[] | undefined) ?? [];
        this.sort = state.sort as WarBarChartSort | undefined;
        this.pendingView = state.zoom as WarBarChartViewport | undefined;
      },
      changed: () => {
        this.viewport = this.pendingView;
        this.pendingView = undefined;
        this.hovered = undefined;
        this.active = '';
        this.requestUpdate();
      },
    };
  }

  /** Locale from the property, else the closest `lang`. */
  private get tongue(): string {
    return this.locale || this.closest('[lang]')?.getAttribute('lang') || '';
  }

  /** True when the reading direction is right to left. */
  get inlineReversed(): boolean {
    return this.mirrored;
  }

  private get mirrored(): boolean {
    if (this.textDirection === 'auto')
      return this.tongue ? isRtl(this.tongue) : this.direction === 'rtl';
    return (this.textDirection ?? this.direction) === 'rtl';
  }

  /** Text of a built-in string. */
  private text(key: string, values: Record<string, unknown> = {}): string {
    // `messages['export.<key>']` overrides the export strings.
    const scoped = this.messages?.[`export.${key}`];
    const overrides =
      scoped === undefined
        ? this.messages
        : { ...this.messages, [key]: scoped };
    this.checkCatalog(key);
    const text = translate(key, values, this.tongue, this.catalogs, overrides);
    return this.pseudoLocale ? pseudo(text) : text;
  }

  private missingKeys = new Set<string>();
  /** A locale without a message falls back to English; this says so once per key. */
  private checkCatalog(key: string): void {
    const locale = this.tongue;
    const language = locale.split('-')[0]!;
    if (!locale || language === 'en' || language === 'es') return;
    const tag = `${locale}:${key}`;
    const catalog = this.catalogs?.[locale] ?? this.catalogs?.[language];
    if (this.missingKeys.has(tag) || catalog?.[key] !== undefined) return;
    if (
      this.messages?.[key] !== undefined ||
      this.messages?.[`export.${key}`] !== undefined
    )
      return;
    this.missingKeys.add(tag);
    this.emit('message-missing', { key, locale });
  }

  private announce(key: string, values?: Record<string, unknown>): void {
    this.notice = this.text(key, values);
  }

  /** Visible window of categories. */
  getViewport(): WarBarChartViewport {
    return this.zoomer.view;
  }
  setViewport(view: WarBarChartViewport): void {
    this.zoomer.set(view);
  }
  /** Factor above 1 zooms out, below 1 zooms in. */
  zoomBy(factor: number): void {
    this.zoomer.by(factor);
  }
  panBy(categories: number): void {
    this.zoomer.pan(categories);
  }
  resetZoom(): void {
    this.zoomer.reset();
  }
  zoomBack(): void {
    this.zoomer.back();
  }
  zoomForward(): void {
    this.zoomer.forward();
  }

  /** Opens the children of a category on screen. */
  drillDown(category: string): Promise<boolean> {
    const row = this.allRows.find((r) => r.category === category);
    return row ? this.driller.down(row.datum) : Promise.resolve(false);
  }
  async drillUp(): Promise<boolean> {
    const moved = this.driller.to(this.driller.depth - 1);
    await this.updateComplete;
    return moved;
  }
  drillTo(depth: number): boolean {
    return this.driller.to(depth);
  }
  /** Category names from the root, serialisable for deep links. */
  getDrillPath(): string[] {
    return this.driller.path.map((level) => level.name);
  }
  setDrillPath(names: string[]): Promise<void> {
    return this.driller.open(names);
  }
  clearDrillCache(): void {
    this.driller.invalidate();
  }

  /** `zoom`, or a scrolling window when bands would get too narrow. */
  private get zoomOptions(): WarBarChartZoom | undefined {
    const narrowest = this.categoryAxis?.minBandWidth;
    const mode = this.interactionMode;
    const items =
      typeof this.toolbar === 'object' ? this.toolbar.items : undefined;
    const tooled =
      this.toolbar &&
      (items ?? ['zoomIn']).some((item) =>
        /^(zoom|pan)/.test(typeof item === 'string' ? item : item.id),
      );
    if (this.zoom || tooled || mode)
      return {
        enabled: true,
        ...this.zoom,
        ...(mode && { drag: mode === 'pan' ? 'pan' : 'brush' }),
      };
    if (!narrowest) return this.zoom;
    const length =
      this.direct === 'horizontal'
        ? this.boxHeight - 40
        : (this.width || this.measured || 600) - 48;
    const fit = Math.max(1, Math.floor(length / narrowest));
    return fit < this.allRows.length
      ? {
          enabled: true,
          visibleCategories: fit,
          scrollbar: true,
          drag: 'pan',
          autoFitValue: false,
        }
      : undefined;
  }

  /** Scrolls a `minBandWidth` or zoomed axis so a category is centred. */
  scrollCategoryIntoView(category: string): boolean {
    const index = this.allRows.findIndex((r) => r.category === category);
    if (index < 0) return false;
    const { start, end } = this.zoomer.view;
    const size = end - start;
    const from = Math.max(
      0,
      Math.min(this.allRows.length - size, index - Math.floor(size / 2)),
    );
    this.zoomer.set({ start: from, end: from + size });
    return true;
  }

  private labelEvent(type: 'click' | 'hover' | 'focus', index: number): void {
    if (type === 'focus') this.focusedLabel = index;
    if (type !== 'click') this.hoveredLabel = index;
    if (this.categoryAxis?.interactive)
      this.emit(`category-${type}`, {
        category: this.rawCategory(index),
        index,
      });
  }

  private labelKey(index: number, event: KeyboardEvent): void {
    if (this.editing?.reorderable)
      return this.editor.labelKey(this.rawCategory(index), event);
    if (!this.categoryAxis?.interactive) return;
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ];
    let next = index + (move ?? 0);
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = this.rows.length - 1;
    else if (event.key === 'Enter' || event.key === ' ') {
      this.labelEvent('click', index);
    } else if (!move) return;
    event.preventDefault();
    event.stopPropagation();
    next = Math.max(0, Math.min(this.rows.length - 1, next));
    this.focusedLabel = next;
    this.renderRoot
      .querySelector<SVGElement>(`.category-tick[data-index="${next}"]`)
      ?.focus();
  }

  /** Folds or opens a group of `categoryAxis.levels`. */
  toggleGroup(path: string): void {
    const collapsed = !this.collapsedGroups.includes(path);
    this.collapsedGroups = collapsed
      ? [...this.collapsedGroups, path]
      : this.collapsedGroups.filter((p) => p !== path);
    this.emit('group-toggle', { path, collapsed });
  }

  /** A break over the largest gap of the data, when that gap is over half of the domain. */
  suggestAxisBreak(): { from: number; to: number } | undefined {
    return suggestBreak(this.shapes.map((shape) => shape.value));
  }

  private layoutRun = 0;
  /**
   * Switches the layout. Bars move from where they are now to their new
   * place; calling again mid-transition starts from the current geometry.
   * `layout-change` fires once at the end with the old and new layout.
   */
  async setLayout(next: WarBarChart['layout']): Promise<void> {
    const run = ++this.layoutRun;
    const previous = this.layout;
    const first = new Map<string, DOMRect>();
    for (const bar of this.shadowRoot?.querySelectorAll('path.bar') ?? [])
      first.set(bar.getAttribute('data-id') ?? '', bar.getBoundingClientRect());
    this.layout = next;
    await this.updateComplete;
    const anim =
      this.animation === false ? 0 : (this.animation?.duration ?? 400);
    const still =
      !anim ||
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const animations: Animation[] = [];
    if (!still)
      for (const bar of this.shadowRoot?.querySelectorAll('path.bar') ?? []) {
        const from = first.get(bar.getAttribute('data-id') ?? '');
        const to = bar.getBoundingClientRect();
        if (!from || !to.width || !to.height) continue;
        const dx = from.left - to.left;
        const dy = from.top - to.top;
        const sx = from.width / to.width;
        const sy = from.height / to.height;
        const played = this.motion.play(
          bar,
          [
            {
              transformOrigin: 'top left',
              transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
            },
            { transformOrigin: 'top left', transform: 'none' },
          ],
          {
            duration: anim,
            easing: this.animation ? this.animation.easing : undefined,
          },
        );
        if (played) animations.push(played);
      }
    await Promise.allSettled(animations.map((a) => a.finished));
    if (run === this.layoutRun && previous !== next)
      this.emit('layout-change', { previous, next });
  }

  /** Sets one option by name, as `el[name] = value`, ignoring unknown names. */
  setOption(name: string, value: unknown): boolean {
    if (!Object.hasOwn(WarBarChart.properties, name)) return false;
    (this as unknown as Record<string, unknown>)[name] = value;
    return true;
  }

  private switchedOrientation(previous: string | undefined): void {
    this.emit('orientation-change', {
      previous: previous ?? 'vertical',
      next: this.orientation ?? 'vertical',
    });
    const motion =
      this.animation === false ? 0 : (this.animation?.duration ?? 400);
    if (
      !motion ||
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return;
    for (const bar of this.shadowRoot?.querySelectorAll('.bar') ?? [])
      this.motion.play(bar, [{ opacity: 0.2 }, { opacity: 1 }], {
        duration: motion,
      });
  }

  /** Plain-language description of the value axis: scale, domain, unit and reversal. */
  describeValueAxis(): string {
    const axis = this.valueAxis ?? {};
    if (axis.ariaDescription) return axis.ariaDescription;
    const type = axis.type ?? 'linear';
    const kind =
      type === 'log'
        ? 'logarithmic base 10'
        : type === 'linear'
          ? 'linear'
          : type;
    const say = axis.ariaTickFormatter ?? ((v: number) => this.format(v));
    const [min, max] = this.domainNow;
    const unit = axis.title ? ` ${axis.title}` : '';
    const parts = [`Value axis, ${kind}, ${say(min)} to ${say(max)}${unit}.`];
    for (const b of axis.breaks ?? [])
      parts.push(`Scale break ${say(b.from)} to ${say(b.to)}.`);
    if (axis.reverse) parts.push('Reversed.');
    return parts.join(' ');
  }

  private axisSummary(): string {
    if (!this.rows.length) return '';
    const title = this.categoryAxis?.title;
    const levels = this.categoryAxis?.levels
      ?.map((level) => String(level.field))
      .join(', ');
    return `${title ? `${title}: ` : ''}${this.rows.length} categories, from ${this.categoryText(0)} to ${this.categoryText(this.rows.length - 1)}.${levels ? ` Grouped by ${levels}.` : ''}`;
  }

  private get level() {
    return this.driller.depth
      ? this.drilldown?.levels?.[this.driller.depth - 1]
      : undefined;
  }

  private renderZoomButtons() {
    if (!this.zoomer.enabled || !this.zoom?.buttons) return nothing;
    const button = (key: string, symbol: string, run: () => void) =>
      html`<button
        type="button"
        data-zoom=${key}
        aria-label=${this.text(key)}
        title=${this.text(key)}
        @click=${run}
      >
        ${symbol}
      </button>`;
    return html`<div class="tools">
      ${button('zoomIn', '+', () => this.zoomBy(0.8))}
      ${button('zoomOut', '−', () => this.zoomBy(1.25))}
      ${button('previous', '‹', () => this.zoomBack())}
      ${button('next', '›', () => this.zoomForward())}
      ${this.zoomer.changed ? button('reset', '⟲', () => this.resetZoom()) : nothing}
    </div>`;
  }

  constructor() {
    super();
    this.notice = '';
    this.toolState = {};
    this.unstyled = false;
    this.pseudoLocale = false;
    this.data = [];
    this.series = [];
    this.categoryKey = 'category';
    this.selectionMode = 'none';
    this.selectedKeys = [];
    this.tableToggle = false;
    this.collapsedGroups = [];
    this.focusedLabel = 0;
    this.palette = 'default';
    this.hiddenSeries = [];
    this.pinned = false;
    this.legendPage = 0;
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
    this.valueKey = 'value';
    this.orientation = 'vertical';
    this.height = 300;
    this.barRatio = 0.8;
    this.stacked = false;
    this.tickCount = 5;
    this.numberFormat = 'decimal';
    this.currency = 'USD';
    this.grid = false;
    this.showValues = false;
    this.legend = false;
    this.tooltipMode = 'item';
    this.noAnimation = false;
    this.label = 'Bar chart';
    this.description = '';
    this.measured = 0;
    this.active = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.live.attach();
    joinLinks(this);
    this.watchRatio();
    if (typeof ResizeObserver === 'undefined') return;
    this.observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry?.contentRect.width ?? 0);
      if (width === this.measured) return;
      const commit = () => {
        this.measured = width;
        this.emit('resize', { width });
      };
      if (this.adapt && this.measured) this.adapt.resize(width, commit);
      else commit();
    });
    this.observer.observe(this);
  }

  override disconnectedCallback(): void {
    this.portalHost?.remove();
    this.portalHost = undefined;
    this.ratioQuery?.removeEventListener('change', this.ratioWatch);
    this.observer?.disconnect();
    this.live.detach();
    leaveLinks(this);
    this.store?.stop();
    this.tools?.destroy();
    this.look?.destroy();
    this.access?.destroy();
    this.adapt?.destroy();
    clearTimeout(this.timer);
    this.perf.stop();
    super.disconnectedCallback();
  }

  /** Hides the series with this label. */
  hideSeries(label: string): void {
    this.setVisible(label, false);
  }

  /** Shows the series with this label. */
  showSeries(label: string): void {
    this.setVisible(label, true);
  }

  /** Shows every series again. */
  showAllSeries(): void {
    this.seriesList.forEach((_, i) =>
      this.setVisible(this.seriesLabel(i), true),
    );
  }

  /** Entries of the legend, for a legend of your own. */
  getLegendItems(): WarBarChartLegendItem[] {
    return this.seriesList.map((item, i) => ({
      label: this.seriesLabel(i),
      color: this.seriesColor(i),
      visible: !this.isHidden(i),
      highlighted: this.highlighted === i,
      group: item.legendGroup,
    }));
  }
  toggleSeries(label: string, visible?: boolean): void {
    this.setVisible(label, visible ?? this.hiddenSeries.includes(label));
  }
  highlightSeries(label: string | undefined): void {
    const at = this.seriesList.findIndex(
      (_, i) => this.seriesLabel(i) === label,
    );
    this.highlighted = at < 0 ? undefined : at;
  }
  /** Shows only this series. */
  isolateSeries(label: string): void {
    this.seriesList.forEach((_, i) =>
      this.setVisible(this.seriesLabel(i), this.seriesLabel(i) === label),
    );
  }

  /** Applies what another chart of the same `linkGroup` did. */
  receiveLink(kind: 'hover' | 'selection' | 'hidden', value: unknown): void {
    if (kind === 'selection') this.selectedKeys = value as string[];
    else if (kind === 'hidden') this.hiddenSeries = value as string[];
    else {
      const hit = value as
        { category: string; index: number } | string | undefined;
      const category = typeof hit === 'object' ? hit.category : hit;
      const found =
        this.sync?.match === 'index' && typeof hit === 'object'
          ? this.shapes.find((s) => s.category === hit.index)
          : this.shapes.find((s) => this.rawCategory(s.category) === category);
      if (this.sync)
        this.emit('sync-hover', {
          category: found ? this.rawCategory(found.category) : undefined,
          index: found?.category,
        });
      if (this.sync?.showTooltips !== false || !this.sync)
        this.hovered = found?.id;
    }
  }

  private setVisible(label: string, visible: boolean): void {
    if (this.hiddenSeries.includes(label) !== visible) return;
    this.hiddenSeries = visible
      ? this.hiddenSeries.filter((name) => name !== label)
      : [...this.hiddenSeries, label];
    this.hovered = undefined;
    this.emit('series-visibility', { series: label, visible });
    shareLink(this, 'hidden', this.hiddenSeries);
    if (this.legendOptions.announce)
      this.notice = `${label} ${visible ? 'shown' : 'hidden'}, ${
        this.seriesList.length - this.hiddenSeries.length
      } of ${this.seriesList.length} series visible`;
  }

  private isHidden(index: number): boolean {
    return this.hiddenSeries.includes(this.seriesLabel(index));
  }

  private get legendOptions(): WarBarChartLegend {
    if (typeof this.legend !== 'object') return {};
    const options = responsiveLegend(
      this.legend,
      this.width || this.measured || 600,
    );
    return options.position
      ? {
          ...options,
          position: physicalSide(options.position, this.mirrored),
        }
      : options;
  }

  private selectLegend(index: number): void {
    const options = this.legendOptions;
    const label = this.seriesLabel(index);
    const next = this.isHidden(index)
      ? this.hiddenSeries.filter((name) => name !== label)
      : [...this.hiddenSeries, label];
    if (
      !this.emit(
        'legend-click',
        { series: label, hidden: next },
        { cancelable: true },
      ) ||
      options.controlled
    )
      return;
    const others = this.seriesList
      .map((_, i) => this.seriesLabel(i))
      .filter((name) => name !== label);
    if (options.clickMode === 'isolate') {
      const isolated =
        !this.isHidden(index) &&
        others.every((name) => this.hiddenSeries.includes(name));
      this.showSeries(label);
      others.forEach((name) => this.setVisible(name, isolated));
      return;
    }
    const last = others.every((name) => this.hiddenSeries.includes(name));
    if (this.isHidden(index)) this.showSeries(label);
    else if (!last || options.preventHideAll === false) this.hideSeries(label);
  }

  /** Adds bars, by `category|series` key, to the selection. */
  select(keys: string | string[]): void {
    const added = [keys].flat();
    this.setSelection(
      this.selectionMode === 'single'
        ? added.slice(-1)
        : [...new Set([...this.selectedKeys, ...added])],
    );
  }

  /** Removes bars from the selection. */
  deselect(keys: string | string[]): void {
    const gone = [keys].flat();
    this.setSelection(this.selectedKeys.filter((k) => !gone.includes(k)));
  }

  /** Empties the selection. */
  clearSelection(): void {
    this.setSelection([]);
  }

  private setSelection(keys: string[]): void {
    const options = this.interaction;
    const next = constrainSelection(keys, this.selectedKeys, {
      isSelectable:
        options?.isSelectable &&
        ((key) => {
          const shape = this.shapeOf(key);
          return !shape || options.isSelectable!(shape.datum, key);
        }),
      maxSelection: options?.maxSelection,
      onLimit: options?.onLimit,
      beforeChange: options?.beforeSelectionChange,
    });
    if (!next || next.join('\n') === this.selectedKeys.join('\n')) return;
    if (!options?.controlledSelection) this.selectedKeys = next;
    this.emit('selection-change', { keys: next });
    shareLink(this, 'selection', next);
    if (options?.crossFilter) {
      const values = [...new Set(next.map((key) => key.split('|')[0]!))];
      this.emit(
        'cross-filter',
        values.length
          ? {
              field: options.crossFilter.field ?? String(this.categoryKey),
              values,
            }
          : null,
      );
    }
  }

  private shapeOf(key: string): BarShape | undefined {
    return this.shapes.find((s) => this.keyOf(s) === key);
  }

  private keyOf(shape: BarShape): string {
    return `${this.rawCategory(shape.category)}|${this.seriesLabel(shape.series)}`;
  }

  /** Lights bars up, as hovering them would. */
  highlight(keys: string | string[]): void {
    this.highlightedKeys = [keys].flat();
    this.emit('highlight-change', {
      keys: this.highlightedKeys,
      source: 'external',
    });
  }
  clearHighlight(): void {
    this.highlightedKeys = undefined;
    this.emit('highlight-change', { keys: [], source: 'external' });
  }

  /** Opens the tooltip of a bar. */
  showTooltip(category: string, series?: string): boolean {
    const shape = this.shapes.find(
      (s) =>
        this.rawCategory(s.category) === category &&
        (series === undefined || this.seriesLabel(s.series) === series),
    );
    this.hovered = shape?.id;
    return Boolean(shape);
  }
  hideTooltip(): void {
    this.pinned = false;
    this.hovered = undefined;
  }
  getTooltipState(): { visible: boolean; key?: string; pinned: boolean } {
    const shape = this.shapes.find((s) => s.id === this.hovered);
    return {
      visible: Boolean(shape) && this.tooltipMode !== 'none',
      key: shape && this.keyOf(shape),
      pinned: this.pinned,
    };
  }

  /** Pointer hover, honouring the show and hide delays. */
  private point(id: string | undefined): void {
    if (this.hover?.enabled === false && this.tooltipMode === 'none') return;
    clearTimeout(this.timer);
    const delay = id
      ? this.hovered
        ? 0
        : (this.tooltipOptions?.showDelay ?? 0)
      : (this.tooltipOptions?.hideDelay ?? 0);
    const apply = () => {
      this.hovered = id;
      const shape = this.shapes.find((s) => s.id === id);
      shareLink(
        this,
        'hover',
        shape && this.sync
          ? {
              category: this.rawCategory(shape.category),
              index: shape.category,
            }
          : shape && this.rawCategory(shape.category),
      );
    };
    if (delay) this.timer = setTimeout(apply, delay);
    else apply();
  }

  private barEvent(shape: BarShape): WarBarChartBarEvent {
    const category = this.rawCategory(shape.category);
    const series = this.seriesLabel(shape.series);
    return {
      key: `${category}|${series}`,
      category,
      series,
      value: shape.value,
      datum: shape.datum,
      formattedValue: this.format(shape.value),
      pointerType: this.lastPointer,
      ...(this.isStacked
        ? { stack: this.segment(shape) }
        : { groupIndex: shape.series }),
    };
  }

  private segment(shape: BarShape) {
    const name = (s: BarShape) => this.seriesList[s.series]?.stack ?? '';
    const stack = this.shapes.filter(
      (s) =>
        s.category === shape.category &&
        name(s) === name(shape) &&
        s.value < 0 === shape.value < 0,
    );
    const total = stack.reduce((sum, s) => sum + s.value, 0);
    const start =
      this.baseline +
      stack
        .slice(
          0,
          stack.findIndex((s) => s.id === shape.id),
        )
        .reduce((sum, s) => sum + s.value, 0);
    return {
      start,
      end: start + shape.value,
      total,
      percent: total ? (shape.value / total) * 100 : 0,
    };
  }

  private segmentOf(shape: BarShape) {
    const item = this.seriesList[shape.series];
    return {
      key:
        typeof item?.key === 'string'
          ? item.key
          : this.seriesLabel(shape.series),
      label: this.seriesLabel(shape.series),
      index: shape.series,
    };
  }

  private clickBar(shape: BarShape, event: Event): void {
    if (this.zoomer.dragged) return;
    const detail = this.barEvent(shape);
    if (!this.emit('bar-click', detail, { cancelable: true })) return;
    this.notes.clickBar(detail.category, detail.series, detail.value);
    if (this.driller.enabled && this.drilldown?.trigger !== 'dblclick')
      void this.driller.down(shape.datum, this.segmentOf(shape));
    if (this.selectionMode === 'none') return;
    const { ctrlKey, metaKey, shiftKey } = event as MouseEvent;
    if (
      shiftKey &&
      this.interaction?.rangeSelect &&
      this.selectionMode === 'multiple'
    ) {
      const from = this.rows.findIndex((r) => r.category === this.anchor);
      if (from >= 0) {
        const [low, high] = [from, shape.category].sort((a, b) => a - b);
        const range = this.shapes
          .filter((s) => s.category >= low! && s.category <= high!)
          .map((s) => this.keyOf(s));
        this.setSelection(
          ctrlKey || metaKey
            ? [...new Set([...this.selectedKeys, ...range])]
            : range,
        );
        return;
      }
    }
    const picker = modeFor(modeNames(this.interaction?.mode).selection);
    if (picker) {
      const keys = runMode(
        picker,
        {
          pointer: {
            x: shape.x + shape.width / 2,
            y: shape.y + shape.height / 2,
          },
          source: 'pointer',
          intersect: this.interaction?.intersect === true,
          horizontal: this.direct === 'horizontal',
          plot: this.plotBox,
          shapes: this.shapes.map((s) => ({
            key: this.keyOf(s),
            category: s.category,
            series: s.series,
            value: s.value,
            x: s.x,
            y: s.y,
            width: s.width,
            height: s.height,
          })),
        },
        (value) =>
          this.modeWarning(
            String(modeNames(this.interaction?.mode).selection),
            `returned ${typeof value === 'string' || typeof value === 'number' ? String(value) : 'an invalid value'}`,
          ),
      );
      if (keys.length) {
        this.setSelection(keys);
        return;
      }
    }
    this.anchor = detail.category;
    if (this.selectedKeys.includes(detail.key)) this.deselect(detail.key);
    else if (
      this.selectionMode === 'multiple' &&
      !ctrlKey &&
      !metaKey &&
      !shiftKey
    )
      this.setSelection([detail.key]);
    else this.select(detail.key);
  }

  private isDim(shape: BarShape, hovered: BarShape | undefined): boolean {
    const matched = this.interaction?.externalFilter;
    if (
      matched &&
      !matched.categories.includes(this.rawCategory(shape.category))
    )
      return true;
    const lit = this.highlightedKeys;
    if (lit?.length)
      return !(
        lit.includes(this.keyOf(shape)) ||
        lit.includes(this.rawCategory(shape.category))
      );
    if (this.hover?.enabled === false) hovered = undefined;
    if (
      this.highlighted !== undefined &&
      this.legendOptions.highlightOnHover !== false
    )
      return this.highlighted !== shape.series;
    if (hovered && this.hover?.dimOthers !== false) {
      const scope =
        this.hover?.scope ??
        (this.tooltipMode === 'shared' ? 'category' : 'bar');
      if (scope === 'category') return hovered.category !== shape.category;
      if (scope === 'series') return hovered.series !== shape.series;
      return hovered.id !== shape.id;
    }
    return (
      this.selectedKeys.length > 0 &&
      !this.selectedKeys.includes(this.barEvent(shape).key)
    );
  }

  /** Issues found by typed categories and schema validation in the last pass. */
  getDataIssues(): DataIssue[] {
    return this.dataIssues.map((i) => ({ ...i }));
  }

  /** Rows after filtering, grouping, sorting and normalising. */
  getProcessedData(): WarBarChartRow[];
  /** Records after the transform step `stage` (0 is the raw input). */
  getProcessedData(options: { stage: number }): Record<string, unknown>[];
  getProcessedData(options?: { stage: number }) {
    if (options) {
      this.process();
      const stages = this.transformed?.stages ?? [];
      return stages[Math.min(options.stage, stages.length - 1)] ?? [];
    }
    return this.process().rows;
  }

  private process() {
    let data = this.perf.prepare(this.driller.data);
    const cap = this.limits?.maxDataPoints;
    this.inputRows = Array.isArray(data) ? data.length : 0;
    // Hostile input is cut before the pipeline reads it.
    if (cap !== undefined && Array.isArray(data) && data.length > cap)
      data = data.slice(0, Math.max(0, cap));
    this.transformed = undefined;
    if (this.transforms?.length && Array.isArray(data)) {
      this.transformed = runTransforms(
        data as Record<string, unknown>[],
        this.transforms,
      );
      data = this.transformed.data;
      const failure = this.transformed.error;
      const key = failure
        ? `${failure.stage}:${failure.type}:${failure.message}`
        : '';
      if (key !== this.transformError) {
        this.transformError = key;
        if (failure) this.emit('transform-error', failure);
      }
    }
    if (
      Array.isArray(data) &&
      (this.valueAxis?.type === 'time' || this.valueAxis?.type === 'duration')
    ) {
      const fields = this.timedSeries().flatMap((item) =>
        [item.key, item.lowKey].filter(
          (k): k is string => typeof k === 'string',
        ),
      );
      const keys = fields.length ? fields : [String(this.valueKey)];
      data = (data as Record<string, unknown>[]).map((record) => ({
        ...record,
        ...Object.fromEntries(keys.map((key) => [key, toMs(record[key])])),
      }));
    }
    if (
      this.thinning &&
      Array.isArray(data) &&
      (this.series?.length ?? 0) < 2
    ) {
      const px = this.measured || this.width || 600;
      const min =
        typeof this.thinning === 'object' ? (this.thinning.minBarPx ?? 1) : 1;
      data = thinRecords(
        data as Record<string, unknown>[],
        String(this.categoryKey),
        String(this.valueKey),
        px,
        min,
        this.thinningStrategy,
      );
    }
    this.dataIssues = [];
    if (Array.isArray(data)) {
      const field = String(this.level?.categoryKey ?? this.categoryKey);
      const typed = typeCategories(
        data as Record<string, unknown>[],
        field,
        this,
      );
      data = typed.data;
      this.dataIssues.push(...typed.issues);
      if (this.validation && this.validation !== 'off')
        this.dataIssues.push(
          ...validateRows(data as Record<string, unknown>[], this.schema),
        );
      if (this.validation === 'strict' && this.dataIssues.length) data = [];
    }
    const issuesKey = JSON.stringify(this.dataIssues);
    if (issuesKey !== this.issuesKey) {
      this.issuesKey = issuesKey;
      if (this.dataIssues.length)
        this.emit('data-warning', { issues: this.dataIssues });
    }
    return processData({
      data,
      categoryKey: this.level?.categoryKey ?? this.categoryKey,
      valueKey: this.level?.valueKey ?? this.valueKey,
      series: this.timedSeries(),
      seriesField: this.seriesField,
      valueFields: this.valueFields,
      categories: this.categories,
      categoryOrder: this.categoryOrder,
      filter: this.filter,
      aggregate: this.aggregate,
      nullPolicy: this.fillMissing === 'zero' ? 'zero' : this.nullPolicy,
      invalidValueMode: this.invalidValueMode,
      coerce: this.coerce,
      sort: this.sort,
      topN: this.fitTopN() ?? this.topN,
      normalize: this.shareMode,
    });
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (!this.hasUpdated) {
      this.startOrientation = this.orientation;
      this.startTable = this.showDataTable;
    }
    if (
      this.hasUpdated &&
      this.animation &&
      this.animation.interrupt === 'snap'
    )
      this.finishAnimations();
    if (changed.has('barRadius') && !this.cornerRadius && this.barRadius)
      this.cornerRadius = this.barRadius;
    this.checkWarnings();
    this.renderStart = globalThis.performance?.now() ?? 0;
    this.loadFeatures();
    if (changed.has('remote')) this.fetcher.configure(this.remote);
    this.look?.apply();
    if (changed.has('stateOptions')) void this.store?.optionsChanged();
    this.perf.start();
    this.editor.seed();
    if (changed.has('data') || changed.has('series')) this.hovered = undefined;
    if (changed.has('data') && this.driller.depth) this.driller.refresh();
    const processed = this.process();
    const { warnings, diagnostics } = processed;
    let { rows, series } = processed;
    this.limitHits = [];
    if (this.limits) {
      const limited = applyLimits(rows, series.length, this.limits);
      rows = limited.rows;
      series = series.slice(0, limited.series);
      this.limitHits = limited.hits;
      const cap = this.limits.maxDataPoints;
      if (cap !== undefined && this.inputRows > cap)
        this.limitHits.unshift({
          limit: 'maxDataPoints',
          max: cap,
          actual: this.inputRows,
        });
    }
    if (this.localeSort) {
      const collator = new Intl.Collator(this.tongue || undefined, {
        numeric: true,
      });
      const sign = this.localeSort === 'desc' ? -1 : 1;
      rows.sort((a, b) => sign * collator.compare(a.category, b.category));
    }
    const filtered = this.interaction?.externalFilter;
    if (filtered?.mode === 'hide')
      rows.splice(
        0,
        rows.length,
        ...rows.filter((r) => filtered.categories.includes(r.category)),
      );
    const levels = this.categoryAxis?.levels;
    this.allRows = levels
      ? collapseRows(rows, levels, this.collapsedGroups)
      : rows;
    const { start, end } = this.zoomer.view;
    this.rows = this.zoomer.enabled
      ? this.allRows.slice(Math.floor(start), Math.ceil(end))
      : this.allRows;
    const merged = aggregateRows(
      this.rows,
      this.measured || this.width || 600,
      this.aggregation,
    );
    this.rows = merged.rows;
    const stateKey = `${merged.aggregated}|${merged.size}|${merged.method}`;
    if (stateKey !== this.aggregation_state) {
      const first = this.aggregation_state === '';
      this.aggregation_state = stateKey;
      if (!first || merged.aggregated)
        this.emit('aggregation-change', {
          aggregated: merged.aggregated,
          bucketSize: merged.size,
          method: merged.method,
          rows: merged.rows.length,
        });
    }
    this.items = series;
    this.warnings = warnings;
    this.diagnostics = diagnostics;
    // A `hiddenSeries` set together with `series` wins over `visible: false`.
    if (
      changed.has('series') &&
      !(changed.has('hiddenSeries') && this.hiddenSeries.length)
    )
      this.hiddenSeries = series.flatMap((item, i) =>
        (item as { visible?: boolean }).visible === false
          ? [this.seriesLabel(i)]
          : [],
      );
  }

  /** Moves the tooltip under the bar top when it does not fit above it. */
  protected override updated(changed: PropertyValues): void {
    const before = changed.get('orientation') as string | undefined;
    if (
      changed.has('orientation') &&
      this.hasUpdated &&
      before !== this.orientation &&
      this.dataset.renderState
    )
      this.switchedOrientation(before);
    this.store?.check();
    this.checkMorph();
    this.access?.rendered();
    this.toggleAttribute('data-sparkline', Boolean(this.sparkline));
    this.toggleAttribute(
      'data-touch-scrub',
      this.touchConfigured && this.gesture.blocksScroll,
    );
    this.runPlugins();
    this.markTestIds();
    this.dataset.renderState = 'complete';
    const duration = (globalThis.performance?.now() ?? 0) - this.renderStart;
    this.emit('render-complete', { bars: this.shapes.length, duration });
    this.onRenderComplete?.({ duration, elements: this.shapes.length });
    this.adapt?.rendered();
    const bar = typeof this.toolbar === 'object' ? this.toolbar : undefined;
    if (this.toolbar && bar?.position === 'bottom')
      this.dataset.toolbar = 'bottom';
    else delete this.dataset.toolbar;
    if (this.tools) {
      const state = JSON.stringify(this.tools.state());
      if (state !== this.toolsReported) {
        this.toolsReported = state;
        this.emit('toolbar-state-change', JSON.parse(state));
      }
    }
    this.syncPortal();
    this.toggleAttribute(
      'data-motion-always',
      this.zoomOptions?.animation?.respectReducedMotion === false ||
        (Boolean(this.driller.move) &&
          this.drilldown?.transition?.respectReducedMotion === false),
    );
    this.driller.move = undefined;
    this.zoomJump = false;
    this.playDomainTransition();
    this.runMotion();
    if (this.layoutIssues.length) this.checkWarnings();
    this.live.sync();
    this.live.slide();
    this.perf.finish();
    const tier = degradeTier(
      this.shapes.length,
      (this.animation || undefined)?.threshold,
    );
    if (tier !== this.degraded) {
      this.degraded = tier;
      if (tier)
        this.emit('animation-degrade', { tier, count: this.shapes.length });
    }
    const layoutKey = JSON.stringify(this.labelLayout);
    if (layoutKey !== this.labelsReported) {
      this.labelsReported = layoutKey;
      if (this.labelLayout.strategy)
        this.emit('label-layout', { ...this.labelLayout });
    }
    this.pruneSelection();
    this.reportTooltip();
    this.placeTooltip();
    const position = this.legend && this.legendOptions.position;
    if (position) this.dataset.legend = position;
    else delete this.dataset.legend;
    paintContrast(
      this.renderRoot,
      this.dataLabels?.contrastTarget ?? this.dataLabels?.minContrastRatio,
    );
    const hit = JSON.stringify(this.limitHits);
    if (hit !== this.limited) {
      this.limited = hit;
      if (this.limitHits.length)
        this.emit('limit-exceeded', { limits: this.limitHits });
    }
    const warned = JSON.stringify(this.warnings);
    if (warned !== this.warned) {
      this.warned = warned;
      if (this.warnings.length)
        this.emit('data-warning', { warnings: this.warnings });
    }
  }

  private pruneSelection(): void {
    if (!this.interaction?.pruneSelection || !this.selectedKeys.length) return;
    const known = new Set(this.shapes.map((s) => this.keyOf(s)));
    const kept = this.selectedKeys.filter((key) => known.has(key));
    if (kept.length !== this.selectedKeys.length)
      queueMicrotask(() => this.setSelection(kept));
  }

  private reportTooltip(): void {
    const { visible, key } = this.getTooltipState();
    const shown = visible ? key! : '';
    if (shown === this.tooltipShown) return;
    this.tooltipShown = shown;
    this.emit(shown ? 'tooltip-show' : 'tooltip-hide', { key });
    if (shown && this.tooltipOptions?.announce)
      queueMicrotask(() => {
        this.notice =
          this.renderRoot
            .querySelector('.tooltip')
            ?.textContent?.replace(/\s+/g, ' ')
            .trim() ?? '';
      });
  }

  /** Places the tooltip when a side or anchor is asked for. */
  private placeTooltip(pointer?: { x: number; y: number }): void {
    const tip = this.renderRoot.querySelector<HTMLElement>('.tooltip');
    if (!tip) return;
    const options = this.tooltipOptions;
    const shape = this.shapes.find((s) => s.id === this.hovered);
    const custom =
      options?.placement || options?.position || options?.anchorTo || pointer;
    if (!shape || !custom) {
      tip.classList.toggle(
        'below',
        parseFloat(tip.style.top) < tip.offsetHeight + 8,
      );
      return;
    }
    const horizontal = this.direct === 'horizontal';
    const geometry = this.notes.geometry;
    let anchor = { x: shape.x, y: shape.y, width: shape.width, height: 0 };
    if (options?.anchorTo === 'bar-center')
      anchor.y = shape.y + shape.height / 2;
    else if (options?.anchorTo === 'category') {
      const middle = geometry.bandStart(shape.category) + geometry.band / 2;
      anchor = horizontal
        ? {
            x: geometry.plot.x,
            y: middle,
            width: geometry.plot.width,
            height: 0,
          }
        : { x: middle, y: geometry.plot.y, width: 0, height: 0 };
    } else if (horizontal)
      anchor = {
        x: shape.x,
        y: shape.y,
        width: shape.width,
        height: shape.height,
      };
    if (pointer) anchor = { ...pointer, width: 0, height: 0 };
    const spot = tooltipPosition(
      anchor,
      { width: tip.offsetWidth, height: tip.offsetHeight },
      {
        x: 0,
        y: 0,
        width: this.width || this.measured || 600,
        height: this.boxHeight,
      },
      {
        placement: pointer
          ? 'right'
          : physicalSide<'auto' | 'top' | 'bottom' | 'left' | 'right'>(
              options?.placement,
              this.mirrored,
            ),
        offset: options?.offset,
        negative: shape.value < 0,
      },
    );
    tip.dataset.placement = spot.placement;
    tip.classList.add('placed');
    tip.style.left = `${spot.x}px`;
    tip.style.top = `${spot.y}px`;
  }

  private get isStacked(): boolean {
    return (
      this.stacked || this.layout === 'stacked' || this.layout === 'percent'
    );
  }

  private get shareMode(): 'none' | 'percentOfTotal' | 'percentOfCategory' {
    return this.layout === 'percent' ? 'percentOfCategory' : this.normalizeTo;
  }

  private get compact(): boolean {
    const width = this.width || this.measured || 600;
    return this.compactBelow !== undefined && width < this.compactBelow;
  }

  private get direct(): 'vertical' | 'horizontal' {
    const width = this.width || this.measured || 600;
    const match = [...(this.breakpoints ?? [])]
      .sort((a, b) => a.maxWidth - b.maxWidth)
      .find((point) => width <= point.maxWidth);
    return match?.orientation ?? this.level?.orientation ?? this.orientation;
  }

  /** Formats with the options of the axis the series is bound to. */
  private formatSeries(series: number | undefined, value: number): string {
    const id =
      series === undefined ? undefined : this.seriesList[series]?.valueAxisId;
    const spec =
      id === undefined ? undefined : this.valueAxes?.find((a) => a.id === id);
    return spec ? this.formatFor(spec, value) : this.format(value);
  }

  /** Formats a value with the number options of a bound axis, else as usual. */
  private formatFor(
    spec: { numberFormat?: string; currency?: string } | undefined,
    value: number,
  ): string {
    if (!spec?.numberFormat && !spec?.currency) return this.format(value);
    const options: Intl.NumberFormatOptions =
      spec.numberFormat === 'compact'
        ? { notation: 'compact' }
        : spec.numberFormat === 'percent'
          ? { style: 'percent', maximumFractionDigits: 1 }
          : spec.numberFormat === 'currency' || spec.currency
            ? { style: 'currency', currency: spec.currency ?? 'USD' }
            : {};
    return new Intl.NumberFormat(this.tongue || undefined, options).format(
      value,
    );
  }

  private format(value: number): string {
    const kind = this.valueAxis?.type;
    if (!this.valueFormatter && kind === 'time')
      return formatTime(
        value,
        this.valueAxis?.timeZone ?? 'UTC',
        this.valueAxis?.timeFormat === 'date'
          ? undefined
          : (this.valueAxis?.timeFormat ?? 'datetime'),
      );
    if (!this.valueFormatter && kind === 'duration')
      return formatDuration(value);
    if (this.valueFormatter)
      return this.valueFormatter(value, { locale: this.tongue });
    const named = barFormatters.get(this.numberFormat);
    if (named) return named(value, { locale: this.tongue });
    const normalized = this.shareMode !== 'none';
    const options: Intl.NumberFormatOptions =
      (this.numberFormat === 'compact' || this.compact) && !normalized
        ? { notation: 'compact' }
        : this.numberFormat === 'percent' || normalized
          ? { style: 'percent', maximumFractionDigits: 1 }
          : this.numberFormat === 'currency'
            ? { style: 'currency', currency: this.currency }
            : {};
    return new Intl.NumberFormat(this.tongue || undefined, {
      ...options,
      ...(normalized ? {} : this.numberOptions),
      numberingSystem: this.numberingSystem,
    }).format(value);
  }

  private get seriesList(): WarBarChart['series'] {
    return this.items;
  }

  private seriesLabel(index: number): string {
    const item = this.seriesList[index]!;
    return (
      item.label ??
      (typeof item.key === 'string' ? item.key : `Series ${index + 1}`)
    );
  }

  private seriesColor(index: number): string {
    return this.seriesList[index]?.color ?? this.paletteColor(index);
  }

  private paletteColor(index: number): string {
    const themed = this.look?.color(index);
    if (themed) return themed;
    const colors = palettes[this.palette] ?? palettes.default;
    const own = colors[index % colors.length]!;
    const fallback = index ? own : `var(--war-barchart-bar-fill, ${own})`;
    return `var(--war-bar-chart-color-${(index % 6) + 1}, ${fallback})`;
  }

  private colorOf(shape: BarShape): string {
    if (shape.kind) return waterfallColor(shape.kind, this.waterfall ?? {});
    const encoded = this.styles_.get(shape.id)?.color;
    if (encoded) return encoded;
    const own =
      this.barColor?.(
        shape.datum,
        shape.category,
        this.seriesLabel(shape.series),
      ) ?? (this.colorKey ? readPath(shape.datum, this.colorKey) : undefined);
    if (typeof own === 'string' && own) return own;
    const rule = ruleFor(shape.value, this.colorRules ?? []);
    if (rule) return rule.color;
    const series = this.seriesColor(
      this.driller.path.at(-1)?.series?.index ?? shape.series,
    );
    if (shape.value >= 0) return series;
    return (
      this.valueAxis?.negativeColor ??
      `var(--war-barchart-bar-fill-negative, ${series})`
    );
  }

  private rawCategory(index: number): string {
    return this.rows[index]?.category ?? '';
  }

  private categoryText(index: number): string {
    const raw = this.rawCategory(index);
    return (
      this.categoryFormatter?.(raw, index) ??
      (this.dateOptions ? dateLabel(raw, this.tongue, this.dateOptions) : raw)
    );
  }

  private tooltipValue(shape: BarShape): string {
    const name = this.seriesLabel(shape.series);
    return (
      this.tooltipFormatter?.(shape.value, name, shape.datum) ??
      (shape.low === undefined
        ? this.formatSeries(shape.series, shape.value)
        : `${this.formatSeries(shape.series, shape.low)} – ${this.formatSeries(shape.series, shape.value)}`)
    );
  }

  private heading(index: number): string {
    const raw = this.rawCategory(index);
    return this.tooltipLabelFormatter?.(raw) ?? this.categoryText(index);
  }

  /** Text summary read by screen readers. */
  private summary(): string {
    if (!this.shapes.length) return 'No data.';
    const byValue = [...this.shapes].sort((a, b) => a.value - b.value);
    const describe = (shape: BarShape) =>
      `${this.format(shape.value)} (${this.categoryText(shape.category)}, ${this.seriesLabel(shape.series)})`;
    const names = this.seriesList.map((_, i) => this.seriesLabel(i)).join(', ');
    const text = this.text('chartSummary', {
      kind: this.text(this.isStacked ? 'stacked' : 'grouped'),
      direction: this.text(this.direct),
      categories: String(this.rows.length),
      series: names,
      highest: describe(byValue.at(-1)!),
      lowest: describe(byValue[0]!),
    });
    return `${text}${this.encodingSummary()}`;
  }

  /** Plain-language summary of the active encoding, e.g. `4 color classes, top 3 highlighted`. */
  private encodingSummary(): string {
    const mode = this.ariaEncodingSummary;
    if (!mode || !this.encoding) return '';
    if (this.encodingDescription)
      return ` ${typeof this.encodingDescription === 'function' ? this.encodingDescription() : this.encodingDescription}`;
    const classes = [
      ...new Set(
        [...this.styles_.values()].flatMap((s) => (s.label ? [s.label] : [])),
      ),
    ];
    const parts: string[] = [];
    if (classes.length)
      parts.push(
        `${classes.length} color classes${mode === 'verbose' ? `: ${classes.join(', ')}` : ''}`,
      );
    const { top, bottom } = this.encoding;
    if (top) parts.push(`top ${top.count} highlighted`);
    if (bottom) parts.push(`bottom ${bottom.count} highlighted`);
    if (this.encoding.threshold)
      parts.push(`threshold at ${this.format(this.encoding.threshold.value)}`);
    return parts.length ? ` Encoding: ${parts.join(', ')}.` : '';
  }

  private forcedColorsOn(): boolean {
    return (
      this.forcedColors?.simulate === true ||
      Boolean(globalThis.matchMedia?.('(forced-colors: active)').matches)
    );
  }

  private onKeydown(event: KeyboardEvent, shape: BarShape): void {
    if (this.access?.key(event, shape.id)) {
      event.preventDefault();
      return;
    }
    const category = this.rawCategory(shape.category);
    if (this.editor.barKey(event, category, shape.series)) {
      event.preventDefault();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.clickBar(shape, event);
      return;
    }
    if (event.key === 'Escape') {
      if (this.driller.depth) this.driller.to(this.driller.depth - 1);
      this.hovered = undefined;
      return;
    }
    const horizontal = this.direct === 'horizontal';
    const keys = {
      [horizontal ? 'ArrowDown' : 'ArrowRight']: [1, 0],
      [horizontal ? 'ArrowUp' : 'ArrowLeft']: [-1, 0],
      [horizontal ? 'ArrowRight' : 'ArrowUp']: [0, 1],
      [horizontal ? 'ArrowLeft' : 'ArrowDown']: [0, -1],
    };
    const at = (category: number, series: number) =>
      this.shapes.find((s) => s.category === category && s.series === series);
    let next: BarShape | undefined;
    if (event.key === 'Home') next = this.shapes[0];
    else if (event.key === 'End') next = this.shapes.at(-1);
    else {
      const move = keys[event.key];
      if (!move) return;
      const [rawDc = 0, ds = 0] = move;
      // Visual mapping: when the category axis runs backwards on screen, the arrows flip.
      const backwards =
        (this.mirrored && !horizontal) !== Boolean(this.categoryAxis?.reverse);
      const dc =
        this.keyboard?.arrowMapping === 'logical' || !backwards
          ? rawDc
          : -rawDc;
      let category = shape.category + dc;
      let series = shape.series + ds;
      // Skip over missing values.
      while (
        !next &&
        category >= 0 &&
        category < this.rows.length &&
        series >= 0 &&
        series < this.seriesList.length
      ) {
        next = at(category, series);
        category += dc;
        series += ds;
      }
    }
    event.preventDefault();
    if (!next) return;
    const previous = this.active;
    this.applyMode(
      { x: next.x + next.width / 2, y: next.y + next.height / 2 },
      'keyboard',
    );
    this.active = next.id;
    this.hovered = next.id;
    this.renderRoot
      .querySelector<SVGElement>(`[data-id="${next.id}"]`)
      ?.focus();
    if (previous !== next.id)
      this.emit('focused-index-change', {
        index: next.category,
        series: this.seriesLabel(next.series),
        category: this.rawCategory(next.category),
        key: event.key,
        previous: shape.category,
      });
  }

  private renderTooltip() {
    const shape = this.shapes.find((s) => s.id === this.hovered);
    if (!shape || this.tooltipMode === 'none') return nothing;
    const options = this.tooltipOptions ?? {};
    const sign = options.signDisplay;
    const format = (value: number, series?: number) =>
      sign
        ? new Intl.NumberFormat(this.locale || undefined, {
            signDisplay: sign,
          }).format(value)
        : this.formatSeries(series, value);
    const row = (series: number): TooltipRow => {
      const found = this.shapes.find(
        (s) => s.category === shape.category && s.series === series,
      );
      const value =
        found?.value ?? this.rows[shape.category]!.values[series] ?? null;
      const raw =
        options.showRaw && this.shareMode !== 'none' && !this.seriesField
          ? Number(
              readPath(
                this.rows[shape.category]!.datum,
                this.seriesList[series]!.key,
              ),
            )
          : NaN;
      const own = found
        ? sign
          ? format(found.value, series)
          : this.tooltipValue(found)
        : value === null
          ? '–'
          : format(value);
      return {
        label: this.seriesLabel(series),
        value,
        text: Number.isFinite(raw)
          ? `${own} (${new Intl.NumberFormat(this.locale || undefined).format(raw)})`
          : own,
        color: found ? this.colorOf(found) : this.seriesColor(series),
      };
    };
    const everyRow = this.seriesList
      .map((_, i) => i)
      .filter((i) => options.includeHidden || !this.isHidden(i))
      .map(row)
      .filter((r) => r.value !== null || options.nullDisplay !== 'omit')
      .map((r) =>
        r.value === null ? { ...r, text: options.nullText ?? r.text } : r,
      );
    let rows = this.tooltipMode === 'shared' ? everyRow : [row(shape.series)];
    if (this.tooltipMode === 'shared' && this.comboNow && this.overlays) {
      const at = this.rows[shape.category]!;
      rows = [
        ...rows,
        ...this.overlays.rows(this.comboNow, at, rowTotal(at), (v) =>
          this.format(v),
        ),
      ];
    }
    if (this.tooltipKeys.length) {
      const picked = this.tooltipKeys.flatMap((key) => {
        const found = this.shapes.find((s) => this.keyOf(s) === key);
        return found ? [found] : [];
      });
      const spread = new Set(picked.map((s) => s.category)).size > 1;
      rows = picked.map((s) => ({
        label: spread
          ? `${this.categoryText(s.category)} · ${this.seriesLabel(s.series)}`
          : this.seriesLabel(s.series),
        value: s.value,
        text: this.tooltipValue(s),
        color: this.colorOf(s),
      }));
    }
    const extra = options.maxRows ? rows.length - options.maxRows : 0;
    if (extra > 0) rows = rows.slice(0, options.maxRows);
    const own = row(shape.series);
    let body: unknown;
    if (options.render)
      body = options.render({
        category: this.rawCategory(shape.category),
        series: own.label,
        value: shape.value,
        datum: shape.datum,
        rows,
      });
    else if (options.template)
      body = fillTemplate(
        options.template.slice(0, this.limits?.maxTemplateLength ?? Infinity),
        {
          category: this.heading(shape.category),
          series: own.label,
          value: own.text,
          rows: rows
            .map((r) => `${r.label}: ${r.text}`.replace(/[<&]/g, ''))
            .join('<br>'),
        },
      );
    else
      body = renderTooltipBody(
        this.heading(shape.category),
        rows,
        everyRow,
        options,
        format,
      );
    const portal = options.appendTo && options.appendTo !== 'chart';
    const template = html`<div
      class="tooltip ${options.transition === 'fade' ? 'fade' : ''} ${
        this.pinned && options.pinnable ? 'pinned' : ''
      } ${options.className ?? ''}"
      part="tooltip"
      role="tooltip"
      id="${this.uid}-tip"
      dir=${this.mirrored ? 'rtl' : nothing}
      style=${styleMap({
        left: `${shape.x + shape.width / 2}px`,
        top: `${shape.y}px`,
        ...(options.zIndex === undefined
          ? {}
          : { 'z-index': String(options.zIndex) }),
      })}
    >
      ${body}
      ${
        extra > 0
          ? html`<div class="tooltip-more">
              ${options.moreLabel?.(extra) ?? `+${extra} more`}
            </div>`
          : nothing
      }
      ${
        this.pinned && options.pinnable
          ? html`<button
              type="button"
              class="tooltip-close"
              aria-label="Close"
              @click=${() => this.hideTooltip()}
            >
              ×
            </button>`
          : nothing
      }
    </div>`;
    if (!portal) return template;
    this.portalContent = template;
    return nothing;
  }

  private portalContent: unknown;
  private portalHost: HTMLElement | undefined;
  /** Renders the tooltip outside the chart when `tooltip.appendTo` asks for it. */
  private syncPortal(): void {
    const options = this.tooltipOptions;
    const target = options?.appendTo;
    const content = this.portalContent;
    this.portalContent = undefined;
    if (!target || target === 'chart' || !content) {
      this.portalHost?.remove();
      this.portalHost = undefined;
      return;
    }
    const parent = target === 'body' ? this.ownerDocument.body : target;
    if (!this.portalHost || this.portalHost.parentNode !== parent) {
      this.portalHost?.remove();
      const host = this.ownerDocument.createElement('div');
      host.setAttribute('data-war-bar-chart-tooltip', '');
      host.style.setProperty('position', 'fixed');
      host.style.setProperty('pointer-events', 'none');
      host.style.setProperty('width', '0');
      host.style.setProperty('height', '0');
      adoptStyles(
        host.attachShadow({ mode: 'open' }),
        flatStyles(WarBarChart.styles),
      );
      parent.append(host);
      this.portalHost = host;
    }
    const box = this.getBoundingClientRect();
    const svgBox = this.renderRoot
      .querySelector('svg[part=svg]')
      ?.getBoundingClientRect();
    const host = this.portalHost;
    host.style.setProperty('left', `${svgBox?.left ?? box.left}px`);
    host.style.setProperty('top', `${svgBox?.top ?? box.top}px`);
    host.style.setProperty('z-index', String(options?.zIndex ?? 1000));
    litRender(content, host.shadowRoot as unknown as HTMLElement);
  }

  /** Band shade and axis labels under the pointer. */
  private renderPointer(shape: BarShape | undefined, under: boolean) {
    const options = this.tooltipOptions;
    const geometry = this.notes.geometry;
    if (!shape || !geometry) return nothing;
    const { plot, band, bandStart } = geometry;
    const horizontal = this.direct === 'horizontal';
    const start = bandStart(shape.category);
    if (under)
      return options?.band
        ? svg`<rect class="band-highlight"
            x=${horizontal ? plot.x : start} y=${horizontal ? start : plot.y}
            width=${horizontal ? plot.width : band}
            height=${horizontal ? band : plot.height}></rect>`
        : nothing;
    if (!options?.axisLabels) return nothing;
    const middle = start + band / 2;
    const end = horizontal
      ? shape.x + (shape.value < 0 ? 0 : shape.width)
      : shape.y + (shape.value < 0 ? shape.height : 0);
    const tag = (text: string, x: number, y: number) => {
      const wide = text.length * 7 + 10;
      return svg`<g class="axis-pointer">
        <rect x=${x - wide / 2} y=${y - 9} width=${wide} height="18" rx="3"></rect>
        <text x=${x} y=${y} text-anchor="middle" dominant-baseline="middle">${text}</text>
      </g>`;
    };
    return svg`${tag(
      this.categoryText(shape.category),
      horizontal ? plot.x - 24 : middle,
      horizontal ? middle : plot.y + plot.height + 12,
    )}${tag(
      this.format(shape.value),
      horizontal ? end : plot.x - 20,
      horizontal ? plot.y + plot.height + 12 : end,
    )}`;
  }

  private renderAxisTitles(
    plot: { x: number; y: number; width: number; height: number },
    width: number,
    height: number,
    labelEnd: boolean,
  ) {
    const horizontal = this.direct === 'horizontal';
    const category = this.adapt?.hides('categoryTitle')
      ? undefined
      : this.categoryAxis?.title;
    const value = this.adapt?.hides('valueTitle')
      ? undefined
      : this.valueAxis?.title;
    const side = horizontal ? category : value;
    const bottom = horizontal ? value : category;
    const sideX = (horizontal ? labelEnd : this.valueAxis?.position === 'end')
      ? width - 10
      : 10;
    const middle = plot.y + plot.height / 2;
    return svg`${
      side
        ? svg`<text class="axis-title" part="axis-title" x=${sideX} y=${middle}
            transform="rotate(-90 ${sideX} ${middle})" text-anchor="middle">${side}</text>`
        : nothing
    }${
      bottom
        ? svg`<text class="axis-title" part="axis-title" x=${plot.x + plot.width / 2}
            y=${!horizontal && labelEnd ? 12 : height - 4} text-anchor="middle">${bottom}</text>`
        : nothing
    }`;
  }

  /** Positions and visibility of the value labels on screen. */
  getLabelLayout(): {
    key: string;
    text: string;
    visible: boolean;
    position: string;
    x: number;
    y: number;
  }[] {
    return this.placed.map((label) => ({
      key: this.barEvent(label.shape).key,
      text: label.lines.join('\n'),
      visible: label.visible,
      position: label.position,
      x: label.x,
      y: label.y,
    }));
  }

  /** Share of each bar in its stack, or in its series when not stacked. */
  private shares(): Map<string, number> {
    const shares = new Map<string, number>();
    const groups = new Map<string, BarShape[]>();
    for (const shape of this.shapes) {
      const id = this.isStacked
        ? `${shape.category}|${this.seriesList[shape.series]?.stack ?? ''}|${shape.value < 0}`
        : `${shape.series}`;
      groups.set(id, [...(groups.get(id) ?? []), shape]);
    }
    const decimals = this.dataLabels?.percentDecimals;
    for (const group of groups.values())
      percentages(
        group.map((s) => s.value),
        decimals,
      ).forEach((share, i) => shares.set(group[i]!.id, share));
    return shares;
  }

  /** Chart options overridden by the series and then by the datum. */
  private labelOptions(
    shape: BarShape,
  ):
    | (Omit<WarBarChartDataLabels, 'style'> & { style?: WarBarChartLabelStyle })
    | undefined {
    const series = this.seriesList[shape.series]?.dataLabels;
    const own = (shape.datum as { dataLabels?: WarBarChartDataLabels } | null)
      ?.dataLabels;
    if (series === false) return undefined;
    const merged = [
      this.dataLabels,
      series === true ? undefined : series,
      own,
    ].reduce<WarBarChartDataLabels | undefined>(
      (base, next) => {
        if (!next) return base;
        const fn = typeof next.style === 'function' ? next.style : undefined;
        const flat = typeof next.style === 'function' ? undefined : next.style;
        const baseFlat =
          typeof base?.style === 'function' ? undefined : base?.style;
        return {
          ...base,
          ...next,
          style: fn ?? { ...baseFlat, ...flat },
        };
      },
      this.showValues || this.dataLabels ? {} : undefined,
    );
    if (merged && typeof merged.style === 'function') {
      const own = merged.style(shape.datum, {
        value: shape.value,
        series: this.seriesLabel(shape.series),
        category: this.categoryText(shape.category),
      });
      merged.style = own ?? {};
    }
    if (merged?.autoContrast !== undefined) {
      const flat = (merged.style ?? {}) as WarBarChartLabelStyle;
      merged.style =
        merged.autoContrast && !flat.color ? { ...flat, color: 'auto' } : flat;
    }
    return merged?.enabled === false
      ? undefined
      : (merged as
          | (Omit<WarBarChartDataLabels, 'style'> & {
              style?: WarBarChartLabelStyle;
            })
          | undefined);
  }

  private labelText(
    shape: BarShape,
    options: WarBarChartDataLabels,
    percent: number,
  ): string | string[] {
    const series = this.seriesLabel(shape.series);
    if (options.template)
      return options.template({
        value: shape.value,
        category: this.categoryText(shape.category),
        series,
        datum: shape.datum,
        percent,
      });
    const custom = this.valueLabelFormatter?.(shape.value, shape.datum, series);
    if (custom !== undefined) return custom;
    const value = options.format
      ? new Intl.NumberFormat(this.locale || undefined, options.format).format(
          shape.value,
        )
      : this.format(shape.value);
    if (!options.valueType || options.valueType === 'value') return value;
    const share = Number.isNaN(percent)
      ? ''
      : new Intl.NumberFormat(this.tongue || undefined, {
          style: 'percent',
          maximumFractionDigits: options.percentDecimals ?? 0,
        }).format(percent / 100);
    if (options.valueType === 'percent') return share;
    return share ? `${value} (${share})` : value;
  }

  /** Labels of missing values, standing on the baseline. */
  private nullLabels(
    base: number,
    bandStart: (i: number) => number,
    band: number,
  ) {
    const text = this.dataLabels?.nullText;
    if (!text) return nothing;
    const horizontal = this.direct === 'horizontal';
    const count = this.seriesList.length;
    return this.rows.flatMap((row, i) =>
      row.values.map((value, s) => {
        if (value !== null || this.isHidden(s)) return nothing;
        const at = bandStart(i) + (band * (s + 0.5)) / count;
        return svg`<text class="value-label null-label"
          x=${horizontal ? base + 4 : at} y=${horizontal ? at : base - 4}
          text-anchor=${horizontal ? 'start' : 'middle'}
          dominant-baseline=${horizontal ? 'middle' : 'auto'}>${text}</text>`;
      }),
    );
  }

  private renderValueLabels(
    plot: { x: number; y: number; width: number; height: number },
    reversed: boolean,
  ) {
    const shares = this.shares();
    let placed = layoutLabels(
      this.shapes,
      (shape): LabelOptions | undefined => {
        const options = this.labelOptions(shape);
        return (
          options && {
            ...options,
            horizontal: this.direct === 'horizontal',
            fallback: this.isStacked ? 'center' : 'outside',
            reversed,
            plot,
          }
        );
      },
      (shape) =>
        this.labelText(
          shape,
          this.labelOptions(shape)!,
          shares.get(shape.id) ?? NaN,
        ),
    );
    const max = this.dataLabels?.maxLabels;
    if (max !== undefined) {
      const kept = new Set(
        [...placed]
          .sort((a, b) => Math.abs(b.shape.value) - Math.abs(a.shape.value))
          .slice(0, max),
      );
      placed = placed.filter((label) => kept.has(label));
    }
    this.placed = placed;
    const clip = `${this.uid}-labels`;
    return svg`${
      this.dataLabels?.clip
        ? svg`<clipPath id=${clip}><rect x=${plot.x} y=${plot.y}
            width=${plot.width} height=${plot.height}></rect></clipPath>`
        : nothing
    }<g aria-hidden="true" clip-path=${this.dataLabels?.clip ? `url(#${clip})` : nothing}>${renderLabels(
      placed,
      {
        click: (shape) => this.emit('label-click', this.barEvent(shape)),
        hover: (shape) => {
          this.hovered = shape.id;
          this.emit('label-hover', this.barEvent(shape));
        },
        emphasised: (shape) => this.hovered === shape.id,
      },
    )}</g>`;
  }

  private patternKeys(): string[] {
    return [
      ...new Set(
        [...this.styles_.keys()].flatMap((id) => {
          const style = this.styles_.get(id)!;
          if (!style.pattern) return [];
          const shape = this.shapes.find((s) => s.id === id)!;
          return [`${style.pattern} ${this.colorOf(shape)}`];
        }),
      ),
    ];
  }

  /** Pointer events of bars painted on a canvas. */
  private pickPainted(event: MouseEvent, type: 'hover' | 'click'): boolean {
    if (this.perf.mode === 'svg') return false;
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const shape = this.perf.hit(
      event.clientX - box.left,
      event.clientY - box.top,
    );
    if (type === 'click') {
      if (!shape) return false;
      this.clickBar(shape, event);
    } else if (shape?.id !== this.hovered && shape)
      this.emit('bar-hover-start', this.barEvent(shape));
    this.hovered = shape?.id;
    return true;
  }

  private renderGridLines(layer: 'below' | 'above') {
    if (this.adapt?.hides('grid')) return nothing;
    const options = this.gridLines;
    if (!options || (options.layer ?? 'below') !== layer) return nothing;
    return renderGrid(this.notes.geometry, options);
  }

  private fillOf(shape: BarShape): string {
    const zone = this.notes.colorFor(shape.value);
    if (zone) return zone;
    const pattern = this.styles_.get(shape.id)?.pattern;
    if (pattern) {
      const at = this.patternKeys().indexOf(
        `${pattern} ${this.colorOf(shape)}`,
      );
      return `url(#${this.uid}-e${at})`;
    }
    return this.seriesList[shape.series]?.pattern
      ? `url(#${this.uid}-p${shape.series})`
      : (this.look?.fill(shape, this.uid) ?? this.colorOf(shape));
  }

  private renderPatterns() {
    return svg`<defs>${this.seriesList.map((item, i) =>
      item.pattern
        ? renderPattern(`${this.uid}-p${i}`, item.pattern, this.seriesColor(i))
        : nothing,
    )}${this.patternKeys().map((key, i) => {
      const [kind, ...color] = key.split(' ');
      return renderPattern(
        `${this.uid}-e${i}`,
        kind as 'dots',
        color.join(' '),
      );
    })}</defs>`;
  }

  private renderSeriesLegend() {
    const options = this.legendOptions;
    const hovered = this.shapes.find((s) => s.id === this.hovered);
    const aggregate = (index: number): string | undefined => {
      if (!options.value) return undefined;
      const values =
        options.value === 'hovered'
          ? [hovered && this.rows[hovered.category]?.values[index]]
          : this.rows.map((r) => r.values[index]);
      const found = values.filter((v): v is number => typeof v === 'number');
      if (!found.length) return '–';
      const sum = found.reduce((a, b) => a + b, 0);
      const value =
        options.value === 'max'
          ? Math.max(...found)
          : options.value === 'mean'
            ? sum / found.length
            : sum;
      return (
        options.valueFormatter?.(value, this.seriesLabel(index)) ??
        this.format(value)
      );
    };
    const bars = this.seriesList.length;
    const lines =
      this.overlays && this.comboNow
        ? this.comboNow.series.map((item, i) => ({
            value: undefined,
            active: false,
            index: bars + i,
            label: item.label,
            color: this.overlays!.color(this.comboNow!, item),
            group: item.legendGroup,
            hidden: this.overlays!.hidden.has(item.label),
          }))
        : [];
    return renderLegend(
      [
        ...this.seriesList.map((item, index) => ({
          value: aggregate(index),
          active: options.linkPlotHover && hovered?.series === index,
          index,
          label: this.seriesLabel(index),
          color: this.seriesColor(index),
          group: item.legendGroup,
          hidden: this.isHidden(index),
        })),
        ...lines,
      ],
      options,
      {
        page: this.legendPage,
        setPage: (page) => (this.legendPage = page),
        select: (index) => {
          if (index < bars) return this.selectLegend(index);
          this.overlays!.toggle(lines[index - bars]!.label);
          this.requestUpdate();
        },
        highlight: (index) => (this.highlighted = index),
      },
    );
  }

  private sortBy(column: number): void {
    const sign =
      this.tableSort?.column === column && this.tableSort.sign === 1 ? -1 : 1;
    this.tableSort = { column, sign };
  }

  private renderTable() {
    const totals = this.isStacked;
    const heads = [
      this.text('category'),
      ...this.seriesList.map((_, i) => this.seriesLabel(i)),
    ];
    if (totals) heads.push(this.text('total'));
    const encoded = Boolean(this.dataTableView && this.encoding);
    if (encoded) heads.push('Class', 'Emphasis');
    const emphasis = (i: number) => {
      const own = this.shapes
        .filter((shape) => shape.category === i)
        .map((shape) => this.styles_.get(shape.id))
        .filter((style): style is Encoded => Boolean(style));
      const classes = [
        ...new Set(own.flatMap((style) => (style.label ? [style.label] : []))),
      ].join(', ');
      const lit = own.some((style) => style.outline);
      const dim = own.some(
        (style) => style.opacity !== undefined && style.opacity < 1,
      );
      return [
        classes || '–',
        lit ? 'highlighted' : dim ? 'de-emphasised' : '–',
      ];
    };
    const body = this.rows.map((row, i) => ({
      name: this.categoryText(i),
      cells: totals ? [...row.values, rowTotal(row)] : row.values,
      extra: encoded ? emphasis(i) : [],
    }));
    const sort = this.tableSort;
    if (sort)
      body.sort(
        (a, b) =>
          sort.sign *
          (sort.column
            ? (a.cells[sort.column - 1] ?? 0) - (b.cells[sort.column - 1] ?? 0)
            : a.name.localeCompare(b.name)),
      );
    return html`<table part="data-table">
        <caption>
          ${this.label}
        </caption>
        <thead>
          <tr>
            ${heads.map(
              (head, i) =>
                html`<th
                  scope="col"
                  aria-sort=${
                    sort?.column === i
                      ? sort.sign === 1
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  <button type="button" @click=${() => this.sortBy(i)}>
                    ${head}
                  </button>
                </th>`,
            )}
          </tr>
        </thead>
        <tbody>
          ${this.perf.paged(body).map(
            (row) =>
              html`<tr>
                <th scope="row">${row.name}</th>
                ${row.cells.map(
                  (v) => html`<td>${v === null ? '–' : this.format(v)}</td>`,
                )}
                ${row.extra.map((text) => html`<td>${text}</td>`)}
              </tr>`,
          )}
        </tbody>
      </table>
      ${this.perf.pager(body.length)}`;
  }

  private fitTopN() {
    const options = this.responsive?.aggregate;
    if (!options) return undefined;
    const width = this.width || this.measured || 600;
    const length = this.direct === 'horizontal' ? this.boxHeight : width;
    const fit = Math.max(1, Math.floor((length - 48) / options.minBand) - 1);
    return { count: fit, otherLabel: options.label ?? 'Other' };
  }

  private get boxHeight(): number {
    if (this.hasAttribute('data-fullscreen'))
      return Math.max(200, window.innerHeight - 96);
    if (!this.aspectRatio) return this.height || 300;
    const wanted = (this.width || this.measured || 600) / this.aspectRatio;
    return Math.round(
      Math.min(
        this.maxHeight ?? Infinity,
        Math.max(this.minHeight ?? 0, wanted),
      ),
    );
  }

  /** Rectangle of one bar, rounded on every corner or on its value end. */
  private barPath(shape: BarShape): string {
    const { x, y, width: w, height: h } = shape;
    if (this.barShape)
      return shapePath(this.barShape, {
        x,
        y,
        width: w,
        height: h,
        value: shape.value,
        horizontal: this.direct === 'horizontal',
        category: this.rawCategory(shape.category),
        series: shape.series,
      });
    const r = Math.max(0, Math.min(this.cornerRadius, w / 2, h / 2));
    let [tl, tr, br, bl] = [r, r, r, r];
    if (this.cornerRadiusMode === 'end') {
      const negative =
        shape.value < this.baseline !== Boolean(this.valueAxis?.reverse);
      if (this.direct === 'horizontal') {
        if (negative) tr = br = 0;
        else tl = bl = 0;
      } else if (negative) tl = tr = 0;
      else bl = br = 0;
    }
    return `M${x + tl},${y}H${x + w - tr}Q${x + w},${y} ${x + w},${y + tr}V${y + h - br}Q${x + w},${y + h} ${x + w - br},${y + h}H${x + bl}Q${x},${y + h} ${x},${y + h - bl}V${y + tl}Q${x},${y} ${x + tl},${y}Z`;
  }

  private barLook(shape: BarShape): string {
    const type = this.series?.[shape.series]?.type;
    const hidden =
      type && type !== 'bar' ? 'opacity:0;pointer-events:none;' : '';
    const style = this.styles_.get(shape.id);
    if (!style) return hidden;
    return (
      hidden +
      [
        style.opacity === undefined ? '' : `opacity:${style.opacity};`,
        style.filter ? `filter:${style.filter};` : '',
        style.outline
          ? 'stroke:var(--war-color-on-surface);stroke-width:2;'
          : '',
      ].join('')
    );
  }

  private encodingLines(): number[] {
    const { lines, threshold, bands } = this.encoding ?? {};
    if (!lines) return [];
    const edges = (bands ?? []).flatMap((b) => [b.from, b.to]);
    return [...new Set([threshold?.value, ...edges])].filter(
      (v): v is number => v !== undefined,
    );
  }

  override render() {
    if (this.sparkline) {
      if (!this.spark) return nothing;
      return this.spark(
        this.rows.map((row) => row.values[0] ?? null),
        this.sparkline === true ? {} : this.sparkline,
        this.width || 100,
        this.height === 300 ? 24 : this.height,
        this.label,
      );
    }
    const side = this.legend ? this.legendOptions.position : undefined;
    const beside = side === 'left' || side === 'right' ? 140 : 0;
    const bar = typeof this.toolbar === 'object' ? this.toolbar : undefined;
    const rail =
      this.toolbar &&
      !bar?.overlay &&
      ['left', 'right'].includes(
        physicalSide(bar?.position, this.mirrored) ?? '',
      )
        ? 48
        : 0;
    const measured =
      this.measured || this.responsive?.initialSize?.width || 600;
    const width = this.width || Math.max(80, measured - beside - rail);
    const height = this.boxHeight;
    const categoryAxis = labelOptions(
      responsiveAxis(this.categoryAxis ?? {}, width),
    );
    let valueAxis = this.valueAxis ?? {};
    if (this.zoomer.enabled && this.zoom?.autoFitValue === false) {
      const all = this.allRows.flatMap((row) =>
        this.isStacked
          ? [row.values.reduce<number>((sum, v) => sum + (v ?? 0), 0)]
          : row.values.map((v) => v ?? 0),
      );
      valueAxis = {
        min: Math.min(this.baseline, ...all),
        max: Math.max(this.baseline, ...all),
        ...valueAxis,
      };
    }
    const peak = Math.max(
      0,
      ...this.rows.map((row) =>
        this.isStacked
          ? rowTotal(row)
          : Math.max(0, ...row.values.map((v) => v ?? 0)),
      ),
    );
    const top = this.live.domainMax(peak);
    if (top !== undefined) valueAxis = { max: top, ...valueAxis };
    if (this.editor.expand) valueAxis = { ...valueAxis, ...this.editor.expand };
    if (valueAxis.domain && !this.domainOverride)
      valueAxis = {
        ...valueAxis,
        min: valueAxis.domain[0],
        max: valueAxis.domain[1],
      };
    if (this.domainOverride)
      valueAxis = {
        ...valueAxis,
        min: this.domainOverride[0],
        max: this.domainOverride[1],
        nice: false,
      };
    if (this.adapt?.plan(width, height).fallback)
      return html`${this.adapt.fallback(
        this.rows.map((row, i) => ({
          category: this.categoryText(i),
          total: rowTotal(row),
        })),
        this.label,
      )}`;
    if (this.adapt?.hides('valueTitle'))
      valueAxis = { ...valueAxis, title: undefined };
    const horizontal = this.direct === 'horizontal';
    const combo = this.comboNow;
    const sums = combo ? this.rows.map(rowTotal) : [];
    let secondRoom = false;
    if (combo && this.overlays) {
      valueAxis = {
        ...this.overlays.extent(combo, this.rows, sums, this.isStacked),
        ...valueAxis,
      };
      secondRoom = this.overlays.hasSecondary(combo) && !horizontal;
    }
    let categoryOptions = this.adapt?.hides('categoryTitle')
      ? { ...categoryAxis, title: undefined }
      : categoryAxis;
    if (this.valueAxisReversed)
      valueAxis = { ...valueAxis, reverse: !valueAxis.reverse };
    const rtl = this.mirrored;
    if (rtl && horizontal)
      valueAxis = { ...valueAxis, reverse: !valueAxis.reverse };
    else if (rtl) {
      valueAxis = { position: 'end', ...valueAxis };
      categoryOptions = {
        ...categoryOptions,
        reverse: !categoryAxis.reverse,
      };
    }
    const tickText = (value: number) =>
      `${valueAxis.prefix ?? ''}${this.valueTickFormatter?.(value) ?? this.format(value)}${valueAxis.suffix ?? ''}`;
    const shown = this.seriesList
      .map((_, i) => i)
      .filter((i) => !this.isHidden(i));
    const visible = shown.map((i) => this.seriesList[i]!);
    const texts = this.rows.map((_, i) => this.categoryText(i));
    const labelEnd = categoryAxis.position
      ? categoryAxis.position === (horizontal ? 'right' : 'top')
      : rtl && horizontal;
    const levels = categoryAxis.levels ?? [];
    const groups = levels.length ? axisGroups(this.rows, levels) : [];
    const levelRoom =
      levels.filter((l) => l.visible !== false).length * (horizontal ? 70 : 20);
    let plan = planAxis(
      texts,
      categoryOptions,
      (width - 56) / Math.max(1, this.rows.length),
      horizontal,
    );
    const totals =
      Boolean(this.stackTotals || this.stackLabels) && this.isStacked;
    // Totals need headroom above the tallest stack.
    if (totals && valueAxis.padding === undefined)
      valueAxis = { ...valueAxis, padding: 0.08 };
    const axisIds = (this.valueAxes ?? []).map((a) => a.id);
    const axisIndex = visible.map((s) => {
      const id = s.valueAxisId;
      return id === undefined ? -1 : axisIds.indexOf(id);
    });
    for (const s of visible) {
      if (s.layoutRole !== 'overlay') continue;
      const name = s.label ?? (typeof s.key === 'string' ? s.key : 'series');
      if (s.stack === undefined)
        this.roleWarning(name, 'an overlay needs `stack` to name its target');
      else if (
        !visible.some(
          (o) => o !== s && o.stack === s.stack && o.layoutRole !== 'overlay',
        )
      )
        this.roleWarning(
          name,
          `no stacked series in group "${s.stack}" to overlay`,
        );
    }
    const compute = () =>
      barLayout({
        data: this.rows,
        keys: shown.map(
          (i) => (row: unknown) => (row as WarBarChartRow).values[i],
        ),
        stacks: visible.map((s) =>
          s.layoutRole === 'overlay'
            ? (s.stack ?? '')
            : s.layoutRole === 'grouped'
              ? undefined
              : this.isStacked || s.layoutRole === 'stacked'
                ? (s.stack ?? '')
                : undefined,
        ),
        overlays: visible.map((s) =>
          s.layoutRole === 'overlay' ? (s.stack ?? '') : undefined,
        ),
        widthRatios: visible.map((s) => s.widthRatio),
        lowKeys: visible.map((s) =>
          s.lowKey === undefined
            ? undefined
            : (row: unknown) =>
                readPath((row as WarBarChartRow).datum, s.lowKey!),
        ),
        valueAxes: this.valueAxes,
        axisIndex,
        syncZero: this.syncZero,
        alignTicks: this.alignTicks,
        stackOrder: this.stackOrder,
        diverge:
          this.stackOffset === 'centered' && this.isStacked
            ? {
                sides: visible.map((s) => s.divergeSide),
                neutralSplit: this.neutralSplit,
              }
            : undefined,
        waterfall:
          this.layout === 'waterfall'
            ? (datum) => waterfallRole(datum, this.waterfall ?? {})
            : undefined,
        categoryAxis: categoryOptions,
        categoryEnd: labelEnd && horizontal,
        categoryTop: labelEnd && !horizontal,
        categoryRoom: plan.height,
        levelRoom,
        valueAxis,
        padding: secondRoom ? { right: 48 } : this.padding,
        gapRatio: this.categoryGapRatio,
        outerRatio: this.outerPaddingRatio,
        barPadding: clamp01(this.barPadding),
        overlap: this.layout === 'overlapped' ? (this.barOverlap ?? 0.5) : 0,
        barWidth: this.barWidth,
        minWidth: this.barMinWidth,
        maxWidth: this.barMaxWidth,
        baseline: this.baseline,
        minLength: this.minBarLength,
        collapse: this.collapseEmptySlots || this.fillMissing === 'collapse',
        horizontal,
        width,
        height,
        ratio: this.barRatio,
        tickCount: this.responsive?.autoTicks
          ? Math.max(2, Math.floor((horizontal ? width : height) / 60))
          : this.tickCount,
        labelLength: (ticks) =>
          Math.max(
            0,
            ...(horizontal
              ? plan.lines.flat().map((line) => line.length)
              : ticks.map((t) => tickText(t).length)),
          ),
      });
    let layout = compute();
    const domainMode = this.valueAxis?.domainMode;
    const held = this.domainHeld;
    if (domainMode && domainMode !== 'auto' && held && !this.domainOverride) {
      const next: [number, number] =
        domainMode === 'locked'
          ? held
          : [Math.min(held[0], layout.low), Math.max(held[1], layout.high)];
      if (next[0] !== layout.low || next[1] !== layout.high) {
        valueAxis = { ...valueAxis, min: next[0], max: next[1], nice: false };
        layout = compute();
      }
    }
    this.domainHeld = [layout.low, layout.high];
    if (!horizontal) {
      const height = plan.height;
      plan = planAxis(texts, categoryOptions, layout.band, horizontal);
      if (plan.height !== height) layout = compute();
    }
    for (const name of this.responsive?.pinnedLabels ?? []) {
      const at = this.rows.findIndex((row) => row.category === name);
      if (at >= 0) plan.hidden.delete(at);
    }
    this.labelLayout = {
      strategy: plan.strategy ?? '',
      hidden: [...plan.hidden],
    };
    const snap = (shape: (typeof layout.shapes)[number]) => {
      if (!this.pixelSnap) return shape;
      const r = this.effectivePixelRatio;
      const edge = (v: number) => Math.round(v * r) / r;
      const x = edge(shape.x);
      const y = edge(shape.y);
      return {
        ...shape,
        x,
        y,
        width: edge(shape.x + shape.width) - x,
        height: edge(shape.y + shape.height) - y,
      };
    };
    this.shapes = layout.shapes.map(snap).map((shape) => ({
      ...shape,
      series: shown[shape.series]!,
      id: `${shape.category}-${shown[shape.series]!}`,
      datum: this.rows[shape.category]!.datum,
    }));
    const encodeStart = performance.now();
    this.styles_ = this.encoding
      ? encodeBars(
          this.shapes,
          this.memoEncoding(this.encoding),
          this.isStacked,
        )
      : new Map<string, Encoded>();
    this.stats.bars = this.shapes.length;
    this.stats.styleTimeMs = this.encoding
      ? performance.now() - encodeStart
      : 0;
    const strategy = this.forcedColors?.strategy ?? 'both';
    const forced = this.forcedColorsOn() && strategy !== 'system';
    if (this.encoding?.patterns || (forced && strategy !== 'outline'))
      classPatterns(this.styles_);
    if (forced && strategy !== 'patterns')
      for (const style of this.styles_.values())
        if (style.label) style.outline = true;
    this.toggleAttribute('data-paginate', Boolean(this.print?.paginate));
    this.toggleAttribute('data-forced-colors', this.forcedColorsOn());
    const tier = degradeTier(
      this.shapes.length,
      (this.animation || undefined)?.threshold,
    );
    const values = this.shapes.map((shape) => shape.value);
    const { plot, ticks, scale, band, bandStart, breaks } = layout;
    this.plotBox = plot;
    this.scaleOf = scale;
    const domainNow: [number, number] = [layout.low, layout.high];
    const domainKey = JSON.stringify(domainNow);
    if (domainKey !== this.domainReported) {
      const first = this.domainReported === '';
      this.domainReported = domainKey;
      const previous = this.domainNow;
      const reason = this.domainReason;
      this.domainReason = 'data';
      this.domainNow = domainNow;
      this.domainTicks = [...ticks];
      const axisOpt = this.animation ? this.animation.axis : undefined;
      const ms =
        axisOpt?.enabled === false
          ? 0
          : (axisOpt?.duration ?? this.valueAxis?.transitionDuration ?? 0);
      const simple = !this.valueAxis?.type || this.valueAxis.type === 'linear';
      this.domainAnim =
        !first && ms > 0 && simple && !breaks.length
          ? {
              ms,
              ratio:
                (domainNow[1] - domainNow[0]) / (previous[1] - previous[0]),
              origin: scale(Math.max(domainNow[0], Math.min(0, domainNow[1]))),
              horizontal,
            }
          : undefined;
      if (!first)
        queueMicrotask(() =>
          this.emit('value-domain-change', {
            axisId: 'value',
            previous,
            next: domainNow,
            reason,
          }),
        );
    }
    this.notes.geometry = {
      ...layout,
      horizontal,
      categories: this.rows.map((_, i) => this.rawCategory(i)),
      shapes: this.shapes,
      rows: this.rows.map((row) => row.values),
      seriesNames: this.seriesList.map((_, i) => this.seriesLabel(i)),
      seriesColors: this.seriesList.map((_, i) => this.seriesColor(i)),
      stacked: this.isStacked,
    } satisfies Geometry;
    this.layoutIssues = layout.warnings;
    const base = scale(Math.max(layout.low, this.baseline));
    const valueSide = valueAxis.position === 'end';
    const minor = valueAxis.minorTicks
      ? ticks
          .slice(1)
          .flatMap((tick, i) =>
            Array.from(
              { length: valueAxis.minorTicks! },
              (_, m) =>
                ticks[i]! +
                ((tick - ticks[i]!) * (m + 1)) / (valueAxis.minorTicks! + 1),
            ),
          )
      : [];
    const every = (categoryAxis.interval ?? 0) + 1;
    const current = this.shapes.some((s) => s.id === this.active)
      ? this.active
      : this.shapes[0]?.id;
    const hoveredShape = this.shapes.find((s) => s.id === this.hovered);
    const mode = this.perf.select(this.shapes.length);
    const tickPlan = this.valueAxis?.labelOverlap
      ? planTicks(
          ticks.map((t) => scale(t)),
          ticks.map((t) => tickText(t)),
          {
            strategy: this.valueAxis.labelOverlap,
            rotation: this.valueAxis.labelRotation,
            keepEnds: this.valueAxis.keepEndLabels,
            horizontalAxis: horizontal,
          },
        )
      : {
          hidden: new Set<number>(),
          rotation: 0,
          texts: ticks.map((t) => tickText(t)),
        };
    const drawn =
      mode === 'svg'
        ? [...this.shapes.slice(0, this.perf.limit(this.shapes.length))]
        : [];
    if (drawn.length) {
      const z = new Map(
        this.seriesList.map((item, i) => [i, item.zIndex ?? 0]),
      );
      const raised = this.raiseOnHover
        ? (hoveredShape ?? this.focusedShape())?.series
        : undefined;
      if (raised !== this.raisedSeries) {
        this.raisedSeries = raised;
        if (raised !== undefined)
          queueMicrotask(() =>
            this.emit('series-raise', { series: this.seriesLabel(raised) }),
          );
      }
      const rank = (shape: (typeof drawn)[number]) =>
        shape.series === raised
          ? Number.MAX_SAFE_INTEGER
          : (z.get(shape.series) ?? 0);
      // Array.sort is stable: equal zIndex keeps declaration order.
      if (this.raiseOnHover || [...z.values()].some(Boolean))
        drawn.sort((a, b) => rank(a) - rank(b));
    }
    const jump = this.zoomOptions?.snapAnimation === false && this.zoomJump;
    const still =
      this.noAnimation || jump || this.perf.still(this.shapes.length);
    const collision = this.pipeline?.labelCollision;
    const labelled = collision
      ? visibleLabels(
          this.rows.map((_, i) => ({
            name: this.rawCategory(i),
            at: bandStart(i) + band / 2,
            size: horizontal ? 14 : plan.lines[i]![0]!.length * 7,
          })),
          collision.minGap,
          collision.priority,
        )
      : undefined;

    const frame = combo && {
      rows: this.rows,
      totals: sums,
      horizontal,
      plot,
      band,
      bandStart,
      scale,
      ticks,
      percent: this.layout === 'percent',
      format: (value: number) => this.format(value),
    };
    const overlay = (layer: 'below' | 'above') =>
      combo && this.overlays?.render(combo, frame!, layer);

    return html`${this.driller.render((key) => this.text(key))}
      ${
        this.adapt?.hides('toolbar')
          ? nothing
          : (this.tools?.render(width + rail) ?? nothing)
      }
      ${this.renderZoomButtons()} ${this.renderExportTools()}
      ${this.live.controls()} ${this.perf.controls()}
      <svg
        part="svg"
        role=${
          this.accessibility?.roleStructure === 'graphics'
            ? 'graphics-document'
            : 'group'
        }
        aria-labelledby="${this.uid}-title"
        aria-describedby="${this.uid}-desc"
        style=${styleMap({
          '--war-barchart-dim-opacity':
            this.hover?.dimOpacity?.toString() ?? '',
          '--war-bar-hover-fill': this.hover?.fill ?? '',
          '--war-bar-hover-stroke': this.hover?.stroke ?? '',
          cursor: this.interaction?.cursor?.plot ?? '',
        })}
        width=${width}
        height=${height}
        viewBox="0 0 ${width} ${height}"
        class="${this.zoomer.enabled ? 'zoomable' : ''} ${
          this.appearance?.classNames?.plot ?? ''
        }"
        @animationstart=${this.motionStart}
        @animationend=${this.motionEnd}
        @animationcancel=${this.motionEnd}
        @wheel=${{
          handleEvent: (event: WheelEvent) => {
            if (!this.perf.wheel(event)) this.zoomer.wheel(event);
          },
          passive: false,
        }}
        @pointerdown=${(event: PointerEvent) => {
          this.touchEvent(event, 'down');
          if (this.brushStart(event)) return;
          this.zoomer.down(event);
        }}
        @pointermove=${(event: PointerEvent) => {
          this.touchEvent(event, 'move');
          if (this.brushDrag) {
            this.brushMove(event);
            return;
          }
          if (event.pointerType === 'touch' && this.touchConfigured) return;
          this.zoomer.move(event);
          if (this.tooltipOptions?.position === 'pointer') {
            const box = (
              event.currentTarget as Element
            ).getBoundingClientRect();
            this.placeTooltip({
              x: event.clientX - box.left,
              y: event.clientY - box.top,
            });
          }
          this.pickPainted(event, 'hover');
          const box = (event.currentTarget as Element).getBoundingClientRect();
          this.applyMode(
            { x: event.clientX - box.left, y: event.clientY - box.top },
            'pointer',
          );
        }}
        @pointerup=${(event: PointerEvent) => {
          this.touchEvent(event, 'up');
          if (this.brushDrag) {
            this.brushEnd();
            return;
          }
          this.zoomer.up(event);
        }}
        @pointercancel=${(event: PointerEvent) => {
          this.gesture.cancel();
          this.brushDrag = undefined;
          this.brushing = undefined;
          this.zoomer.up(event);
        }}
        @keydown=${(event: KeyboardEvent) => {
          if (this.editor.shortcut(event)) return;
          this.notes.key(event);
          if (!event.defaultPrevented) this.zoomer.key(event);
        }}
        @dblclick=${(event: Event) => {
          if (!(event.target as Element).classList.contains('bar'))
            this.zoomer.reset();
        }}
        @pointerenter=${() => this.live.hold('hover', true)}
        @focusin=${() => this.live.hold('focus', true)}
        @focusout=${() => this.live.hold('focus', false)}
        @pointerleave=${() => {
          this.live.hold('hover', false);
          if (!this.pinned) this.point(undefined);
        }}
        @click=${(event: MouseEvent) => {
          if ((event.target as Element).classList.contains('bar')) return;
          if (this.pickPainted(event, 'click')) return;
          this.pinned = false;
          this.hovered = undefined;
        }}
      >
        <title id="${this.uid}-title">${this.ariaLabel ?? this.label}</title>
        <desc id="${this.uid}-desc">${this.description} ${this.summary()}</desc>
        ${this.renderPatterns()}
        ${this.look?.defs(
          this.uid,
          this.seriesList.length,
          (i) => this.seriesColor(i),
          horizontal,
          plot,
        )}
        ${this.renderPointer(hoveredShape, true)}
        ${this.renderGridLines('below')} ${overlay('below')}
        ${this.notes.under()}
        <g
          aria-hidden=${
            this.editing?.reorderable ||
            categoryAxis.interactive ||
            levels.some((l) => l.collapsible)
              ? nothing
              : 'true'
          }
          @pointerleave=${() => (this.hoveredLabel = undefined)}
        >
          ${ticks.map((tick, tickIndex) => {
            const at = scale(tick);
            return svg`${
              this.grid
                ? svg`<line class="grid-line" part="grid-line"
                    x1=${horizontal ? at : plot.x} x2=${horizontal ? at : plot.x + plot.width}
                    y1=${horizontal ? plot.y : at} y2=${horizontal ? plot.y + plot.height : at}></line>`
                : nothing
            }${
              tickPlan.hidden.has(tickIndex) || this.valueAxis?.hidden
                ? nothing
                : svg`<text class="value-tick" part="tick"
              x=${horizontal ? at : valueSide ? plot.x + plot.width + 6 : plot.x - 6} y=${horizontal ? plot.y + plot.height + 16 : at}
              text-anchor=${tickPlan.rotation ? 'end' : horizontal ? 'middle' : valueSide ? 'start' : 'end'}
              transform=${tickPlan.rotation ? `rotate(${tickPlan.rotation} ${horizontal ? at : valueSide ? plot.x + plot.width + 6 : plot.x - 6} ${horizontal ? plot.y + plot.height + 16 : at})` : nothing}
              dominant-baseline=${horizontal ? 'auto' : 'middle'}>${tickPlan.texts[tickIndex]}</text>`
            }`;
          })}
          ${layout.axes.map((axis) => {
            if (!axis.visible) return nothing;
            const spec = (this.valueAxes ?? [])[axis.index];
            const tinted = spec?.colorMatch
              ? this.seriesColor(
                  this.seriesList.findIndex((i) => i.valueAxisId === spec.id),
                )
              : undefined;
            const say = (value: number) =>
              `${spec?.prefix ?? ''}${this.formatFor(spec, value)}${spec?.suffix ?? ''}`;
            const fixed = horizontal
              ? axis.side === 'end'
                ? plot.y - axis.distance - 6
                : plot.y + plot.height + 16 + axis.distance
              : axis.side === 'end'
                ? plot.x + plot.width + axis.distance + 6
                : plot.x - axis.distance - 6;
            return svg`<g class="second-axis-group" data-axis=${axis.id} aria-hidden="true">
              ${axis.ticks.map((tick) => {
                const at = axis.scale(tick);
                return svg`<text class="value-tick second-axis" part="tick"
                  fill=${tinted ?? nothing}
                  x=${horizontal ? at : fixed} y=${horizontal ? fixed : at}
                  text-anchor=${horizontal ? 'middle' : axis.side === 'end' ? 'start' : 'end'}
                  dominant-baseline=${horizontal ? 'auto' : 'middle'}>${say(tick)}</text>`;
              })}
              ${
                spec?.title
                  ? svg`<text class="axis-title second-axis-title" fill=${tinted ?? nothing}
                      x=${horizontal ? plot.x + plot.width / 2 : fixed + (axis.side === 'end' ? axis.size - 12 : -(axis.size - 12))}
                      y=${horizontal ? fixed + (axis.side === 'end' ? -12 : 12) : plot.y + plot.height / 2}
                      text-anchor="middle">${spec.title}</text>`
                  : nothing
              }
            </g>`;
          })}
          ${breaks.flatMap((b) =>
            [b.from, b.to].map(
              (value) =>
                svg`<path class="axis-break" part="axis-break" fill="none" d=${glyphPath(
                  b.style,
                  horizontal ? scale(value) : plot.x,
                  horizontal ? plot.y : scale(value),
                  horizontal ? plot.height : plot.width,
                  horizontal,
                )}></path>`,
            ),
          )}
          ${minor.map((tick) => {
            const at = scale(tick);
            const edge = horizontal ? plot.y + plot.height : plot.x;
            return svg`<line class="axis minor-tick"
              x1=${horizontal ? at : edge - 3} x2=${horizontal ? at : edge}
              y1=${horizontal ? edge : at} y2=${horizontal ? edge + 3 : at}></line>`;
          })}
          ${renderCategoryAxis({
            axis: categoryOptions,
            plan,
            names: this.rows.map((_, i) => this.rawCategory(i)),
            texts,
            horizontal,
            end: labelEnd,
            plot,
            band,
            bandStart,
            groups,
            collapsed: this.collapsedGroups,
            hovered: hoveredShape?.category ?? this.hoveredLabel,
            selected: new Set(
              this.shapes
                .filter((s) => this.selectedKeys.includes(this.barEvent(s).key))
                .map((s) => s.category),
            ),
            focused: Math.min(this.focusedLabel, this.rows.length - 1),
            skip: (i) => Boolean(i % every) || labelled?.has(i) === false,
            movable: Boolean(this.editing?.reorderable),
            picked: this.editor.picked?.category,
            emit: (type, i) => this.labelEvent(type, i),
            toggle: (path) => this.toggleGroup(path),
            drag: (name, e) => this.editor.dragLabel(name, e),
            key: (i, e) => this.labelKey(i, e),
          })}
          ${
            this.baselineLine?.visible === false
              ? nothing
              : svg`<line class="axis baseline"
                  style=${styleMap({
                    stroke: this.baselineLine?.color ?? '',
                    'stroke-width': `${this.baselineLine?.width ?? 1}`,
                    'stroke-dasharray': this.baselineLine?.dash ?? '',
                  })}
                  x1=${horizontal ? base : plot.x}
                  x2=${horizontal ? base : plot.x + plot.width}
                  y1=${horizontal ? plot.y : base}
                  y2=${horizontal ? plot.y + plot.height : base}></line>`
          }
          ${this.renderAxisTitles(plot, width, height, labelEnd)}
          ${
            this.tooltipOptions?.crosshair && hoveredShape
              ? (() => {
                  const at = bandStart(hoveredShape.category) + band / 2;
                  return svg`<line class="crosshair"
                    x1=${horizontal ? plot.x : at} x2=${horizontal ? plot.x + plot.width : at}
                    y1=${horizontal ? at : plot.y} y2=${horizontal ? at : plot.y + plot.height}></line>`;
                })()
              : nothing
          }
        </g>
        ${this.perf.canvas()}
        ${repeat(
          drawn,
          (shape) => `${this.rawCategory(shape.category)}|${shape.series}`,
          (shape, index) =>
            svg`<path class="bar ${
              this.driller.canDrill(shape.datum) ? 'drillable' : ''
            } ${this.isDim(shape, hoveredShape) ? 'dim' : ''} ${
              hoveredShape?.id === shape.id &&
              (this.hover?.fill || this.hover?.stroke)
                ? 'hovering'
                : ''
            } ${
              this.editor.pending.has(this.barEvent(shape).key) ? 'pending' : ''
            } ${this.notes.isOutlier(shape.value) ? 'outlier' : ''} ${
              this.selectedKeys.includes(this.barEvent(shape).key)
                ? 'selected'
                : ''
            } ${
              this.look?.barClass(
                shape,
                this.selectedKeys.includes(this.barEvent(shape).key),
                hoveredShape?.id === shape.id,
              ) ?? ''
            }" part="bar ${
              this.selectedKeys.includes(this.barEvent(shape).key)
                ? 'bar-selected'
                : ''
            } ${hoveredShape?.id === shape.id ? 'bar-hovered' : ''}"
              role=${
                this.accessibility?.roleStructure === 'graphics'
                  ? 'graphics-symbol'
                  : 'img'
              } data-id=${shape.id}
              aria-label=${
                this.ariaLabelFormatter?.(this.barEvent(shape)) ??
                this.barLabelFormatter?.(this.barEvent(shape)) ??
                `${this.dataLabels?.template ? `${[this.labelText(shape, this.dataLabels, NaN)].flat().join(' ')}. ` : ''}${this.text(
                  'barDescription',
                  {
                    category: this.categoryText(shape.category),
                    series: this.seriesLabel(shape.series),
                    value: this.tooltipValue(shape),
                  },
                )}${
                  this.styles_.get(shape.id)?.label
                    ? `, ${this.styles_.get(shape.id)!.label}`
                    : ''
                }`
              }
              data-hit=${this.modeKeys.has(this.keyOf(shape)) ? '' : nothing}
              aria-pressed=${
                this.selectionMode === 'none'
                  ? nothing
                  : String(this.selectedKeys.includes(this.barEvent(shape).key))
              }
              tabindex=${shape.id === current ? 0 : -1}
              aria-describedby=${
                hoveredShape?.id === shape.id && this.tooltipMode !== 'none'
                  ? `${this.uid}-tip`
                  : nothing
              }
              aria-disabled=${
                this.interaction?.isSelectable?.(
                  shape.datum,
                  this.keyOf(shape),
                ) === false
                  ? 'true'
                  : nothing
              }
              d=${this.barPath(shape)}
              x=${shape.x} y=${shape.y} width=${shape.width} height=${shape.height}
              style="cursor:${
                this.interaction?.cursor?.resolver?.(shape.datum) ??
                this.interaction?.cursor?.bar ??
                ''
              };fill:${this.fillOf(shape)};${this.barLook(shape)}${barMotion({
                options: still
                  ? false
                  : (this.drillMotion() ?? this.zoomMotion()),
                series: (
                  this.seriesList[shape.series] as {
                    animation?: WarBarChartAnimation;
                  }
                ).animation,
                horizontal,
                tier,
                stacked: this.isStacked,
                segment: shape.series,
                rank: staggerRank(
                  index,
                  this.shapes.length,
                  shape.value,
                  values,
                  (this.animation || undefined)?.order,
                ),
              })}transform-origin:${horizontal ? base : 0}px ${horizontal ? 0 : base}px"
              @dblclick=${() => {
                this.emit('bar-dblclick', this.barEvent(shape));
                this.editor.openEditor(
                  this.rawCategory(shape.category),
                  shape.series,
                  'dblclick',
                );
                if (this.drilldown?.trigger === 'dblclick')
                  void this.driller.down(shape.datum, this.segmentOf(shape));
              }}
              @contextmenu=${(event: Event) => {
                if (
                  !this.emit('bar-contextmenu', this.barEvent(shape), {
                    cancelable: true,
                  })
                )
                  event.preventDefault();
              }}
              @pointerleave=${() =>
                this.emit('bar-hover-end', this.barEvent(shape))}
              @pointerenter=${(event: PointerEvent) => {
                if (this.touchConfigured && event.pointerType === 'touch')
                  return;
                this.emit('bar-hover-start', this.barEvent(shape));
                if (this.tooltipOptions?.trigger !== 'click' && !this.pinned)
                  this.point(shape.id);
              }}
              @click=${(event: Event) => {
                if (this.touchConfigured && this.lastPointer === 'touch')
                  return;
                this.clickBar(shape, event);
                this.pinned = Boolean(
                  this.tooltipOptions?.trigger === 'click' ||
                  this.tooltipOptions?.pinnable,
                );
                this.hovered = shape.id;
              }}
              @focus=${() => {
                this.active = shape.id;
                this.hovered = shape.id;
              }}
              @blur=${() => {
                if (!this.pinned) this.hovered = undefined;
              }}
              @keydown=${(event: KeyboardEvent) => this.onKeydown(event, shape)}></path>`,
        )}
        <g aria-hidden="true">
          ${this.encodingLines().map(
            (value) =>
              svg`<line class="threshold-line"
                x1=${horizontal ? scale(value) : plot.x}
                x2=${horizontal ? scale(value) : plot.x + plot.width}
                y1=${horizontal ? plot.y : scale(value)}
                y2=${horizontal ? plot.y + plot.height : scale(value)}></line>`,
          )}
          ${
            this.zeroValueDisplay === 'none'
              ? nothing
              : this.shapes
                  .filter((shape) => shape.value === 0)
                  .map((shape) =>
                    this.zeroValueDisplay === 'label'
                      ? svg`<text class="zero-mark" x=${shape.x + (horizontal ? 4 : shape.width / 2)}
                          y=${horizontal ? shape.y + shape.height / 2 : shape.y - 4}
                          text-anchor=${horizontal ? 'start' : 'middle'}>${this.format(0)}</text>`
                      : svg`<rect class="zero-mark" x=${shape.x} y=${horizontal ? shape.y : shape.y - 1}
                          width=${horizontal ? 2 : shape.width} height=${horizontal ? shape.height : 2}
                          style="fill:${this.colorOf(shape)}"></rect>`,
                  )
          }
          ${
            totals
              ? layout.stackTotals.map((total) => {
                  const options = this.stackLabels ?? {};
                  const gap = options.offset ?? 4;
                  const down = total.value < 0 !== Boolean(valueAxis.reverse);
                  const text =
                    options.formatter?.(
                      total.value,
                      this.rawCategory(total.category),
                    ) ??
                    (options.format
                      ? new Intl.NumberFormat(
                          this.tongue || undefined,
                          options.format,
                        ).format(total.value)
                      : this.format(total.value));
                  return svg`<text class="stack-total" part="stack-total"
                      style=${styleMap({
                        fill: options.style?.color ?? '',
                        'font-size': options.style?.fontSize ?? '',
                        'font-weight': options.style?.fontWeight ?? '',
                      })}
                      x=${horizontal ? total.end + (down ? -gap : gap) : total.along}
                      y=${horizontal ? total.along : total.end + (down ? gap + 8 : -gap)}
                      text-anchor=${horizontal ? (down ? 'end' : 'start') : 'middle'}
                      dominant-baseline=${horizontal ? 'middle' : 'auto'}>${text}</text>`;
                })
              : nothing
          }
        </g>
        ${
          this.layout === 'waterfall' && this.waterfall?.connectors
            ? svg`<g class="connectors" aria-hidden="true">${waterfallConnectors(
                this.shapes,
                horizontal,
              ).map(
                (l) =>
                  svg`<line x1=${l.x1} y1=${l.y1} x2=${l.x2} y2=${l.y2}
                    stroke="var(--war-color-text-muted, currentColor)"
                    stroke-width="1"
                    stroke-dasharray=${this.waterfall?.connectorDash ?? nothing}></line>`,
              )}</g>`
            : nothing
        }
        ${overlay('above')}
        ${
          this.adapt?.hides('dataLabels')
            ? nothing
            : this.renderValueLabels(plot, Boolean(valueAxis.reverse))
        }
        <g aria-hidden="true">${this.nullLabels(base, bandStart, band)}</g>
        ${this.renderGridLines('above')} ${this.notes.over()}
        ${this.renderPointer(hoveredShape, false)}
        ${
          this.interaction?.hit === 'column'
            ? this.rows.map((_, i) => {
                const target = () => this.shapes.find((s) => s.category === i);
                return svg`<rect class="hit-column"
                  x=${horizontal ? plot.x : bandStart(i)}
                  y=${horizontal ? bandStart(i) : plot.y}
                  width=${horizontal ? plot.width : band}
                  height=${horizontal ? band : plot.height}
                  @pointerenter=${() => this.point(target()?.id)}
                  @click=${(event: Event) => {
                    event.stopPropagation();
                    const shape = target();
                    if (shape) this.clickBar(shape, event);
                  }}></rect>`;
              })
            : nothing
        }
        <g class="plugin-layer"></g>
        ${this.editor.overlay()} ${this.live.overlay()}
        ${
          this.brushing
            ? svg`<rect class="brush select-brush" part="brush"
                x=${this.brushing.x0} y=${this.brushing.y0}
                width=${this.brushing.x1 - this.brushing.x0}
                height=${this.brushing.y1 - this.brushing.y0}></rect>`
            : nothing
        }
        ${
          this.zoomer.brush
            ? svg`<rect class="brush"
                x=${horizontal ? plot.x : plot.x + this.zoomer.brush[0] * plot.width}
                y=${horizontal ? plot.y + this.zoomer.brush[0] * plot.height : plot.y}
                width=${horizontal ? plot.width : (this.zoomer.brush[1] - this.zoomer.brush[0]) * plot.width}
                height=${horizontal ? (this.zoomer.brush[1] - this.zoomer.brush[0]) * plot.height : plot.height}></rect>`
            : nothing
        }
      </svg>
      ${this.zoomer.render(
        this.allRows.map((row) =>
          row.values.reduce<number>((sum, v) => sum + (v ?? 0), 0),
        ),
        (key) => this.text(key),
      )}
      ${this.renderTooltip()} ${this.renderEncodingLegend()}
      ${
        this.legend && !this.adapt?.hides('legend')
          ? this.renderSeriesLegend()
          : nothing
      }
      ${
        this.tableToggle
          ? html`<button
              type="button"
              class="table-toggle"
              aria-expanded=${String(this.showDataTable)}
              @click=${() => (this.showDataTable = !this.showDataTable)}
            >
              ${this.text(this.showDataTable ? 'hideTable' : 'showTable')}
            </button>`
          : nothing
      }
      ${this.showDataTable ? this.renderTable() : nothing}
      ${
        this.accessibleTable && !this.showDataTable
          ? html`<div
              class="visually-hidden"
              lang=${this.tongue || nothing}
              dir=${this.mirrored || (!this.textDirection && this.tongue !== '' && isRtl(this.tongue)) ? 'rtl' : 'ltr'}
            >
              ${this.renderTable()}
            </div>`
          : nothing
      }
      ${this.notes.below()} ${this.editor.below()}
      ${this.tools?.overlay() ?? nothing} ${this.access?.overlay() ?? nothing}
      ${this.adapt?.overlay() ?? nothing}
      <p class="sr">${this.summary()}</p>
      <p class="sr plugin-summary"></p>
      ${
        combo && this.overlays
          ? html`<p class="sr overlay-summary">
              ${this.overlays.summary(combo, this.rows, sums, (v) => this.format(v))}
            </p>`
          : nothing
      }
      <p class="sr axis-summary">${this.axisSummary()}</p>
      <p class="sr value-axis-summary">${this.describeValueAxis()}</p>
      <p class="sr data-summary">
        ${this.perf.summary(this.rows.map(rowTotal))}
      </p>
      <p class="sr" role="status">${this.notice}</p>
      ${this.debugPanel ? this.renderIssues() : nothing}`;
  }

  private renderIssues() {
    const groups = new Map<string, DataIssue[]>();
    for (const issue of this.dataIssues)
      groups.set(issue.reason, [...(groups.get(issue.reason) ?? []), issue]);
    return html`<section class="debug-panel" part="debug-panel">
      ${[...groups].map(
        ([reason, list]) =>
          html`<h4>${reason} (${list.length})</h4>
            <ul>
              ${list.map(
                (i) =>
                  html`<li>
                    row ${i.rowIndex}, ${i.field}: ${String(i.raw)}
                  </li>`,
              )}
            </ul>`,
      )}
    </section>`;
  }
}

defineWarElement('bar-chart', WarBarChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-bar-chart': WarBarChart;
  }
}

registerScale('symlog', symlogScale);
