import type { PropertyDeclarations } from 'lit';
import type { WarRadarChartIndicator, WarRadarChartSeries } from './radar-chart-types.js';
import { RadarChartBaseScaleProperties } from './radar-chart-base-scale-properties.js';

/** Overlap, zoom and data properties of the radar chart. */
export abstract class RadarChartBaseViewProperties extends RadarChartBaseScaleProperties {
  static override properties: PropertyDeclarations = {
    avoidOverlap: { type: Boolean, attribute: 'avoid-overlap' },

    axisPriority: { attribute: false },

    zoom: { type: Number },

    pan: { attribute: false },

    zoomControls: { type: Boolean, attribute: 'zoom-controls' },

    indicators: { attribute: false },

    series: { attribute: false },

    preset: { type: String },

    min: { type: Number },

    max: { type: Number },
  };



  /** Moves, wraps or hides axis labels that would overlap. */
  declare avoidOverlap: boolean;

  /** Priority per axis name for `avoidOverlap`; higher stays visible. */
  declare axisPriority: Record<string, number> | undefined;

  /** Magnification of the drawing, 1 to 8. */
  declare zoom: number;

  /** Offset of the view from the centre, in pixels. */
  declare pan: [number, number];

  /** Shows zoom buttons and a mini overview. */
  declare zoomControls: boolean;

  declare indicators: WarRadarChartIndicator[] | undefined;

  declare series: WarRadarChartSeries[] | undefined;

  declare preset: string;

  declare min: number | undefined;

  declare max: number | undefined;

  constructor() {
    super();
    this.avoidOverlap = false;
    this.axisPriority = undefined;
    this.zoom = 1;
    this.pan = [0, 0];
    this.zoomControls = false;
    this.preset = '';
  }

}
