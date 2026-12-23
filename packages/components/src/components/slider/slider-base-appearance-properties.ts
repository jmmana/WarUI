import { defaultTrueConverter, previewConverter } from './slider-model.js';
import { type PropertyDeclarations } from 'lit';
import { SliderValidationPropertiesBase } from './slider-base-validation-properties.js';

/** Declares the adornment, readout, size, thumb, shape and popover properties of the slider. */
export class SliderAppearancePropertiesBase extends SliderValidationPropertiesBase {
  static override properties: PropertyDeclarations = {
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
    shape: { reflect: true },
    startAngle: { type: Number, attribute: 'start-angle' },
    endAngle: { type: Number, attribute: 'end-angle' },
    arcSize: { type: Number, attribute: 'arc-size' },
    trackImage: { attribute: 'track-image' },
    trackCheckerboard: {
      type: Boolean,
      attribute: 'track-checkerboard',
      reflect: true,
    },
    print: { type: Boolean, reflect: true },
    floating: { type: Boolean, reflect: true },
    popoverOpen: { type: Boolean, attribute: 'popover-open', reflect: true },
    popoverLabel: { attribute: 'popover-label' },
    popoverPlacement: { attribute: 'popover-placement', reflect: true },
  };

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

  declare shape: 'linear' | 'arc' | 'circle';

  declare startAngle: number;

  declare endAngle: number | null;

  declare arcSize: number;

  declare trackImage: string;

  declare trackCheckerboard: boolean;

  declare print: boolean;

  declare floating: boolean;

  declare popoverOpen: boolean;

  declare popoverLabel: string;

  declare popoverPlacement: 'bottom' | 'top' | 'start' | 'end';

  constructor() {
    super();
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
    this.shape = 'linear';
    this.startAngle = -135;
    this.endAngle = null;
    this.arcSize = 160;
    this.trackImage = '';
    this.trackCheckerboard = false;
    this.print = false;
    this.floating = false;
    this.popoverOpen = false;
    this.popoverLabel = '';
    this.popoverPlacement = 'bottom';
  }
}
