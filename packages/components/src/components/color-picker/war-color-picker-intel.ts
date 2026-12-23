import { WarColorPicker } from './war-color-picker.js';
import { type FieldsHost, features } from './features.js';
import { apcaContrast, checkCompliance, type WarColorPickerHarmony, harmonyColors, type WarColorPickerScaleKind, type WarColorPickerCvdType, simulateColorBlindness, nearestCompliant } from './intel.js';
import { cssHex } from './war-color-picker-swatches.js';
import { full, ratioFor, references } from './war-color-picker-intel-internals.js';
import { harmonyOptions, scaleOf, copyScale, render } from './war-color-picker-intel-palette.js';
import { openEyedropper, supported, eyedropperActive, eyedropper } from './war-color-picker-intel-eyedropper.js';

for (const [name, type] of [
  ['showContrast', Boolean],
  ['contrastPrecision', Number],
  ['contrastRole', String],
  ['contrastAlphaMode', String],
  ['contrastTextSize', String],
  ['showContrastBadges', Boolean],
  ['apca', Boolean],
  ['apcaPolarityDisplay', String],
  ['harmonySpace', String],
  ['analogousAngle', Number],
  ['analogousCount', Number],
  ['tetradicVariant', String],
  ['tetradicOffset', Number],
  ['scaleSteps', Number],
  ['scaleMixSpace', String],
  ['swatchContrast', Boolean],
  ['swatchContrastLevel', String],
  ['swatchContrastFormat', String],
  ['cvdSimulation', Boolean],
  ['cvdSeverity', Number],
  ['cvdPaletteMode', Boolean],
  ['cvdDistinctThreshold', Number],
  ['announceContrast', Boolean],
  ['announceDelay', Number],
  ['eyedropper', Boolean],
  ['eyedropperButtonLabel', String],
  ['eyedropperFallback', String],
  ['eyedropperUnsupportedText', String],
] as const)
  WarColorPicker.createProperty(name, {
    type,
    attribute: name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
  });

for (const name of [
  'contrastBackground',
  'contrastBackgrounds',
  'contrastBackdrop',
  'contrastLevels',
  'badgeRenderer',
  'harmonies',
  'colorScales',
  'cvdTypes',
  'messages',
  'eyedropperFallbackSource',
  'eyeDropperImpl',
  'clipboardImpl',
  'resizeObserverImpl',
  'onEyeDropperError',
])
  WarColorPicker.createProperty(name, { attribute: false });


Object.defineProperties(WarColorPicker.prototype, {
  getContrastRatio: {
    value(this: FieldsHost, fg?: unknown, bg?: unknown) {
      const f = full(this, fg, this.color);
      return ratioFor(this, full(this, bg, references(this)[0]!.color), f);
    },
  },
  getApcaContrast: {
    value(this: FieldsHost, fg?: unknown, bg?: unknown) {
      return apcaContrast(
        full(this, fg, this.color),
        full(this, bg, references(this)[0]!.color),
      );
    },
  },
  checkCompliance: {
    value(
      this: FieldsHost,
      ratio?: number,
      size: 'normal' | 'large' = 'normal',
    ) {
      return checkCompliance(
        ratio ?? ratioFor(this, references(this)[0]!.color),
        size,
      );
    },
  },
  getHarmony: {
    value(this: FieldsHost, type: WarColorPickerHarmony) {
      return harmonyColors(this.color, type, harmonyOptions(this)).map(cssHex);
    },
  },
  getScale: {
    value(this: FieldsHost, kind: WarColorPickerScaleKind, steps?: number) {
      return scaleOf(this, kind, steps).map(cssHex);
    },
  },
  copyScale: {
    value(this: FieldsHost, kind: WarColorPickerScaleKind) {
      return copyScale(this, kind);
    },
  },
  simulateCvd: {
    value(this: FieldsHost, type: WarColorPickerCvdType, severity = 1) {
      return cssHex(simulateColorBlindness(this.color, type, severity));
    },
  },
  suggestCompliantColor: {
    value(
      this: FieldsHost,
      options: {
        target?: number;
        direction?: 'auto' | 'lighter' | 'darker';
        background?: unknown;
      } = {},
    ) {
      const bg = full(this, options.background, references(this)[0]!.color);
      const c = nearestCompliant(
        this.color,
        bg,
        options.target ?? 4.5,
        options.direction,
      );
      return c ? cssHex(c) : undefined;
    },
  },
  openEyedropper: {
    value(this: FieldsHost, options?: { signal?: AbortSignal }) {
      return openEyedropper(this, options);
    },
  },
});

Object.defineProperty(WarColorPicker.prototype, 'eyedropperSupported', {
  get(this: FieldsHost) {
    return supported(this);
  },
});

Object.defineProperty(WarColorPicker.prototype, 'eyedropperActive', {
  get(this: FieldsHost) {
    return eyedropperActive.has(this);
  },
});


features.intel = { render, eyedropper };

