import { defaultTrueConverter } from './slider-model.js';
import { type PropertyDeclarations } from 'lit';
import { SliderLocalePropertiesBase } from './slider-base-locale-properties.js';

/** Declares the keyboard, pointer, wheel, hold, button, shape and popover properties of the slider. */
export class SliderInteractionShapePropertiesBase extends SliderLocalePropertiesBase {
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
