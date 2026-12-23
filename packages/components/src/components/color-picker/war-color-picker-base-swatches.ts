import type { PropertyDeclarations } from 'lit';
import type { WarColorPickerColor, WarColorPickerFormat } from './color.js';
import type { WarColorPickerTemplateResult, WarColorPickerPalette } from './types.js';
import type { WarColorPickerAlphaOutput, WarColorPickerPrecision, WarColorPickerRoundingMode, WarColorPickerChannelUnit, WarColorPickerFormatOptions } from './formats.js';
import { WarColorPickerBaseDisplay } from './war-color-picker-base-display.js';

/** Eyedropper, swatch, palette and output options of the color picker. */
export abstract class WarColorPickerBaseSwatches extends WarColorPickerBaseDisplay {
  static override properties: PropertyDeclarations = {
    alphaOutput: { attribute: 'alpha-output' },
    alphaPrecision: { type: Number, attribute: 'alpha-precision' },
    roundingMode: { attribute: 'rounding-mode' },
    trimTrailingZeros: { type: Boolean, attribute: 'trim-trailing-zeros' },
    oklchLightnessUnit: { attribute: 'oklch-lightness-unit' },
    preferNamedOutput: { type: Boolean, attribute: 'prefer-named-output' },
    allowCurrentColor: { type: Boolean, attribute: 'allow-current-color' },
    namedColorMatch: { attribute: 'named-color-match' },
    precision: { attribute: false },
    currentColorResolver: { attribute: false },
  };
  /** Injected EyeDropper constructor (tests, embedded webviews). */
  declare eyeDropperImpl:
    | (new () => {
        open(o?: { signal?: AbortSignal }): Promise<{ sRGBHex: string }>;
      })
    | undefined;

  /** Injected clipboard (writeText/readText). */
  declare clipboardImpl: Pick<Clipboard, 'writeText' | 'readText'> | undefined;

  /** Injected ResizeObserver constructor. */
  declare resizeObserverImpl: typeof ResizeObserver | undefined;

  /** Called when the eyedropper is unsupported or fails (not on cancel). */
  declare onEyeDropperError:
    ((reason: string, error?: unknown) => void) | undefined;

  declare readonly eyedropperSupported: boolean;

  declare readonly eyedropperActive: boolean;

  /** Opens the native eyedropper; resolves to the picked hex or undefined. */
  declare openEyedropper: (options?: {
    signal?: AbortSignal;
  }) => Promise<string | undefined>;

  /** WCAG 2.x contrast ratio of a foreground over a background (defaults: the color and the reference). */
  declare getContrastRatio: (
    foreground?: string | WarColorPickerColor,
    background?: string | WarColorPickerColor,
  ) => number;

  /** APCA lightness contrast Lc. */
  declare getApcaContrast: (
    text?: string | WarColorPickerColor,
    background?: string | WarColorPickerColor,
  ) => number;

  declare checkCompliance: (
    ratio?: number,
    size?: 'normal' | 'large',
  ) => { ratio: number; AA: boolean; AAA: boolean; nonText: boolean };

  declare getHarmony: (
    type: 'complementary' | 'analogous' | 'triadic' | 'tetradic',
  ) => string[];

  declare getScale: (
    kind: 'tints' | 'shades' | 'tones',
    steps?: number,
  ) => string[];

  declare copyScale: (kind: 'tints' | 'shades' | 'tones') => Promise<string>;

  declare simulateCvd: (
    type: 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia',
    severity?: number,
  ) => string;

  declare suggestCompliantColor: (options?: {
    target?: number;
    direction?: 'auto' | 'lighter' | 'darker';
    background?: string | WarColorPickerColor;
  }) => string | undefined;

  declare swatchSearch: boolean | undefined;

  declare swatchSearchPlaceholder: string | undefined;

  declare swatchFilter:
    ((swatch: unknown, query: string) => boolean) | undefined;

  declare swatchTemplate:
    | ((context: {
        color: string;
        label: string | undefined;
        index: number;
        selected: boolean;
        focused: boolean;
        paletteId: string | undefined;
      }) => WarColorPickerTemplateResult | string)
    | undefined;

  /** Converts palette data (JSON text or an object) into palettes without applying them. */
  declare importPalette: (
    data: unknown,
    format: 'material' | 'tailwind' | 'openColor' | 'generic',
  ) => {
    palettes: WarColorPickerPalette[];
    warnings: { path: string; reason: string }[];
  };

  declare paletteDisplay: 'grid' | 'matrix' | undefined;

  declare showScaleHeaders: boolean | undefined;

  declare matrixOrientation: 'hues-rows' | 'hues-columns' | undefined;

  declare tokenSource: 'object' | 'cssVariables' | undefined;

  declare tokenPrefix: string | undefined;

  declare tokenScope: 'self' | 'document' | undefined;

  declare tokenOutput: 'resolved' | 'reference' | 'both' | undefined;

  declare tokenReferenceFormat: string | undefined;

  declare showRecent: boolean | undefined;

  declare recentMax: number | undefined;

  declare recentColors: string[] | undefined;

  declare recentCommitOn: 'change' | 'swatch' | undefined;

  declare recentStorage:
    | 'memory'
    | 'local'
    | {
        load: (key: string) => unknown;
        save: (key: string, payload: unknown) => unknown;
        clear: (key: string) => unknown;
      }
    | undefined;

  declare recentStorageKey: string | undefined;

  declare recentLabel: string | undefined;

  declare customLabel: string | undefined;

  declare customSwatches: (string | WarColorPickerColor)[] | undefined;

  declare allowCustomAdd: boolean | undefined;

  declare allowCustomRemove: boolean | undefined;

  declare allowDuplicates: boolean | undefined;

  declare customMax: number | undefined;

  /** Forgets the recent colors, in memory and in storage. */
  declare clearRecent: () => void;

  /** Adds a color (default: the current one) to the custom swatches. */
  declare addCustomSwatch: (color?: string | WarColorPickerColor) => {
    ok: boolean;
    reason?: string;
  };

  declare allowCustomReorder: boolean | undefined;

  declare customStorageKey: string | undefined;

  declare customMergeStrategy: 'replace' | 'prepend' | 'append' | undefined;

  declare customStorage:
    | 'local'
    | {
        load: (key: string) => unknown;
        save: (key: string, payload: unknown) => unknown;
        clear: (key: string) => unknown;
      }
    | undefined;

  declare migrateStorage: ((payload: unknown) => unknown) | undefined;

  /** Moves a custom swatch; indexes are clamped to the list. */
  declare moveCustomSwatch: (from: number, to: number) => boolean;

  /** Removes a custom swatch by index; Undo restores it. */
  declare removeCustomSwatch: (index: number) => boolean;

  declare palettes: WarColorPickerPalette[] | undefined;

  declare paletteLayout: 'groups' | 'tabs' | undefined;

  declare collapsibleGroups: boolean | undefined;

  declare activePaletteId: string | undefined;

  declare autoActivateSelectedTab: boolean | undefined;

  declare selectedPaletteId: string | undefined;

  declare swatchTooltip: boolean | undefined;

  declare swatchTooltipDelay: number | undefined;

  declare swatchTooltipFormat:
    'label' | 'hex' | ((swatch: unknown, index: number) => string) | undefined;

  declare swatchAriaLabel:
    ((swatch: unknown, index: number) => string) | undefined;

  declare swatchShape: 'square' | 'rounded' | 'circle' | undefined;

  declare swatchSize: 'sm' | 'md' | 'lg' | number | undefined;

  declare swatchGap: number | undefined;

  declare selectedIndicator: 'check' | 'ring' | 'none' | undefined;

  declare indicatorContrastColors: [string, string] | undefined;

  declare showCheckerboard: boolean | undefined;

  declare showNoColor: boolean | undefined;

  declare noColorValue: string | undefined;

  declare noColorLabel: string | undefined;

  /** Field label side: start/end follow the direction, left/right are physical, top stacks. */
  declare labelPosition: 'start' | 'end' | 'left' | 'right' | 'top' | undefined;

  /** Swatch grid alignment: start/end follow the direction, left/right are physical. */
  declare swatchAlign:
    'start' | 'end' | 'left' | 'right' | 'center' | undefined;

  /** Side of the eyedropper toolbar: start/end follow the direction, left/right are physical. */
  declare toolbarSide: 'start' | 'end' | 'left' | 'right' | undefined;

  declare noColorPosition: 'start' | 'end' | undefined;

  declare allowCustomValue: boolean | undefined;

  /** Moves focus to a preset swatch by index. */
  declare focusSwatch: (index: number) => void;

  declare channelLabels: 'short' | 'long' | undefined;

  declare alphaFormat: 'percent' | 'decimal' | undefined;

  declare showFormatTable: boolean | undefined;

  declare formatTableFormats: WarColorPickerFormat[] | undefined;

  declare copyFormatter: ((format: string, text: string) => string) | undefined;

  declare emitNone: boolean | undefined;

  declare preserveHueOnAchromatic: boolean | undefined;

  declare outputFormat: WarColorPickerFormat | undefined;

  declare alphaOutput: WarColorPickerAlphaOutput;

  declare alphaPrecision: number;

  declare precision: WarColorPickerPrecision | undefined;

  declare roundingMode: WarColorPickerRoundingMode;

  declare trimTrailingZeros: boolean;

  declare oklchLightnessUnit: WarColorPickerChannelUnit;

  declare preferNamedOutput: boolean;

  declare allowCurrentColor: boolean;

  declare currentColorResolver: WarColorPickerFormatOptions['currentColorResolver'];

  declare namedColorMatch: 'exact' | 'off';
}
