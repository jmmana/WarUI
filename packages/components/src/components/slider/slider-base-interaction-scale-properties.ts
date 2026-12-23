import { defaultTrueConverter, ticksConverter } from './slider-model.js';
import { type PropertyDeclarations } from 'lit';
import { SliderAppearancePropertiesBase } from './slider-base-appearance-properties.js';

/** Declares the keyboard, pointer, wheel, hold, tick, tooltip, scale, fill, zone and marker properties of the slider. */
export class SliderInteractionScalePropertiesBase extends SliderAppearancePropertiesBase {
  static override properties: PropertyDeclarations = {
    showKeymap: { type: Boolean, attribute: 'show-keymap', reflect: true },
    keyboardAlternatives: {
      type: Boolean,
      attribute: 'keyboard-alternatives',
      reflect: true,
    },
    pointerDisabled: {
      type: Boolean,
      attribute: 'pointer-disabled',
      reflect: true,
    },
    showOnFocus: {
      attribute: 'show-on-focus',
      converter: defaultTrueConverter,
      reflect: true,
    },
    forcedColors: { attribute: 'forced-colors', reflect: true },
    motion: { reflect: true },
    touchTargets: { attribute: 'touch-targets', reflect: true },
    trackClick: {
      attribute: 'track-click',
      converter: defaultTrueConverter,
      reflect: true,
    },
    animateTrackClick: {
      attribute: 'animate-track-click',
      converter: defaultTrueConverter,
      reflect: true,
    },
    keymap: { attribute: false },
    wheel: { type: Boolean, reflect: true },
    wheelModifier: { attribute: 'wheel-modifier', reflect: true },
    fineStep: { type: Number, attribute: 'fine-step' },
    coarseStep: { type: Number, attribute: 'coarse-step' },
    showStepHint: { type: Boolean, attribute: 'show-step-hint', reflect: true },
    marks: { attribute: false },
    magnet: { type: Boolean, reflect: true },
    magnetRadius: { type: Number, attribute: 'magnet-radius' },
    touchAction: { attribute: 'touch-action', reflect: true },
    haptics: { type: Boolean, reflect: true },
    sound: { type: Boolean, reflect: true },
    buttons: { type: Boolean, reflect: true },
    repeat: {
      attribute: 'repeat',
      converter: defaultTrueConverter,
      reflect: true,
    },
    repeatDelay: { type: Number, attribute: 'repeat-delay' },
    repeatInterval: { type: Number, attribute: 'repeat-interval' },
    valueBubble: { attribute: 'value-bubble', reflect: true },
    holdToFill: { type: Boolean, attribute: 'hold-to-fill', reflect: true },
    holdDuration: { type: Number, attribute: 'hold-duration' },
    holdResetOnRelease: {
      attribute: 'hold-reset-on-release',
      converter: defaultTrueConverter,
      reflect: true,
    },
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
  };

  declare showKeymap: boolean;

  declare keyboardAlternatives: boolean;

  declare pointerDisabled: boolean;

  declare showOnFocus: boolean;

  declare forcedColors: 'auto' | 'active' | 'none';

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: 'auto' | 'comfortable' | 'large';

  declare trackClick: boolean;

  declare animateTrackClick: boolean;

  declare keymap: Record<string, string> | null;

  declare wheel: boolean;

  declare wheelModifier: 'none' | 'shift' | 'alt' | 'ctrl' | 'meta';

  declare fineStep: number | null;

  declare coarseStep: number | null;

  declare showStepHint: boolean;

  declare marks: readonly (number | { value: number | string | Date; label?: string })[] | null;

  declare magnet: boolean;

  declare magnetRadius: number | null;

  declare touchAction: 'auto' | 'pan-y' | 'pan-x' | 'none';

  declare haptics: boolean;

  declare sound: boolean;

  declare buttons: boolean;

  declare repeat: boolean;

  declare repeatDelay: number;

  declare repeatInterval: number;

  declare valueBubble: 'auto' | 'always' | 'never';

  declare holdToFill: boolean;

  declare holdDuration: number;

  declare holdResetOnRelease: boolean;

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

  constructor() {
    super();
    this.showKeymap = false;
    this.keyboardAlternatives = false;
    this.pointerDisabled = false;
    this.showOnFocus = true;
    this.forcedColors = 'auto';
    this.motion = 'auto';
    this.touchTargets = 'auto';
    this.trackClick = true;
    this.animateTrackClick = true;
    this.keymap = null;
    this.wheel = false;
    this.wheelModifier = 'shift';
    this.fineStep = null;
    this.coarseStep = null;
    this.showStepHint = false;
    this.marks = null;
    this.magnet = false;
    this.magnetRadius = null;
    this.touchAction = 'auto';
    this.haptics = false;
    this.sound = false;
    this.buttons = false;
    this.repeat = true;
    this.repeatDelay = 400;
    this.repeatInterval = 80;
    this.valueBubble = 'auto';
    this.holdToFill = false;
    this.holdDuration = 1500;
    this.holdResetOnRelease = true;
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
  }
}
