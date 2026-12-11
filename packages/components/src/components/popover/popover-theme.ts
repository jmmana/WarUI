import {
  colorScale,
  contrastRatio,
  createTheme,
  definePalette,
  paletteTokens,
  palettes,
  themes,
  type BrandInput,
  type BrandTheme,
  type ColorPalette,
  type ContrastCheck,
  type PaletteName,
} from '@warlockcode/warui-themes';

export {
  colorScale as popoverColorScale,
  definePalette as definePopoverPalette,
  palettes as popoverPalettes,
  type BrandInput as PopoverBrandInput,
  type BrandTheme as PopoverBrandTheme,
  type ColorPalette as PopoverColorPalette,
  type ContrastCheck as PopoverContrastCheck,
  type PaletteName as PopoverPaletteName,
};

const round = (value: number | undefined) =>
  Math.round((value ?? 0) * 100) / 100;

/** Builds a complete popover theme from a colour, radius and font, checking every state pair. */
export function createPopoverTheme(brand: BrandInput): BrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = { ...base.tokens };
  const primary = tokens['--war-color-primary']!;
  tokens['--war-popover-border-color'] = primary;
  if (tokens['--war-radius-md'])
    tokens['--war-popover-radius'] = tokens['--war-radius-md'];
  if (tokens['--war-font-family'])
    tokens['--war-popover-font-family'] = tokens['--war-font-family'];
  const surface = themes[brand.scheme ?? 'light'].surface;
  const edge = round(contrastRatio(primary, surface));
  const contrast: ContrastCheck[] = [
    ...base.contrast,
    {
      name: 'popover border on page',
      foreground: primary,
      background: surface,
      ratio: edge,
      required: 3,
      pass: edge >= 3,
    },
  ];
  return {
    tokens,
    contrast,
    ok: contrast.every((check) => check.pass),
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope))
        throw new TypeError(`Invalid scope selector: ${scope}`);
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}

/** Parses a brand attribute (`#hex` or a JSON `BrandInput`) or object. */
export function parsePopoverBrand(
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

export interface PopoverPaletteReport {
  kind: ColorPalette['kind'];
  colorBlindSafe: boolean;
  /** Palette colour used for the border: the one with the best contrast on the page. */
  accent: string;
  accentRatio: number;
}

/** A palette name, a comma separated list of `#hex` colours or a palette object. */
export function resolvePopoverPalette(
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

/** `--war-palette-N` tokens plus the border accent, and how readable the accent is on the page. */
export function popoverPaletteTokens(
  palette: ColorPalette,
  scheme: 'light' | 'dark' = 'light',
  count = 8,
): { tokens: Record<string, string>; report: PopoverPaletteReport } {
  const surface = themes[scheme].surface;
  const colors = colorScale(palette, Math.max(1, Math.min(32, count)));
  let accent = colors[0]!;
  let best = 0;
  for (const color of colors) {
    const ratio = contrastRatio(color, surface) ?? 0;
    if (ratio > best) {
      best = ratio;
      accent = color;
    }
  }
  return {
    tokens: {
      ...paletteTokens(palette, colors.length),
      '--war-popover-border-color': accent,
    },
    report: {
      kind: palette.kind,
      colorBlindSafe: palette.colorBlindSafe,
      accent,
      accentRatio: round(best),
    },
  };
}
