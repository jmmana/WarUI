import { HeatmapBaseDataProperties } from './heatmap-base-data-properties.js';
import { svg } from 'lit';
import type { WarHeatmapLinkage } from './heatmap-data.js';
import type { WarHeatmapTileLoader, WarHeatmapLine, WarHeatmapNote, WarHeatmapGroup } from './heatmap-types.js';
import { runJob } from './heatmap-tiles-runner.js';

/** Propiedades reactivas de escala de color, celdas, mosaicos, canvas e interacción de `WarHeatmap`. */
export class HeatmapBaseViewProperties extends HeatmapBaseDataProperties {
  static override properties = {
    ...HeatmapBaseDataProperties.properties,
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

  constructor() {
    super();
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
    this.calendarSystem = '';
    this.tileLoader = undefined;
    this.tileSize = 16;
    this.renderer = 'svg';
    this.autoThreshold = 2000;
    this.refinementSteps = 0;
    this.refineDelay = 120;
    this.worker = false;
    this.refineStep = 0;
  }
}
