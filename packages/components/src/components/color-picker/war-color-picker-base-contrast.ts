import type { WarColorPickerColor, WarColorPickerValue } from './color.js';
import type { WarColorPickerTemplateResult, WarColorPickerStopInput, WarColorPickerSlot } from './types.js';
import type { WarColorPickerGradient, WarColorPickerGradientParse, WarColorPickerGradientContrast } from './gradient.js';
import type { WarColorPickerGamutReport } from './gamut-report.js';
import { WarColorPickerBaseForm } from './war-color-picker-base-form.js';

/** Contrast, mode and gradient options of the color picker (declarations only). */
export abstract class WarColorPickerBaseContrast extends WarColorPickerBaseForm {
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
}
