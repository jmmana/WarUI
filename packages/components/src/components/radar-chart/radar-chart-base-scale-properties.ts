import type { PropertyDeclarations } from 'lit';
import { RadarChartBaseLabelProperties } from './radar-chart-base-label-properties.js';

/** Grid, angle and scale properties of the radar chart. */
export abstract class RadarChartBaseScaleProperties extends RadarChartBaseLabelProperties {
  static override properties: PropertyDeclarations = {
    rings: { type: Number },

    grid: { type: String },

    bands: { type: Boolean },

    noSpokes: { type: Boolean, attribute: 'no-spokes' },

    startAngle: { type: Number, attribute: 'start-angle' },

    counterClockwise: { type: Boolean, attribute: 'counter-clockwise' },

    curve: { type: String },

    fillOpacity: { type: Number, attribute: 'fill-opacity' },

    markerSize: { type: Number, attribute: 'marker-size' },

    nullHandling: { type: String, attribute: 'null-handling' },

    scaling: { type: String },
  };


  declare rings: number | undefined;

  declare grid: 'polygon' | 'circle' | 'both' | undefined;

  declare bands: boolean;

  declare noSpokes: boolean;

  declare startAngle: number;

  declare counterClockwise: boolean;

  declare curve: 'linear' | 'smooth';

  declare fillOpacity: number;

  declare markerSize: number;

  declare nullHandling: 'gap' | 'zero' | 'skip';

  /** Rescales every axis to 0–100 by its own range, or each series to shares. */
  declare scaling: 'none' | 'minmax' | 'share';

  constructor() {
    super();
    this.bands = false;
    this.noSpokes = false;
    this.startAngle = 0;
    this.counterClockwise = false;
    this.curve = 'linear';
    this.fillOpacity = 0.2;
    this.markerSize = 4;
    this.nullHandling = 'gap';
    this.scaling = 'none';
  }

}
