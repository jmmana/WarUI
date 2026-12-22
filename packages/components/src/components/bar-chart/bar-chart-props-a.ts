// Reactive properties, their defaults and documentation.
import { BarChartPropsB } from './bar-chart-props-b.js';
import { type SeriesType as WarBarChartSeriesType } from './bar-chart-morph.js';
import type { WarBarChartAnnotation, WarBarChartAnnotationMode, WarBarChartAnnotationOptions, WarBarChartBand, WarBarChartGridLines, WarBarChartReferenceLine, WarBarChartThresholdLines, WarBarChartStatBand, WarBarChartStatLine, WarBarChartValueAxisRef } from './bar-chart-annotation-types.js';
import type { WarBarChartEditing } from './bar-chart-edit-types.js';
import type { WarBarChartLiveOptions, WarBarChartLiveRender, WarBarChartPlayback, WarBarChartRace, WarBarChartStreaming } from './bar-chart-stream-types.js';
import type { WarBarChartDataPipeline, WarBarChartPerformance } from './bar-chart-perf-types.js';
import { type WarBarChartPlugin, type WarBarChartShape } from './bar-chart-registry.js';
import type { WarBarChartCombo } from './bar-chart-combo.js';
import type { WarBarChartSparkline } from './bar-chart-sparkline.js';
import type { WarBarChartAccessibility } from './bar-chart-access.js';
import type { WarBarChartResponsive } from './bar-chart-adapt.js';
import type { WarBarChartAppearance } from './bar-chart-look.js';
import type { WarBarChartContextMenu, WarBarChartToolbar, WarBarChartToolState } from './bar-chart-toolbar-types.js';
import type { WarBarChartAccessor, WarBarChartAnimation, WarBarChartEncoding, WarBarChartExport, WarBarChartMessages, WarBarChartStateOptions, WarBarChartDrilldown, WarBarChartViewport, WarBarChartZoom, WarBarChartDataLabels } from './bar-chart-types.js';
import { jsonConverter } from './bar-chart-element-data.js';
import type { PropertyDeclarations } from 'lit';

/** Reactive properties of the bar chart, group A. */
export class BarChartPropsA extends BarChartPropsB {
  static override properties: PropertyDeclarations = {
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
    data: { converter: jsonConverter },
    series: { converter: jsonConverter },
    categoryKey: { attribute: 'category-key' },
    valueKey: { attribute: 'value-key' },
    orientation: { reflect: true },
    width: { type: Number },
    height: { type: Number },
    barRatio: { type: Number, attribute: 'bar-ratio' },
    stacked: { type: Boolean },
    seriesField: { attribute: 'series-field' },
    valueFields: { attribute: false },
  };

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
  /** Line, area, scatter and marker series over the bars. Loaded on demand. */
  declare combo: WarBarChartCombo | undefined;
  /** Word-sized bars without axes. Loaded on demand. */
  declare sparkline: boolean | WarBarChartSparkline | undefined;
  /** Theme, palette, gradients, patterns and class names. Loaded on demand. */
  declare appearance: WarBarChartAppearance | undefined;
  /** Extra keys, announcements, sonification and audit. Loaded on demand. */
  declare accessibility: WarBarChartAccessibility | undefined;
  /** Behaviour when space is short. Loaded on demand. */
  declare responsive: WarBarChartResponsive | undefined;
  /** No theme decoration, for your own stylesheet through parts. */
  declare unstyled: boolean;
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
  /** Render mode, budgets and scheduling of large charts. */
  declare performance: WarBarChartPerformance | undefined;
  /** Reductions, virtualization and paging of large data. */
  declare pipeline: WarBarChartDataPipeline | undefined;
  /** Ingest, window, pause and source settings of live data. */
  declare streaming: WarBarChartStreaming | undefined;
  /** How live updates are coalesced into renders. */
  declare liveRender: WarBarChartLiveRender | undefined;
  /** Live re-sorting, bar-race style. */
  declare race: WarBarChartRace | undefined;
  /** Speed and controls of frame playback. */
  declare playback: WarBarChartPlayback | undefined;
  /** Axis, motion and announcement behaviour of live charts. */
  declare liveOptions: WarBarChartLiveOptions | undefined;
  /** Direct manipulation of values and category order. */
  declare editing: WarBarChartEditing | undefined;
  /** Initial rows when the chart owns its data. */
  declare defaultData: unknown;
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
  /** Motion options; `false` disables every animation. */
  declare animation: WarBarChartAnimation | false | undefined;
  /** Colors, patterns and emphasis derived from the values. */
  declare encoding: WarBarChartEncoding | undefined;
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
  /** Category zoom and pan options. */
  declare zoom: WarBarChartZoom | undefined;
  /** Visible window of categories. */
  declare viewport: WarBarChartViewport | undefined;
  /** Drill-down options for hierarchical data. */
  declare drilldown: WarBarChartDrilldown | undefined;
  declare notice: string;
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
  /** Field that names the series of each long-format record. */
  declare seriesField: string | undefined;
  /** Wide-format value columns, one series each. */
  declare valueFields: string[] | undefined;

  constructor() {
    super();
    this.notice = '';
    this.toolState = {};
    this.unstyled = false;
    this.pseudoLocale = false;
    this.data = [];
    this.series = [];
    this.categoryKey = 'category';
    this.valueKey = 'value';
    this.orientation = 'vertical';
    this.height = 300;
    this.barRatio = 0.8;
    this.stacked = false;
  }
}
