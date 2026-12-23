import { defaultTrue } from './gauge-defaults.js';
import type { WarGaugeRange, WarGaugeStop, WarGaugeMarker, WarGaugeNeedle } from './gauge-types.js';
import type { WarGaugeScale } from './gauge-core.js';
import type { PropertyDeclarations } from 'lit';
import { GaugeBaseReadoutProperties } from './gauge-base-readout-properties.js';

/** Ticks, ranges, markers, needle and thumb properties of the gauge. */
export abstract class GaugeBaseMarkProperties extends GaugeBaseReadoutProperties {
  static override properties: PropertyDeclarations = {
    showTickLabels: { type: Boolean, attribute: 'show-tick-labels' },

    tickLabelOrientation: { type: String, attribute: 'tick-label-orientation' },

    tickLabelOffset: { type: Number, attribute: 'tick-label-offset' },

    hideOverlappingLabels: {
      converter: defaultTrue,
      attribute: 'hide-overlapping-labels',
    },

    ranges: { type: Array },

    rangeMode: { type: String, attribute: 'range-mode' },

    segments: { type: Number },

    segmentGap: { type: Number, attribute: 'segment-gap' },

    partialSegmentFill: { type: Boolean, attribute: 'partial-segment-fill' },

    gradientStops: { type: Array, attribute: 'gradient-stops' },

    gradientMode: { type: String, attribute: 'gradient-mode' },

    markers: { type: Array },

    showPeak: { type: Boolean, attribute: 'show-peak' },

    peakHoldDuration: { type: Number, attribute: 'peak-hold-duration' },

    peakDecayRate: { type: Number, attribute: 'peak-decay-rate' },

    scale: { type: String },

    logBase: { type: Number, attribute: 'log-base' },

    scaleFn: { attribute: false },

    invertScaleFn: { attribute: false },

    showNeedle: { type: Boolean, attribute: 'show-needle' },

    needleShape: { type: String, attribute: 'needle-shape' },

    needleLength: { type: Number, attribute: 'needle-length' },

    needleTailLength: { type: Number, attribute: 'needle-tail-length' },

    needleCapRadius: { type: Number, attribute: 'needle-cap-radius' },

    showThumb: { type: Boolean, attribute: 'show-thumb' },

    thumbRadius: { type: Number, attribute: 'thumb-radius' },

    thumbColor: { type: String, attribute: 'thumb-color' },

    thumbBorderWidth: { type: Number, attribute: 'thumb-border-width' },

    subValue: { type: Number, attribute: 'sub-value' },

    subValueType: { type: String, attribute: 'sub-value-type' },

    subValueLabel: { type: String, attribute: 'sub-value-label' },

    formatOptions: { type: Object, attribute: 'format-options' },

    valueMode: { type: String, attribute: 'value-mode' },

    decimals: { type: Number },

    unit: { type: String },

    unitPosition: { type: String, attribute: 'unit-position' },

    showValue: { converter: defaultTrue, attribute: 'show-value' },

    label: { type: String },
  };


  declare showTickLabels: boolean;

  declare tickLabelOrientation: 'horizontal' | 'radial' | 'tangential';

  declare tickLabelOffset: number;

  declare hideOverlappingLabels: boolean;

  declare ranges: WarGaugeRange[] | undefined;

  declare rangeMode: 'track' | 'band' | 'fill';

  declare segments: number;

  declare segmentGap: number;

  declare partialSegmentFill: boolean;

  declare gradientStops: WarGaugeStop[] | undefined;

  declare gradientMode: 'arc' | 'value';

  declare markers: WarGaugeMarker[] | undefined;

  declare showPeak: boolean;

  declare peakHoldDuration: number;

  declare peakDecayRate: number;

  declare scale: WarGaugeScale;

  declare logBase: number;

  declare scaleFn:
    ((value: number, min: number, max: number) => number) | undefined;

  declare invertScaleFn:
    ((ratio: number, min: number, max: number) => number) | undefined;

  declare showNeedle: boolean;

  declare needleShape: WarGaugeNeedle;

  declare needleLength: number;

  declare needleTailLength: number;

  declare needleCapRadius: number;

  declare showThumb: boolean;

  declare thumbRadius: number | undefined;

  declare thumbColor: string;

  declare thumbBorderWidth: number;

  declare subValue: number | undefined;

  declare subValueType: 'arc' | 'needle' | 'marker';

  declare subValueLabel: string;

  declare formatOptions: Intl.NumberFormatOptions | undefined;

  declare valueMode: 'value' | 'percent';

  declare decimals: number | undefined;

  declare unit: string;

  declare unitPosition: 'suffix' | 'prefix' | 'below';

  declare showValue: boolean;

  declare label: string;

  constructor() {
    super();
    this.showTickLabels = false;
    this.tickLabelOrientation = 'horizontal';
    this.tickLabelOffset = 9;
    this.hideOverlappingLabels = true;
    this.rangeMode = 'band';
    this.segments = 0;
    this.segmentGap = 2;
    this.partialSegmentFill = false;
    this.gradientMode = 'arc';
    this.showPeak = false;
    this.peakHoldDuration = 0;
    this.peakDecayRate = 0;
    this.scale = 'linear';
    this.logBase = 10;
    this.showNeedle = false;
    this.needleShape = 'tapered';
    this.needleLength = 0.85;
    this.needleTailLength = 12;
    this.needleCapRadius = 6;
    this.showThumb = false;
    this.thumbColor = '';
    this.thumbBorderWidth = 3;
    this.subValueType = 'marker';
    this.subValueLabel = '';
    this.valueMode = 'value';
    this.unit = '';
    this.unitPosition = 'suffix';
    this.showValue = true;
    this.label = '';
  }

}
