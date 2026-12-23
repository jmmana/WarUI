import type { WarColorPickerColor } from './color.js';

export type Full = Required<WarColorPickerColor>;

export type WarColorPickerGradientType = 'linear' | 'radial' | 'conic';

export type WarColorPickerInterpolationSpace =
  'srgb' | 'srgb-linear' | 'oklab' | 'oklch' | 'lab' | 'lch' | 'hsl';

export type WarColorPickerHueMethod =
  'shorter' | 'longer' | 'increasing' | 'decreasing';

export interface WarColorPickerGradientStop {
  id: number;
  color: Full;
  /** Position in the gradient unit (percent by default). */
  position: number;
  /** End of a two-position stop. */
  end?: number;
  locked?: boolean;
  lockPosition?: boolean;
}

export interface WarColorPickerGradient {
  type: WarColorPickerGradientType;
  angle: number;
  /** Corner keyword the angle came from, kept for faithful output. */
  corner?: string;
  shape: 'circle' | 'ellipse';
  size: string;
  center: { x: number; y: number };
  fromAngle: number;
  repeating: boolean;
  unit: '%' | 'px';
  stops: WarColorPickerGradientStop[];
  /** hints[i] sits between stop i and i + 1. */
  hints: (number | undefined)[];
  space?: WarColorPickerInterpolationSpace;
  hue?: WarColorPickerHueMethod;
}

export interface WarColorPickerGradientOutput {
  colorFormat?: 'hex' | 'rgb' | 'hsl' | 'oklch';
  precision?: number;
  minimal?: boolean;
  keywords?: boolean;
  twoPosition?: boolean;
  stopUnit?: '%' | 'deg';
  /** Formats a colour; defaults to the built-in formatter. */
  format?: (c: Full) => string;
}

export type WarColorPickerGradientParse =
  | { ok: true; gradient: WarColorPickerGradient; layers: number }
  | { ok: false; message: string; offset: number };
