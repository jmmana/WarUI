import { type WarColorPickerColor, channels } from './color.js';
import { luminance } from '../../base/theme-input.js';
import type { SwatchesHost } from './features.js';
import { type WarColorPickerSwatch, rec, cssHex, type WarColorPickerSwatchEntry } from './war-color-picker-swatches-internals.js';

const CHECKER = 229.5;


const ratio = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** The member of the pair with the higher contrast against the composited swatch; a tie keeps the first. */
export function indicatorColor(
  color: Required<WarColorPickerColor>,
  pair: readonly [string, string],
  parse: (text: string) => WarColorPickerColor | undefined,
): string {
  const rgb = channels(color).map((v) => v * color.a + CHECKER * (1 - color.a));
  const back = luminance(rgb);
  const score = (text: string) => {
    const c = parse(text);
    return c ? ratio(luminance(channels(c)), back) : 0;
  };
  return score(pair[1]) > score(pair[0]) ? pair[1] : pair[0];
}

export const SIZES: Record<string, number> = { sm: 16, md: 24, lg: 32 };

export const shown = (e: unknown, fallback: string) =>
  typeof e === 'string' && e !== '' ? e : fallback;


export interface View {
  focus: number | undefined;
  tip: number | undefined;
  timer: number | undefined;
}

const views = new WeakMap<SwatchesHost, View>();

export const viewOf = (host: SwatchesHost) => {
  let v = views.get(host);
  if (!v)
    views.set(
      host,
      (v = { focus: undefined, tip: undefined, timer: undefined }),
    );
  return v;
};


export function nameOf(host: SwatchesHost, sw: WarColorPickerSwatch): string {
  const fn = rec(host).swatchAriaLabel as
    ((s: WarColorPickerSwatch, i: number) => string) | undefined;
  try {
    const custom = fn?.(sw, sw.index);
    if (custom) return custom;
  } catch {
    /* fall back to the default name */
  }
  return sw.label ?? cssHex(sw.color);
}

export function tipOf(host: SwatchesHost, sw: WarColorPickerSwatch): string {
  const format = rec(host).swatchTooltipFormat as
    string | ((s: WarColorPickerSwatch, i: number) => string) | undefined;
  if (typeof format === 'function') {
    try {
      const text = format(sw, sw.index);
      if (text) return text;
    } catch {
      /* the default text is used when a formatter throws */
    }
  }
  return format === 'hex' || !sw.label ? cssHex(sw.color) : sw.label;
}


export interface WarColorPickerPalette {
  id: string;
  name: string;
  swatches?: WarColorPickerSwatchEntry[];
  /** Design tokens: a name to value map, or custom property names for tokenSource cssVariables. */
  tokens?: Record<string, string> | string[];
  /** Shade scale: hue name to shade name to colour. */
  scale?: Record<string, Record<string, string | WarColorPickerColor>>;
}

export interface Section {
  id: string | undefined;
  name: string | undefined;
  items: (WarColorPickerSwatch | 'none' | 'gap')[];
  matrix?: { hues: string[]; shades: string[]; byHue: boolean };
  /** Where its swatches come from; presets are the default. */
  source?: 'recent' | 'custom';
}
