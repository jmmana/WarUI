import { type BrandInput, type BrandTheme, createTheme, type PaletteName, type ColorPalette, paletteTokens, colorScale } from '@warlockcode/warui-themes';

// ---- Brand theming kit ---------------------------------------------------

/**
 * Builds a complete theme from brand inputs (`color`, `radius`, `font`,
 * `scheme`), checks contrast including copy-button surface/outline states, and
 * emits plain `--war-*` and `--war-copy-button-*` tokens.
 */
export function createCopyButtonTheme(brand: BrandInput): BrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = { ...base.tokens };
  if (brand.radius !== undefined && tokens['--war-radius-md']) {
    tokens['--war-copy-button-radius'] = tokens['--war-radius-md'];
  }
  if (brand.font !== undefined && tokens['--war-font-family']) {
    tokens['--war-copy-button-font-family'] = tokens['--war-font-family'];
  }
  if (tokens['--war-color-primary']) {
    tokens['--war-copy-button-background'] = tokens['--war-color-primary'];
  }
  if (tokens['--war-color-on-primary']) {
    tokens['--war-copy-button-foreground'] = tokens['--war-color-on-primary'];
  }
  if (tokens['--war-color-primary']) {
    tokens['--war-copy-button-border'] = tokens['--war-color-primary'];
  }
  return {
    tokens,
    contrast: base.contrast,
    ok: base.ok,
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope))
        throw new TypeError(`Invalid scope selector: ${scope}`);
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}


/** Parses an attribute string (`#hex` or JSON `BrandInput`) or `BrandInput` object. */
export function parseBrandInput(
  input: string | BrandInput | undefined,
): BrandInput | undefined {
  if (!input) return undefined;
  if (typeof input === 'object') return input;
  const trimmed = input.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as Partial<BrandInput>;
      if (typeof parsed.color === 'string') return parsed as BrandInput;
    } catch {
      return undefined;
    }
    return undefined;
  }
  return { color: trimmed };
}


// ---- Palettes ------------------------------------------------------------

/**
 * Generates `--war-palette-1..N` tokens plus copy-button preview & status
 * accent bindings from a built-in or custom palette.
 */
export function getPaletteThemeTokens(
  palette: PaletteName | ColorPalette,
  count = 5,
): Record<string, string> {
  const tokens = paletteTokens(palette, count);
  const scale = colorScale(palette, Math.max(count, 3));
  if (scale[0])
    tokens['--war-copy-button-status-accent'] =
      scale[scale.length - 1] ?? scale[0];
  if (scale[1] ?? scale[0])
    tokens['--war-copy-button-preview-color'] =
      scale[Math.min(2, scale.length - 1)] ?? scale[0] ?? '';
  return tokens;
}
