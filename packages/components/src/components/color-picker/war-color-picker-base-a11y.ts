import { WarElement } from '../../base/war-element.js';

/** Accessibility, keyboard, harmony and message options of the color picker. */
export abstract class WarColorPickerBaseA11y extends WarElement {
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
}
