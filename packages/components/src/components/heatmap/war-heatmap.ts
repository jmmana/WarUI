import {
  html,
  nothing,
  svg,
  type PropertyDeclarations,
  type PropertyValues,
  type SVGTemplateResult,
} from 'lit';
import type * as Cluster from './features/cluster.js';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import {
  field,
  WarChartElement,
  type ChartBox,
} from '../chart-kit/chart-element.js';
import type {
  WarChartMark,
  WarChartState,
  WarChartTableData,
} from '../chart-kit/chart-types.js';
import {
  binGrid,
  coarsen,
  combineValues,
  correlationGrid,
  densityGrid,
  matrixGrid,
  pivotGrid,
  timeGrid,
  type WarHeatmapCombine,
  type WarHeatmapCombineFn,
  type WarHeatmapGrid,
  type WarHeatmapLinkage,
  type WarHeatmapMerge,
} from './heatmap-data.js';
import {
  loadHeatmapModule,
  loadedHeatmapModules,
  type HeatmapModuleName,
} from './heatmap-modules.js';
import { THEME_OPTIONS, parseTheme, serializeTheme } from './heatmap-theme.js';
import type { CrunchJob, CrunchTask } from './heatmap-crunch.js';
import type { TileLoader, TileManager } from './heatmap-tiles.js';
import { defineFeatures } from '../../base/features.js';
/** Loads one tile of a tiled heatmap. */
export type WarHeatmapTileLoader = TileLoader;

export type WarHeatmapVariant =
  | 'matrix'
  | 'calendar'
  | 'weekhour'
  | 'month'
  | 'correlation'
  | 'density'
  | 'bins';
export type WarHeatmapScale = 'linear' | 'log' | 'power';
export type WarHeatmapPalette = 'primary' | 'heat' | 'success' | 'cool';
export type WarHeatmapShape = 'rect' | 'circle' | 'diamond' | 'hexagon';
export type WarHeatmapLine = 'none' | 'label' | 'total';
export interface WarHeatmapRule {
  min?: number;
  max?: number;
  color?: string;
  outline?: boolean;
  label?: string;
}
export interface WarHeatmapNote {
  row: string;
  column: string;
  text: string;
}
export interface WarHeatmapGroup {
  label: string;
  members: string[];
}
export interface WarHeatmapCellContext {
  row: string;
  column: string;
  value: number | null;
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface WarHeatmapView extends WarChartState {
  zoom: number;
  scrollX: number;
  scrollY: number;
  range: [number, number] | null;
  collapsed: string[];
  rowOrder: string[];
}

const palettes: Record<WarHeatmapPalette, string[]> = {
  primary: ['var(--war-color-surface)', 'var(--war-color-primary)'],
  heat: [
    'var(--war-color-surface)',
    'var(--war-color-warning)',
    'var(--war-color-danger)',
  ],
  success: ['var(--war-color-surface)', 'var(--war-color-success)'],
  cool: [
    'var(--war-color-surface)',
    'var(--war-color-info)',
    'var(--war-color-primary)',
  ],
};
const mix = (a: string, b: string, t: number) =>
  `color-mix(in srgb, ${b} ${Math.round(t * 100)}%, ${a})`;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Heatmap: a grid of coloured cells from a matrix, flat records, dates or
 * points. Missing cells are never counted as zero.
 *
 * @element war-heatmap
 * @fires {CustomEvent} war-item-click - A cell was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a cell.
 * @fires {CustomEvent} war-item-menu - Context menu of a cell (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-drill - A cell was opened or closed.
 * @fires {CustomEvent} war-sort-change - Rows or columns were reordered.
 * @fires {CustomEvent} war-range-change - The shown value range changed.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One cell.
 * @csspart cell-label - The value inside a cell.
 * @csspart axis - Row and column labels.
 * @csspart scale - The colour legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-heatmap-low - Colour of the lowest value.
 * @cssprop --war-heatmap-high - Colour of the highest value.
 */
export class WarHeatmap extends WarChartElement {
  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    cluster: {
      props: { cluster: '' },
      load: () => import('./features/cluster.js'),
    },
  });

  static override properties: PropertyDeclarations = {
    variant: { type: String, reflect: true },
    rows: { attribute: false },
    columns: { attribute: false },
    xField: { type: String, attribute: 'x-field' },
    yField: { type: String, attribute: 'y-field' },
    secondaryField: { type: String, attribute: 'secondary-field' },
    secondaryEncoding: { type: String, attribute: 'secondary-encoding' },
    combine: { attribute: false },
    binsX: { attribute: false },
    binsY: { attribute: false },
    timeField: { type: String, attribute: 'time-field' },
    timeZone: { type: String, attribute: 'time-zone' },
    weekStart: { type: Number, attribute: 'week-start' },
    hour12: { attribute: false },
    pointRadius: { type: Number, attribute: 'point-radius' },
    weightField: { type: String, attribute: 'weight-field' },
    windowSize: { type: Number, attribute: 'window-size' },
    paused: { type: Boolean, reflect: true },
    palette: { type: String },
    stops: { attribute: false },
    reverse: { type: Boolean },
    midpoint: { type: Number },
    scale: { type: String },
    exponent: { type: Number },
    classes: { type: Number },
    classing: { type: String },
    domain: { attribute: false },
    trim: { type: Number },
    categoryColors: { attribute: false },
    normalizeBy: { type: String, attribute: 'normalize-by' },
    rules: { attribute: false },
    noData: { type: String, attribute: 'no-data' },
    shape: { type: String },
    cellSize: { type: Number, attribute: 'cell-size' },
    square: { type: Boolean },
    gap: { type: Number },
    gapY: { type: Number, attribute: 'gap-y' },
    radius: { type: Number },
    borderWidth: { type: Number, attribute: 'border-width' },
    showValues: { type: Boolean, attribute: 'show-values' },
    labelMinSize: { type: Number, attribute: 'label-min-size' },
    sizeCells: { type: Boolean, attribute: 'size-cells' },
    cellIcon: { attribute: false },
    renderCell: { attribute: false },
    xAxis: { type: String, attribute: 'x-axis' },
    yAxis: { type: String, attribute: 'y-axis' },
    labelRotation: { type: Number, attribute: 'label-rotation' },
    labelLength: { type: Number, attribute: 'label-length' },
    labelEvery: { type: Number, attribute: 'label-every' },
    xTitle: { type: String, attribute: 'x-title' },
    yTitle: { type: String, attribute: 'y-title' },
    tickFormat: { attribute: false },
    columnGroups: { attribute: false },
    collapsedGroups: { attribute: false },
    sortRows: { type: String, attribute: 'sort-rows' },
    sortColumns: { type: String, attribute: 'sort-columns' },
    rowOrder: { attribute: false },
    reorderable: { type: Boolean },
    marginals: { type: Boolean },
    scaleLegend: { type: String, attribute: 'scale-legend' },
    legendTitle: { type: String, attribute: 'legend-title' },
    legendTicks: { type: Number, attribute: 'legend-ticks' },
    valueRange: { attribute: false },
    crosshair: { type: Boolean },
    brush: { type: Boolean },
    headerSelect: { type: Boolean, attribute: 'header-select' },
    zoom: { type: Number },
    scrollX: { type: Number },
    scrollY: { type: Number },
    keymap: { attribute: false },
    detailData: { attribute: false },
    triangle: { type: String },
    hideDiagonal: { type: Boolean, attribute: 'hide-diagonal' },
    cluster: { type: String },
    distance: { type: String },
    backgroundImage: { type: String, attribute: 'background-image' },
    overlayOpacity: { type: Number, attribute: 'overlay-opacity' },
    notes: { attribute: false },
    compareMode: { type: String, attribute: 'compare-mode' },
    anomaly: { type: Number },
    summary: { type: Boolean },
    detail_: { state: true },
    overrides: { state: true },
    calendarSystem: { type: String, attribute: 'calendar-system' },
    tileLoader: { attribute: false },
    tileSize: { type: Number, attribute: 'tile-size' },
    renderer: { type: String },
    autoThreshold: { type: Number, attribute: 'auto-threshold' },
    tooltipTemplate: { attribute: false },
    refinementSteps: { type: Number, attribute: 'refinement-steps' },
    refineDelay: { type: Number, attribute: 'refine-delay' },
    worker: { type: Boolean },
    refineStep: { state: true },
  };

  /** Calendar for month and week labels (`islamic`, `persian`, `buddhist`, `japanese`); dates stay absolute. */
  declare calendarSystem: string;
  /** Loads the values of a tile; only tiles near the viewport are requested. `rows` and `columns` give the extent. */
  declare tileLoader: WarHeatmapTileLoader | undefined;
  declare tileSize: number;
  /** `svg`, `canvas` or `auto` (canvas above `autoThreshold` cells). Canvas paints rectangular cells. */
  declare renderer: 'auto' | 'svg' | 'canvas';
  declare autoThreshold: number;
  /** Custom tooltip content from `{ row, column, value, text }`. */
  declare tooltipTemplate:
    | ((context: {
        row: string;
        column: string;
        value: number | null;
        text: string;
      }) => unknown)
    | undefined;
  /** Number of refinement steps; 0 draws the full picture at once. */
  declare refinementSteps: number;
  declare refineDelay: number;
  /** Run `runJob()` in a worker. */
  declare worker: boolean;
  declare private refineStep: number;

  declare variant: WarHeatmapVariant;
  declare rows: string[] | undefined;
  declare columns: string[] | undefined;
  declare xField: string;
  declare yField: string;
  declare secondaryField: string;
  declare secondaryEncoding: 'size' | 'opacity' | 'label' | 'split';
  /** How several values of one cell are combined. */
  declare combine: WarHeatmapCombine | WarHeatmapCombineFn;
  /** Number of bins, or their edges, in `bins` variant. */
  declare binsX: number | number[];
  declare binsY: number | number[];
  declare timeField: string;
  declare timeZone: string;
  declare weekStart: number;
  declare hour12: boolean | undefined;
  declare pointRadius: number;
  declare weightField: string;
  /** Keeps only the last columns. */
  declare windowSize: number;
  declare paused: boolean;
  declare palette: WarHeatmapPalette;
  /** Own colours from low to high, or with positions from 0 to 1. */
  declare stops: (string | { offset: number; color: string })[] | undefined;
  declare reverse: boolean;
  declare midpoint: number | undefined;
  declare scale: WarHeatmapScale;
  declare exponent: number;
  /** Number of colour steps; 0 is continuous. */
  declare classes: number;
  declare classing: 'equal' | 'quantile';
  declare domain: [number, number] | undefined;
  /** Percent of values ignored at each end of the colour domain. */
  declare trim: number;
  /** Colours of non numeric cells, by their text. */
  declare categoryColors: Record<string, string> | undefined;
  declare normalizeBy: 'none' | 'row' | 'column';
  declare rules: WarHeatmapRule[] | undefined;
  declare noData: 'blank' | 'pattern' | 'hide';
  declare shape: WarHeatmapShape;
  /** Fixed cell side in pixels; 0 stretches to fit. */
  declare cellSize: number;
  declare square: boolean;
  declare gap: number;
  declare gapY: number | undefined;
  declare radius: number;
  declare borderWidth: number;
  declare showValues: boolean;
  declare labelMinSize: number;
  declare sizeCells: boolean;
  declare cellIcon:
    ((value: number | null, row: string, column: string) => string) | undefined;
  /** Returns the SVG path of a cell. */
  declare renderCell: ((cell: WarHeatmapCellContext) => string) | undefined;
  declare xAxis: 'top' | 'bottom' | 'none';
  declare yAxis: 'start' | 'end' | 'none';
  declare labelRotation: number;
  declare labelLength: number;
  declare labelEvery: number;
  declare xTitle: string;
  declare yTitle: string;
  declare tickFormat: ((label: string, axis: 'x' | 'y') => string) | undefined;
  declare columnGroups: WarHeatmapGroup[] | undefined;
  declare collapsedGroups: string[];
  declare sortRows: WarHeatmapLine;
  declare sortColumns: WarHeatmapLine;
  declare rowOrder: string[] | undefined;
  declare reorderable: boolean;
  declare marginals: boolean;
  declare scaleLegend: 'top' | 'bottom' | 'none';
  declare legendTitle: string;
  declare legendTicks: number;
  declare valueRange: [number, number] | null;
  declare crosshair: boolean;
  declare brush: boolean;
  declare headerSelect: boolean;
  declare zoom: number;
  declare scrollX: number;
  declare scrollY: number;
  declare keymap: Record<string, string> | undefined;
  /** Returns the records or matrix behind a cell. */
  declare detailData: ((row: string, column: string) => unknown[]) | undefined;
  declare triangle: 'full' | 'lower' | 'upper';
  declare hideDiagonal: boolean;
  declare cluster: WarHeatmapLinkage | '';
  declare distance: 'euclidean' | 'correlation';
  declare backgroundImage: string;
  declare overlayOpacity: number;
  declare notes: WarHeatmapNote[] | undefined;
  /** What to show when `compareData` is set. */
  declare compareMode: 'current' | 'baseline' | 'difference';
  /** Outlines cells this many standard deviations from the mean. */
  declare anomaly: number;
  declare summary: boolean;
  declare private detail_: unknown;
  declare private overrides: Map<string, number | null>;

  private grid: WarHeatmapGrid = {
    rows: [],
    columns: [],
    values: [],
    second: [],
    warnings: [],
  };
  private baseline: WarHeatmapGrid | undefined;
  private cells = new Map<
    string,
    { row: number; column: number; value: number | null }
  >();
  private numbers: number[] = [];
  private merges: WarHeatmapMerge[] = [];
  private leaves: number[] = [];
  private reported = '';
  private brushing = '';
  private dragged = '';
  private visibleCells = 0;
  private useCanvas = false;
  private paint: {
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    opacity: number;
  }[] = [];
  private paintBox = { x: 0, y: 0, width: 0, height: 0 };
  private colorCache = new Map<string, string>();
  private tiles?: TileManager;
  private tileMatrix: (number | null)[][] = [];
  private tileRange = '';
  private tileFlush?: ReturnType<typeof setTimeout>;
  private refineTimer?: ReturnType<typeof setTimeout>;
  private job?: CrunchJob;
  private cost = 0;

  constructor() {
    super();
    this.variant = 'matrix';
    this.calendarSystem = '';
    this.tileLoader = undefined;
    this.tileSize = 16;
    this.renderer = 'svg';
    this.autoThreshold = 2000;
    this.refinementSteps = 0;
    this.refineDelay = 120;
    this.worker = false;
    this.refineStep = 0;
    this.xField = 'x';
    this.yField = 'y';
    this.secondaryField = '';
    this.secondaryEncoding = 'size';
    this.combine = 'sum';
    this.binsX = 10;
    this.binsY = 8;
    this.timeField = 'time';
    this.timeZone = 'UTC';
    this.weekStart = 1;
    this.pointRadius = 6;
    this.weightField = '';
    this.windowSize = 0;
    this.paused = false;
    this.palette = 'primary';
    this.reverse = false;
    this.scale = 'linear';
    this.exponent = 0.5;
    this.classes = 0;
    this.classing = 'equal';
    this.trim = 0;
    this.normalizeBy = 'none';
    this.noData = 'pattern';
    this.shape = 'rect';
    this.cellSize = 0;
    this.square = false;
    this.gap = 2;
    this.radius = 2;
    this.borderWidth = 0;
    this.showValues = false;
    this.labelMinSize = 22;
    this.sizeCells = false;
    this.xAxis = 'bottom';
    this.yAxis = 'start';
    this.labelRotation = 0;
    this.labelLength = 10;
    this.labelEvery = 0;
    this.xTitle = '';
    this.yTitle = '';
    this.collapsedGroups = [];
    this.sortRows = 'none';
    this.sortColumns = 'none';
    this.reorderable = false;
    this.marginals = false;
    this.scaleLegend = 'bottom';
    this.legendTitle = '';
    this.legendTicks = 3;
    this.valueRange = null;
    this.crosshair = false;
    this.brush = false;
    this.headerSelect = false;
    this.zoom = 1;
    this.scrollX = 0;
    this.scrollY = 0;
    this.triangle = 'full';
    this.hideDiagonal = false;
    this.cluster = '';
    this.distance = 'euclidean';
    this.backgroundImage = '';
    this.overlayOpacity = 0.75;
    this.compareMode = 'current';
    this.anomaly = 0;
    this.summary = false;
    this.detail_ = null;
    this.overrides = new Map();
    this.legend = 'none';
  }

  private read(records: unknown[]): WarHeatmapGrid {
    if (!records.length)
      return {
        rows: [],
        columns: [],
        values: [],
        second: [],
        warnings: [],
      };
    const v = this.variant;
    if (v === 'calendar' || v === 'weekhour' || v === 'month')
      return timeGrid(records, {
        field: this.timeField,
        value: records.some((r) => field(r, this.valueField) !== undefined)
          ? this.valueField
          : '',
        bucket:
          v === 'calendar' ? 'day' : v === 'month' ? 'month' : 'weekday-hour',
        zone: this.timeZone,
        weekStart: this.weekStart,
        locale: this.resolvedLocale,
        hour12: this.hour12,
        calendar: this.calendarSystem,
        combine: this.combine,
      });
    if (v === 'correlation') return correlationGrid(records);
    if (v === 'density')
      return densityGrid(
        records,
        this.xField,
        this.yField,
        this.weightField,
        this.pointRadius,
      );
    if (v === 'bins')
      return binGrid(records, this.xField, this.yField, this.binsX, this.binsY);
    if (Array.isArray(records[0])) {
      const grid = matrixGrid(records as unknown[][], this.rows, this.columns);
      if (this.categoryColors) grid.warnings = [];
      return grid;
    }
    return pivotGrid(records, {
      x: this.xField,
      y: this.yField,
      value: this.valueField,
      second: this.secondaryField,
      combine: this.combine,
      rows: this.rows,
      columns: this.columns,
    });
  }

  /** Applies windowing, collapsed groups, ordering and clustering. */
  private arrange(grid: WarHeatmapGrid): WarHeatmapGrid {
    let g = grid;
    const columns = (indexes: number[]): WarHeatmapGrid => ({
      ...g,
      columns: indexes.map((i) => g.columns[i]!),
      values: g.values.map((row) => indexes.map((i) => row[i]!)),
      second: g.second.map((row) => indexes.map((i) => row[i]!)),
    });
    const rows = (indexes: number[]): WarHeatmapGrid => ({
      ...g,
      rows: indexes.map((i) => g.rows[i]!),
      values: indexes.map((i) => g.values[i]!),
      second: g.second.length ? indexes.map((i) => g.second[i]!) : [],
    });
    if (this.windowSize && g.columns.length > this.windowSize)
      g = columns(
        [...g.columns.keys()].slice(g.columns.length - this.windowSize),
      );
    for (const group of this.columnGroups ?? []) {
      if (!this.collapsedGroups.includes(group.label)) continue;
      const at = group.members
        .map((m) => g.columns.indexOf(m))
        .filter((i) => i >= 0);
      if (!at.length) continue;
      const fold = (row: (number | null)[]) => {
        const sum = combineValues(
          at.flatMap((i) => row[i] ?? []),
          this.combine,
        );
        return row.flatMap((v, i) =>
          i === at[0] ? [sum] : at.includes(i) ? [] : [v],
        );
      };
      g = {
        ...g,
        columns: g.columns.flatMap((c, i) =>
          i === at[0] ? [group.label] : at.includes(i) ? [] : [c],
        ),
        values: g.values.map(fold),
        second: g.second.map(fold),
      };
    }
    const total = (line: (number | null)[]) =>
      line.reduce<number>((s, v) => s + (v ?? 0), 0);
    const collator = new Intl.Collator(this.resolvedLocale, { numeric: true });
    const sorted = (
      names: string[],
      how: WarHeatmapLine,
      line: (i: number) => (number | null)[],
    ) =>
      [...names.keys()].sort((a, b) =>
        how === 'label'
          ? collator.compare(names[a]!, names[b]!)
          : total(line(b)) - total(line(a)),
      );
    if (this.sortRows !== 'none')
      g = rows(sorted(g.rows, this.sortRows, (i) => g.values[i]!));
    if (this.sortColumns !== 'none')
      g = columns(
        sorted(g.columns, this.sortColumns, (i) => g.values.map((r) => r[i]!)),
      );
    if (this.rowOrder) {
      const order = this.rowOrder;
      g = rows(
        [...g.rows.keys()].sort(
          (a, b) => order.indexOf(g.rows[a]!) - order.indexOf(g.rows[b]!),
        ),
      );
    }
    this.merges = [];
    if (this.cluster && g.rows.length > 1) {
      const tree = this.feature<typeof Cluster>('cluster')?.run(
        g.values,
        this.cluster,
        this.distance,
      );
      if (tree) {
        this.merges = tree.merges;
        this.leaves = tree.order;
        g = rows(tree.order);
      }
    }
    if (this.refinementSteps > 0 && this.refineStep < this.refinementSteps)
      g = coarsen(g, 2 ** (this.refinementSteps - this.refineStep));
    return g;
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    const start = performance.now();
    const detail = this.detail_ as { records: unknown[] } | null;
    const source = detail?.records ?? records;
    let grid = this.read(source);
    this.baseline = this.compareData ? this.read(this.compareData) : undefined;
    if (this.baseline && this.compareMode !== 'current') {
      const base = this.baseline;
      grid = {
        ...grid,
        values: grid.values.map((row, y) =>
          row.map((v, x) => {
            const was = base.values[y]?.[x] ?? null;
            if (this.compareMode === 'baseline') return was;
            return v === null || was === null ? null : v - was;
          }),
        ),
      };
    }
    this.grid = this.arrange(grid);
    const g = this.grid;
    this.cells = new Map();
    this.numbers = [];
    const marks: WarChartMark[] = [];
    g.rows.forEach((row, y) =>
      g.columns.forEach((column, x) => {
        const key = `${row} · ${column}`;
        const over = this.overrides.get(key);
        const value = over === undefined ? g.values[y]![x]! : over;
        g.values[y]![x] = value;
        const hidden =
          (this.triangle === 'lower' && x > y) ||
          (this.triangle === 'upper' && x < y) ||
          (this.hideDiagonal && x === y);
        if (hidden) return;
        if (value !== null) this.numbers.push(value);
        this.cells.set(key, { row: y, column: x, value });
        marks.push({
          key,
          label: key,
          value: value ?? NaN,
          color: '',
          raw: this.category(row, column, source) ?? {
            row,
            column,
            value,
          },
        });
      }),
    );
    this.numbers.sort((a, b) => a - b);
    for (const mark of marks) mark.color = this.colorOf(mark);
    if (this.categoryColors && marks.every((m) => Number.isNaN(m.value)))
      for (const mark of marks) mark.value = 0;
    const report = g.warnings.join('\n');
    if (report && report !== this.reported)
      this.emit('data-warning', { warnings: this.getWarnings() });
    this.reported = report;
    this.cost = performance.now() - start;
    return marks;
  }

  /** Text of a categorical cell. */
  private category(
    row: string,
    column: string,
    source: unknown[],
  ): { row: string; column: string; category: string } | undefined {
    if (!this.categoryColors) return undefined;
    const y = (this.rows ?? []).indexOf(row);
    const x = (this.columns ?? []).indexOf(column);
    const matrix = (source[y < 0 ? Number(row) - 1 : y] ?? []) as unknown[];
    const found = Array.isArray(matrix)
      ? matrix[x < 0 ? Number(column) - 1 : x]
      : field(
          source.find(
            (r) =>
              String(field(r, this.xField) as string) === column &&
              String(field(r, this.yField) as string) === row,
          ),
          this.valueField,
        );
    return { row, column, category: String((found as string) ?? '') };
  }

  private get colorStops(): { offset: number; color: string }[] {
    let list = this.stops ?? palettes[this.palette];
    if (!this.stops && this.midpoint !== undefined)
      list = [
        'var(--war-color-danger)',
        'var(--war-color-surface)',
        'var(--war-color-primary)',
      ];
    const stops = list.map((s, i) =>
      typeof s === 'string'
        ? { offset: i / (list.length - 1 || 1), color: s }
        : s,
    );
    if (!this.stops) {
      stops[0]!.color = `var(--war-heatmap-low, ${stops[0]!.color})`;
      const last = stops.at(-1)!;
      last.color = `var(--war-heatmap-high, ${last.color})`;
    }
    return stops;
  }

  /** Smallest and largest value of the colour domain. */
  getDomain(): [number, number] {
    if (this.domain) return this.domain;
    if (this.variant === 'correlation') return [-1, 1];
    const n = this.numbers;
    if (!n.length) return [0, 1];
    const cut = Math.floor((n.length * this.trim) / 100);
    return [n[cut]!, n[n.length - 1 - cut]!];
  }

  /** Position of a value on the colour ramp, from 0 to 1. */
  private position(value: number, low: number, high: number): number {
    if (this.midpoint !== undefined) {
      const reach = Math.max(high - this.midpoint, this.midpoint - low) || 1;
      return clamp(0.5 + (value - this.midpoint) / reach / 2);
    }
    let t: number;
    if (this.classes && this.classing === 'quantile') {
      const below = this.numbers.filter((n) => n < value).length;
      t = below / (this.numbers.length || 1);
    } else if (this.scale === 'log') {
      const log = (v: number) => Math.log1p(Math.max(0, v - low));
      t = log(value) / (log(high) || 1);
    } else {
      t = (value - low) / (high - low || 1);
      if (this.scale === 'power') t = clamp(t) ** this.exponent;
    }
    t = clamp(t);
    return this.classes
      ? Math.min(this.classes - 1, Math.floor(t * this.classes)) /
          (this.classes - 1 || 1)
      : t;
  }

  private ramp(t: number): string {
    const stops = this.colorStops;
    const at = this.reverse ? 1 - t : t;
    const next = stops.findIndex((s) => s.offset >= at);
    if (next <= 0) return stops[next === 0 ? 0 : stops.length - 1]!.color;
    const a = stops[next - 1]!;
    const b = stops[next]!;
    return mix(a.color, b.color, (at - a.offset) / (b.offset - a.offset || 1));
  }

  /** The number used for colour, after row or column normalisation. */
  private colorValue(key: string): [number, number, number] {
    const cell = this.cells.get(key)!;
    const value = cell.value!;
    if (this.normalizeBy === 'none') return [value, ...this.getDomain()];
    const line =
      this.normalizeBy === 'row'
        ? this.grid.values[cell.row]!
        : this.grid.values.map((r) => r[cell.column]!);
    const numbers = line.filter((v): v is number => v !== null);
    return [value, Math.min(...numbers), Math.max(...numbers)];
  }

  private colorOf(mark: WarChartMark): string {
    const category = field(mark.raw, 'category') as string | undefined;
    if (this.categoryColors)
      return (
        this.categoryColors[category ?? ''] ?? 'var(--war-color-secondary)'
      );
    if (Number.isNaN(mark.value)) return 'var(--war-color-surface)';
    const threshold = [...(this.thresholds ?? [])]
      .sort((a, b) => b.from - a.from)
      .find((t) => mark.value >= t.from);
    if (threshold) return threshold.color;
    const rule = this.ruleOf(mark.value);
    return (
      rule?.color ?? this.ramp(this.position(...this.colorValue(mark.key)))
    );
  }

  private ruleOf(value: number): WarHeatmapRule | undefined {
    return this.rules?.find(
      (r) => value >= (r.min ?? -Infinity) && value <= (r.max ?? Infinity),
    );
  }

  isAnomaly(key: string): boolean {
    const value = this.cells.get(key)?.value;
    const n = this.numbers;
    if (!this.anomaly || value === undefined || value === null) return false;
    const mean = n.reduce((s, v) => s + v, 0) / n.length;
    const spread = Math.sqrt(
      n.reduce((s, v) => s + (v - mean) ** 2, 0) / n.length,
    );
    return Math.abs(value - mean) > this.anomaly * (spread || 1);
  }

  /** Problems found in the data. */
  getWarnings(): string[] {
    return [...this.grid.warnings];
  }

  /** A copy of the drawn grid. */
  getGrid(): {
    rows: string[];
    columns: string[];
    values: (number | null)[][];
  } {
    const { rows, columns, values } = this.grid;
    return {
      rows: [...rows],
      columns: [...columns],
      values: values.map((r) => [...r]),
    };
  }

  /** Time of the last data pass and how many cells are drawn. */
  getMetrics(): { cells: number; drawn: number; prepareMs: number } {
    return {
      cells: this.cells.size,
      drawn: this.visibleCells,
      prepareMs: this.cost,
    };
  }

  /** Changes single cells without replacing `data`. */
  updateCells(
    cells: { row: string; column: string; value: number | null }[],
  ): void {
    const next = new Map(this.overrides);
    for (const c of cells) next.set(`${c.row} · ${c.column}`, c.value);
    this.overrides = next;
  }

  /** Adds a column on the right of a matrix. */
  appendColumn(column: string, values: (number | null)[]): void {
    if (this.paused) return;
    const size = this.windowSize || Infinity;
    this.columns = [...(this.columns ?? this.grid.columns), column].slice(
      -size,
    );
    this.data = (this.data as unknown[][]).map((row, i) =>
      [...row, values[i] ?? null].slice(-size),
    );
  }

  /** Moves a row to a new position. */
  moveRow(row: string, to: number): void {
    const order = this.grid.rows.filter((r) => r !== row);
    order.splice(Math.max(0, Math.min(order.length, to)), 0, row);
    this.sortRows = 'none';
    this.rowOrder = order;
    this.emit('sort-change', { rows: order });
  }

  sortBy(axis: 'rows' | 'columns', how: WarHeatmapLine): void {
    if (axis === 'rows') this.sortRows = how;
    else this.sortColumns = how;
    this.rowOrder = undefined;
    this.emit('sort-change', { axis, by: how });
  }

  setRange(range: [number, number] | null): void {
    this.valueRange = range;
    this.emit('range-change', { range });
  }

  toggleGroup(label: string): void {
    this.collapsedGroups = this.collapsedGroups.includes(label)
      ? this.collapsedGroups.filter((l) => l !== label)
      : [...this.collapsedGroups, label];
  }

  /** Selects every cell of the rectangle between two cell keys. */
  selectRange(from: string, to: string): void {
    const a = this.cells.get(from);
    const b = this.cells.get(to);
    if (!a || !b || this.selectionMode !== 'multiple') return;
    const within = (v: number, x: number, y: number) =>
      v >= Math.min(x, y) && v <= Math.max(x, y);
    this.setSelection(
      [...this.cells]
        .filter(
          ([, c]) =>
            within(c.row, a.row, b.row) && within(c.column, a.column, b.column),
        )
        .map(([key]) => key),
    );
  }

  /** Selects a whole row or column by its label. */
  selectLine(axis: 'row' | 'column', label: string): void {
    if (this.selectionMode !== 'multiple') return;
    const names = axis === 'row' ? this.grid.rows : this.grid.columns;
    this.setSelection(
      [...this.cells]
        .filter(([, c]) => names[c[axis]] === label)
        .map(([key]) => key),
    );
  }

  override drillDown(key: string): boolean {
    const cell = this.cells.get(key);
    if (!this.detailData || !cell || this.detail_) return false;
    const records = this.detailData(
      this.grid.rows[cell.row]!,
      this.grid.columns[cell.column]!,
    );
    this.detail_ = { key, records };
    this.emit('drill', { path: [key] });
    return true;
  }

  override drillUp(): void {
    if (!this.detail_) return;
    this.detail_ = null;
    this.emit('drill', { path: [] });
  }

  override getState(): WarHeatmapView {
    return {
      ...super.getState(),
      zoom: this.zoom,
      scrollX: this.scrollX,
      scrollY: this.scrollY,
      range: this.valueRange,
      collapsed: [...this.collapsedGroups],
      rowOrder: [...this.grid.rows],
    };
  }

  override setState(state: Partial<WarHeatmapView>): void {
    super.setState(state);
    if (state.zoom !== undefined) this.zoom = state.zoom;
    if (state.scrollX !== undefined) this.scrollX = state.scrollX;
    if (state.scrollY !== undefined) this.scrollY = state.scrollY;
    if (state.range !== undefined) this.valueRange = state.range;
    if (state.collapsed) this.collapsedGroups = [...state.collapsed];
    if (state.rowOrder) this.rowOrder = [...state.rowOrder];
  }

  /** One short tone per value of a row; pitch follows the value. */
  sonify(row: string): number[] {
    const y = this.grid.rows.indexOf(row);
    const [low, high] = this.getDomain();
    const tones = (this.grid.values[y] ?? []).map((v) =>
      v === null
        ? 0
        : Math.round(220 + clamp((v - low) / (high - low || 1)) * 660),
    );
    const Audio = globalThis.AudioContext;
    if (Audio) {
      const audio = new Audio();
      tones.forEach((tone, i) => {
        if (!tone) return;
        const osc = audio.createOscillator();
        osc.frequency.value = tone;
        osc.connect(audio.destination);
        osc.start(audio.currentTime + i * 0.18);
        osc.stop(audio.currentTime + i * 0.18 + 0.14);
      });
      setTimeout(() => void audio.close(), tones.length * 180 + 300);
    }
    return tones;
  }

  /** Plain sentences about the grid. */
  getSummary(): string {
    const [low, high] = [this.numbers[0], this.numbers.at(-1)];
    if (low === undefined) return '';
    const at = (value: number) =>
      [...this.cells].find(([, c]) => c.value === value)![0];
    const empty = this.cells.size - this.numbers.length;
    return `${this.grid.rows.length} rows by ${this.grid.columns.length} columns. Highest ${this.formatValue(high!)} at ${at(high!)}; lowest ${this.formatValue(low)} at ${at(low)}. ${empty} cells without data.`;
  }

  protected override describe(mark: WarChartMark): string {
    const cell = this.cells.get(mark.key)!;
    const row = this.grid.rows[cell.row]!;
    const column = this.grid.columns[cell.column]!;
    const category = field(mark.raw, 'category') as string | undefined;
    const value =
      category ??
      (cell.value === null ? 'no data' : this.formatValue(cell.value));
    const second = this.grid.second[cell.row]?.[cell.column];
    const rule = cell.value === null ? undefined : this.ruleOf(cell.value);
    const note = this.notes?.find((n) => n.row === row && n.column === column);
    return [
      `${row}, ${column}: ${value}`,
      second === undefined || second === null
        ? ''
        : `${this.secondaryField} ${this.formatValue(second)}`,
      rule?.label ?? '',
      this.isAnomaly(mark.key) ? 'unusual value' : '',
      note?.text ?? '',
    ]
      .filter(Boolean)
      .join(', ');
  }

  protected override tooltipContent(mark: WarChartMark): unknown {
    if (this.tooltipTemplate) {
      const cell = this.cells.get(mark.key);
      if (cell)
        return this.tooltipTemplate({
          row: this.grid.rows[cell.row]!,
          column: this.grid.columns[cell.column]!,
          value: cell.value,
          text: this.describe(mark),
        });
    }
    return this.tooltipFormat ? this.tooltipFormat(mark) : this.describe(mark);
  }

  override getTableData(): WarChartTableData {
    const g = this.grid;
    return {
      header: [this.yTitle || this.text.item, ...g.columns],
      rows: g.rows.map((row, y) => ({
        key: row,
        datum: g.values[y],
        category: row,
        values: g.values[y]!,
      })),
    };
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const table = this.renderRoot.querySelector('svg');
    table?.setAttribute('role', 'group');
    table?.setAttribute('aria-roledescription', 'heat map grid');
    this.paintCanvas();
    if (changed.has('tileLoader') || changed.has('tileSize'))
      void this.startTiles();
    if (
      this.refinementSteps > 0 &&
      ['data', 'rows', 'columns', 'variant', 'refinementSteps', 'cluster'].some(
        (key) => changed.has(key),
      )
    )
      this.restartRefinement();
    if (this.refinementSteps === 0 && this.refineStep !== 0)
      this.refineStep = 0;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.refineTimer);
    clearTimeout(this.tileFlush);
    this.tileFlush = undefined;
    this.tiles?.destroy();
    this.job?.cancel();
  }

  protected override hasNoData(): boolean {
    // Tiles arrive later: the empty grid is drawn so the visible range can be requested.
    return this.tileLoader ? false : super.hasNoData();
  }

  /** Which backend drew the last picture. */
  getRenderer(): 'svg' | 'canvas' {
    return this.useCanvas ? 'canvas' : 'svg';
  }

  private cssColor(value: string): string {
    let found = this.colorCache.get(value);
    if (found) return found;
    const probe = this.ownerDocument.createElement('span');
    probe.style.setProperty('color', value);
    this.renderRoot.append(probe);
    found = getComputedStyle(probe).color || 'transparent';
    probe.remove();
    this.colorCache.set(value, found);
    return found;
  }

  /** Paints the cell fills of the canvas backend under the interactive SVG layer. */
  private paintCanvas(): void {
    const plot = this.renderRoot.querySelector<HTMLElement>('.plot');
    let canvas = this.renderRoot.querySelector<HTMLCanvasElement>(
      'canvas[part="paint"]',
    );
    if (!this.useCanvas || !plot) {
      canvas?.remove();
      return;
    }
    const svgNode = plot.querySelector('svg');
    if (!svgNode) return;
    if (!canvas) {
      canvas = this.ownerDocument.createElement('canvas');
      canvas.setAttribute('part', 'paint');
      canvas.setAttribute('aria-hidden', 'true');
      plot.prepend(canvas);
    }
    const ratio = this.ownerDocument.defaultView?.devicePixelRatio || 1;
    const box = svgNode.getBoundingClientRect();
    const host = plot.getBoundingClientRect();
    const width = Number(svgNode.getAttribute('width')) || box.width;
    const height = Number(svgNode.getAttribute('height')) || box.height;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    canvas.style.setProperty('position', 'absolute');
    canvas.style.setProperty('pointer-events', 'none');
    canvas.style.setProperty('inset-block-start', `${box.top - host.top}px`);
    canvas.style.setProperty('inset-inline-start', `${box.left - host.left}px`);
    canvas.style.setProperty('inline-size', `${width}px`);
    canvas.style.setProperty('block-size', `${height}px`);
    const context = canvas.getContext?.('2d');
    if (!context) return;
    context.scale(ratio, ratio);
    const clip = this.paintBox;
    context.save();
    context.beginPath();
    context.rect(clip.x, clip.y, clip.width, clip.height);
    context.clip();
    for (const cell of this.paint) {
      context.globalAlpha = cell.opacity;
      context.fillStyle = this.cssColor(cell.fill);
      context.beginPath();
      if (this.radius > 0 && context.roundRect)
        context.roundRect(cell.x, cell.y, cell.width, cell.height, this.radius);
      else context.rect(cell.x, cell.y, cell.width, cell.height);
      context.fill();
    }
    context.restore();
  }

  override async toSVG(): Promise<string> {
    const node = this.renderRoot.querySelector('svg');
    const canvas = this.renderRoot.querySelector<HTMLCanvasElement>(
      'canvas[part="paint"]',
    );
    if (!node || !canvas || !this.useCanvas) return super.toSVG();
    // The canvas layer is part of the picture: embed it as an image while exporting.
    const image = this.ownerDocument.createElementNS(
      'http://www.w3.org/2000/svg',
      'image',
    );
    image.setAttribute('href', canvas.toDataURL?.('image/png') ?? '');
    image.setAttribute('width', node.getAttribute('width') ?? '');
    image.setAttribute('height', node.getAttribute('height') ?? '');
    node.prepend(image);
    try {
      return await super.toSVG();
    } finally {
      image.remove();
    }
  }

  private restartRefinement(): void {
    clearTimeout(this.refineTimer);
    this.refineStep = 0;
    const step = () => {
      this.refineTimer = setTimeout(() => {
        this.refineStep++;
        if (this.refineStep >= this.refinementSteps) {
          this.say('Heat map complete');
          this.emit('refined', { steps: this.refinementSteps });
        } else step();
      }, this.refineDelay);
    };
    step();
  }

  private async startTiles(): Promise<void> {
    this.tiles?.destroy();
    this.tiles = undefined;
    this.tileRange = '';
    if (!this.tileLoader) return;
    const { TileManager: Manager } =
      await loadHeatmapModule<typeof import('./heatmap-tiles.js')>('tiles');
    const rows = this.rows ?? [];
    const columns = this.columns ?? [];
    this.tileMatrix = rows.map(() => columns.map(() => null));
    this.tiles = new Manager(
      this.tileLoader,
      Math.max(1, this.tileSize),
      { rows: rows.length, columns: columns.length },
      {
        loaded: (tile, values) => {
          values.forEach((line, r) =>
            line.forEach((value, c) => {
              const target = this.tileMatrix[tile.row0 + r];
              if (target) target[tile.column0 + c] = value;
            }),
          );
          // One update per frame, however many tiles arrive together.
          if (!this.tileFlush)
            this.tileFlush = setTimeout(() => {
              this.tileFlush = undefined;
              this.data = this.tileMatrix.map((line) => [...line]);
            }, 16);
          this.emit('tile-loaded', { row0: tile.row0, column0: tile.column0 });
        },
        failed: (tile, error) =>
          this.emit('tile-failed', {
            row0: tile.row0,
            column0: tile.column0,
            message: String(error),
          }),
        change: (counts) => {
          this.say(
            counts.failed
              ? `${counts.failed} tiles failed to load`
              : counts.loading
                ? `Loading ${counts.loading} tiles`
                : 'All visible tiles loaded',
          );
        },
      },
    );
    this.data = this.tileMatrix.map((line) => [...line]);
    this.requestUpdate();
  }

  private watchTiles(rows: [number, number], columns: [number, number]): void {
    const key = `${rows.join(',')}|${columns.join(',')}`;
    if (key === this.tileRange) return;
    this.tileRange = key;
    queueMicrotask(() => this.tiles?.view(rows, columns));
  }

  /** Tries the tiles that failed again. */
  retryTiles(): void {
    this.tiles?.retryFailed();
  }

  /** Counts of tiles that are loading, loaded or failed. */
  getTileStatus(): { loading: number; loaded: number; failed: number } {
    return this.tiles?.counts() ?? { loading: 0, loaded: 0, failed: 0 };
  }

  /** Runs a heavy bin or aggregate job in a worker (when `worker` is set) and shows the result. */
  async runJob(task: CrunchTask): Promise<{ inWorker: boolean }> {
    this.job?.cancel();
    const { runCrunch } =
      await loadHeatmapModule<typeof import('./heatmap-crunch.js')>('crunch');
    const job = runCrunch(task, {
      worker: this.worker,
      onProgress: (fraction) => this.emit('progress', { fraction }),
    });
    this.job = job;
    try {
      const result = await job.promise;
      this.rows = result.grid.map((_, i) => `y${i + 1}`);
      this.columns = (result.grid[0] ?? []).map((_, i) => `x${i + 1}`);
      this.data = result.grid;
      this.say('Job finished');
      return { inWorker: result.inWorker };
    } finally {
      if (this.job === job) this.job = undefined;
    }
  }

  /** Stops the running job; its promise rejects with an AbortError. */
  cancelJob(): void {
    this.job?.cancel();
    this.job = undefined;
    this.say('Job cancelled');
  }

  /** Loads an optional module now, once; failures reject and the next call tries again. */
  async loadModule(name: HeatmapModuleName): Promise<void> {
    try {
      await loadHeatmapModule(name);
      this.say(`${name} module ready`);
      this.emit('module-loaded', { name });
    } catch (error) {
      this.emit('module-failed', { name, message: String(error) });
      throw error;
    }
  }

  /** Starts loading modules in the background. */
  preload(...names: HeatmapModuleName[]): void {
    for (const name of names) void this.loadModule(name).catch(() => {});
  }

  /** Names of the optional modules that were requested so far. */
  getLoadedModules(): HeatmapModuleName[] {
    return loadedHeatmapModules();
  }

  /** The theme as JSON: palette options and the `--war-*` tokens set on the element. */
  exportTheme(): string {
    const options: Record<string, unknown> = {};
    for (const key of Object.keys(THEME_OPTIONS))
      options[key] = (this as unknown as Record<string, unknown>)[key];
    const tokens: Record<string, string> = {};
    for (let i = 0; i < this.style.length; i++) {
      const name = this.style.item(i);
      if (name.startsWith('--war-'))
        tokens[name] = this.style.getPropertyValue(name);
    }
    return serializeTheme(options, tokens);
  }

  /** Applies a theme document; returns the reason when it is rejected and announces it. */
  importTheme(text: string): { ok: boolean; error?: string } {
    const parsed = parseTheme(text);
    if (!parsed.ok) {
      this.say(parsed.error);
      this.emit('theme-error', { message: parsed.error });
      return { ok: false, error: parsed.error };
    }
    Object.assign(this, parsed.theme.options);
    for (const [name, value] of Object.entries(parsed.theme.tokens))
      this.style.setProperty(name, value);
    return { ok: true };
  }

  /** Version of the theme document format. */
  readonly themeVersion = 1;

  /** A readable table of the data for servers and no-script pages; the client replaces it on upgrade. */
  staticFallback(): string {
    const escape = (text: string) =>
      text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    const { header, rows } = this.getTableData();
    return `<table><caption>${escape(this.heading || 'Heat map')}</caption><thead><tr>${header
      .map((h) => `<th scope="col">${escape(String(h))}</th>`)
      .join('')}</tr></thead><tbody>${rows
      .map(
        (row) =>
          `<tr><th scope="row">${escape(row.category ?? '')}</th>${row.values
            .map(
              (v) =>
                `<td>${v === null ? '' : escape(this.formatValue(v))}</td>`,
            )
            .join('')}</tr>`,
      )
      .join('')}</tbody></table>`;
  }

  protected override activate(mark: WarChartMark, extend = false): void {
    if (!this.emit('item-click', this.detail(mark), { cancelable: true }))
      return;
    if (!this.drillDown(mark.key)) this.select(mark.key, extend);
  }

  /** Arrows move in two directions; `keymap` can add other keys. */
  private walk(event: KeyboardEvent): void {
    const key = (event.target as SVGElement).closest<SVGElement>('.mark')
      ?.dataset['key'];
    const cell = key === undefined ? undefined : this.cells.get(key);
    if (!cell || !key) return;
    const name = this.keymap?.[event.key] ?? event.key;
    const flip = this.direction === 'rtl' ? -1 : 1;
    const g = this.grid;
    let { row, column } = cell;
    if (name === 'ArrowRight') column += flip;
    else if (name === 'ArrowLeft') column -= flip;
    else if (name === 'ArrowDown') row += 1;
    else if (name === 'ArrowUp') row -= 1;
    else if (name === 'Home') column = 0;
    else if (name === 'End') column = g.columns.length - 1;
    else if (name === 'PageUp') row = 0;
    else if (name === 'PageDown') row = g.rows.length - 1;
    else return;
    event.preventDefault();
    event.stopPropagation();
    const next = `${g.rows[row]} · ${g.columns[column]}`;
    if (!this.cells.has(next)) return;
    if (event.shiftKey) {
      this.brushing ||= key;
      this.selectRange(this.brushing, next);
    } else this.brushing = '';
    this.focusItem(next);
  }

  private keyAt(event: Event): string {
    return (
      (event.target as Element).closest?.<SVGElement>('.mark')?.dataset[
        'key'
      ] ?? ''
    );
  }

  private trimmed(label: string, axis: 'x' | 'y'): string {
    const text = this.tickFormat?.(label, axis) ?? label;
    return text.length > this.labelLength
      ? `${text.slice(0, this.labelLength - 1)}…`
      : text;
  }

  private outline(
    cell: WarHeatmapCellContext,
    scale: number,
  ): SVGTemplateResult {
    const w = cell.width * scale;
    const h = cell.height * scale;
    const x = cell.x + (cell.width - w) / 2;
    const y = cell.y + (cell.height - h) / 2;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const custom = this.renderCell?.(cell);
    const path =
      custom ??
      (this.shape === 'diamond'
        ? `M${cx} ${y}L${x + w} ${cy}L${cx} ${y + h}L${x} ${cy}Z`
        : this.shape === 'hexagon'
          ? `M${x + w / 4} ${y}H${x + (w * 3) / 4}L${x + w} ${cy}L${x + (w * 3) / 4} ${y + h}H${x + w / 4}L${x} ${cy}Z`
          : '');
    if (path) return svg`<path class="shape" d=${path}></path>`;
    if (this.shape === 'circle')
      return svg`<circle class="shape" cx=${cx} cy=${cy} r=${Math.min(w, h) / 2}></circle>`;
    return svg`<rect class="shape" x=${x} y=${y} width=${w} height=${h} rx=${this.radius}></rect>`;
  }

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult {
    const g = this.grid;
    const rtl = this.direction === 'rtl';
    const left = this.yAxis === 'none' ? 2 : 72 + (this.yTitle ? 16 : 0);
    const top =
      (this.xAxis === 'top' ? (this.labelRotation ? 56 : 20) : 2) +
      (this.columnGroups ? 20 : 0) +
      (this.marginals ? 28 : 0);
    const bottom =
      (this.xAxis === 'bottom' ? (this.labelRotation ? 56 : 20) : 2) +
      (this.xTitle ? 16 : 0);
    const dendro = this.cluster ? 40 : 0;
    const side = (this.marginals ? 40 : 0) + dendro;
    const atEnd = (this.yAxis === 'end') !== rtl;
    const x0 = atEnd ? side + 2 : left;
    const width = box.width - left - side - 2;
    const height = box.height - top - bottom;
    let w = this.cellSize || width / (g.columns.length || 1);
    let h = this.cellSize || height / (g.rows.length || 1);
    if (this.square) w = h = Math.min(w, h);
    w *= this.zoom;
    h *= this.zoom;
    const maxX = Math.max(0, w * g.columns.length - width);
    const maxY = Math.max(0, h * g.rows.length - height);
    const dx = Math.min(maxX, Math.max(0, this.scrollX));
    const dy = Math.min(maxY, Math.max(0, this.scrollY));
    const colX = (i: number) =>
      x0 + (rtl ? g.columns.length - 1 - i : i) * w - (rtl ? -dx : dx);
    const rowY = (i: number) => top + i * h - dy;
    const inX = (i: number) =>
      colX(i) + w > x0 - 0.5 && colX(i) < x0 + width + 0.5;
    const inY = (i: number) =>
      rowY(i) + h > top - 0.5 && rowY(i) < top + height + 0.5;
    if (this.tiles) {
      const rowsSeen = g.rows.map((_, i) => i).filter(inY);
      const columnsSeen = g.columns.map((_, i) => i).filter(inX);
      if (rowsSeen.length && columnsSeen.length)
        this.watchTiles(
          [rowsSeen[0]!, rowsSeen.at(-1)!],
          [columnsSeen[0]!, columnsSeen.at(-1)!],
        );
    }
    this.useCanvas =
      this.renderer === 'canvas' ||
      (this.renderer === 'auto' &&
        g.rows.length * g.columns.length > this.autoThreshold);
    this.useCanvas &&=
      this.shape === 'rect' && !this.patterns && !this.gradient;
    this.paint = [];
    this.paintBox = { x: x0, y: top, width, height };
    const out: SVGTemplateResult[] = [];
    const cells: SVGTemplateResult[] = [];
    const focus = this.crosshair ? this.cells.get(this.active) : undefined;
    const gapY = this.gapY ?? this.gap;
    const secondMax = Math.max(
      ...g.second.flat().map((v) => Math.abs(v ?? 0)),
      1e-9,
    );
    const [low, high] = this.getDomain();
    this.visibleCells = 0;
    marks.forEach((mark, index) => {
      const cell = this.cells.get(mark.key)!;
      // Cells outside the viewport are not created.
      if (!inX(cell.column) || !inY(cell.row)) return;
      if (cell.value === null && this.noData === 'hide') return;
      this.visibleCells++;
      const context: WarHeatmapCellContext = {
        row: g.rows[cell.row]!,
        column: g.columns[cell.column]!,
        value: cell.value,
        x: colX(cell.column) + this.gap / 2,
        y: rowY(cell.row) + gapY / 2,
        width: Math.max(0.5, w - this.gap),
        height: Math.max(0.5, h - gapY),
      };
      const second = g.second[cell.row]?.[cell.column];
      let scale = 1;
      if (this.sizeCells && cell.value !== null)
        scale =
          0.25 +
          0.75 * Math.sqrt(clamp((cell.value - low) / (high - low || 1)));
      if (second !== undefined && second !== null)
        if (this.secondaryEncoding === 'size')
          scale = 0.25 + 0.75 * Math.sqrt(Math.abs(second) / secondMax);
      const missing = cell.value === null && !field(mark.raw, 'category');
      const range = this.valueRange;
      const outside =
        range &&
        (cell.value === null || cell.value < range[0] || cell.value > range[1]);
      const away =
        focus && focus.row !== cell.row && focus.column !== cell.column;
      const rule = cell.value === null ? undefined : this.ruleOf(cell.value);
      const strong = rule?.outline || this.isAnomaly(mark.key);
      const opacity =
        outside || away
          ? 0.2
          : second !== undefined &&
              second !== null &&
              this.secondaryEncoding === 'opacity'
            ? 0.2 + 0.8 * (Math.abs(second) / secondMax)
            : this.backgroundImage
              ? this.overlayOpacity
              : 1;
      const fill = missing
        ? this.noData === 'pattern'
          ? `url(#${this.uid}-none)`
          : 'transparent'
        : this.patterns || this.gradient
          ? this.fill(mark, index)
          : mark.color;
      let paintedFill = fill;
      if (this.useCanvas && !missing && !this.sizeCells) {
        this.paint.push({
          x: context.x,
          y: context.y,
          width: context.width,
          height: context.height,
          fill,
          opacity,
        });
        paintedFill = 'transparent';
      }
      const t =
        cell.value === null ? 0 : this.position(...this.colorValue(mark.key));
      const dark = (this.reverse ? 1 - t : t) > 0.55;
      const icon = this.cellIcon?.(cell.value, context.row, context.column);
      const label =
        second !== undefined &&
        second !== null &&
        this.secondaryEncoding === 'label'
          ? `${this.formatValue(cell.value ?? NaN)} / ${this.formatValue(second)}`
          : cell.value === null
            ? ''
            : this.formatValue(cell.value);
      const showLabel =
        (this.showValues ||
          (this.secondaryEncoding === 'label' && second !== undefined)) &&
        Math.min(context.width, context.height) >= this.labelMinSize;
      const split =
        this.secondaryEncoding === 'split' &&
        second !== undefined &&
        second !== null;
      const note = this.notes?.some(
        (n) => n.row === context.row && n.column === context.column,
      );
      cells.push(
        svg`<g style=${styleMap({ opacity: String(opacity) })}>${this.mark(
          mark,
          index,
          svg`<g style="fill:${paintedFill};stroke:${strong ? 'var(--war-color-on-surface)' : this.borderWidth || missing ? 'var(--war-color-border)' : 'none'};stroke-width:${strong ? 3 : this.borderWidth || 1}">${this.outline(context, split ? 1 : scale)}</g>
            ${split ? svg`<path part="split" d="M${context.x + context.width} ${context.y}V${context.y + context.height}H${context.x}Z" style="fill:${mix('var(--war-color-surface)', 'var(--war-color-danger)', Math.abs(second) / secondMax)}"></path>` : ''}
            ${
              showLabel || icon
                ? svg`<text part="cell-label" aria-hidden="true" x=${context.x + context.width / 2} y=${context.y + context.height / 2} text-anchor="middle" dominant-baseline="central"
                    style="fill:${dark ? 'var(--war-color-surface)' : 'var(--war-color-on-surface)'}">${icon ?? ''}${showLabel ? label : ''}</text>`
                : ''
            }
            ${note ? svg`<circle part="note" cx=${context.x + context.width - 4} cy=${context.y + 4} r="3" style="fill:var(--war-color-on-surface);stroke:var(--war-color-surface)"></circle>` : ''}`,
        )}</g>`,
      );
    });
    const longest = this.labelRotation
      ? 2
      : Math.max(...g.columns.map((c) => this.trimmed(c, 'x').length), 1);
    const every =
      this.labelEvery ||
      Math.max(1, Math.ceil((longest * 6.5 + 4) / Math.max(w, 1)));
    const header = (
      axis: 'row' | 'column',
      name: string,
      x: number,
      y: number,
      anchor: string,
      turn = 0,
    ) => {
      const clickable = this.headerSelect || this.reorderable;
      return svg`<text part="axis" x=${x} y=${y} text-anchor=${anchor} dominant-baseline="central"
        transform=${turn ? `rotate(${turn} ${x} ${y})` : nothing}
        data-line=${name}
        tabindex=${clickable ? 0 : nothing}
        role=${clickable ? 'button' : nothing}
        style=${clickable ? 'cursor:pointer' : ''}
        @click=${(e: Event) => {
          e.stopPropagation();
          if (this.headerSelect) this.selectLine(axis, name);
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (!clickable) return;
          const at = g.rows.indexOf(name);
          if (this.reorderable && axis === 'row' && e.altKey) {
            if (e.key === 'ArrowUp') this.moveRow(name, at - 1);
            if (e.key === 'ArrowDown') this.moveRow(name, at + 1);
          } else if (e.key === 'Enter') this.selectLine(axis, name);
        }}
        @pointerdown=${() => {
          if (this.reorderable && axis === 'row') this.dragged = name;
        }}
        @pointerup=${() => {
          if (this.dragged && this.dragged !== name && axis === 'row')
            this.moveRow(this.dragged, g.rows.indexOf(name));
          this.dragged = '';
        }}
      ><title>${name}</title>${this.trimmed(name, axis === 'row' ? 'y' : 'x')}</text>`;
    };
    if (this.yAxis !== 'none')
      g.rows.forEach((name, i) => {
        if (inY(i) && (h >= 11 || i % Math.ceil(11 / h) === 0))
          out.push(
            header(
              'row',
              name,
              atEnd ? box.width - left + 6 : left - 6,
              rowY(i) + h / 2,
              atEnd !== rtl ? 'start' : 'end',
            ),
          );
      });
    if (this.xAxis !== 'none') {
      const y =
        this.xAxis === 'top'
          ? top - (this.marginals ? 38 : 10)
          : top + Math.min(height, h * g.rows.length) + 10;
      g.columns.forEach((name, i) => {
        if (inX(i) && i % every === 0)
          out.push(
            header(
              'column',
              name,
              colX(i) + w / 2,
              y,
              this.labelRotation
                ? this.xAxis === 'top'
                  ? 'start'
                  : 'end'
                : 'middle',
              this.labelRotation ? -this.labelRotation : 0,
            ),
          );
      });
    }
    for (const group of this.columnGroups ?? []) {
      const collapsed = this.collapsedGroups.includes(group.label);
      const at = (collapsed ? [group.label] : group.members)
        .map((m) => g.columns.indexOf(m))
        .filter((i) => i >= 0);
      if (!at.length) continue;
      const from = Math.min(...at.map(colX));
      const to = Math.max(...at.map(colX)) + w;
      out.push(
        svg`<g part="group" role="button" tabindex="0" aria-expanded=${String(!collapsed)} style="cursor:pointer"
          @click=${() => this.toggleGroup(group.label)}
          @keydown=${(e: KeyboardEvent) => e.key === 'Enter' && this.toggleGroup(group.label)}>
          <path d="M${from + 2} 16H${to - 2}" style="stroke:var(--war-color-on-surface)"></path>
          <text x=${(from + to) / 2} y="8" text-anchor="middle" dominant-baseline="central">${collapsed ? '▸' : '▾'} ${group.label}</text></g>`,
      );
    }
    if (this.marginals) {
      const sum = (line: (number | null)[]) =>
        line.reduce<number>((s, v) => s + (v ?? 0), 0);
      const rows = g.values.map(sum);
      const columns = g.columns.map((_, i) => sum(g.values.map((r) => r[i]!)));
      const mr = Math.max(...rows.map(Math.abs), 1e-9);
      const mc = Math.max(...columns.map(Math.abs), 1e-9);
      const edge = atEnd ? 2 : x0 + width + 2;
      rows.forEach((v, i) =>
        out.push(
          svg`<rect part="marginal" x=${edge} y=${rowY(i) + 1} width=${(Math.abs(v) / mr) * 36} height=${Math.max(1, h - 2)} style="fill:var(--war-color-secondary)"><title>${g.rows[i]} total ${this.formatValue(v)}</title></rect>`,
        ),
      );
      columns.forEach((v, i) => {
        const size = (Math.abs(v) / mc) * 24;
        out.push(
          svg`<rect part="marginal" x=${colX(i) + 1} y=${top - 2 - size} width=${Math.max(1, w - 2)} height=${size} style="fill:var(--war-color-secondary)"><title>${g.columns[i]} total ${this.formatValue(v)}</title></rect>`,
        );
      });
    }
    if (this.merges.length) {
      const max = Math.max(...this.merges.map((m) => m.distance), 1e-9);
      const from = atEnd ? dendro : box.width - dendro;
      const dir = atEnd ? -1 : 1;
      const nodes = new Map<number, [number, number]>(
        this.leaves.map((leaf, i) => [leaf, [from, rowY(i) + h / 2]]),
      );
      this.merges.forEach((m, i) => {
        const a = nodes.get(m.a)!;
        const b = nodes.get(m.b)!;
        const x = from + dir * (m.distance / max) * (dendro - 4);
        nodes.set(g.rows.length + i, [x, (a[1] + b[1]) / 2]);
        out.push(
          svg`<path part="dendrogram" aria-hidden="true" d="M${a[0]} ${a[1]}H${x}V${b[1]}H${b[0]}" style="fill:none;stroke:var(--war-color-on-surface)"></path>`,
        );
      });
    }
    if (this.xTitle)
      out.push(
        svg`<text part="axis-title" x=${x0 + width / 2} y=${box.height - 7} text-anchor="middle" style="font-weight:600">${this.xTitle}</text>`,
      );
    if (this.yTitle)
      out.push(
        svg`<text part="axis-title" transform="rotate(-90 ${atEnd ? box.width - 9 : 9} ${top + height / 2})" x=${atEnd ? box.width - 9 : 9} y=${top + height / 2} text-anchor="middle" dominant-baseline="central" style="font-weight:600">${this.yTitle}</text>`,
      );
    const clip = `${this.uid}-clip`;
    return svg`
      <defs>
        <clipPath id=${clip}><rect x=${x0} y=${top} width=${Math.max(0, width)} height=${Math.max(0, height)}></rect></clipPath>
        <pattern id="${this.uid}-none" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" style="stroke:var(--war-color-border);fill:none"></path></pattern>
      </defs>
      ${this.backgroundImage ? svg`<image part="background" href=${this.backgroundImage} x=${x0} y=${top} width=${w * g.columns.length} height=${h * g.rows.length} preserveAspectRatio="none"></image>` : ''}
      <g
        part="cells"
        clip-path="url(#${clip})"
        @keydown=${(e: KeyboardEvent) => this.walk(e)}
        @dblclick=${(e: Event) => {
          const key = this.keyAt(e);
          if (key) this.emit('item-activate', { key });
        }}
        @pointerdown=${(e: Event) => {
          if (this.brush) this.brushing = this.keyAt(e);
        }}
        @pointerup=${(e: Event) => {
          const key = this.keyAt(e);
          if (this.brush && key && this.brushing && key !== this.brushing)
            this.selectRange(this.brushing, key);
        }}
        @wheel=${(e: WheelEvent) => {
          if (!maxX && !maxY) return;
          e.preventDefault();
          this.scrollX = Math.min(maxX, Math.max(0, dx + e.deltaX));
          this.scrollY = Math.min(maxY, Math.max(0, dy + e.deltaY));
        }}
      >${cells}</g>
      ${out}`;
  }

  private renderScale() {
    if (this.scaleLegend === 'none' || !this.numbers.length) return nothing;
    const [low, high] = this.getDomain();
    const title =
      this.legendTitle ||
      (this.secondaryField ? this.valueField : '') ||
      (typeof this.combine === 'string' && this.timeField !== 'time'
        ? this.combine
        : '');
    const rtl = this.direction === 'rtl';
    const body = this.categoryColors
      ? Object.entries(this.categoryColors).map(
          ([name, color]) =>
            html`<span
              style="display:inline-flex;gap:0.25rem;align-items:center"
            >
              <i
                style=${styleMap({ background: color, width: '0.8em', height: '0.8em' })}
              ></i
              >${name}
            </span>`,
        )
      : this.thresholds
        ? this.thresholds.map(
            (t) =>
              html`<button
                type="button"
                @click=${() => {
                  const next = this.thresholds!.map((o) => o.from)
                    .filter((f) => f > t.from)
                    .sort((a, b) => a - b)[0];
                  const range: [number, number] = [
                    t.from,
                    next === undefined ? Infinity : next - 1e-9,
                  ];
                  this.setRange(this.valueRange?.[0] === t.from ? null : range);
                }}
                aria-pressed=${String(this.valueRange?.[0] === t.from)}
              >
                <i
                  style=${styleMap({ display: 'inline-block', background: t.color, width: '0.8em', height: '0.8em' })}
                ></i>
                ${t.label ?? `≥ ${this.formatValue(t.from)}`}
              </button>`,
          )
        : html`<span
              role="img"
              aria-label="Colour scale from ${this.formatValue(low)} to ${this.formatValue(high)}"
              style=${styleMap({
                display: 'inline-block',
                width: '12rem',
                height: '0.75rem',
                border: '1px solid var(--war-color-border)',
                background: `linear-gradient(to ${rtl ? 'left' : 'right'}, ${Array.from(
                  { length: this.classes || 9 },
                  (_, i) => {
                    const n = this.classes || 9;
                    const color = this.ramp(i / (n - 1));
                    return this.classes
                      ? `${color} ${(i / n) * 100}% ${((i + 1) / n) * 100}%`
                      : color;
                  },
                ).join(', ')})`,
              })}
            ></span>
            <span
              style="display:flex;justify-content:space-between;width:12rem"
            >
              ${Array.from({ length: this.legendTicks }, (_, i) => {
                const at = i / (this.legendTicks - 1 || 1);
                return html`<bdi
                  >${this.formatValue(Math.round((low + (high - low) * at) * 100) / 100)}</bdi
                >`;
              })}
            </span>`;
    return html`<div
      part="scale"
      dir=${rtl ? 'rtl' : 'ltr'}
      style="display:flex;flex-wrap:wrap;gap:0.5rem;font-size:0.8em;flex-direction:${this.thresholds || this.categoryColors ? 'row' : 'column'}"
    >
      ${title ? html`<strong>${title}</strong>` : nothing}${body}
    </div>`;
  }

  override render() {
    const detail = this.detail_ as { key: string } | null;
    return html`${
      detail
        ? html`<nav part="breadcrumb">
            <button type="button" @click=${() => this.drillUp()}>
              ${this.text.back}
            </button>
            ${detail.key}
          </nav>`
        : nothing
    }${this.scaleLegend === 'top' ? this.renderScale() : nothing}${super.render()}${
      this.scaleLegend === 'bottom' ? this.renderScale() : nothing
    }${
      this.summary
        ? html`<p part="summary" style="font-size:0.85em">
            ${this.getSummary()}
          </p>`
        : nothing
    }`;
  }
}

defineWarElement('heatmap', WarHeatmap);

declare global {
  interface HTMLElementTagNameMap {
    'war-heatmap': WarHeatmap;
  }
}
