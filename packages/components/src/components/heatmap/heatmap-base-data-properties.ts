import { HeatmapBaseBehavior } from './heatmap-base-behavior.js';
import { field } from '../chart-kit/chart-element.js';
import type { WarHeatmapCombine, WarHeatmapCombineFn } from './heatmap-data.js';
import type { WarHeatmapVariant, WarHeatmapScale, WarHeatmapPalette, WarHeatmapShape, WarHeatmapRule, WarHeatmapCellContext } from './heatmap-types.js';

/** Propiedades reactivas de variante, ejes, campos, agrupación y ordenación de `WarHeatmap`. */
export class HeatmapBaseDataProperties extends HeatmapBaseBehavior {
  static override properties = {
    ...HeatmapBaseBehavior.properties,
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
  };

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

  constructor() {
    super();
    this.variant = 'matrix';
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
  }
}
