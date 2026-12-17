import { defaultTrueConverter, previewConverter, ticksConverter } from './slider-model.js';
import { type PropertyDeclarations } from 'lit';
import { SliderInteractionShapePropertiesBase } from './slider-base-interaction-shape-properties.js';

/** Declares the tick, tooltip, scale, fill, adornment, readout and thumb properties of the slider. */
export class SliderDisplayPropertiesBase extends SliderInteractionShapePropertiesBase {
  static override properties: PropertyDeclarations = {
    ticks: { converter: ticksConverter },
    minorTicks: { type: Number, attribute: 'minor-ticks' },
    tickPosition: { attribute: 'tick-position', reflect: true },
    tickFormat: { attribute: false },
    tooltip: { reflect: true },
    tooltipFormat: { attribute: 'tooltip-format' },
    unit: { reflect: true },
    currency: {},
    notation: { reflect: true },
    scale: { reflect: true },
    scaleExponent: { type: Number, attribute: 'scale-exponent' },
    scaleFn: { attribute: false },
    fill: { reflect: true },
    fillOrigin: { type: Number, attribute: 'fill-origin' },
    gradient: { reflect: true },
    zones: { attribute: false },
    markers: { attribute: false },
    startIcon: { attribute: 'start-icon' },
    endIcon: { attribute: 'end-icon' },
    startIconLabel: { attribute: 'start-icon-label' },
    endIconLabel: { attribute: 'end-icon-label' },
    mirrorIcons: {
      attribute: 'mirror-icons',
      converter: defaultTrueConverter,
      reflect: true,
    },
    axis: { reflect: true },
    histogram: { attribute: false },
    preview: { converter: previewConverter },
    previewSummary: { attribute: 'preview-summary' },
    endLabels: { type: Boolean, attribute: 'end-labels', reflect: true },
    minLabel: { attribute: 'min-label' },
    maxLabel: { attribute: 'max-label' },
    readout: { reflect: true },
    readoutTemplate: { attribute: 'readout-template' },
    size: { reflect: true },
    density: { reflect: true },
    variant: { reflect: true },
    thumbShape: { attribute: 'thumb-shape', reflect: true },
    thumbTemplate: { attribute: 'thumb-template' },
    showThumbValue: {
      type: Boolean,
      attribute: 'show-thumb-value',
      reflect: true,
    },
    labelPosition: { attribute: 'label-position', reflect: true },
    responsive: { type: Boolean, reflect: true },
    compactBreakpoint: { type: Number, attribute: 'compact-breakpoint' },
    loading: { type: Boolean, reflect: true },
    loadingLabel: { attribute: 'loading-label' },
    loadingError: { attribute: 'loading-error' },
  };

  declare ticks: number | boolean | null;

  declare minorTicks: number;

  declare tickPosition: 'below' | 'above';

  declare tickFormat: ((value: number | Date, locale: string) => string) | null;

  declare tooltip: 'auto' | 'always' | 'never' | null;

  declare tooltipFormat:
    | string
    | ((value: number | Date, locale: string) => string)
    | null;

  declare unit: string;

  declare currency: string;

  declare notation: 'standard' | 'compact' | 'scientific' | 'engineering';

  declare scale: 'linear' | 'log' | 'power' | 'custom';

  declare scaleExponent: number;

  declare scaleFn: {
    toPosition: (value: number, min: number, max: number) => number;
    fromPosition: (position: number, min: number, max: number) => number;
  } | null;

  declare fill: 'start' | 'origin' | 'none';

  declare fillOrigin: number | null;

  declare gradient: 'none' | 'temperature' | 'spectrum' | 'semantic' | 'accent';

  declare zones:
    | readonly {
        from: number | string | Date;
        to: number | string | Date;
        label?: string;
        tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
      }[]
    | null;

  declare markers:
    | readonly {
        value: number | string | Date;
        label?: string;
        snap?: boolean;
        kind?: 'default' | 'recommended' | 'reference';
      }[]
    | null;

  declare startIcon: string;

  declare endIcon: string;

  declare startIconLabel: string;

  declare endIconLabel: string;

  declare mirrorIcons: boolean;

  declare axis: 'none' | 'number' | 'date' | 'time' | 'datetime';

  declare histogram: readonly number[] | null;

  declare preview:
    | readonly { label?: string; value?: number; image?: string }[]
    | {
        mode:
          | 'brightness'
          | 'contrast'
          | 'saturate'
          | 'hue'
          | 'temperature'
          | 'opacity'
          | 'custom';
        target?: HTMLElement | string | null;
        label?: string;
        cssProperty?: string;
        filter?: (rawValue: number, ratio: number) => string;
      }
    | string
    | null;

  declare previewSummary: string;

  declare endLabels: boolean;

  declare minLabel: string;

  declare maxLabel: string;

  declare readout: 'none' | 'start' | 'end' | 'top' | 'bottom';

  declare readoutTemplate: string;

  declare size: 'sm' | 'md' | 'lg';

  declare density: 'default' | 'compact' | 'comfortable' | 'spacious';

  declare variant: 'filled' | 'outlined' | 'minimal';

  declare thumbShape: 'circle' | 'square' | 'pill' | 'diamond' | 'bar';

  declare thumbTemplate:
    | string
    | ((value: number | string | Date, formatted: string) => string)
    | null;

  declare showThumbValue: boolean;

  declare labelPosition: 'top' | 'bottom' | 'start' | 'end';

  declare responsive: boolean;

  declare compactBreakpoint: number;

  declare loading: boolean;

  declare loadingLabel: string;

  declare loadingError: string;

  constructor() {
    super();
    this.ticks = null;
    this.minorTicks = 0;
    this.tickPosition = 'below';
    this.tickFormat = null;
    this.tooltip = null;
    this.tooltipFormat = null;
    this.unit = '';
    this.currency = '';
    this.notation = 'standard';
    this.scale = 'linear';
    this.scaleExponent = 2;
    this.scaleFn = null;
    this.fill = 'start';
    this.fillOrigin = null;
    this.gradient = 'none';
    this.zones = null;
    this.markers = null;
    this.startIcon = '';
    this.endIcon = '';
    this.startIconLabel = '';
    this.endIconLabel = '';
    this.mirrorIcons = true;
    this.axis = 'none';
    this.histogram = null;
    this.preview = null;
    this.previewSummary = '';
    this.endLabels = false;
    this.minLabel = '';
    this.maxLabel = '';
    this.readout = 'none';
    this.readoutTemplate = '';
    this.size = 'md';
    this.density = 'default';
    this.variant = 'filled';
    this.thumbShape = 'circle';
    this.thumbTemplate = null;
    this.showThumbValue = false;
    this.labelPosition = 'top';
    this.responsive = false;
    this.compactBreakpoint = 280;
    this.loading = false;
    this.loadingLabel = '';
    this.loadingError = '';
  }
}
