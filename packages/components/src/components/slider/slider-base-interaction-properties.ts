import { SliderValuePropertiesBase } from './slider-base-value-properties.js';

/** Declares the interaction, scale and adornment properties of the slider. */
export class SliderInteractionPropertiesBase extends SliderValuePropertiesBase {
  declare showKeymap: boolean;

  declare keyboardAlternatives: boolean;

  declare pointerDisabled: boolean;

  declare showOnFocus: boolean;

  declare forcedColors: 'auto' | 'active' | 'none';

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: 'auto' | 'comfortable' | 'large';

  declare trackClick: boolean;

  declare animateTrackClick: boolean;

  declare keymap: Record<string, string> | null;

  declare wheel: boolean;

  declare wheelModifier: 'none' | 'shift' | 'alt' | 'ctrl' | 'meta';

  declare fineStep: number | null;

  declare coarseStep: number | null;

  declare showStepHint: boolean;

  declare marks: readonly (number | { value: number | string | Date; label?: string })[] | null;

  declare magnet: boolean;

  declare magnetRadius: number | null;

  declare touchAction: 'auto' | 'pan-y' | 'pan-x' | 'none';

  declare haptics: boolean;

  declare sound: boolean;

  declare buttons: boolean;

  declare repeat: boolean;

  declare repeatDelay: number;

  declare repeatInterval: number;

  declare valueBubble: 'auto' | 'always' | 'never';

  declare holdToFill: boolean;

  declare holdDuration: number;

  declare holdResetOnRelease: boolean;

  declare ticks: number | boolean | null;

  declare minorTicks: number;

  declare tickPosition: 'below' | 'above';

  declare tickFormat: ((value: number | Date, locale: string) => string) | null;

  declare tooltip: 'auto' | 'always' | 'never' | null;

  declare tooltipFormat:
    | string
    | ((value: number | Date, locale: string) => string)
    | null;

  declare unit: string;

  declare currency: string;

  declare notation: 'standard' | 'compact' | 'scientific' | 'engineering';

  declare scale: 'linear' | 'log' | 'power' | 'custom';

  declare scaleExponent: number;

  declare scaleFn: {
    toPosition: (value: number, min: number, max: number) => number;
    fromPosition: (position: number, min: number, max: number) => number;
  } | null;

  declare fill: 'start' | 'origin' | 'none';

  declare fillOrigin: number | null;

  declare gradient: 'none' | 'temperature' | 'spectrum' | 'semantic' | 'accent';

  declare zones:
    | readonly {
        from: number | string | Date;
        to: number | string | Date;
        label?: string;
        tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
      }[]
    | null;

  declare markers:
    | readonly {
        value: number | string | Date;
        label?: string;
        snap?: boolean;
        kind?: 'default' | 'recommended' | 'reference';
      }[]
    | null;

  declare startIcon: string;

  declare endIcon: string;

  declare startIconLabel: string;

  declare endIconLabel: string;

  declare mirrorIcons: boolean;

  declare axis: 'none' | 'number' | 'date' | 'time' | 'datetime';

  declare histogram: readonly number[] | null;

  declare preview:
    | readonly { label?: string; value?: number; image?: string }[]
    | {
        mode:
          | 'brightness'
          | 'contrast'
          | 'saturate'
          | 'hue'
          | 'temperature'
          | 'opacity'
          | 'custom';
        target?: HTMLElement | string | null;
        label?: string;
        cssProperty?: string;
        filter?: (rawValue: number, ratio: number) => string;
      }
    | string
    | null;

  declare previewSummary: string;

  declare endLabels: boolean;

  declare minLabel: string;

  declare maxLabel: string;

  declare readout: 'none' | 'start' | 'end' | 'top' | 'bottom';

  declare readoutTemplate: string;

  declare size: 'sm' | 'md' | 'lg';

  declare density: 'default' | 'compact' | 'comfortable' | 'spacious';

  declare variant: 'filled' | 'outlined' | 'minimal';

  declare thumbShape: 'circle' | 'square' | 'pill' | 'diamond' | 'bar';

  declare thumbTemplate:
    | string
    | ((value: number | string | Date, formatted: string) => string)
    | null;

  declare showThumbValue: boolean;

  declare labelPosition: 'top' | 'bottom' | 'start' | 'end';

  declare responsive: boolean;

  declare compactBreakpoint: number;

  declare loading: boolean;

  declare loadingLabel: string;

  declare loadingError: string;

  declare shape: 'linear' | 'arc' | 'circle';

  declare startAngle: number;

  declare endAngle: number | null;

  declare arcSize: number;

  declare trackImage: string;

  declare trackCheckerboard: boolean;
}
