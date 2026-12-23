import { type WarSparklineCurve, type WarSparklineShape } from './sparkline-core.js';
import { type WarSparklineMarker, type WarSparklineThreshold, type WarSparklineVerticalMarker, type WarSparklineBand, type WarSparklineRule } from './sparkline-types.js';
import { type PropertyDeclarations } from 'lit';
import { SparklineProperties1 } from './sparkline-properties-1.js';

/** Reactive properties group 2 of the sparkline. */
export class SparklineProperties2 extends SparklineProperties1 {
  static override properties: PropertyDeclarations = {
    barWidth: { type: Number, attribute: 'bar-width' },
    barGap: { type: Number, attribute: 'bar-gap' },
    threshold: { type: Number },
    drawBand: { type: Number, attribute: 'draw-band' },
    curve: { type: String },
    interpolation: { type: String },
    tension: { type: Number },
    positiveColor: { type: String, attribute: 'positive-color' },
    negativeColor: { type: String, attribute: 'negative-color' },
    target: { type: Number },
    comparative: { type: Number },
    crisp: { type: Boolean },
    renderer: { type: String },
    backend: { type: String },
    autoThreshold: { type: Number, attribute: 'auto-threshold' },
    showStart: { type: Boolean, attribute: 'show-start' },
    showEnd: { type: Boolean, attribute: 'show-end' },
    endMarker: { type: String, attribute: 'end-marker' },
    showMin: { type: Boolean, attribute: 'show-min' },
    showMax: { type: Boolean, attribute: 'show-max' },
    allTies: { type: Boolean, attribute: 'all-ties' },
    markers: { type: Array },
    markerShape: { type: String, attribute: 'marker-shape' },
    thresholds: { type: Array },
    verticalMarkers: { type: Array },
    xMarkers: { type: Array },
    bands: { type: Array },
    spotColors: { type: Object },
    highlightSpots: { type: Boolean, attribute: 'highlight-spots' },
    showTrend: { type: Boolean, attribute: 'show-trend' },
    trendDisplay: { type: String, attribute: 'trend-display' },
    trendFrom: { type: String, attribute: 'trend-from' },
    clipMarkers: {
      attribute: 'clip-markers',
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    showBandLegend: { type: Boolean, attribute: 'show-band-legend' },
    rules: { type: Array },
  };

  declare barWidth: number | undefined;

  declare barGap: number | undefined;

  declare threshold: number | undefined;

  declare drawBand: number;

  declare curve: WarSparklineCurve;

  declare interpolation: WarSparklineCurve | undefined;

  declare tension: number;

  declare positiveColor: string;

  declare negativeColor: string;

  declare target: number | undefined;

  declare comparative: number | undefined;

  declare crisp: boolean;

  declare renderer: 'svg' | 'canvas' | 'auto';

  declare backend: 'svg' | 'canvas' | 'auto' | undefined;

  declare autoThreshold: number;

  declare showStart: boolean;

  declare showEnd: boolean;

  declare endMarker: WarSparklineShape | undefined;

  declare showMin: boolean;

  declare showMax: boolean;

  declare allTies: boolean;

  declare markers: WarSparklineMarker[] | undefined;

  declare markerShape: WarSparklineShape;

  declare thresholds: (WarSparklineThreshold | number)[] | undefined;

  declare verticalMarkers: WarSparklineVerticalMarker[] | undefined;

  declare xMarkers: number[] | undefined;

  declare bands: WarSparklineBand[] | undefined;

  declare spotColors:
    { first?: string; last?: string; min?: string; max?: string } | undefined;

  declare highlightSpots: boolean;

  declare showTrend: boolean;

  declare trendDisplay: 'arrow' | 'delta' | 'both';

  declare trendFrom: 'first' | 'previous';

  declare clipMarkers: boolean;

  declare showBandLegend: boolean;

  declare rules: WarSparklineRule[] | undefined;

  constructor() {
    super();
    this.drawBand = 0;
    this.curve = 'linear';
    this.tension = 1;
    this.positiveColor = '';
    this.negativeColor = '';
    this.crisp = false;
    this.renderer = 'svg';
    this.autoThreshold = 1000;
    this.showStart = false;
    this.showEnd = false;
    this.showMin = false;
    this.showMax = false;
    this.allTies = false;
    this.markerShape = 'circle';
    this.highlightSpots = false;
    this.showTrend = false;
    this.trendDisplay = 'both';
    this.trendFrom = 'first';
    this.clipMarkers = true;
    this.showBandLegend = false;
  }
}
