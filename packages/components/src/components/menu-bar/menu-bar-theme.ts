import {
  contrastRatio,
  createTheme,
  paletteTokens,
  themes,
  type BrandInput,
  type BrandTheme,
  type ColorPalette,
  type ContrastCheck,
} from '@warlockcode/warui-themes';
import { parseBrandInput } from '../../base/theme-input.js';
import { resolvePaletteInput } from '../../base/theme-input.js';

const round = (value: number | undefined) =>
  Math.round((value ?? 0) * 100) / 100;

/**
 * Complete menu bar theme from a colour, radius and font; every state pair is checked.
 * @exception sync-public-contract: run by the brandReport and brandTokensCss getters.
 */
export function createMenuBarTheme(brand: BrandInput): BrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = { ...base.tokens };
  const primary = tokens['--war-color-primary']!;
  const container = tokens['--war-color-primary-container']!;
  const onContainer = tokens['--war-color-on-primary-container']!;
  tokens['--war-menu-bar-accent'] = primary;
  tokens['--war-menu-bar-highlight'] = container;
  tokens['--war-menu-bar-highlight-color'] = onContainer;
  if (tokens['--war-radius-md'])
    tokens['--war-menu-bar-radius'] = tokens['--war-radius-md'];
  if (tokens['--war-font-family'])
    tokens['--war-menu-bar-font-family'] = tokens['--war-font-family'];
  const surface = themes[brand.scheme ?? 'light'].surface;
  const edge = round(contrastRatio(primary, surface));
  const contrast: ContrastCheck[] = [
    ...base.contrast,
    {
      name: 'focus and current marker on bar',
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

/**
 * Parses a brand attribute (`#hex` or a JSON `BrandInput`) or object.
 * @exception sync-public-contract: run by the brandReport and brandTokensCss getters.
 */
export function parseMenuBarBrand(
  input: string | BrandInput | null | undefined,
): BrandInput | undefined {
  return parseBrandInput(input);
}

export interface MenuBarPaletteReport {
  kind: ColorPalette['kind'];
  colorBlindSafe: boolean;
  accent: string;
  accentRatio: number;
}

/** A palette name, a comma separated list of `#hex` colours or a palette object. @exception default-path */
export function resolveMenuBarPalette(
  input: ColorPalette | string | null | undefined,
): ColorPalette | undefined {
  return resolvePaletteInput(input);
}

/**
 * `--war-palette-N` tokens; the accent is the palette colour with the best contrast on the page.
 * @exception sync-public-contract: run by the paletteReport getter.
 */
export function menuBarPaletteTokens(
  palette: ColorPalette,
  scheme: 'light' | 'dark' = 'light',
): { tokens: Record<string, string>; report: MenuBarPaletteReport } {
  const surface = themes[scheme].surface;
  const tokens = paletteTokens(
    palette,
    Math.min(8, palette.colors.length || 1),
  );
  let accent = Object.values(tokens)[0]!;
  let best = 0;
  for (const color of Object.values(tokens)) {
    const ratio = contrastRatio(color, surface) ?? 0;
    if (ratio > best) {
      best = ratio;
      accent = color;
    }
  }
  return {
    tokens: {
      ...tokens,
      '--war-menu-bar-accent': accent,
      '--war-menu-bar-highlight': accent,
    },
    report: {
      kind: palette.kind,
      colorBlindSafe: palette.colorBlindSafe,
      accent,
      accentRatio: round(best),
    },
  };
}
