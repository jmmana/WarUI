import type { WarColorPickerGamutMap, WarColorPickerGamutMetric } from './gamut.js';
import type { WarColorPickerColor, WarColorPickerValue } from './color.js';
import type { WarColorPickerCmykConverter, WarColorPickerParseError } from './formats-parse-function.js';

/** Every textual format the picker can read and write. */
export type WarColorPickerTextFormat =
  | 'hex'
  | 'rgb'
  | 'hsl'
  | 'hsv'
  | 'hwb'
  | 'cmyk'
  | 'lab'
  | 'lch'
  | 'oklab'
  | 'oklch'
  | 'name'
  | 'display-p3'
  | (string & Record<never, never>);

export type WarColorPickerHexLength = 'auto' | 'short' | 'long';

export type WarColorPickerSyntax = 'legacy' | 'modern';

export type WarColorPickerChannelUnit = 'number' | 'percent';

export type WarColorPickerHueUnit = 'deg' | 'rad' | 'grad' | 'turn' | 'none';

export type WarColorPickerRoundingMode =
  'half-up' | 'half-even' | 'floor' | 'ceil' | 'trunc';

export type WarColorPickerAlphaOutput = 'auto' | 'always' | 'never';

/** A single number applies everywhere; a map is keyed by format, channel or `format.channel`. */
export type WarColorPickerPrecision = number | Readonly<Record<string, number>>;

export interface WarColorPickerFormatOptions {
  hexLength?: WarColorPickerHexLength;
  hexCase?: 'lower' | 'upper';
  hexPrefix?: boolean;
  rgbSyntax?: WarColorPickerSyntax;
  rgbChannelUnit?: WarColorPickerChannelUnit;
  alphaUnit?: WarColorPickerChannelUnit;
  hueUnit?: WarColorPickerHueUnit;
  hslSyntax?: WarColorPickerSyntax;
  hsvLabel?: 'HSV' | 'HSB';
  /** Template with {label}, {h}, {s}, {v} and {a} placeholders for hsv output. */
  hsvStringTemplate?: string;
  cmykConverter?: WarColorPickerCmykConverter;
  cmykStringTemplate?: string;
  acceptedSyntax?: 'css4' | 'css3' | 'loose';
  onParseError?: (error: WarColorPickerParseError) => void;
  emitNone?: boolean;
  gamutMap?: WarColorPickerGamutMap;
  customGamutMapper?: (rgb: number[]) => number[];
  gamutDistanceMetric?: WarColorPickerGamutMetric;
  fallbackFormat?: WarColorPickerTextFormat;
  valueType?: 'string' | 'object' | 'custom';
  serialize?: (color: WarColorPickerColor) => unknown;
  deserialize?: (value: unknown) => WarColorPickerValue;
  onError?: (error: unknown) => void;
  showGamutWarning?: boolean;
  onGamutChange?: (state: { outOfGamut: boolean; distance: number }) => void;
  detectDisplayGamut?: boolean;
  onDisplayGamutDetected?: (gamut: string) => void;
  showFormatTable?: boolean;
  formatTableFormats?: WarColorPickerTextFormat[];
  copyFormatter?: (format: string, text: string) => string;
  preserveHueOnAchromatic?: boolean;
  alphaOutput?: WarColorPickerAlphaOutput;
  alphaPrecision?: number;
  precision?: WarColorPickerPrecision;
  roundingMode?: WarColorPickerRoundingMode;
  trimTrailingZeros?: boolean;
  oklchLightnessUnit?: WarColorPickerChannelUnit;
  preferNamedOutput?: boolean;
  allowCurrentColor?: boolean;
  currentColorResolver?: () => string | WarColorPickerColor | undefined;
  namedColorMatch?: 'exact' | 'off';
}
