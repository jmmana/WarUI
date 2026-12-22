import { CHIP_SAFE_SELECTOR, parseChipCssValue } from './chip-css-value.js';
import { contrastRatio, parseSolidRgb } from './chip-color.js';

/** Brand configuration passed to `createChipTheme()`. */
export interface WarChipBrand {
  /** Primary brand colour (`#hex`, `rgb(...)`, `hsl(...)`, or `var(--...)`). */
  color: string;
  /** Optional corner radius token or length (e.g. `0.75rem`). */
  radius?: string;
  /** Optional font family stack. */
  fontFamily?: string;
  /** Optional border width length. */
  borderWidth?: string;
  /** Optional elevation shadow value. */
  shadow?: string;
  /** CSS selector for the generated stylesheet block (default `:root`). */
  selector?: string;
}

/** Contrast audit entry for one foreground/background pair. */
export interface WarChipContrastCheck {
  readonly pair: string;
  readonly ratio?: number;
  readonly passes: boolean;
  readonly foregroundTone: 'light' | 'dark';
}

/** Result returned by `createChipTheme()`. */
export interface WarChipThemeResult {
  readonly tokens: Readonly<Record<string, string>>;
  readonly css: string;
  readonly contrast: readonly WarChipContrastCheck[];
  readonly failing: readonly string[];
}

/** Built-in palette entry combining a WarUI tone with a non-colour marker glyph. */
export interface WarChipPaletteEntry {
  readonly label: string;
  readonly tone:
    'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  readonly appearance: 'filled' | 'outlined' | 'soft';
  readonly marker: string;
}

/** Built-in colour-blind-safe, categorical, sequential and diverging token palettes. */
export const CHIP_PALETTES = {
  accessible: [
    { label: 'Series A', tone: 'primary', appearance: 'filled', marker: '●' },
    { label: 'Series B', tone: 'info', appearance: 'soft', marker: '▲' },
    { label: 'Series C', tone: 'success', appearance: 'outlined', marker: '■' },
    { label: 'Series D', tone: 'warning', appearance: 'soft', marker: '◆' },
    { label: 'Series E', tone: 'danger', appearance: 'filled', marker: '✕' },
    { label: 'Series F', tone: 'neutral', appearance: 'outlined', marker: '○' },
  ],
  categorical: [
    { label: 'Primary', tone: 'primary', appearance: 'soft', marker: '●' },
    { label: 'Success', tone: 'success', appearance: 'soft', marker: '✓' },
    { label: 'Info', tone: 'info', appearance: 'soft', marker: 'i' },
    { label: 'Warning', tone: 'warning', appearance: 'soft', marker: '!' },
    { label: 'Danger', tone: 'danger', appearance: 'soft', marker: '✕' },
    { label: 'Neutral', tone: 'neutral', appearance: 'soft', marker: '–' },
  ],
  sequential: [
    { label: 'Step 1', tone: 'neutral', appearance: 'outlined', marker: '1' },
    { label: 'Step 2', tone: 'info', appearance: 'soft', marker: '2' },
    { label: 'Step 3', tone: 'primary', appearance: 'soft', marker: '3' },
    { label: 'Step 4', tone: 'primary', appearance: 'filled', marker: '4' },
  ],
  diverging: [
    { label: 'Low', tone: 'danger', appearance: 'filled', marker: '−' },
    { label: 'Below', tone: 'warning', appearance: 'soft', marker: '↘' },
    { label: 'Neutral', tone: 'neutral', appearance: 'outlined', marker: '•' },
    { label: 'Above', tone: 'info', appearance: 'soft', marker: '↗' },
    { label: 'High', tone: 'success', appearance: 'filled', marker: '+' },
  ],
} as const satisfies Record<string, readonly WarChipPaletteEntry[]>;

export type WarChipPaletteName = keyof typeof CHIP_PALETTES;

/** All documented `--war-chip-*` design tokens and their default fallbacks. */
export const CHIP_TOKENS: Readonly<Record<string, string>> = {
  '--war-chip-background': 'var(--war-color-surface)',
  '--war-chip-foreground': 'var(--war-color-on-surface)',
  '--war-chip-border': 'var(--war-color-border-subtle)',
  '--war-chip-radius': 'var(--war-radius-lg)',
  '--war-chip-border-width': 'var(--war-border-width)',
  '--war-chip-padding-inline': 'var(--war-space-sm)',
  '--war-chip-gap': 'var(--war-space-xs)',
  '--war-chip-min-block-size': 'var(--war-control-block-size)',
  '--war-chip-shadow': 'var(--war-elevation-none)',
  '--war-chip-font-family': 'var(--war-font-family)',
  '--war-chip-font-size': 'var(--war-font-size-sm)',
  '--war-chip-font-weight': 'var(--war-font-weight-normal)',
  '--war-chip-font-scale': '1',
  '--war-chip-line-height': 'var(--war-line-height-normal)',
  '--war-chip-number-variant': 'tabular-nums',
  '--war-chip-max-inline-size': '20rem',
};

/** Picks the readable foreground for a brand colour and records the WCAG contrast result. */
function computeChipBrandContrast(color: string): {
  contrast: WarChipContrastCheck[];
  failing: string[];
  foregroundToken: string;
} {
  const rgb = parseSolidRgb(color);
  const contrast: WarChipContrastCheck[] = [];
  const failing: string[] = [];
  let foregroundToken = 'var(--war-color-on-primary)';

  if (rgb) {
    const lightRatio = contrastRatio(rgb, [255, 255, 255]);
    const darkRatio = contrastRatio(rgb, [0, 0, 0]);
    const pickLight = lightRatio >= darkRatio;
    const ratio = pickLight ? lightRatio : darkRatio;
    const passes = ratio >= 4.5;
    foregroundToken = pickLight
      ? 'var(--war-color-on-primary)'
      : 'var(--war-color-on-surface)';
    contrast.push({
      pair: 'brand foreground on brand background',
      ratio,
      passes,
      foregroundTone: pickLight ? 'light' : 'dark',
    });
    if (!passes) failing.push('brand foreground on brand background');
  } else {
    contrast.push({
      pair: 'brand foreground on brand background',
      passes: false,
      foregroundTone: 'light',
    });
    failing.push('brand foreground on brand background');
  }

  return { contrast, failing, foregroundToken };
}

/**
 * Generates a token-only WarChip theme from minimal brand settings and reports
 * WCAG 2.2 AA contrast results for each surface pair.
 */
export function createChipTheme(brand: WarChipBrand): WarChipThemeResult {
  const color = parseChipCssValue(brand.color) ?? 'var(--war-color-primary)';
  const selector =
    brand.selector && CHIP_SAFE_SELECTOR.test(brand.selector.trim())
      ? brand.selector.trim()
      : ':root';

  const { contrast, failing, foregroundToken } =
    computeChipBrandContrast(color);

  const tokens: Record<string, string> = {
    '--war-chip-background': color,
    '--war-chip-foreground': foregroundToken,
    '--war-chip-border': color,
  };
  const radius = parseChipCssValue(brand.radius);
  if (radius) tokens['--war-chip-radius'] = radius;
  const fontFamily = parseChipCssValue(brand.fontFamily);
  if (fontFamily) tokens['--war-chip-font-family'] = fontFamily;
  const borderWidth = parseChipCssValue(brand.borderWidth);
  if (borderWidth) tokens['--war-chip-border-width'] = borderWidth;
  const shadow = parseChipCssValue(brand.shadow);
  if (shadow) tokens['--war-chip-shadow'] = shadow;

  const lines = Object.entries(tokens).map(([k, v]) => `  ${k}: ${v};`);
  const css = `${selector} {\n${lines.join('\n')}\n}`;
  return { tokens, css, contrast, failing };
}

/**
 * Returns a built-in token palette (`accessible` by default when unknown) or a
 * validated custom palette when provided.
 */
export function chipPalette(
  name: string,
  custom?: readonly WarChipPaletteEntry[],
): readonly WarChipPaletteEntry[] {
  if (custom && custom.length > 0) return [...custom];
  return name in CHIP_PALETTES
    ? CHIP_PALETTES[name as WarChipPaletteName]
    : CHIP_PALETTES.accessible;
}

/** Options for `formatChipTokens()`. */
export interface WarChipTokenExportOptions {
  selector?: string;
  overrides?: Readonly<Record<string, string>>;
  format?: 'css' | 'json';
}

/**
 * Exports all documented WarChip design tokens (with optional overrides and
 * contrast metadata) as plain CSS or JSON text for design tools and strict CSP.
 */
export function formatChipTokens(
  options: WarChipTokenExportOptions = {},
): string {
  const merged: Record<string, string> = { ...CHIP_TOKENS };
  if (options.overrides) {
    for (const [k, v] of Object.entries(options.overrides)) {
      if (!k.startsWith('--war-chip-')) continue;
      const safe = parseChipCssValue(v);
      if (safe) merged[k] = safe;
    }
  }
  if (options.format === 'json') {
    return JSON.stringify(
      {
        component: 'war-chip',
        wcagMinimum: { normalText: 4.5, nonTextUi: 3.0 },
        tokens: merged,
      },
      null,
      2,
    );
  }
  const selector =
    options.selector && CHIP_SAFE_SELECTOR.test(options.selector.trim())
      ? options.selector.trim()
      : ':root';
  const body = Object.entries(merged)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `/* WarChip tokens — WCAG 2.2 AA (>= 4.5:1 text, >= 3:1 UI) */\n${selector} {\n${body}\n}`;
}

export {
  resolveChipTheme,
  applyChipThemeScope,
  installChipThemeSheet,
} from './chip-theme-scope.js';
export { formatChipTokens as exportChipTokens };
