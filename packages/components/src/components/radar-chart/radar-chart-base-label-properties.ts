import type { PropertyDeclarations } from 'lit';
import type { WarRadarChartSeries, WarRadarChartZone } from './radar-chart-types.js';
import { RadarChartBaseEditing } from './radar-chart-base-editing.js';

/** Reference, label and editing properties of the radar chart. */
export abstract class RadarChartBaseLabelProperties extends RadarChartBaseEditing {
  static override properties: PropertyDeclarations = {
    stacked: { type: Boolean },

    variant: { type: String },

    average: { type: Boolean },

    range: { type: Boolean },

    references: { attribute: false },

    zones: { attribute: false },

    valueLabels: { type: String, attribute: 'value-labels' },

    annotations: { attribute: false },

    editable: { type: Boolean },

    step: { type: Number },
  };


  declare stacked: boolean;

  declare variant: 'polygon' | 'bars' | undefined;

  /** Adds the average polygon of the series. */
  declare average: boolean;

  /** Shades between the lowest and highest series on each axis. */
  declare range: boolean;

  declare references: WarRadarChartSeries[] | undefined;

  declare zones: WarRadarChartZone[] | undefined;

  declare valueLabels: 'all' | 'extremes' | '';

  declare annotations: { axis: string; text: string }[] | undefined;

  declare editable: boolean;

  declare step: number;

  constructor() {
    super();
    this.stacked = false;
    this.average = false;
    this.range = false;
    this.valueLabels = '';
    this.editable = false;
    this.step = 1;
  }

}
