import { type BrandInput, type BrandTheme, type ContrastCheck, type ColorPalette, type PaletteKind, type PaletteName, palettes, colorScale, definePalette, paletteTokens, fontScale, themes, contrastRatio, createTheme, exportTokens, contrastReport } from '@warlockcode/warui-themes';
import { resolveTheme, nearestAncestor } from '../../base/theme-scope.js';
import type { WarSliderResolvedTheme, WarSliderTheme } from './slider-theme-parts.js';
import { SLIDER_TOKENS } from './slider-theme-tokens.js';

export type WarSliderBrandInput = BrandInput;

export type WarSliderBrandTheme = BrandTheme;

export type WarSliderContrastCheck = ContrastCheck;

export type WarSliderColorPalette = ColorPalette;

export type WarSliderPaletteKind = PaletteKind;

export type WarSliderPaletteName = PaletteName;


export const sliderPalettes = palettes;


/** Returns `count` colours from a built-in or custom palette. */
export const sliderColorScale = colorScale;


/** Validates and defines a custom sequential, diverging, or categorical palette. */
export const defineSliderPalette = definePalette;


/** Returns `--war-palette-N` CSS custom properties for a palette scale. */
export const sliderPaletteTokens = paletteTokens;


/** Scales `--war-font-size-*` tokens proportionally while preserving `rem` units. */
export const sliderFontScale = fontScale;


/** Checks whether a CSS custom property name is safe and well-formed. */
export function isValidSliderTokenName(name: string): boolean {
  return /^--[a-zA-Z0-9_-]+$/.test(name.trim());
}


/** Checks whether a CSS custom property value is free of rule injection syntax. */
export function isValidSliderTokenValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/[;{}]/.test(trimmed)) return false;
  if (/javascript:|expression\s*\(/i.test(trimmed)) return false;
  return true;
}


/** Picks a high-contrast foreground colour against `background` from the theme surface/text pair. */
export function pickReadableOnColor(
  background: string,
  theme: WarSliderResolvedTheme = 'light',
): string {
  const onSurface = themes[theme]['on-surface'];
  const surface = themes[theme].surface;
  const a = contrastRatio(background, onSurface) ?? 0;
  const b = contrastRatio(background, surface) ?? 0;
  return a >= b ? onSurface : surface;
}


/**
 * Creates a complete brand theme with contrast checks and slider-specific token
 * aliases (`--war-slider-fill-color`, `--war-slider-thumb-border`, etc.).
 */
export function createSliderTheme(
  brand: WarSliderBrandInput,
): WarSliderBrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = {
    ...base.tokens,
    '--war-slider-fill-color': base.tokens['--war-color-primary'] ?? '',
    '--war-slider-thumb-border': base.tokens['--war-color-primary'] ?? '',
    '--war-slider-focus-ring': base.tokens['--war-color-focus-ring'] ?? '',
  };
  if (base.tokens['--war-radius-md']) {
    tokens['--war-slider-track-radius'] = base.tokens['--war-radius-md'];
    tokens['--war-slider-bubble-radius'] = base.tokens['--war-radius-md'];
  }
  return {
    tokens,
    contrast: base.contrast,
    ok: base.ok,
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope)) {
        throw new TypeError(`Invalid scope selector: ${scope}`);
      }
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}


export interface WarSliderExportOptions {
  /** Include `--war-slider-*` component tokens (default `true`). */
  components?: boolean;
  /** Prepend a contrast audit comment (default `true`). */
  contrast?: boolean;
  /** Optional extra instance/brand tokens to append. */
  extraTokens?: Readonly<Record<string, string>>;
  /** Optional extra contrast check rows to append to the report. */
  extraContrast?: readonly WarSliderContrastCheck[];
}


/**
 * Exports all base WarUI theme tokens and `--war-slider-*` component tokens
 * as plain CSS text with an optional contrast audit header.
 */
export function exportSliderTokens(
  theme: WarSliderResolvedTheme = 'light',
  scope = ':root',
  options: WarSliderExportOptions = {},
): string {
  const includeComponents = options.components !== false;
  const includeContrast = options.contrast !== false;
  const baseCss = exportTokens(theme, scope, {
    components: false,
    contrast: false,
  });

  const extraLines: string[] = [];
  if (includeComponents) {
    for (const token of SLIDER_TOKENS) {
      if (token.default) {
        extraLines.push(`  ${token.name}: ${token.default};`);
      }
    }
  }
  if (options.extraTokens) {
    for (const [name, value] of Object.entries(options.extraTokens)) {
      if (isValidSliderTokenName(name) && isValidSliderTokenValue(value)) {
        extraLines.push(`  ${name}: ${value};`);
      }
    }
  }

  let body = baseCss;
  if (extraLines.length > 0) {
    const closingIdx = body.lastIndexOf('}');
    if (closingIdx !== -1) {
      body = `${body.slice(0, closingIdx)}${extraLines.join('\n')}\n}\n`;
    }
  }

  if (!includeContrast) return body;
  const baseReport = contrastReport(theme).map(
    (row) =>
      ` * ${row.name}: ${row.ratio.toFixed(2)}:1 (needs ${row.required}:1) ${row.pass ? 'pass' : 'FAIL'}`,
  );
  const extraReport = (options.extraContrast ?? []).map(
    (row) =>
      ` * ${row.name}: ${row.ratio.toFixed(2)}:1 (needs ${row.required}:1) ${row.pass ? 'pass' : 'FAIL'}`,
  );
  return `/* Contrast of the ${theme} theme\n${[...baseReport, ...extraReport].join('\n')}\n */\n${body}`;
}


/**
 * Resolves the active theme for `<war-slider>`. Explicit `theme` wins; `auto`
 * walks ancestors (crossing shadow boundaries) for `data-war-theme` or
 * `data-theme`, then falls back to system `prefers-color-scheme`.
 */
export function resolveSliderTheme(
  host: Element,
  theme: WarSliderTheme,
  prefersDark: boolean,
): WarSliderResolvedTheme {
  return resolveTheme(host, theme, prefersDark);
}


/** Resolves inherited density from the nearest `data-war-density` / `data-density` ancestor. */
export function inheritedSliderDensity(
  host: Element,
): 'compact' | 'comfortable' | 'spacious' | undefined {
  const map: Record<string, 'compact' | 'comfortable' | 'spacious'> = {
    compact: 'compact',
    normal: 'comfortable',
    comfortable: 'comfortable',
    spacious: 'spacious',
  };
  return nearestAncestor(host, (element) => {
    const value =
      element.getAttribute('data-war-density') ??
      element.getAttribute('data-density');
    return value !== null ? map[value] : undefined;
  });
}
