import {
  type BrandTheme,
  createTheme,
  themes,
  contrastRatio,
  type PaletteKind,
  definePalette,
  type ColorPalette,
  palettes,
  type PaletteName,
  colorScale as themeColorScale,
  paletteTokens,
  fontScale as themeFontScale,
} from '@warlockcode/warui-themes';
import type {
  WarTextAreaBrandInput,
  WarTextAreaBrandTheme,
  WarTextAreaColorPalette,
  WarTextAreaColorScale,
  WarTextAreaContrastCheck,
  WarTextAreaPaletteName,
} from './text-area-theme-types.js';
import { resolveColorScale } from './text-area-theme-css.js';

type ThemePalette = (typeof themes)[keyof typeof themes];

/** Maps the brand tokens onto the text area focus, label and selection tokens. */
function createBrandTokens(
  baseBrand: BrandTheme,
  basePalette: ThemePalette,
): Record<string, string> {
  const tokens: Record<string, string> = {
    ...baseBrand.tokens,
    '--war-text-area-focus-border-color':
      baseBrand.tokens['--war-color-primary'] ?? basePalette.primary,
    '--war-text-area-focus-ring-color':
      baseBrand.tokens['--war-color-focus-ring'] ?? basePalette['focus-ring'],
    '--war-text-area-floating-label-color':
      baseBrand.tokens['--war-color-primary'] ?? basePalette.primary,
    '--war-text-area-selection-bg':
      baseBrand.tokens['--war-color-primary-container'] ??
      basePalette['primary-container'],
    '--war-text-area-selection-color':
      baseBrand.tokens['--war-color-on-primary-container'] ??
      basePalette['on-primary-container'],
  };

  if (baseBrand.tokens['--war-radius-md']) {
    tokens['--war-text-area-radius'] = baseBrand.tokens['--war-radius-md'];
  }
  if (baseBrand.tokens['--war-font-family']) {
    tokens['--war-text-area-font-family'] = baseBrand.tokens['--war-font-family'];
    tokens['--war-text-area-label-font-family'] =
      baseBrand.tokens['--war-font-family'];
  }
  return tokens;
}

/** Checks the contrast of the danger, warning and success colors on the surface. */
function checkStateContrast(basePalette: ThemePalette): WarTextAreaContrastCheck[] {
  const statePairs: [string, string, string, number][] = [
    ['danger on surface', basePalette.danger, basePalette.surface, 4.5],
    ['warning on surface', basePalette.warning, basePalette.surface, 4.5],
    ['success on surface', basePalette.success, basePalette.surface, 4.5],
  ];

  return statePairs.map(
    ([name, foreground, background, required]) => {
      const ratio =
        Math.round((contrastRatio(foreground, background) ?? 0) * 100) / 100;
      return {
        name,
        foreground,
        background,
        ratio,
        required,
        pass: ratio >= required,
      };
    },
  );
}

/** Generates a complete WarTextArea theme from brand values with contrast validation. */
export function createTextAreaTheme(
  input: string | WarTextAreaBrandInput,
): WarTextAreaBrandTheme {
  const normalizedInput: WarTextAreaBrandInput =
    typeof input === 'string' ? { color: input } : input;

  let baseBrand: BrandTheme;
  try {
    baseBrand = createTheme(normalizedInput);
  } catch {
    return {
      tokens: {},
      contrast: [],
      ok: false,
      failing: ['brand'],
      css: () => '',
    };
  }

  const scheme = normalizedInput.scheme ?? 'light';
  const basePalette = themes[scheme];
  const tokens = createBrandTokens(baseBrand, basePalette);
  const extraChecks = checkStateContrast(basePalette);

  const contrast = [...baseBrand.contrast, ...extraChecks];
  const failing = contrast.filter((c) => !c.pass).map((c) => c.name);

  return {
    tokens,
    contrast,
    ok: failing.length === 0,
    failing,
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]()="'>*-]+$/.test(scope)) {
        throw new TypeError(`Invalid scope selector: ${scope}`);
      }
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}

/** Defines a custom color palette for WarTextArea scales and limit previews. */
export function createTextAreaPalette(
  kind: PaletteKind,
  colors: readonly string[],
  colorBlindSafe = false,
): WarTextAreaColorPalette {
  return definePalette(kind, colors, colorBlindSafe);
}

/** Marks a palette string that matches no named, JSON or comma-separated form. */
const NO_STRING_PALETTE = Symbol('no-string-palette');

/** Resolves a palette given as a name, a JSON object or a comma-separated color list. */
function resolveStringPalette(palette: string): ColorPalette | undefined | typeof NO_STRING_PALETTE {
  const trimmed = palette.trim();
  if (trimmed in palettes) {
    return palettes[trimmed as PaletteName];
  }
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as Partial<ColorPalette>;
      if (parsed.kind && Array.isArray(parsed.colors)) {
        return definePalette(
          parsed.kind,
          parsed.colors,
          Boolean(parsed.colorBlindSafe),
        );
      }
    } catch {
      return undefined;
    }
  }
  if (trimmed.includes(',')) {
    const parts = trimmed
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    try {
      return definePalette('categorical', parts, false);
    } catch {
      return undefined;
    }
  }
  return NO_STRING_PALETTE;
}

/** Resolves a palette from `palette` prop and `colorScale` mode. @exception default-path */
export function resolveTextAreaPalette(
  palette: | WarTextAreaPaletteName | WarTextAreaColorPalette | (string & {}) | undefined,
  colorScaleMode: WarTextAreaColorScale = 'auto',
): ColorPalette | undefined {
  if (palette && typeof palette === 'object' && Array.isArray(palette.colors)) {
    try {
      return definePalette(
        palette.kind,
        palette.colors,
        Boolean(palette.colorBlindSafe),
      );
    } catch {
      return undefined;
    }
  }
  if (typeof palette === 'string') {
    const named = resolveStringPalette(palette);
    if (named !== NO_STRING_PALETTE) return named;
  }

  switch (resolveColorScale(colorScaleMode)) {
    case 'sequential':
      return palettes.blues;
    case 'diverging':
      return palettes['orange-blue'];
    case 'categorical':
    case 'accessible':
      return palettes['okabe-ito'];
    default:
      return undefined;
  }
}

/** Computes `count` colors for the active palette / color-scale configuration. */
export function getTextAreaPaletteColors(
  palette:
    | WarTextAreaPaletteName
    | WarTextAreaColorPalette
    | (string & {})
    | undefined,
  colorScaleMode: WarTextAreaColorScale = 'auto',
  count = 5,
): string[] {
  const resolved = resolveTextAreaPalette(palette, colorScaleMode);
  if (!resolved) return [];
  return themeColorScale(resolved, count);
}

/** Returns `--war-palette-*` and `--war-text-area-limit-*` tokens for a palette. @exception default-path */
export function getTextAreaPaletteTokens(
  palette:
    | WarTextAreaPaletteName
    | WarTextAreaColorPalette
    | (string & {})
    | undefined,
  colorScaleMode: WarTextAreaColorScale = 'auto',
  count = 5,
): Record<string, string> {
  const resolved = resolveTextAreaPalette(palette, colorScaleMode);
  if (!resolved) return {};
  const tokens = paletteTokens(resolved, count);
  const colors = Object.values(tokens);
  if (colors.length > 0) {
    tokens['--war-text-area-limit-ok-color'] = colors[0]!;
    tokens['--war-text-area-limit-near-color'] =
      colors[Math.min(Math.floor(colors.length / 2), colors.length - 1)]!;
    tokens['--war-text-area-limit-over-color'] = colors[colors.length - 1]!;
  }
  return tokens;
}

/** Computes scaled `--war-font-size-*` tokens in `rem`. @exception default-path */
export function getTextAreaFontScaleTokens(
  factor: number,
): Record<string, string> {
  if (!Number.isFinite(factor) || factor === 1) return {};
  const scaled = themeFontScale(factor);
  if (scaled['--war-font-size-md']) {
    scaled['--war-text-area-font-size'] = scaled['--war-font-size-md'];
  }
  if (scaled['--war-font-size-sm']) {
    scaled['--war-text-area-label-font-size'] = scaled['--war-font-size-sm'];
  }
  return scaled;
}

export { createTextAreaPalette as defineTextAreaPalette };
