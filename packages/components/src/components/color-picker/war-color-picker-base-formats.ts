import type { PropertyDeclarations } from 'lit';
import { type WarColorPickerValue, type WarColorPickerFormat, type WarColorPickerColor } from './color.js';
import type { WarColorPickerHexLength, WarColorPickerSyntax, WarColorPickerChannelUnit, WarColorPickerHueUnit, WarColorPickerFormatOptions, WarColorPickerParseResult, WarColorPickerCustomFormat, WarColorPickerCmykConverter, WarColorPickerParseError } from './formats.js';
import { WarColorPickerBaseSwatches } from './war-color-picker-base-swatches.js';

/** Format, parsing, gamut, field and clipboard options of the color picker. */
export abstract class WarColorPickerBaseFormats extends WarColorPickerBaseSwatches {
  static override properties: PropertyDeclarations = {
    value: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    format: {},
    hexLength: { attribute: 'hex-length' },
    hexCase: { attribute: 'hex-case' },
    hexPrefix: { type: Boolean, attribute: 'hex-prefix' },
    rgbSyntax: { attribute: 'rgb-syntax' },
    rgbChannelUnit: { attribute: 'rgb-channel-unit' },
    alphaUnit: { attribute: 'alpha-unit' },
    hueUnit: { attribute: 'hue-unit' },
    hslSyntax: { attribute: 'hsl-syntax' },
    hsvLabel: { attribute: 'hsv-label' },
    hsvStringTemplate: { attribute: 'hsv-string-template' },
    formats: { attribute: false },
    showFormatSwitcher: { type: Boolean, attribute: 'show-format-switcher' },
    formatSwitcherVariant: { attribute: 'format-switcher-variant' },
  };
  declare value: WarColorPickerValue | undefined;

  declare defaultValue: WarColorPickerValue;

  declare format: WarColorPickerFormat;

  declare hexLength: WarColorPickerHexLength;

  declare hexCase: 'lower' | 'upper';

  declare hexPrefix: boolean;

  declare rgbSyntax: WarColorPickerSyntax;

  declare rgbChannelUnit: WarColorPickerChannelUnit;

  declare alphaUnit: WarColorPickerChannelUnit;

  declare hueUnit: WarColorPickerHueUnit;

  declare hslSyntax: WarColorPickerSyntax;

  declare hsvLabel: 'HSV' | 'HSB';

  declare hsvStringTemplate: string | undefined;

  declare formats: WarColorPickerFormat[] | undefined;

  declare showFormatSwitcher: boolean;

  declare formatSwitcherVariant: 'select' | 'cycle' | 'tabs';

  /* Runtime-registered by the formats module (no attribute); declared for typing. */
  /** Parses any supported colour text; available once the formats module is loaded. */
  declare static parse: (
    text: string,
    options?: WarColorPickerFormatOptions,
  ) => WarColorPickerParseResult | undefined;

  declare static registerFormat: (def: WarColorPickerCustomFormat) => void;

  declare static unregisterFormat: (id: string) => boolean;

  declare static onFormatRegistered: (
    cb: (def: WarColorPickerCustomFormat) => void,
  ) => void;

  /** Value in the shape chosen by `valueType` (string, object or custom). */
  declare getValue: () => unknown;

  declare readonly internalSpace: 'hsv';

  declare onGamutChange:
    ((state: { outOfGamut: boolean; distance: number }) => void) | undefined;

  declare cmykConverter: WarColorPickerCmykConverter | undefined;

  declare cmykStringTemplate: string | undefined;

  declare showApproximationNotice: boolean | undefined;

  declare acceptedSyntax: 'css4' | 'css3' | 'loose' | undefined;

  declare onParseError: ((error: WarColorPickerParseError) => void) | undefined;

  declare valueType: 'string' | 'object' | 'custom' | undefined;

  declare serialize: ((color: WarColorPickerColor) => unknown) | undefined;

  declare deserialize: ((value: unknown) => WarColorPickerValue) | undefined;

  declare onError: ((error: unknown) => void) | undefined;

  declare roundOnlyOnOutput: boolean | undefined;

  declare workingGamut: 'srgb' | 'display-p3' | 'rec2020' | undefined;

  declare detectDisplayGamut: boolean | undefined;

  declare onDisplayGamutDetected: ((gamut: string) => void) | undefined;

  declare fallbackFormat: WarColorPickerFormat | undefined;

  declare gamutCheck: string[] | undefined;

  declare showGamutWarning: boolean | undefined;

  declare gamutDistanceMetric: 'deltaEOK' | 'deltaE2000' | undefined;

  declare gamutMap: 'clip' | 'css4-chroma' | 'custom' | 'none' | undefined;

  declare gamutMapTarget: string | undefined;

  declare customGamutMapper: ((color: number[]) => number[]) | undefined;

  declare mapOn: 'output' | 'commit' | 'never' | undefined;

  declare showHexField: boolean | undefined;

  declare hexFieldLabel: string | undefined;

  declare commitOn: 'enter' | 'blur' | 'enter+blur' | undefined;

  declare submitOnEnter: boolean | undefined;

  declare showChannelFields: boolean | undefined;

  declare channelModel: 'rgb' | 'hsl' | 'hsv' | undefined;

  declare showSteppers: boolean | undefined;

  declare step: number | undefined;

  declare stepRepeatDelay: number | undefined;

  declare stepRepeatInterval: number | undefined;

  declare shiftStepMultiplier: number | undefined;

  declare altStepMultiplier: number | undefined;

  declare pageStep: number | undefined;

  declare scrubbable: boolean | undefined;

  declare pointerLock: boolean | undefined;

  declare scrubSensitivity: number | undefined;

  declare channelUnits: 'number' | 'percent' | undefined;

  declare allowUnitSuffix: boolean | undefined;

  declare outOfRange: 'clamp' | 'reject' | undefined;

  declare hueWrap: boolean | undefined;

  declare invalidBehavior: 'revert' | 'keep' | undefined;

  declare showValidation: boolean | undefined;

  declare validate:
    | ((color: WarColorPickerColor, info: { field: string }) => unknown)
    | undefined;

  declare validationMessages: Record<string, string> | undefined;

  declare hexHashPrefix: boolean | undefined;

  declare hexShorthandOutput: boolean | undefined;

  declare forceAlphaHex: boolean | undefined;

  /** Discards every unsaved field edit and validation message. */
  declare revert: () => void;

  declare tolerantParsing: boolean | undefined;

  declare acceptFormats: string[] | undefined;

  /** Rejects legacy comma and rgba/hsla syntax in typed and pasted text. */
  declare strictParsing: boolean | undefined;

  /** Parses text in any accepted format without changing the picker; undefined when invalid. */
  declare parseColor: (
    text: string,
  ) => { color: WarColorPickerColor; format: string } | undefined;

  declare smartChannelPaste: boolean | undefined;

  declare updateMode: 'commit' | 'live' | undefined;

  declare debounceMs: number | undefined;

  declare showCopyButton: boolean | undefined;

  declare copyFormat: WarColorPickerFormat | undefined;

  declare copyFormats: WarColorPickerFormat[] | undefined;

  declare showPasteButton: boolean | undefined;

  declare pasteShortcut: boolean | undefined;

  declare clipboardReadPermission: 'prompt' | 'never' | undefined;

  /** Copies the colour in a format (default copyFormat) and resolves to the text. */
  declare copy: (format?: WarColorPickerFormat) => Promise<string>;

  /** Reads the clipboard after a user gesture and applies the first colour found. */
  declare paste: () => Promise<boolean>;

  declare displayPrecision: number | undefined;

  declare allowExpressions: boolean | undefined;

  declare locale: string | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare gamut: 'srgb' | 'none' | undefined;

  declare gamutMapping: 'clip' | 'css4-chroma' | 'none' | undefined;

  declare preserveOriginalInput: boolean | undefined;

  declare parsers:
    | {
        id: string;
        parse: (text: string) => WarColorPickerColor | string | undefined;
      }[]
    | undefined;

  declare formatters:
    | {
        id: string;
        label: string;
        format: (color: Required<WarColorPickerColor>) => string;
      }[]
    | undefined;

  /** Adds a parser that runs before the built-in ones; returns a function that removes it. */
  declare registerParser: (plugin: {
    id: string;
    parse: (text: string) => WarColorPickerColor | string | undefined;
  }) => () => void;

  /** Adds a copy formatter that appears in the copy format list; returns a function that removes it. */
  declare registerFormatter: (plugin: {
    id: string;
    label: string;
    format: (color: Required<WarColorPickerColor>) => string;
  }) => () => void;

  declare swatches:
    | (
        | string
        | { color: string | WarColorPickerColor; label?: string; id?: string }
      )[]
    | undefined;

  declare swatchColumns: number | undefined;

  declare keyboardWrap: 'none' | 'row' | 'all' | undefined;

  declare swatchOnly: boolean | undefined;

  /** Sets the default color and the hex format. @exception default-path */
  constructor() {
    super();
    this.defaultValue = { h: 215, s: 76, v: 96 };
    this.format = 'hex';
  }
}
