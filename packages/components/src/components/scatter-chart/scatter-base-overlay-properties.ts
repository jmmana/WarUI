import { ScatterBaseAxisProperties } from './scatter-base-axis-properties.js';
import { ellipse, fit, hull, type WarScatterTrend, type XY } from './scatter-math.js';
import type { WarScatterShape, WarScatterReference, WarScatterAnnotation } from './scatter-types.js';

/** Propiedades reactivas de formas, tamaños, tendencias, cuadrantes, zoom, selección y densidad de `WarScatterChart`. */
export class ScatterBaseOverlayProperties extends ScatterBaseAxisProperties {
  static override properties = {
    ...ScatterBaseAxisProperties.properties,
    bands: { type: Boolean },
    references: { attribute: false },
    quadrants: { attribute: false },
    trend: { type: String },
    enclosure: { type: String },
    radius: { type: Number },
    maxRadius: { type: Number, attribute: 'max-radius' },
    pointOpacity: { type: Number, attribute: 'point-opacity' },
    shape: { type: String },
    jitter: { type: Number },
    pointLabels: { type: String, attribute: 'point-labels' },
    connect: { type: String },
    outliers: { type: Number },
    heatCells: { type: Number, attribute: 'heat-cells' },
    marginals: { type: Boolean },
    clusters: { type: Number },
    ranges: { attribute: false },
    annotations: { attribute: false },
    maxPoints: { type: Number, attribute: 'max-points' },
    zoomable: { type: Boolean },
    brush: { type: String },
    crosshair: { type: Boolean },
    editablePoints: { type: Boolean, attribute: 'editable-points' },
    cursor: { state: true },
    band: { state: true },
  };

  declare bands: boolean;

  declare references: WarScatterReference[] | undefined;

  /** Split values and names: top-left, top-right, bottom-left, bottom-right. */
  declare quadrants:
    | { x: number; y: number; labels?: [string, string, string, string] }
    | undefined;

  declare trend: WarScatterTrend | '';

  declare enclosure: 'hull' | 'ellipse' | '';

  declare radius: number;

  declare maxRadius: number;

  declare pointOpacity: number;

  declare shape: WarScatterShape | 'auto';

  /** Random-looking but repeatable offset in pixels to separate equal points. */
  declare jitter: number;

  declare pointLabels: 'all' | 'top' | 'outliers' | 'selected' | '';

  declare connect: 'line' | 'arrow' | '';

  /** Flags points farther than this many deviations from the linear fit. */
  declare outliers: number;

  /** Replaces the points with a heat grid of this many columns. */
  declare heatCells: number;

  declare marginals: boolean;

  declare clusters: number;

  declare ranges:
    | {
        x?: [number, number];
        y?: [number, number];
        size?: [number, number];
      }
    | undefined;

  declare annotations: WarScatterAnnotation[] | undefined;

  /** Draws an even sample when there are more points than this. */
  declare maxPoints: number;

  declare zoomable: boolean;

  declare brush: 'box' | 'lasso' | '';

  declare crosshair: boolean;

  declare editablePoints: boolean;

  declare private cursor: XY | null;

  declare private band: XY[] | null;

  constructor() {
    super();
    this.bands = false;
    this.trend = '';
    this.enclosure = '';
    this.radius = 5;
    this.maxRadius = 22;
    this.pointOpacity = 0.85;
    this.shape = 'auto';
    this.jitter = 0;
    this.pointLabels = '';
    this.connect = '';
    this.outliers = 0;
    this.heatCells = 0;
    this.marginals = false;
    this.clusters = 0;
    this.maxPoints = 2000;
    this.zoomable = false;
    this.brush = '';
    this.crosshair = false;
    this.editablePoints = false;
    this.cursor = null;
    this.band = null;
  }
}
