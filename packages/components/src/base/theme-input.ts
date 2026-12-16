import {
  definePalette,
  palettes,
  type BrandInput,
  type ColorPalette,
} from '@warlockcode/warui-themes';

/** WCAG relative luminance of 8-bit channels. */
export function luminance(rgb: readonly number[]): number {
  const [r, g, b] = rgb.map((part) => {
    const unit = part / 255;
    return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Parses a brand attribute (`#hex` or a JSON `BrandInput`) or object. */
export function parseBrandInput(
  input: string | BrandInput | null | undefined,
): BrandInput | undefined {
  if (!input) return undefined;
  if (typeof input === 'object') return input;
  const text = input.trim();
  if (!text.startsWith('{')) return text ? { color: text } : undefined;
  try {
    const parsed = JSON.parse(text) as Partial<BrandInput>;
    return typeof parsed.color === 'string'
      ? (parsed as BrandInput)
      : undefined;
  } catch {
    return undefined;
  }
}

/** A palette name or a comma separated list of `#hex` colours; a palette object passes through. */
export function resolvePaletteInput(
  input: ColorPalette | string | null | undefined,
): ColorPalette | undefined {
  if (!input) return undefined;
  if (typeof input !== 'string') return input;
  const found = (palettes as Record<string, ColorPalette>)[input];
  if (found) return found;
  if (input.includes('#'))
    return definePalette(
      'categorical',
      input.split(',').map((color) => color.trim()),
    );
  return undefined;
}
