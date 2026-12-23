import type { PropertyDeclarations } from 'lit';
import type { WarColorPickerDisplayMode, WarColorPickerVariant, WarColorPickerTrigger, WarColorPickerParser, WarColorPickerRenderer, WarColorPickerAnchorElement, WarColorPickerPosition, WarColorPickerSize, WarColorPickerPanel, WarColorPickerPanelSlots, WarColorPickerOrientation, WarColorPickerValueCallback, WarColorPickerCommitMode, WarColorPickerTriangleRotation, WarColorPickerAxisLockModifier, WarColorPickerAdaptiveRules, WarColorPickerPlacement, WarColorPickerPortalTarget, WarColorPickerSheetHeight } from './types.js';
import type { WarColorPickerFormat } from './color.js';
import { WarColorPickerBaseContrast } from './war-color-picker-base-contrast.js';

/** Display, layout and overlay options of the color picker. */
export abstract class WarColorPickerBaseDisplay extends WarColorPickerBaseContrast {
  static override properties: PropertyDeclarations = {
    displayMode: { attribute: 'display-mode' },
    variant: {},
    showAlpha: { type: Boolean, attribute: 'show-alpha' },
    alphaStep: { type: Number, attribute: 'alpha-step' },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    trigger: {},
    open: { type: Boolean },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    closeOnSelect: { type: Boolean, attribute: 'close-on-select' },
    inputFormat: { attribute: 'input-format' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    parseInput: { attribute: false },
    triggerSlot: { attribute: false },
    anchorElement: { attribute: false },
    swatchPosition: { attribute: 'swatch-position' },
    size: { reflect: true },
    panels: { attribute: false },
    panelSlots: { attribute: false },
    panelOrder: { attribute: false },
    sliderOrientation: { attribute: 'slider-orientation' },
    sliderPosition: { attribute: 'slider-position' },
    matchTriggerWidth: { type: Boolean, attribute: 'match-trigger-width' },
    minPanelWidth: { type: Number, attribute: 'min-panel-width' },
    onValueChange: { attribute: false },
    commitMode: { attribute: 'commit-mode' },
    wheelValueSlider: { type: Boolean, attribute: 'wheel-value-slider' },
    triangleRotation: { attribute: 'triangle-rotation' },
    ringThickness: { type: Number, attribute: 'ring-thickness' },
    keyboardStep: { type: Number, attribute: 'keyboard-step' },
    largeStep: { type: Number, attribute: 'large-step' },
    axisLockModifier: { attribute: 'axis-lock-modifier' },
    responsive: { type: Boolean, reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    maxSize: { type: Number, attribute: 'max-size' },
    aspectRatio: { attribute: 'aspect-ratio' },
    adaptiveRules: { attribute: false },
    placement: {},
    offset: { type: Number },
    flip: { type: Boolean },
    shift: { type: Boolean },
    portalTarget: { attribute: 'portal-target' },
    sheetHeight: { attribute: 'sheet-height' },
    dismissOnSwipe: { type: Boolean, attribute: 'dismiss-on-swipe' },
    applyLabel: { attribute: 'apply-label' },
    cancelLabel: { attribute: 'cancel-label' },
  };
  declare displayMode: WarColorPickerDisplayMode;

  declare variant: WarColorPickerVariant;

  declare showAlpha: boolean;

  declare alphaStep: number;

  declare disabled: boolean;

  declare readonly: boolean;

  declare trigger: WarColorPickerTrigger;

  declare open: boolean | undefined;

  declare defaultOpen: boolean;

  declare closeOnSelect: boolean;

  declare inputFormat: WarColorPickerFormat;

  declare openOnFocus: boolean;

  declare parseInput: WarColorPickerParser | undefined;

  declare triggerSlot: WarColorPickerRenderer | undefined;

  declare anchorElement: WarColorPickerAnchorElement | undefined;

  declare swatchPosition: WarColorPickerPosition;

  declare size: WarColorPickerSize;

  declare panels: readonly WarColorPickerPanel[] | undefined;

  declare panelSlots: WarColorPickerPanelSlots;

  declare panelOrder: readonly WarColorPickerPanel[];

  declare sliderOrientation: WarColorPickerOrientation;

  declare sliderPosition: WarColorPickerPosition;

  declare matchTriggerWidth: boolean;

  declare minPanelWidth: number;

  declare onValueChange: WarColorPickerValueCallback | undefined;

  declare commitMode: WarColorPickerCommitMode;

  declare wheelValueSlider: boolean;

  declare triangleRotation: WarColorPickerTriangleRotation;

  declare ringThickness: number;

  declare keyboardStep: number;

  declare largeStep: number;

  declare axisLockModifier: WarColorPickerAxisLockModifier;

  declare responsive: boolean;

  declare minSize: number;

  declare maxSize: number;

  declare aspectRatio: string;

  declare adaptiveRules: WarColorPickerAdaptiveRules | undefined;

  declare placement: WarColorPickerPlacement;

  declare offset: number;

  declare flip: boolean;

  declare shift: boolean;

  declare portalTarget: WarColorPickerPortalTarget;

  declare sheetHeight: WarColorPickerSheetHeight;

  declare dismissOnSwipe: boolean;

  declare applyLabel: string;

  declare cancelLabel: string;

  constructor() {
    super();
    this.displayMode = 'inline';
    this.variant = 'square';
    this.showAlpha = false;
    this.alphaStep = 0.01;
    this.disabled = false;
    this.readonly = false;
    this.trigger = 'swatch';
    this.defaultOpen = false;
    this.closeOnSelect = false;
    this.inputFormat = 'hex';
    this.openOnFocus = false;
    this.swatchPosition = 'start';
    this.size = 'default';
    this.panelSlots = {};
    this.panelOrder = [];
    this.sliderOrientation = 'horizontal';
    this.sliderPosition = 'bottom';
    this.matchTriggerWidth = true;
    this.minPanelWidth = 200;
    this.commitMode = 'live';
    this.wheelValueSlider = true;
    this.triangleRotation = 'follow';
    this.ringThickness = 28;
    this.keyboardStep = 1;
    this.largeStep = 10;
    this.axisLockModifier = 'Shift';
    this.responsive = false;
    this.minSize = 120;
    this.maxSize = 0;
    this.aspectRatio = '3:2';
    this.placement = 'bottom-start';
    this.offset = 0;
    this.flip = true;
    this.shift = true;
    this.portalTarget = 'viewport';
    this.sheetHeight = 'auto';
    this.dismissOnSwipe = true;
    this.applyLabel = 'Apply';
    this.cancelLabel = 'Cancel';
  }
}
