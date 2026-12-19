import { type FormatHost, features } from './features.js';
import { WarColorPicker } from './war-color-picker.js';
import { getValue, parseValue, registerFormat, unregisterFormat, onFormatRegistered } from './formats-registry.js';
import { formatColor } from './formats-serialize.js';
import { parseFormatted } from './formats-parse-function.js';
import { extras } from './formats-switcher.js';

function committed(h: FormatHost): void {
  if (h.formatOptions.valueType && h.formatOptions.valueType !== 'string')
    h.event('valueCommit', {
      value: getValue(h),
      meta: { color: h.getColor(), format: h.format },
    });
  const a = h.getColor().a;
  if (h.alphaOutput === 'never' && a < 1)
    h.event('alphaDiscarded', { alpha: a });
}

features.format = {
  format: formatColor,
  parse: parseFormatted,
  parseValue,
  extras,
  committed,
};

// Options that have no attribute are added at runtime to keep the main entry small.
for (const name of [
  'cmykConverter',
  'cmykStringTemplate',
  'showApproximationNotice',
  'acceptedSyntax',
  'onParseError',
  'valueType',
  'serialize',
  'deserialize',
  'onError',
  'roundOnlyOnOutput',
  'workingGamut',
  'detectDisplayGamut',
  'onDisplayGamutDetected',
  'fallbackFormat',
  'gamutCheck',
  'showGamutWarning',
  'gamutDistanceMetric',
  'gamutMap',
  'gamutMapTarget',
  'customGamutMapper',
  'mapOn',
  'showFormatTable',
  'formatTableFormats',
  'copyFormatter',
  'emitNone',
  'preserveHueOnAchromatic',
  'outputFormat',
  'onGamutChange',
])
  WarColorPicker.createProperty(name, { attribute: false });

WarColorPicker.parse = (text, options) => parseFormatted(text, options);

Object.assign(WarColorPicker, {
  registerFormat,
  unregisterFormat,
  onFormatRegistered,
});

Object.defineProperties(WarColorPicker.prototype, {
  getValue: {
    value(this: FormatHost) {
      return getValue(this);
    },
  },
  internalSpace: { get: () => 'hsv' },
});
export type { WarColorPickerTextFormat, WarColorPickerHexLength, WarColorPickerSyntax, WarColorPickerChannelUnit, WarColorPickerHueUnit, WarColorPickerRoundingMode, WarColorPickerAlphaOutput, WarColorPickerPrecision, WarColorPickerFormatOptions } from './formats-types.js';
export { NON_CSS_FORMATS, roundTo, formatNumber, alphaByte, alphaDiscarded } from './formats-text.js';
export { formatColor } from './formats-serialize.js';
export type { WarColorPickerCmykConverter, WarColorPickerParseError, WarColorPickerParseMeta, WarColorPickerParseResult } from './formats-parse-function.js';
export { parseFormatted } from './formats-parse-function.js';
export type { WarColorPickerCustomFormat } from './formats-registry.js';
export { powerless, valueObject, registerFormat, unregisterFormat, onFormatRegistered } from './formats-registry.js';
