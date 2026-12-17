import type { WarColorPickerColor } from './color.js';

/**
 * Standalone color utilities: no DOM, no UI imports. Safe to import in Node
 * and tree-shakable per function.
 */
export type ColorFormat =
  'hex' | 'rgb' | 'hsl' | 'hsv' | 'hwb' | 'lab' | 'oklab' | 'oklch';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
  a: number;
}

export interface OklchColor {
  l: number;
  c: number;
  h: number;
  a: number;
}

export type HexString = `#${string}`;

/** Maps a format to the value type an adapter reports for it. */
export interface ColorValueMap {
  hex: HexString;
  rgb: string;
  hsl: string;
  hsv: string;
  hwb: string;
  lab: string;
  oklab: string;
  oklch: string;
}

export type ColorValue<F extends ColorFormat = ColorFormat> = ColorValueMap[F];

export interface WarColorPickerOptions<F extends ColorFormat = 'hex'> {
  value?: ColorValue<F>;
  format?: F;
  disabled?: boolean;
  onChange?: (event: WarColorChangeEvent<F>) => void;
  onInput?: (event: WarColorChangeEvent<F>) => void;
}

export interface WarColorChangeEvent<F extends ColorFormat = 'hex'> {
  value: ColorValue<F>;
  format: F;
}

export type ParseErrorCode = 'empty' | 'syntax' | 'range' | 'unknown-name';

export interface ColorParseError {
  code: ParseErrorCode;
  message: string;
  input: string;
}

export type ColorParseResult =
  | { ok: true; color: Required<WarColorPickerColor> }
  | { ok: false; error: ColorParseError };
