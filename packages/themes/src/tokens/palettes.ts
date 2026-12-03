import { mix, parseHex } from './color.js';

export type PaletteKind = 'sequential' | 'diverging' | 'categorical';

export interface ColorPalette {
  kind: PaletteKind;
  /** True when adjacent colours stay distinguishable with common colour-vision deficiencies. */
  colorBlindSafe: boolean;
  colors: readonly string[];
}

/** Built-in palettes. `okabe-ito` is the published colour-blind-safe categorical set. */
export const palettes = {
  blues: {
    kind: 'sequential',
    colorBlindSafe: true,
    colors: ['#eff6ff', '#bfdbfe', '#60a5fa', '#2563eb', '#1e3a8a'],
  },
  'orange-blue': {
    kind: 'diverging',
    colorBlindSafe: true,
    colors: ['#9a3412', '#fb923c', '#f5f5f5', '#60a5fa', '#1e40af'],
  },
  'okabe-ito': {
    kind: 'categorical',
    colorBlindSafe: true,
    colors: [
      '#e69f00',
      '#56b4e9',
      '#009e73',
      '#f0e442',
      '#0072b2',
      '#d55e00',
      '#cc79a7',
      '#000000',
    ],
  },
  brand: {
    kind: 'categorical',
    colorBlindSafe: false,
    colors: ['#1d4ed8', '#166534', '#854d0e', '#991b1b', '#075985', '#6b21a8'],
  },
} as const satisfies Record<string, ColorPalette>;

export type PaletteName = keyof typeof palettes;

/**
 * Defines a custom palette. Every colour must be a hex colour and at least one
 * is required; invalid input throws instead of producing a broken palette.
 */
export function definePalette(
  kind: PaletteKind,
  colors: readonly string[],
  colorBlindSafe = false,
): ColorPalette {
  if (colors.length === 0) throw new RangeError('A palette needs colours.');
  for (const color of colors)
    if (!parseHex(color)) throw new TypeError(`Invalid palette colour: ${color}`);
  return { kind, colorBlindSafe, colors: [...colors] };
}

/**
 * Returns `count` colours of a palette. Sequential and diverging palettes are
 * interpolated; categorical palettes cycle when more categories than colours
 * are requested, so pair colour with a text or shape cue.
 */
export function colorScale(
  palette: PaletteName | ColorPalette,
  count: number,
): string[] {
  const found: ColorPalette | undefined =
    typeof palette === 'string' ? palettes[palette] : palette;
  if (!found)
    throw new RangeError(
      `Unknown palette: ${typeof palette === 'string' ? palette : 'custom'}`,
    );
  const n = Math.max(0, Math.floor(count));
  const { colors } = found;
  if (found.kind === 'categorical' || colors.length === 1)
    return Array.from({ length: n }, (_, i) => colors[i % colors.length] ?? '');
  if (n === 1) return [colors[Math.floor((colors.length - 1) / 2)] ?? ''];
  return Array.from({ length: n }, (_, i) => {
    const position = (i / (n - 1)) * (colors.length - 1);
    const low = Math.floor(position);
    const from = colors[low] ?? '';
    const to = colors[Math.min(low + 1, colors.length - 1)] ?? from;
    return mix(from, to, position - low);
  });
}

/** Palette colours as plain `--war-palette-N` tokens (1-based). */
export function paletteTokens(
  palette: PaletteName | ColorPalette,
  count: number,
): Record<string, string> {
  return Object.fromEntries(
    colorScale(palette, count).map((color, i) => [
      `--war-palette-${i + 1}`,
      color,
    ]),
  );
}
