import { html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  clamp,
  normalize,
  parseColor,
  serializeColor,
  type WarColorPickerColor,
  type WarColorPickerFormat,
  type WarColorPickerValue,
} from './color.js';
import type {
  WarColorPickerAlphaOutput,
  WarColorPickerCmykConverter,
  WarColorPickerParseError,
  WarColorPickerCustomFormat,
  WarColorPickerParseResult,
  WarColorPickerChannelUnit,
  WarColorPickerFormatOptions,
  WarColorPickerHexLength,
  WarColorPickerHueUnit,
  WarColorPickerPrecision,
  WarColorPickerRoundingMode,
  WarColorPickerSyntax,
} from './formats.js';
import { features } from './features.js';
import type {
  FieldsHost,
  FormatHost,
  SwatchesHost,
  LayoutHost,
  OverlayHost,
  PickerHost,
  ResponsiveHost,
} from './features.js';
import { pickerStyles } from './styles.js';
import type { WarColorPickerGamutReport } from './gamut-report.js';
import type {
  WarColorPickerGradient,
  WarColorPickerGradientParse,
  WarColorPickerGradientContrast,
} from './gradient.js';
import type {
  WarColorPickerAnchorElement,
  WarColorPickerDisplayMode,
  WarColorPickerCommitMode,
  WarColorPickerAdaptiveRules,
  WarColorPickerPalette,
  WarColorPickerAxisLockModifier,
  WarColorPickerPlacement,
  WarColorPickerPortalTarget,
  WarColorPickerSheetHeight,
  WarColorPickerTrigger,
  WarColorPickerSize,
  WarColorPickerVariant,
  WarColorPickerTriangleRotation,
  WarColorPickerOrientation,
  WarColorPickerPosition,
  WarColorPickerPanel,
  WarColorPickerOpenReason,
  WarColorPickerOpenChange,
  WarColorPickerValueEvent,
  WarColorPickerRenderer,
  WarColorPickerPanelSlots,
  WarColorPickerParser,
  WarColorPickerValueCallback,
  WarColorPickerTriggerProps,
  WarColorPickerTemplateResult,
  WarColorPickerSlotContext,
  WarColorPickerStopInput,
  WarColorPickerSlot,
} from './types.js';

type Surface =
  WarColorPickerPanel | 'wheel' | 'ring' | 'inner' | 'tri' | 'value';
let nextId = 0;
/**
 * Inline or anchored color editor. Values accept HSV objects or parsed strings.
 * @tag war-color-picker
 * @slot trigger - A focusable custom trigger; use trigger="custom".
 * @slot eyedropper - Optional host-provided eyedropper.
 * @fires valueInput - Continuous color preview ({value, format}).
 * @fires valueChange - Committed color ({value, format}).
 * @fires openChange - Open request ({open, reason}).
 * @fires draftChange - Uncommitted color in confirm mode ({value, format}).
 * @fires pickerResize - Responsive size change, at most once per frame ({width, height, density}).
 * @fires displayModeChange - Adaptive rule switch ({previous, next, rule}).
 * @fires invalidInput - Rejected text ({value}).
 */
export class WarColorPicker extends WarElement {
  static readonly formAssociated = true;
  static override styles = [WarElement.styles, pickerStyles];
  static override properties = {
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
  declare showContrast: boolean | undefined;
  declare contrastBackground: string | WarColorPickerColor | undefined;
  declare contrastBackgrounds:
    | (string | { color: string | WarColorPickerColor; label?: string })[]
    | undefined;
  declare contrastBackdrop: string | WarColorPickerColor | undefined;
  declare contrastPrecision: number | undefined;
  declare contrastRole: 'foreground' | 'background' | undefined;
  declare contrastAlphaMode: 'ignore' | 'composite' | undefined;
  declare contrastLevels: ('AA' | 'AAA')[] | undefined;
  declare contrastTextSize: 'normal' | 'large' | undefined;
  declare showContrastBadges: boolean | undefined;
  declare badgeRenderer:
    | ((info: {
        level: string;
        pass: boolean;
        ratio: number;
      }) => WarColorPickerTemplateResult | string)
    | undefined;
  declare apca: boolean | undefined;
  declare contrastOverlay: boolean | undefined;
  declare contrastOverlayLevel:
    'AA' | 'AAA' | 'AA-large' | 'ui-component' | undefined;
  declare contrastOverlayStyle: 'hatch' | 'dim' | 'contour-only' | undefined;
  declare contrastOverlayResolution: 'low' | 'medium' | 'high' | undefined;
  declare contrastOverlayAlgorithm: 'wcag' | 'apca' | undefined;
  declare contrastOverlayTarget: number | string | undefined;
  declare contrastOverlayCompare: boolean | undefined;
  declare mode: 'solid' | 'gradient';
  declare allowedModes: ('solid' | 'gradient')[] | undefined;
  declare gradientType: 'linear' | 'radial' | 'conic';
  declare allowedGradientTypes: ('linear' | 'radial' | 'conic')[] | undefined;
  declare stops: WarColorPickerStopInput[];
  declare angle: number;
  declare fromAngle: number;
  declare angleKeywords: boolean | undefined;
  declare angleSnap: number | undefined;
  declare radialShape: 'circle' | 'ellipse';
  declare radialSize: string;
  declare center: { x: number; y: number };
  declare conicTrackStyle: 'linear' | 'ring' | undefined;
  declare stopPositionUnit: '%' | 'deg' | undefined;
  declare repeating: boolean;
  declare repeatUnit: '%' | 'px' | undefined;
  declare maxStops: number | undefined;
  declare minStops: number | undefined;
  declare removeOnDragOut: boolean | undefined;
  declare snapStep: number | undefined;
  declare positionUnit: '%' | 'px' | undefined;
  declare positionPrecision: number | undefined;
  declare gradientLength: number | undefined;
  declare outputColorFormat: 'hex' | 'rgb' | 'hsl' | 'oklch' | undefined;
  declare outputPrecision: number | undefined;
  declare outputMinimal: boolean | undefined;
  declare includeProperty: boolean | undefined;
  declare allowTwoPositionStops: boolean | undefined;
  declare showHints: boolean | undefined;
  declare hints: (number | undefined)[];
  declare interpolationSpace: string | undefined;
  declare hueInterpolation: string | undefined;
  declare interpolationFallback: boolean | undefined;
  declare showInterpolation: boolean | undefined;
  declare lockEndpoints: boolean | undefined;
  declare showLocks: boolean | undefined;
  declare showHardEdge: boolean | undefined;
  declare showPaste: boolean | undefined;
  declare showHistory: boolean | undefined;
  declare showOrderList: boolean | undefined;
  declare showPreview: boolean | undefined;
  declare previewSize: 'small' | 'medium' | 'large' | undefined;
  declare historyLimit: number | undefined;
  declare controlled: boolean | undefined;
  declare slots: WarColorPickerSlot[] | undefined;
  declare activeSlot: string | undefined;
  declare readonly slotValues: Record<string, string>;
  declare contrastCheck: boolean | undefined;
  declare contrastAlgorithm: 'wcag2' | 'apca' | undefined;
  declare contrastTarget: 'AA' | 'AAA' | 'large' | undefined;
  declare selectedStopIndex: number;
  declare gradient: WarColorPickerGradient | string;
  declare setMode: (mode: 'solid' | 'gradient') => boolean;
  declare addStop: (
    position?: number,
    color?: WarColorPickerValue,
  ) => number | undefined;
  declare removeStop: (index?: number) => boolean;
  declare selectStop: (index: number) => void;
  declare moveStop: (index: number, position: number) => boolean;
  declare splitStop: (index?: number) => boolean;
  declare makeHardEdge: (index?: number) => boolean;
  declare setStopColor: (
    index: number,
    color: WarColorPickerValue,
    options?: { force?: boolean },
  ) => boolean;
  declare setHint: (index: number, position?: number) => void;
  declare toCSS: (options?: { property?: boolean }) => string;
  declare parseGradient: (text: string) => WarColorPickerGradientParse;
  declare setGradient: (input: string | WarColorPickerGradient) => boolean;
  declare copyGradient: () => Promise<string>;
  declare swapSlots: () => boolean;
  declare setActiveSlot: (id: string) => boolean;
  declare undo: () => boolean;
  declare redo: () => boolean;
  declare getContrast: () =>
    | (WarColorPickerGradientContrast & {
        passes: boolean;
        algorithm: string;
        target: number;
      })
    | undefined;
  declare colorAtPosition: (position: number) => string;
  declare showGamutReport: boolean | undefined;
  declare simulateSrgbDisplay: boolean | undefined;
  declare readonly displayGamut: 'rec2020' | 'p3' | 'srgb';
  declare gamutReport: (text?: string) => WarColorPickerGamutReport | undefined;
  declare getMappedValue: () => string;
  declare getFallbackPair: () => { value: string; fallback: string };
  declare required: boolean | undefined;
  declare clearable: boolean | undefined;
  declare resettable: boolean | undefined;
  declare devWarnings: boolean | undefined;
  declare emptyValue: null | '' | undefined;
  declare emptyStart: boolean | undefined;
  declare placeholder: string | undefined;
  declare clearLabel: string | undefined;
  declare resetLabel: string | undefined;
  declare resetValue: WarColorPickerValue | undefined;
  declare errorMessage: string | undefined;
  declare validators:
    { message: string; validate(value: string | null): boolean }[] | undefined;
  declare submitFormat: 'hex' | 'rgb' | 'hsl' | undefined;
  declare includeAlphaInSubmit: boolean | undefined;
  declare changeTiming: 'live' | 'commit' | 'close' | undefined;
  declare name: string;
  declare readOnly: boolean;
  declare readonly empty: boolean;
  declare readonly dirty: boolean;
  declare readonly touched: boolean;
  declare readonly pristine: boolean;
  declare readonly isInvalid: boolean;
  declare readonly validity: {
    valueMissing: boolean;
    customError: boolean;
    valid: boolean;
  };
  declare readonly validationMessage: string;
  declare readonly willValidate: boolean;
  declare readonly form: HTMLFormElement | null;
  declare readonly formValue: string | null;
  declare formResetCallback: () => void;
  declare formDisabledCallback: (disabled: boolean) => void;
  declare formStateRestoreCallback: (state: unknown) => void;
  declare clear: () => boolean;
  declare reset: () => boolean;
  declare setValue: (
    value: WarColorPickerValue | null,
    options?: { emit?: boolean },
  ) => void;
  declare applyStaged: () => boolean;
  declare discardStaged: () => boolean;
  declare checkValidity: () => boolean;
  declare reportValidity: () => boolean;
  declare setCustomValidity: (message: string) => void;
  declare markPristine: () => void;
  declare markUntouched: () => void;
  declare hueLabel: string | undefined;
  declare ariaLabelledBy: string | undefined;
  declare alphaLabel: string | undefined;
  declare formatAlphaText:
    ((percent: number, alpha: number) => string) | undefined;
  declare getAxisElement: (axis: string) => HTMLElement | null;
  declare areaMode: 'combined' | 'split' | undefined;
  declare areaLabel: string | undefined;
  declare colorNameMode: 'off' | 'descriptive' | 'nearest-named' | undefined;
  declare valueTextFormat:
    | string
    | ((context: {
        axis: string;
        value: string;
        name: string;
        color: WarColorPickerColor;
      }) => string)
    | undefined;
  declare valueTextOrder: 'name-first' | 'value-first' | undefined;
  declare colorNamer:
    | ((color: WarColorPickerColor, context: Record<string, unknown>) => string)
    | undefined;
  declare getColorName: () => string;
  declare auditContrast: boolean | undefined;
  declare onContrastAudit:
    | ((
        report: {
          pair: string;
          ratio: number;
          required: number;
          pass: boolean;
        }[],
      ) => void)
    | undefined;
  declare showContrastAgainst: string | undefined;
  declare runContrastAudit: () => {
    pair: string;
    foreground: string;
    background: string;
    ratio: number;
    required: number;
    pass: boolean;
    element: string;
  }[];
  declare validateOn: 'commit' | 'input' | undefined;
  declare errorMessages: { invalid?: string } | undefined;
  declare onInvalidInput: ((detail: { value: string }) => void) | undefined;
  declare announceChanges: boolean | undefined;
  declare announceDebounceMs: number | undefined;
  declare announceProgrammatic: boolean | undefined;
  declare onAnnounce: ((message: string) => void) | undefined;
  declare announce: (message: string) => void;
  declare verbosity: 'off' | 'name' | 'value' | 'full' | undefined;
  declare persistVerbosity: boolean | undefined;
  declare setVerbosity: (level: string) => void;
  declare keyboardStepPerAxis:
    Partial<Record<'h' | 's' | 'v' | 'a', number>> | undefined;
  declare fineStep: number | undefined;
  declare wrapHue: boolean | undefined;
  declare onKeyStep: ((detail: Record<string, unknown>) => void) | undefined;
  declare pageStepPerAxis:
    Partial<Record<'h' | 's' | 'v' | 'a', number>> | undefined;
  declare homeEndAxisInArea: 'saturation' | 'brightness' | undefined;
  declare areaCornerKeys: boolean | undefined;
  declare onLocaleChange:
    ((detail: { locale: string; previous: string }) => void) | undefined;
  declare focusRingStyle: 'dual' | 'theme' | undefined;
  declare forceFocusRing: boolean | undefined;
  declare forcedColorsStrategy: 'auto' | 'preserve-swatches' | undefined;
  declare forcedColorsEmulate: boolean | undefined;
  declare contrast: 'auto' | 'standard' | 'high' | undefined;
  declare onContrastModeChange:
    ((detail: { mode: string; source: string }) => void) | undefined;
  declare reducedMotion: 'auto' | 'always' | 'never' | undefined;
  declare animateThumb: boolean | undefined;
  declare minTargetSize: number | undefined;
  declare auditTargets: () => {
    element: Element;
    width: number;
    height: number;
  }[];
  declare readonly suggestedDensity: 'comfortable' | 'default';
  declare initialFocus: 'area' | 'hue' | 'input' | 'first' | undefined;
  declare returnFocus: boolean | undefined;
  declare triggerLabel: string | undefined;
  declare inertBackground: boolean | undefined;
  declare tabOrder: string[] | undefined;
  declare onFocusEscapeAttempt:
    ((detail: { shift: boolean }) => void) | undefined;
  declare closeOnBlur: boolean | undefined;
  declare clickToSet: boolean | undefined;
  declare showStepButtons: boolean | undefined;
  declare stepButtonLabels: Record<string, [string, string]> | undefined;
  declare stepRepeat: boolean | undefined;
  declare pointerCancelBehavior: 'revert' | 'keep' | undefined;
  declare swatchPattern: 'listbox' | 'grid' | undefined;
  declare swatchLabel:
    ((context: { index: number; label: string }) => string) | undefined;
  declare onSwatchSelect: ((detail: unknown) => void) | undefined;
  declare selectionFollowsFocus: boolean | undefined;
  declare close: (reason?: string) => void;
  declare apcaTargets: Record<string, number> | undefined;
  declare apcaPolarityDisplay: 'signed' | 'absolute' | undefined;
  declare harmonies:
    ('complementary' | 'analogous' | 'triadic' | 'tetradic')[] | undefined;
  declare harmonySpace: 'hsl' | 'oklch' | undefined;
  declare analogousAngle: number | undefined;
  declare analogousCount: number | undefined;
  declare tetradicVariant: 'square' | 'rectangle' | undefined;
  declare tetradicOffset: number | undefined;
  declare colorScales: ('tints' | 'shades' | 'tones')[] | undefined;
  declare scaleSteps: number | undefined;
  declare scaleMixSpace: 'srgb' | 'oklab' | undefined;
  declare swatchContrast: boolean | undefined;
  declare swatchContrastLevel: 'AA' | 'AAA' | undefined;
  declare swatchContrastFormat: 'ratio' | 'pass' | undefined;
  declare cvdSimulation: boolean | undefined;
  declare cvdTypes:
    | ('protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia')[]
    | undefined;
  declare cvdSeverity: number | undefined;
  declare cvdPaletteMode: boolean | undefined;
  declare cvdDistinctThreshold: number | undefined;
  declare announceContrast: boolean | undefined;
  declare announceDelay: number | undefined;
  declare messages: Record<string, string> | undefined;
  declare eyedropper: boolean | undefined;
  declare eyedropperButtonLabel: string | undefined;
  declare eyedropperFallback: 'hide' | 'message' | 'source' | undefined;
  declare eyedropperFallbackSource:
    HTMLImageElement | HTMLCanvasElement | undefined;
  declare eyedropperUnsupportedText: string | undefined;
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
  private density: 'default' | 'compact' = 'default';
  private resizeObserver: ResizeObserver | undefined;
  private resizeFrame = 0;
  private lastSize = '';
  declare adaptiveRules: WarColorPickerAdaptiveRules | undefined;
  private adaptiveBase: WarColorPickerDisplayMode | undefined;
  private adaptiveLists: MediaQueryList[] = [];
  declare placement: WarColorPickerPlacement;
  declare offset: number;
  declare flip: boolean;
  declare shift: boolean;
  declare portalTarget: WarColorPickerPortalTarget;
  declare sheetHeight: WarColorPickerSheetHeight;
  declare dismissOnSwipe: boolean;
  declare applyLabel: string;
  declare cancelLabel: string;
  private baseline: WarColorPickerColor | undefined;
  private inerted: HTMLElement[] = [];
  private color = normalize({ h: 215, s: 76, v: 96 });
  private internalOpen = false;
  private wasOpen = false;
  private initialized = false;
  private invalid = false;
  private draft: string | undefined;
  private gesture:
    | {
        start: WarColorPickerColor;
        panel: Surface;
        target: HTMLElement;
        pointerId: number;
        x: number;
        y: number;
        lock?: 'x' | 'y';
      }
    | undefined;
  private readonly panelId = `war-color-picker-panel-${++nextId}`;
  private geometry = { x: 0, y: 0, width: 240 };
  private observer: ResizeObserver | undefined;
  private returnTarget: HTMLElement | undefined;
  private warnings = new Set<string>();
  private focusPanel: WarColorPickerPanel | undefined;

  constructor() {
    super();
    this.defaultValue = { h: 215, s: 76, v: 96 };
    this.format = 'hex';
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
  private get ratio(): number {
    const [w, h] = this.aspectRatio.split(':').map(Number);
    return w && h && w > 0 && h > 0 ? w / h : 1.5;
  }
  private readonly reevaluate = () =>
    features.responsive?.applyAdaptive(this as unknown as ResponsiveHost);
  private get modalLike(): boolean {
    return this.displayMode === 'modal' || this.displayMode === 'bottom-sheet';
  }
  private get confirming(): boolean {
    return this.modalLike && this.commitMode === 'confirm' && this.isOpen;
  }

  get currentValue(): string {
    return this.formatAs(this.format);
  }
  /** Full-precision internal colour (HSV with unit alpha); never rounded. */
  getColor(): Required<WarColorPickerColor> {
    return normalize(this.color);
  }
  /** Formatting options assembled from the public properties. */
  private get formatOptions(): WarColorPickerFormatOptions {
    const self = this as unknown as Record<string, unknown>;
    return Object.fromEntries(
      [...WarColorPicker.elementProperties.keys()].map((key) => [
        key,
        self[key as string],
      ]),
    );
  }
  private parseAny(
    value: WarColorPickerValue,
  ): WarColorPickerColor | undefined {
    return features.format
      ? features.format.parseValue(this as unknown as FormatHost, value)
      : parseColor(value);
  }
  private formatAs(format: WarColorPickerFormat): string {
    const name = this.preferNamedOutput && format === 'hex' ? 'name' : format;
    return features.format
      ? features.format.format(this.color, name, this.formatOptions)
      : serializeColor(this.color, format as 'hex');
  }
  get isOpen(): boolean {
    return !this.disabled && (this.open ?? this.internalOpen);
  }
  get triggerProps(): WarColorPickerTriggerProps {
    return {
      'aria-haspopup': 'dialog',
      'aria-expanded': this.isOpen ? 'true' : 'false',
      'aria-controls': this.panelId,
      onClick: () => this.requestOpen(!this.isOpen, 'trigger'),
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.requestOpen(!this.isOpen, 'trigger');
        }
      },
    };
  }
  show(): void {
    this.requestOpen(true, 'programmatic');
  }
  hide(): void {
    this.requestOpen(false, 'programmatic');
  }
  toggle(): void {
    this.requestOpen(!this.isOpen, 'programmatic');
  }
  private warn(message: string): void {
    if (this.warnings.has(message)) return;
    this.warnings.add(message);
    console.warn(`WarColorPicker: ${message}`);
  }
  private get panelList(): WarColorPickerPanel[] {
    return features.layout
      ? features.layout.panelList(this as unknown as LayoutHost)
      : this.panels
        ? [...this.panels]
        : ['area', 'hue', ...(this.showAlpha ? (['alpha'] as const) : [])];
  }
  private get alphaEnabled(): boolean {
    return this.showAlpha || !!this.panels?.includes('alpha');
  }
  private get position(): WarColorPickerPosition {
    return features.layout
      ? features.layout.position(this as unknown as LayoutHost)
      : this.sliderPosition;
  }
  private event<T>(name: string, detail: T): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
    this.emit(
      name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
      detail,
    );
  }
  protected override willUpdate(changed: PropertyValues<this>): void {
    this.focusPanel = (
      this.shadowRoot?.activeElement?.closest(
        '[data-panel]',
      ) as HTMLElement | null
    )?.dataset.panel as WarColorPickerPanel | undefined;
    if (
      changed.has('adaptiveRules') &&
      (this.adaptiveRules || this.adaptiveBase)
    )
      features.responsive?.applyAdaptive(this as unknown as ResponsiveHost);
    if (!this.initialized || changed.has('value')) {
      const parsed = this.parseAny(this.value ?? this.defaultValue);
      if (parsed) {
        if (!this.alphaEnabled && (parsed.a ?? 1) < 1)
          this.warn('Alpha is disabled.');
        this.color = normalize({
          ...parsed,
          a: this.alphaEnabled ? (parsed.a ?? 1) : 1,
        });
      }
    }
    if (!this.initialized) {
      this.internalOpen = this.defaultOpen;
      this.initialized = true;
    }
    if (this.disabled || this.readonly) this.cancelGesture();
    if (this.disabled && (this.open ?? this.internalOpen)) {
      this.internalOpen = false;
      this.event<WarColorPickerOpenChange>('openChange', {
        open: false,
        reason: 'programmatic',
      });
    }
    if (changed.has('showAlpha') && !this.alphaEnabled && this.color.a < 1) {
      const before = this.color;
      this.color = { ...this.color, a: 1 };
      if (!this.disabled && !this.readonly) this.commit(before);
    }
  }
  protected override updated(changed: PropertyValues<this>): void {
    this.paint();
    for (const f of features.after) f(this as unknown as SwatchesHost);
    features.responsive?.watchSize(this as unknown as ResponsiveHost);
    this.syncInert();
    this.syncInput();
    this.wireCustomTrigger();
    features.overlay?.updated(this as unknown as OverlayHost, changed);
  }
  override connectedCallback(): void {
    super.connectedCallback();
    this.ownerDocument.addEventListener('pointerdown', this.outside, true);
    this.ownerDocument.addEventListener('keydown', this.escape);
    this.ownerDocument.addEventListener('scroll', this.reposition, true);
    this.ownerDocument.defaultView?.addEventListener('resize', this.reposition);
    this.ownerDocument.addEventListener('pointermove', this.move);
    this.ownerDocument.addEventListener('pointerup', this.release);
    this.ownerDocument.addEventListener('pointercancel', this.cancel);
  }
  override disconnectedCallback(): void {
    this.ownerDocument.removeEventListener('pointerdown', this.outside, true);
    this.ownerDocument.removeEventListener('keydown', this.escape);
    this.ownerDocument.removeEventListener('scroll', this.reposition, true);
    this.ownerDocument.defaultView?.removeEventListener(
      'resize',
      this.reposition,
    );
    this.ownerDocument.removeEventListener('pointermove', this.move);
    this.ownerDocument.removeEventListener('pointerup', this.release);
    this.ownerDocument.removeEventListener('pointercancel', this.cancel);
    this.observer?.disconnect();
    this.cancelGesture();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    for (const list of this.adaptiveLists)
      list.removeEventListener('change', this.reevaluate);
    this.adaptiveLists = [];
    this.syncInertOff();
    features.teardown?.(this);
    super.disconnectedCallback();
  }
  private readonly outside = (event: PointerEvent) =>
    features.overlay?.outside(this as unknown as OverlayHost, event);
  private readonly escape = (event: KeyboardEvent) =>
    features.overlay?.escape(this as unknown as OverlayHost, event);
  private get triggerElement(): HTMLElement | undefined {
    return features.overlay?.triggerElement(this as unknown as OverlayHost);
  }
  private requestOpen(open: boolean, reason: WarColorPickerOpenReason): void {
    features.overlay?.requestOpen(this as unknown as OverlayHost, open, reason);
  }
  private swipeStart: { id: number; y: number } | undefined;
  private syncInertOff(): void {
    features.overlay?.inertOff(this as unknown as OverlayHost);
  }
  private syncInert(): void {
    features.overlay?.inert(this as unknown as OverlayHost);
  }
  private wireCustomTrigger(): void {
    features.overlay?.wireTrigger(this as unknown as OverlayHost);
  }
  private readonly reposition = () =>
    features.overlay?.position(this as unknown as OverlayHost);
  private input(color: WarColorPickerColor): void {
    this.draft = undefined;
    this.invalid = false;
    this.color = normalize({
      ...color,
      a: this.alphaEnabled ? (color.a ?? 1) : 1,
    });
    this.event<WarColorPickerValueEvent>('valueInput', {
      value: this.currentValue,
      format: this.format,
    });
    this.requestUpdate();
  }
  private commit(before: WarColorPickerColor): void {
    if (this.confirming) {
      if (serializeColor(before, 'hsv') !== serializeColor(this.color, 'hsv'))
        this.event<WarColorPickerValueEvent>('draftChange', {
          value: this.currentValue,
          format: this.format,
        });
      this.requestUpdate();
      return;
    }
    if (serializeColor(before, 'hsv') !== serializeColor(this.color, 'hsv')) {
      const detail = { value: this.currentValue, format: this.format };
      this.event<WarColorPickerValueEvent>('valueChange', detail);
      this.onValueChange?.(detail);
      features.format?.committed(this as unknown as FormatHost);
      if (this.closeOnSelect) this.requestOpen(false, 'select');
    }
    if (this.value !== undefined) {
      const parsed = this.parseAny(this.value);
      if (parsed)
        this.color = normalize({
          ...parsed,
          a: this.alphaEnabled ? (parsed.a ?? 1) : 1,
        });
    }
    this.requestUpdate();
  }
  private setColor = (value: WarColorPickerValue): void => {
    if (this.disabled || this.readonly) return;
    const parsed = this.parseAny(value);
    if (!parsed) return;
    const before = this.color;
    this.input(parsed);
    this.commit(before);
  };
  private begin(event: PointerEvent, panel: Surface): void {
    if (this.disabled || this.readonly || event.button > 0 || this.gesture)
      return;
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    (
      this.shadowRoot?.querySelector<HTMLElement>(
        `[data-surface="${panel}"]`,
      ) ?? target
    ).focus();
    target.setPointerCapture?.(event.pointerId);
    this.gesture = {
      start: { ...this.color },
      target,
      panel,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    this.move(event);
  }
  private readonly move = (event: PointerEvent) => {
    const gesture = this.gesture;
    if (
      !gesture ||
      event.pointerId !== gesture.pointerId ||
      this.disabled ||
      this.readonly
    )
      return;
    const rect = gesture.target.getBoundingClientRect();
    const held =
      this.axisLockModifier === 'Shift'
        ? event.shiftKey
        : this.axisLockModifier === 'Alt'
          ? event.altKey
          : false;
    let cx = event.clientX,
      cy = event.clientY;
    if (!held) gesture.lock = undefined;
    else {
      const dx = cx - gesture.x,
        dy = cy - gesture.y;
      if (!gesture.lock && Math.max(Math.abs(dx), Math.abs(dy)) >= 4)
        gesture.lock = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (gesture.lock === 'x') cy = gesture.y;
      else if (gesture.lock === 'y') cx = gesture.x;
    }
    const x = clamp((cx - rect.left) / (rect.width || 1), 1),
      y = clamp((cy - rect.top) / (rect.height || 1), 1);
    const nx = (cx - rect.left) / (rect.width || 1) - 0.5,
      ny = (cy - rect.top) / (rect.height || 1) - 0.5;
    const color = { ...this.color };
    if (gesture.panel === 'area') {
      color.s = x * 100;
      color.v = (1 - y) * 100;
    } else if (gesture.panel === 'hue')
      color.h = (this.sliderOrientation === 'vertical' ? y : x) * 360;
    else if (gesture.panel === 'value') color.v = x * 100;
    else if (gesture.panel === 'alpha')
      color.a = this.sliderOrientation === 'vertical' ? y : x;
    else
      features.disc?.drag(
        this as unknown as PickerHost,
        gesture.panel,
        nx,
        ny,
        color,
      );
    this.input(color);
  };
  private readonly release = (event: PointerEvent) => {
    const gesture = this.gesture;
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    this.move(event);
    this.gesture = undefined;
    if (gesture.target.hasPointerCapture?.(gesture.pointerId))
      gesture.target.releasePointerCapture(gesture.pointerId);
    if (!this.disabled && !this.readonly) this.commit(gesture.start);
  };
  private readonly cancel = () => this.cancelGesture();
  private cancelGesture(): void {
    const gesture = this.gesture;
    if (!gesture) return;
    this.color = normalize(gesture.start);
    this.gesture = undefined;
    if (gesture.target.hasPointerCapture?.(gesture.pointerId))
      gesture.target.releasePointerCapture(gesture.pointerId);
    this.requestUpdate();
  }
  private key(event: KeyboardEvent, panel: Surface): void {
    if (this.disabled || this.readonly) return;
    if (
      ![
        'ArrowRight',
        'ArrowLeft',
        'ArrowUp',
        'ArrowDown',
        'Home',
        'End',
        'PageUp',
        'PageDown',
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    const before = { ...this.color },
      next = { ...this.color };
    const direction = ['ArrowRight', 'ArrowUp', 'PageUp', 'End'].includes(
      event.key,
    )
      ? 1
      : -1;
    const vertical = ['ArrowUp', 'ArrowDown'].includes(event.key);
    const channel =
      panel === 'area' || panel === 'inner' || panel === 'tri'
        ? vertical
          ? 'v'
          : 's'
        : panel === 'wheel'
          ? vertical
            ? 's'
            : 'h'
          : panel === 'hue' || panel === 'ring'
            ? 'h'
            : panel === 'value'
              ? 'v'
              : 'a';
    const max = channel === 'a' ? 1 : channel === 'h' ? 360 : 100;
    const pos = (n: number, fallback: number) =>
      Number.isFinite(n) && n > 0 ? n : fallback;
    const step =
      channel === 'a' ? pos(this.alphaStep, 0.01) : pos(this.keyboardStep, 1);
    const large = event.shiftKey || event.key.startsWith('Page');
    const amount =
      channel === 'a'
        ? step * (large ? 10 : 1)
        : large
          ? pos(this.largeStep, 10)
          : step;
    next[channel] =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? max
          : clamp(
              Math.round((next[channel] + direction * amount) / step) * step,
              max,
            );
    this.input(next);
    this.commit(before);
  }
  private get context(): WarColorPickerSlotContext {
    return {
      value: this.currentValue,
      open: this.isOpen,
      setValue: this.setColor,
    };
  }
  private textInput() {
    return html`<input
        aria-label=${this.inputFormat === 'hex' ? 'Hex color' : 'Color value'}
        aria-invalid=${String(this.invalid)}
        aria-describedby=${this.invalid ? `${this.panelId}-error` : nothing}
        ?disabled=${this.disabled}
        ?readonly=${this.readonly}
        @input=${(event: Event) => {
          this.draft = (event.target as HTMLInputElement).value;
        }}
        @focus=${() => {
          if (this.openOnFocus) this.requestOpen(true, 'trigger');
        }}
        @blur=${() => this.commitText()}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            this.commitText();
          }
          if (event.key === 'Escape') {
            this.draft = undefined;
            this.invalid = false;
            this.requestUpdate();
          }
        }}
      />${features.format?.extras(this as unknown as FormatHost)}${this.invalid ? html`<span id=${`${this.panelId}-error`} role="alert">Enter a valid color value.</span>` : nothing}`;
  }
  private commitText(): void {
    if (this.draft === undefined || this.disabled || this.readonly) return;
    const text = this.draft;
    let value: WarColorPickerValue | undefined;
    try {
      value = this.parseInput ? this.parseInput(text) : this.parseAny(text);
    } catch {
      value = undefined;
    }
    const parsed = value === undefined ? undefined : this.parseAny(value);
    if (!parsed) {
      this.invalid = true;
      this.event('invalidInput', { value: text });
      this.requestUpdate();
      return;
    }
    this.invalid = false;
    this.draft = undefined;
    this.setColor(parsed);
  }
  private syncInput(): void {
    for (const input of this.shadowRoot?.querySelectorAll<HTMLInputElement>(
      'input:not([data-f])',
    ) ?? []) {
      if (this.draft !== undefined) continue;
      const start = input.selectionStart,
        end = input.selectionEnd,
        focused = this.shadowRoot?.activeElement === input;
      const text = this.formatAs(this.inputFormat);
      if (input.value !== text) input.value = text;
      if (focused && start !== null && end !== null)
        input.setSelectionRange(
          Math.min(start, text.length),
          Math.min(end, text.length),
        );
    }
  }
  private panel(panel: WarColorPickerPanel) {
    const custom = this.panelSlots[panel];
    if (custom)
      return html`<section
        data-panel=${panel}
        class=${panel}
        aria-label=${panel}
      >
        ${custom(this.context)}
      </section>`;
    if (panel === 'inputs')
      return html`<section
        data-panel=${panel}
        class="inputs"
        aria-label="Color input"
      >
        ${this.showHexField ? nothing : this.textInput()}${features.fields?.render(this as unknown as FieldsHost)}
      </section>`;
    if (panel === 'gradient')
      return features.gradient?.render(this as unknown as SwatchesHost);
    if (panel === 'insights')
      return features.intel?.render(this as unknown as FieldsHost);
    if (panel === 'swatches')
      return features.swatches?.render(this as unknown as SwatchesHost);
    if (panel === 'preview' || panel === 'eyedropper')
      return features.layout?.extra(this as unknown as LayoutHost, panel);
    if (panel === 'area' && this.variant !== 'square' && features.disc)
      return features.disc.render(this as unknown as PickerHost);
    const area = panel === 'area',
      alpha = panel === 'alpha';
    const value = area ? this.color.s : alpha ? this.color.a : this.color.h;
    const text = area
      ? `${Math.round(this.color.s)} percent saturation, ${Math.round(this.color.v)} percent value`
      : alpha
        ? `${Math.round(this.color.a * 100)} percent opacity`
        : `${Math.round(this.color.h)} degrees hue`;
    return html`<section data-panel=${panel} aria-label=${panel}>
      <div
        class=${area ? 'area' : `slider ${panel}`}
        role="slider"
        aria-label=${area ? 'Saturation and value' : alpha ? 'Opacity' : 'Hue'}
        aria-valuemin="0"
        aria-valuemax=${area ? 100 : alpha ? 1 : 360}
        aria-valuenow=${value}
        aria-valuetext=${text}
        aria-orientation=${area ? 'horizontal' : this.sliderOrientation}
        aria-disabled=${String(this.disabled)}
        aria-readonly=${String(this.readonly)}
        tabindex=${this.disabled ? -1 : 0}
        @pointerdown=${(event: PointerEvent) => this.begin(event, panel)}
        @keydown=${(event: KeyboardEvent) => this.key(event, panel)}
      >
        <canvas data-paint=${panel} aria-hidden="true"></canvas
        ><span class="thumb" aria-hidden="true"></span>
      </div>
    </section>`;
  }
  protected override render() {
    const width =
      this.size === 'compact' ? 180 : this.size === 'expanded' ? 320 : 240;
    const gap =
      this.size === 'compact' ? 8 : this.size === 'expanded' ? 16 : 12;
    const vertical = this.sliderOrientation === 'vertical';
    const tracks = this.panelList
      .filter((p) => p === 'hue' || p === 'alpha')
      .map(() => 'max(24px, var(--war-color-picker-slider, 24px))')
      .join(' ');
    return html`<style>
        .panel {
          width: var(--war-color-picker-width, ${width}px);
          padding: var(--war-color-picker-gap, ${gap}px);
        }
        .layout {
          gap: var(--war-color-picker-gap, ${gap}px);
        }
        .slider {
          height: max(
            24px,
            var(
              --war-color-picker-slider,
              ${this.size === 'compact' ? 16 : this.size === 'expanded' ? 32 : 24}px
            )
          );
        }
        .vertical .slider {
          height: 100%;
        }
        ${features.disc?.thumbCss(this as unknown as PickerHost) ?? ''}
          ${features.overlay?.css ?? ''}
          ${
            this.responsive
              ? `.panel { width: 100%; min-width: ${Math.max(0, this.minSize)}px; ${this.maxSize > 0 ? `max-width: ${this.maxSize}px;` : ''} box-sizing: border-box; }`
              : ''
          }
          .area {
          aspect-ratio: ${this.ratio};
        }
        .slider.value .thumb {
          left: ${this.color.v}%;
        }
        .area .thumb {
          left: ${this.color.s}%;
          top: ${100 - this.color.v}%;
        }
        .hue .thumb {
          left: ${vertical ? 50 : (this.color.h / 360) * 100}%;
          top: ${vertical ? (this.color.h / 360) * 100 : 50}%;
        }
        .alpha .thumb {
          left: ${vertical ? 50 : this.color.a * 100}%;
          top: ${vertical ? this.color.a * 100 : 50}%;
        }
        ${features.overlay?.placement(this as unknown as OverlayHost) ?? ''}
          .vertical {
          grid-template-columns: ${this.position === 'start' ? `${tracks} minmax(0, 1fr)` : `minmax(0, 1fr) ${tracks}`};
        }
      </style>
      ${
        this.displayMode === 'inline'
          ? nothing
          : features.overlay?.trigger(this as unknown as OverlayHost)
      }
      ${
        this.displayMode === 'inline' || this.isOpen
          ? html`${this.modalLike ? html`<div class="backdrop" data-backdrop></div>` : nothing}
              <div
                id=${this.panelId}
                data-density=${this.density}
                class=${
                  this.displayMode === 'inline'
                    ? 'panel'
                    : `panel overlay ${this.displayMode}`
                }
                role=${this.displayMode === 'inline' ? 'group' : 'dialog'}
                aria-modal=${this.modalLike ? 'true' : nothing}
                data-commit-mode=${this.modalLike ? this.commitMode : nothing}
                aria-label="Color picker"
                data-sheet-height=${this.displayMode === 'bottom-sheet' ? this.sheetHeight : nothing}
                @keydown=${(event: KeyboardEvent) => features.overlay?.trapFocus(this as unknown as OverlayHost, event)}
              >
                ${this.displayMode === 'bottom-sheet' ? features.overlay?.grab(this as unknown as OverlayHost) : nothing}
                <div class=${vertical ? 'layout vertical' : 'layout'}>
                  ${repeat(
                    this.panelList,
                    (p) => p,
                    (p) => this.panel(p),
                  )}
                </div>
                ${this.confirming ? features.overlay?.footer(this as unknown as OverlayHost) : nothing}
              </div>`
          : nothing
      }`;
  }
  private paint(): void {
    for (const canvas of this.shadowRoot?.querySelectorAll<HTMLCanvasElement>(
      'canvas',
    ) ?? []) {
      const kind = canvas.dataset.paint;
      if (kind === 'disc') {
        features.disc?.paint(this as unknown as PickerHost, canvas);
        continue;
      }
      const area = kind === 'area',
        vertical =
          !area &&
          this.sliderOrientation === 'vertical' &&
          (kind === 'hue' || kind === 'alpha');
      canvas.width = area ? 180 : vertical ? 24 : 180;
      canvas.height = area ? 120 : vertical ? 120 : 24;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      const color = (c: WarColorPickerColor) => serializeColor(c, 'rgb');
      if (area) {
        ctx.fillStyle = color({ h: this.color.h, s: 100, v: 100 });
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const saturation = ctx.createLinearGradient(0, 0, canvas.width, 0);
        saturation.addColorStop(0, color({ h: 0, s: 0, v: 100 }));
        saturation.addColorStop(1, color({ h: 0, s: 0, v: 100, a: 0 }));
        ctx.fillStyle = saturation;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const value = ctx.createLinearGradient(0, 0, 0, canvas.height);
        value.addColorStop(0, color({ h: 0, s: 0, v: 0, a: 0 }));
        value.addColorStop(1, color({ h: 0, s: 0, v: 0 }));
        ctx.fillStyle = value;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        for (let x = 0; x < canvas.width; x += 8)
          for (let y = 0; y < canvas.height; y += 8) {
            ctx.fillStyle = color({
              h: 0,
              s: 0,
              v: (x / 8 + y / 8) % 2 ? 75 : 95,
            });
            ctx.fillRect(x, y, 8, 8);
          }
        if (kind === 'hue' || kind === 'alpha' || kind === 'value') {
          const gradient = ctx.createLinearGradient(
            0,
            0,
            vertical ? 0 : canvas.width,
            vertical ? canvas.height : 0,
          );
          if (kind === 'value') {
            gradient.addColorStop(0, color({ h: 0, s: 0, v: 0 }));
            gradient.addColorStop(1, color({ ...this.color, v: 100, a: 1 }));
          } else if (kind === 'hue')
            for (let i = 0; i <= 6; i++)
              gradient.addColorStop(
                i / 6,
                color({ h: i * 60, s: 100, v: 100 }),
              );
          else {
            gradient.addColorStop(0, color({ ...this.color, a: 0 }));
            gradient.addColorStop(1, color({ ...this.color, a: 1 }));
          }
          ctx.fillStyle = gradient;
        } else
          ctx.fillStyle = color(
            kind === 'swatch' && this.confirming && this.baseline
              ? this.baseline
              : this.color,
          );
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }
}
defineWarElement('color-picker', WarColorPicker);
