import { clamp } from './gauge-core.js';
import { defaultTrue } from './gauge-defaults.js';
import type { WarGaugeType, WarGaugeVariant, WarGaugePreset, WarGaugeCap, WarGaugeRing, WarGaugeRenderer, WarGaugeSize } from './gauge-types.js';
import type { PropertyDeclarations } from 'lit';
import { GaugeBaseMarkProperties } from './gauge-base-mark-properties.js';

/** Value, scale shape and sizing properties of the gauge. */
export abstract class GaugeBaseScaleProperties extends GaugeBaseMarkProperties {
  static override properties: PropertyDeclarations = {
    value: { type: Number },

    defaultValue: { type: Number, attribute: 'default-value' },

    min: { type: Number },

    max: { type: Number },

    clamp: { converter: defaultTrue },

    type: { type: String, reflect: true },

    orientation: { type: String, reflect: true },

    variant: { type: String, reflect: true },

    preset: { type: String, reflect: true },

    startAngle: { type: Number, attribute: 'start-angle' },

    endAngle: { type: Number, attribute: 'end-angle' },

    sweepDirection: { type: String, attribute: 'sweep-direction' },

    rtlMirrorRadial: { type: Boolean, attribute: 'rtl-mirror-radial' },

    thickness: { type: Number },

    barThickness: { type: Number, attribute: 'bar-thickness' },

    innerRadius: { type: Number, attribute: 'inner-radius' },

    radius: { type: Number },

    capStyle: { type: String, attribute: 'cap-style' },

    cornerRadius: { type: Number, attribute: 'corner-radius' },

    rings: { type: Array },

    ringGap: { type: Number, attribute: 'ring-gap' },

    renderer: { type: String, reflect: true },

    size: { type: String },

    responsive: { type: Boolean, reflect: true },

    minSize: { type: Number, attribute: 'min-size' },

    maxSize: { type: Number, attribute: 'max-size' },

    showTrack: { converter: defaultTrue, attribute: 'show-track' },

    trackColor: { type: String, attribute: 'track-color' },

    trackShadow: { type: Boolean, attribute: 'track-shadow' },

    padding: { type: Number },

    autoFitLabels: { converter: defaultTrue, attribute: 'auto-fit-labels' },

    syncGroup: { type: String, attribute: 'sync-group' },

    originValue: { type: Number, attribute: 'origin-value' },

    majorTickInterval: { type: Number, attribute: 'major-tick-interval' },

    minorTicksPerInterval: {
      type: Number,
      attribute: 'minor-ticks-per-interval',
    },

    tickPosition: { type: String, attribute: 'tick-position' },

    majorTickLength: { type: Number, attribute: 'major-tick-length' },

    minorTickLength: { type: Number, attribute: 'minor-tick-length' },
  };



  declare value: number | null;

  declare defaultValue: number | null;

  declare min: number;

  declare max: number;

  declare clamp: boolean;

  declare type: WarGaugeType;

  declare orientation: 'horizontal' | 'vertical';

  declare variant: WarGaugeVariant | undefined;

  declare preset: WarGaugePreset | undefined;

  declare startAngle: number | undefined;

  declare endAngle: number | undefined;

  declare sweepDirection: 'clockwise' | 'counterclockwise';

  declare rtlMirrorRadial: boolean;

  declare thickness: number | undefined;

  declare barThickness: number | undefined;

  declare innerRadius: number | undefined;

  declare radius: number;

  declare capStyle: WarGaugeCap;

  declare cornerRadius: number;

  declare rings: WarGaugeRing[] | undefined;

  declare ringGap: number;

  /** `svg` (default for few shapes), `canvas`, or `auto`: canvas above 150 primitives. */
  declare renderer: WarGaugeRenderer;

  declare size: WarGaugeSize | number | undefined;

  declare responsive: boolean;

  declare minSize: number | undefined;

  declare maxSize: number | undefined;

  declare showTrack: boolean;

  declare trackColor: string;

  declare trackShadow: boolean;

  declare padding: number;

  declare autoFitLabels: boolean;

  declare syncGroup: string;

  declare originValue: number | undefined;

  declare majorTickInterval: number | undefined;

  declare minorTicksPerInterval: number;

  declare tickPosition: 'inside' | 'outside' | 'cross';

  declare majorTickLength: number;

  declare minorTickLength: number;

  constructor() {
    super();
    this.value = null;
    this.defaultValue = null;
    this.min = 0;
    this.max = 100;
    this.clamp = true;
    this.type = 'radial';
    this.orientation = 'horizontal';
    this.sweepDirection = 'clockwise';
    this.rtlMirrorRadial = false;
    this.radius = 90;
    this.capStyle = 'butt';
    this.cornerRadius = 0;
    this.ringGap = 3;
    this.renderer = 'auto';
    this.responsive = false;
    this.showTrack = true;
    this.trackColor = '';
    this.trackShadow = false;
    this.padding = 4;
    this.autoFitLabels = true;
    this.syncGroup = '';
    this.minorTicksPerInterval = 0;
    this.tickPosition = 'outside';
    this.majorTickLength = 7;
    this.minorTickLength = 4;
  }

}
