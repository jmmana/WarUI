import { defaultTrue } from './gauge-defaults.js';
import type { WarGaugeEasing } from './gauge-types.js';
import type { PropertyDeclarations } from 'lit';
import { GaugeBaseAccessProperties } from './gauge-base-access-properties.js';

/** Label, readout, delta, tooltip, animation and interaction properties of the gauge. */
export abstract class GaugeBaseReadoutProperties extends GaugeBaseAccessProperties {
  static override properties: PropertyDeclarations = {
    sublabel: { type: String },

    labelPosition: { type: String, attribute: 'label-position' },

    autoFitText: { type: Boolean, attribute: 'auto-fit-text' },

    minFontSize: { type: Number, attribute: 'min-font-size' },

    maxFontSize: { type: Number, attribute: 'max-font-size' },

    valueFormatter: { attribute: false },

    delta: { type: Number },

    deltaFormat: { type: Object, attribute: 'delta-format' },

    deltaPolarity: { type: String, attribute: 'delta-polarity' },

    colorConvention: { type: String, attribute: 'color-convention' },

    signDisplay: { type: String, attribute: 'sign-display' },

    showRangeBadge: { type: Boolean, attribute: 'show-range-badge' },

    showMinMaxLabels: { type: Boolean, attribute: 'show-min-max-labels' },

    minLabel: { type: String, attribute: 'min-label' },

    maxLabel: { type: String, attribute: 'max-label' },

    valueTemplate: { attribute: false },

    showOverflowIndicator: {
      type: Boolean,
      attribute: 'show-overflow-indicator',
    },

    loading: { type: Boolean, reflect: true },

    emptyText: { type: String, attribute: 'empty-text' },

    error: { type: String },

    showTooltip: { type: Boolean, attribute: 'show-tooltip' },

    tooltipFormatter: { attribute: false },

    tooltipPlacement: {
      type: String,
      attribute: 'tooltip-placement',
      reflect: true,
    },

    animated: { converter: defaultTrue },

    animationDuration: { type: Number, attribute: 'animation-duration' },

    animationEasing: { type: String, attribute: 'animation-easing' },

    animateOnMount: { type: Boolean, attribute: 'animate-on-mount' },

    springStiffness: { type: Number, attribute: 'spring-stiffness' },

    springDamping: { type: Number, attribute: 'spring-damping' },

    interactive: { type: Boolean },

    step: { type: Number },

    largeStep: { type: Number, attribute: 'large-step' },

    smoothingFactor: { type: Number, attribute: 'smoothing-factor' },

    maxFps: { type: Number, attribute: 'max-fps' },

    minRenderDelta: { type: Number, attribute: 'min-render-delta' },

    thresholds: { type: Array },

    clickable: { type: Boolean, reflect: true },
  };


  declare sublabel: string;

  declare labelPosition: 'inside' | 'top' | 'bottom';

  declare autoFitText: boolean;

  declare minFontSize: number;

  declare maxFontSize: number;

  declare valueFormatter: ((value: number) => string) | undefined;

  declare delta: number | undefined;

  declare deltaFormat: Intl.NumberFormatOptions | undefined;

  declare deltaPolarity: 'positive-good' | 'negative-good' | 'neutral';

  declare colorConvention: 'western' | 'east-asian';

  declare signDisplay: 'auto' | 'always' | 'exceptZero';

  declare showRangeBadge: boolean;

  declare showMinMaxLabels: boolean;

  declare minLabel: string;

  declare maxLabel: string;

  declare valueTemplate: ((value: number, text: string) => unknown) | undefined;

  declare showOverflowIndicator: boolean;

  declare loading: boolean;

  declare emptyText: string;

  declare error: string;

  declare showTooltip: boolean;

  declare tooltipFormatter:
    ((value: number, text: string) => string) | undefined;

  declare tooltipPlacement: 'top' | 'bottom';

  declare animated: boolean;

  declare animationDuration: number;

  declare animationEasing: WarGaugeEasing;

  declare animateOnMount: boolean;

  declare springStiffness: number;

  declare springDamping: number;

  declare interactive: boolean;

  declare step: number;

  declare largeStep: number;

  declare smoothingFactor: number;

  declare maxFps: number;

  declare minRenderDelta: number;

  declare thresholds: number[] | undefined;

  declare clickable: boolean;

  constructor() {
    super();
    this.sublabel = '';
    this.labelPosition = 'bottom';
    this.autoFitText = false;
    this.minFontSize = 10;
    this.maxFontSize = 48;
    this.deltaPolarity = 'positive-good';
    this.colorConvention = 'western';
    this.signDisplay = 'exceptZero';
    this.showRangeBadge = false;
    this.showMinMaxLabels = false;
    this.minLabel = '';
    this.maxLabel = '';
    this.showOverflowIndicator = false;
    this.loading = false;
    this.emptyText = '';
    this.error = '';
    this.showTooltip = false;
    this.tooltipPlacement = 'top';
    this.animated = true;
    this.animationDuration = 400;
    this.animationEasing = 'ease-out';
    this.animateOnMount = false;
    this.springStiffness = 170;
    this.springDamping = 14;
    this.interactive = false;
    this.step = 1;
    this.largeStep = 10;
    this.smoothingFactor = 1;
    this.maxFps = 0;
    this.minRenderDelta = 0;
    this.clickable = false;
  }

}
