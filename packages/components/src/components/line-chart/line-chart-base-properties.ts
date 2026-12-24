import type {
  WarLineChartA11y,
  WarLineChartCrosshair,
  WarLineChartDefaults,
  WarLineChartLegend,
  WarLineChartPlot,
  WarLineChartSeriesEmphasis,
  WarLineChartTheme,
} from './line-chart-fill-types.js';
import type {
  WarLineChartViewport,
  WarLineChartZoom,
} from './line-chart-zoom-types.js';
import type { PropertyDeclarations } from 'lit';
import { jsonConverter, sizeConverter } from './line-chart-constants.js';
import type {
  WarLineChartSeries,
  WarLineChartStroke,
  WarLineChartMissing,
  WarLineChartCurve,
  WarLineChartMarkers,
  WarLineChartPalette,
  WarLineChartColorAssignment,
  WarLineChartDataOptions,
  WarLineChartYAxis,
  WarLineChartXAxis,
  WarLineChartTooltip,
  WarLineChartSize,
  WarLineChartAccessibility,
} from './line-chart-types.js';
import { LineChartSelectionBase } from './line-chart-base-selection.js';

/** Declares the reactive properties of the line chart and their defaults. */
export class LineChartPropertiesBase extends LineChartSelectionBase {
  static override properties: PropertyDeclarations = {
    data: { attribute: false },
    series: { converter: jsonConverter },
    categoryKey: { attribute: 'category-key' },
    valueKey: { attribute: 'value-key' },
    xField: { attribute: 'x-field' },
    yField: { attribute: 'y-field' },
    missing: {},
    stroke: { converter: jsonConverter },
    curve: {},
    orientation: { reflect: true },
    markers: { converter: jsonConverter },
    palette: { reflect: true },
    colorAssignment: { attribute: 'color-assignment' },
    animation: {
      converter: {
        fromAttribute: (v: string | null) =>
          v === 'false' || v === 'off' ? false : v === null ? undefined : true,
      },
    },
    dataOptions: { attribute: false },
    y2Axis: { attribute: false },
    hiddenIds: { state: true },
    emphasized: { state: true },
    emphasis: { converter: jsonConverter },
    crosshair: { converter: jsonConverter },
    a11y: { converter: jsonConverter },
    defaults: { converter: jsonConverter },
    plot: { converter: jsonConverter },
    dimmedIds: { state: true },
    selectedKeys: { state: true },
    keySeries: { state: true },
    announcement: { state: true },
    source: { attribute: false },
    dataVersion: { attribute: false },
    sourceState: { state: true },
    xAxis: { attribute: 'x-axis', converter: jsonConverter },
    zoom: { attribute: false },
    viewport: { attribute: false },
    yAxis: { attribute: 'y-axis', converter: jsonConverter },
    tooltip: { converter: jsonConverter },
    legend: {
      converter: {
        fromAttribute: (v: string | null) =>
          v === 'false' ? false : v === null ? undefined : true,
      },
    },
    renderer: {},
    width: { converter: sizeConverter },
    height: { converter: sizeConverter },
    autoResize: { attribute: 'auto-resize', type: Boolean },
    theme: {
      reflect: true,
      converter: {
        toAttribute: (v?: WarLineChartTheme) => (v?.area ? v.mode : v),
      },
    },
    label: {},
    accessibility: { converter: jsonConverter },
    locale: {},
    measured: { state: true },
    active: { state: true },
  };

  /** Records: an array of objects. */
  declare data: unknown[];

  declare series: WarLineChartSeries[];

  declare categoryKey: string;

  declare valueKey: string;

  /** Alias of `categoryKey`. */
  declare xField: string | undefined;

  /** Alias of `valueKey`. */
  declare yField: string | undefined;

  /** How null and absent values draw: a gap, a bridge or zero. */
  declare missing: WarLineChartMissing;

  declare curve: WarLineChartCurve;
  /**
   * As in `war-bar-chart`: `vertical` (default) draws values going up;
   * `horizontal` runs the categories down the side, which is the "vertically
   * oriented line chart" of curve `monotoneY`.
   */
  declare orientation: 'vertical' | 'horizontal' | undefined;

  /** Stroke options of every series; `series[].stroke` wins. */
  declare stroke: WarLineChartStroke | undefined;

  declare markers: WarLineChartMarkers | undefined;

  declare palette: WarLineChartPalette;

  declare colorAssignment: WarLineChartColorAssignment;

  /** `false` or `{ enabled: false }` turns every animation off. */
  declare animation:
    | boolean
    | {
        enabled?: boolean;
        duration?: number;
        easing?: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
      }
    | undefined;

  declare dataOptions: WarLineChartDataOptions | undefined;

  /** Secondary value axis for series with `axis: 'y2'`. */
  declare y2Axis: WarLineChartYAxis | undefined;

  declare private hiddenIds: ReadonlySet<string>;

  declare private emphasized: string | undefined;

  /** Focus on hover and tap: the opacities of the fills, and `war-series-focus`. */
  declare emphasis: WarLineChartSeriesEmphasis | undefined;

  /** The line at the active point. */
  declare crosshair: WarLineChartCrosshair | undefined;
  /** Fills in forced colours or high contrast. */
  declare a11y: WarLineChartA11y | undefined;
  /** Series defaults: `area.opacity`. */
  declare defaults: WarLineChartDefaults | undefined;
  /** Fill order. */
  declare plot: WarLineChartPlot | undefined;

  declare private dimmedIds: ReadonlySet<string> | undefined;

  declare private selectedKeys: ReadonlySet<string>;

  declare private keySeries: string | undefined;

  declare private announcement: string;

  /** A promise, its factory, a subscribable or an async iterable of data. */
  declare source: unknown;

  declare dataVersion: unknown;

  declare private sourceState: {
    status: 'idle' | 'loading' | 'error' | 'ready';
    error?: unknown;
  };

  declare xAxis: WarLineChartXAxis | undefined;

  /** Zoom and pan of the x axis; off until set. */
  declare zoom: WarLineChartZoom | undefined;

  /** The visible window of the x axis; all the data when unset. */
  declare viewport: WarLineChartViewport | undefined;

  declare yAxis: WarLineChartYAxis | undefined;

  declare tooltip: WarLineChartTooltip | undefined;

  declare legend: boolean | WarLineChartLegend | undefined;

  /** `canvas` paints the lines and markers on a canvas; the rest stays SVG. */
  declare renderer: 'svg' | 'canvas' | undefined;

  /** Pixels, or `auto` / `100%` to follow the parent. */
  declare width: WarLineChartSize | undefined;

  declare height: WarLineChartSize | undefined;

  declare autoResize: boolean;

  declare theme: 'auto' | 'light' | 'dark' | WarLineChartTheme;

  /** Accessible name. */
  declare label: string;

  declare accessibility: WarLineChartAccessibility | undefined;

  declare locale: string | undefined;

  declare private measured: { width: number; height: number };

  declare private active: number | undefined;

  constructor() {
    super();
    this.data = [];
    this.series = [];
    this.categoryKey = 'category';
    this.valueKey = 'value';
    this.missing = 'gap';
    this.curve = 'linear';
    this.palette = 'default';
    this.colorAssignment = 'byIndex';
    this.hiddenIds = new Set();
    this.selectedKeys = new Set();
    this.announcement = '';
    this.autoResize = true;
    this.theme = 'auto';
    this.label = '';
    this.measured = { width: 0, height: 0 };
  }
}
