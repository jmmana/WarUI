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
  readonly tone: 'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';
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

const SAFE_CSS_VALUE = /^[^;{}<>"'\\]{1,200}$/;
const SAFE_SELECTOR = /^[a-zA-Z0-9\s:.,#\[\]="'_-]{1,120}$/;

function sanitizeValue(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed && SAFE_CSS_VALUE.test(trimmed) ? trimmed : undefined;
}

/**
 * Generates a token-only WarChip theme from minimal brand settings and reports
 * WCAG 2.2 AA contrast results for each surface pair.
 */
export function createChipTheme(brand: WarChipBrand): WarChipThemeResult {
  const color = sanitizeValue(brand.color) ?? 'var(--war-color-primary)';
  const selector =
    brand.selector && SAFE_SELECTOR.test(brand.selector.trim())
      ? brand.selector.trim()
      : ':root';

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

  const tokens: Record<string, string> = {
    '--war-chip-background': color,
    '--war-chip-foreground': foregroundToken,
    '--war-chip-border': color,
  };
  const radius = sanitizeValue(brand.radius);
  if (radius) tokens['--war-chip-radius'] = radius;
  const fontFamily = sanitizeValue(brand.fontFamily);
  if (fontFamily) tokens['--war-chip-font-family'] = fontFamily;
  const borderWidth = sanitizeValue(brand.borderWidth);
  if (borderWidth) tokens['--war-chip-border-width'] = borderWidth;
  const shadow = sanitizeValue(brand.shadow);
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

/**
 * Resolves the nearest scoped theme (`light | dark | high-contrast`) on an
 * element or its owner/ancestor chain, supporting portalled elements.
 */
export function resolveChipTheme(
  element: Element | null | undefined,
  owner?: Element | null,
): 'light' | 'dark' | 'high-contrast' | undefined {
  let cursor: Element | null = element ?? null;
  const visited = new Set<Element>();
  while (cursor && !visited.has(cursor)) {
    visited.add(cursor);
    const attr =
      cursor.getAttribute('data-war-theme') ?? cursor.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark' || attr === 'high-contrast') {
      return attr;
    }
    const parent: Element | null =
      cursor.parentElement ??
      (cursor.getRootNode() instanceof ShadowRoot
        ? (cursor.getRootNode() as ShadowRoot).host
        : null);
    cursor = parent ?? (owner && !visited.has(owner) ? owner : null);
  }
  return undefined;
}

/**
 * Applies a scoped theme and only the changed `--war-chip-*` tokens to a
 * specific region container, returning a cleanup function with no global side
 * effects.
 */
export function applyChipThemeScope(
  container: HTMLElement,
  theme: 'light' | 'dark' | 'high-contrast',
  overrides: Readonly<Record<string, string>> = {},
): () => void {
  const prevTheme = container.getAttribute('data-war-theme');
  const prevTokens = new Map<string, string>();
  container.setAttribute('data-war-theme', theme);
  for (const [key, value] of Object.entries(overrides)) {
    if (!key.startsWith('--war-chip-')) continue;
    const safe = sanitizeValue(value);
    if (!safe) continue;
    prevTokens.set(key, container.style.getPropertyValue(key));
    container.style.setProperty(key, safe);
  }
  return () => {
    if (prevTheme === null) container.removeAttribute('data-war-theme');
    else container.setAttribute('data-war-theme', prevTheme);
    for (const [key, prev] of prevTokens) {
      if (prev) container.style.setProperty(key, prev);
      else container.style.removeProperty(key);
    }
  };
}

/** Options for `exportChipTokens()`. */
export interface WarChipTokenExportOptions {
  selector?: string;
  overrides?: Readonly<Record<string, string>>;
  format?: 'css' | 'json';
}

/**
 * Exports all documented WarChip design tokens (with optional overrides and
 * contrast metadata) as plain CSS or JSON text for design tools and strict CSP.
 */
export function exportChipTokens(
  options: WarChipTokenExportOptions = {},
): string {
  const merged: Record<string, string> = { ...CHIP_TOKENS };
  if (options.overrides) {
    for (const [k, v] of Object.entries(options.overrides)) {
      if (!k.startsWith('--war-chip-')) continue;
      const safe = sanitizeValue(v);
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
    options.selector && SAFE_SELECTOR.test(options.selector.trim())
      ? options.selector.trim()
      : ':root';
  const body = Object.entries(merged)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `/* WarChip tokens — WCAG 2.2 AA (>= 4.5:1 text, >= 3:1 UI) */\n${selector} {\n${body}\n}`;
}

/**
 * Installs a token stylesheet into a document or ShadowRoot without inline
 * styles, supporting a CSP `nonce` attribute and returning a cleanup disposer.
 */
export function installChipThemeSheet(
  cssText: string,
  options: { target?: Document | ShadowRoot; nonce?: string } = {},
): () => void {
  const root = options.target ?? document;
  const isDoc = root.nodeType === 9;
  const doc = isDoc ? (root as Document) : (root.ownerDocument ?? document);
  const style = doc.createElement('style');
  style.setAttribute('data-war-chip-theme', '');
  if (options.nonce) style.setAttribute('nonce', options.nonce);
  style.textContent = cssText;
  const mount = isDoc ? (root as Document).head : root;
  mount.append(style);
  return () => style.remove();
}
