import type { SliderHost } from './slider-host.js';

/** Sets the value model, form and accessibility defaults. */
export function applySliderValueDefaults(host: SliderHost): void {
  host.value = null;
  host.defaultValue = null;
  host.min = null;
  host.max = null;
  host.step = null;
  host.precision = null;
  host.type = 'number';
  host.format = null;
  host.timeZone = '';
  host.stops = null;
  host.labelField = 'label';
  host.valueField = 'value';
  host.disabled = false;
  host.readOnly = false;
  host.disabledReason = '';
  host.readOnlyReason = '';
  host.controlled = false;
  host.displayAs = 'value';
  host.relativeBase = null;
  host.reverse = false;
  host.orientation = 'horizontal';
  host.syncWith = null;
  host.showValue = false;
  host.name = '';
  host.label = '';
  host.ariaLabel = null;
  host.ariaLabelledby = null;
  host.ariaDescribedby = null;
  host.ariaPosinset = null;
  host.ariaSetsize = null;
}

/** Sets the locale, formatting and text defaults. */
export function applySliderLocaleDefaults(host: SliderHost): void {
  host.locale = '';
  host.numberFormat = null;
  host.dateFormat = null;
  host.calendar = '';
  host.bidi = 'auto';
  host.isolate = true;
  host.numberingSystem = '';
  host.messageFormat = null;
  host.pluralRules = null;
  host.messages = null;
  host.unitSystem = 'auto';
  host.collator = null;
  host.abbreviate = false;
  host.pseudoLocale = false;
  host.writingMode = 'horizontal-tb';
  host.lineHeight = null;
  host.maxLabelLength = null;
  host.announceChange = false;
  host.announceLevel = 'normal';
  host.textAlternative = 'sr-only';
}

/** Sets the keyboard, pointer, wheel and press-and-hold defaults. */
export function applySliderInteractionDefaults(host: SliderHost): void {
  host.showKeymap = false;
  host.keyboardAlternatives = false;
  host.pointerDisabled = false;
  host.showOnFocus = true;
  host.forcedColors = 'auto';
  host.motion = 'auto';
  host.touchTargets = 'auto';
  host.trackClick = true;
  host.animateTrackClick = true;
  host.keymap = null;
  host.wheel = false;
  host.wheelModifier = 'shift';
  host.fineStep = null;
  host.coarseStep = null;
  host.showStepHint = false;
  host.marks = null;
  host.magnet = false;
  host.magnetRadius = null;
  host.touchAction = 'auto';
  host.haptics = false;
  host.sound = false;
  host.buttons = false;
  host.repeat = true;
  host.repeatDelay = 400;
  host.repeatInterval = 80;
  host.valueBubble = 'auto';
  host.holdToFill = false;
  host.holdDuration = 1500;
  host.holdResetOnRelease = true;
}
