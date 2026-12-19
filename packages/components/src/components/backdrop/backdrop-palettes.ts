import { BACKDROP_TOKENS, type WarBackdropTheme, SAFE_SELECTOR, getClean, type Rgb, parseBrandColor, getBackdropContrast } from './backdrop-tokens.js';

export interface WarBackdropBrand {
  /** Dim layer colour (hex, rgb() or var(--token)). */
  color: string;
  radius?: string;
  fontFamily?: string;
  shadow?: string;
  /** Selector for the generated block (default `:root`). */
  selector?: string;
}

export interface WarBackdropContrastCheck {
  readonly pair: string;
  readonly ratio?: number;
  readonly passes: boolean;
}

export interface WarBackdropThemeResult {
  readonly tokens: Readonly<Record<string, string>>;
  readonly css: string;
  readonly contrast: readonly WarBackdropContrastCheck[];
  readonly failing: readonly string[];
}

export const WHITE: Rgb = [255, 255, 255];

export const BLACK: Rgb = [0, 0, 0];

/** Builds a token set from brand values and checks the text-on-layer contrast (4.5:1). */
export function createBackdropTheme(
  brand: WarBackdropBrand,
): WarBackdropThemeResult {
  const color = getClean(brand.color) ?? BACKDROP_TOKENS['--war-backdrop-color']!;
  const selector =
    brand.selector && SAFE_SELECTOR.test(brand.selector.trim())
      ? brand.selector.trim()
      : ':root';
  const rgb = parseBrandColor(color);
  const pair = 'foreground on the dim layer';
  const contrast: WarBackdropContrastCheck[] = [];
  let foreground = BACKDROP_TOKENS['--war-backdrop-foreground']!;
  if (rgb) {
    const light = getBackdropContrast(rgb, WHITE);
    const dark = getBackdropContrast(rgb, BLACK);
    const useLight = light >= dark;
    const ratio = useLight ? light : dark;
    foreground = useLight
      ? 'var(--war-color-surface)'
      : 'var(--war-color-on-surface)';
    contrast.push({ pair, ratio, passes: ratio >= 4.5 });
  } else {
    contrast.push({ pair, passes: false });
  }
  const tokens: Record<string, string> = {
    '--war-backdrop-color': color,
    '--war-backdrop-foreground': foreground,
  };
  const radius = getClean(brand.radius);
  if (radius) tokens['--war-backdrop-radius'] = radius;
  const font = getClean(brand.fontFamily);
  if (font) tokens['--war-backdrop-font-family'] = font;
  const shadow = getClean(brand.shadow);
  if (shadow) tokens['--war-backdrop-shadow'] = shadow;
  const css = `${selector} {\n${Object.entries(tokens)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n}`;
  return {
    tokens,
    css,
    contrast,
    failing: contrast.filter((c) => !c.passes).map((c) => c.pair),
  };
}

export interface WarBackdropPaletteEntry {
  readonly label: string;
  /** A WarUI colour token name, such as `primary`. */
  readonly tone:
    'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  /** A non-colour marker so the entry never relies on colour alone. */
  readonly marker: string;
}

/** Colour-blind-safe categorical, sequential and diverging palettes built from theme tokens. */
export const BACKDROP_PALETTES = {
  categorical: [
    { label: 'A', tone: 'primary', marker: '1' },
    { label: 'B', tone: 'success', marker: '2' },
    { label: 'C', tone: 'warning', marker: '3' },
    { label: 'D', tone: 'danger', marker: '4' },
    { label: 'E', tone: 'info', marker: '5' },
  ],
  sequential: [
    { label: 'Low', tone: 'neutral', marker: '.' },
    { label: 'Mid', tone: 'info', marker: ':' },
    { label: 'High', tone: 'primary', marker: '|' },
  ],
  diverging: [
    { label: 'Below', tone: 'danger', marker: '-' },
    { label: 'Middle', tone: 'neutral', marker: '=' },
    { label: 'Above', tone: 'success', marker: '+' },
  ],
} as const satisfies Record<string, readonly WarBackdropPaletteEntry[]>;

export type WarBackdropPaletteName = keyof typeof BACKDROP_PALETTES;

/** A built-in palette by name (categorical when unknown) or a custom one when given. */
export function getBackdropPalette(
  name: string,
  custom?: readonly WarBackdropPaletteEntry[],
): readonly WarBackdropPaletteEntry[] {
  if (custom?.length) return [...custom];
  return name in BACKDROP_PALETTES
    ? BACKDROP_PALETTES[name as WarBackdropPaletteName]
    : BACKDROP_PALETTES.categorical;
}

/** The dim colour token of a palette entry. */
export function getPaletteColor(entry: WarBackdropPaletteEntry): string {
  return `var(--war-color-${entry.tone})`;
}

/** Nearest scoped theme on an element, its ancestors, shadow hosts or its owner (for portalled layers). */
export function resolveBackdropTheme(
  element: Element | null | undefined,
  owner?: Element | null,
): WarBackdropTheme | undefined {
  let cursor: Element | null = element ?? null;
  const seen = new Set<Element>();
  while (cursor && !seen.has(cursor)) {
    seen.add(cursor);
    const attr =
      cursor.getAttribute('data-war-theme') ??
      cursor.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark' || attr === 'high-contrast')
      return attr;
    const root = cursor.getRootNode();
    const parent: Element | null =
      cursor.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
    cursor = parent ?? (owner && !seen.has(owner) ? owner : null);
  }
  return undefined;
}

/** Applies a theme and only the changed `--war-backdrop-*` tokens to a container; returns the undo function. */
export function applyBackdropThemeScope(
  container: HTMLElement,
  theme: WarBackdropTheme,
  overrides: Readonly<Record<string, string>> = {},
): () => void {
  const previousTheme = container.getAttribute('data-war-theme');
  const previous = new Map<string, string>();
  container.setAttribute('data-war-theme', theme);
  for (const [key, value] of Object.entries(overrides)) {
    const safe = getClean(value);
    if (!key.startsWith('--war-backdrop-') || !safe) continue;
    previous.set(key, container.style.getPropertyValue(key));
    container.style.setProperty(key, safe);
  }
  return () => {
    if (previousTheme === null) container.removeAttribute('data-war-theme');
    else container.setAttribute('data-war-theme', previousTheme);
    for (const [key, prev] of previous) {
      if (prev) container.style.setProperty(key, prev);
      else container.style.removeProperty(key);
    }
  };
}

export interface WarBackdropTokenExportOptions {
  selector?: string;
  overrides?: Readonly<Record<string, string>>;
  format?: 'css' | 'json';
}

/** All tokens (plus validated overrides) as plain CSS or JSON text for design tools. */
export function createBackdropTokens(
  options: WarBackdropTokenExportOptions = {},
): string {
  const merged: Record<string, string> = { ...BACKDROP_TOKENS };
  for (const [key, value] of Object.entries(options.overrides ?? {})) {
    const safe = getClean(value);
    if (key.startsWith('--war-backdrop-') && safe) merged[key] = safe;
  }
  if (options.format === 'json')
    return JSON.stringify(
      { component: 'war-backdrop', tokens: merged },
      null,
      2,
    );
  const selector =
    options.selector && SAFE_SELECTOR.test(options.selector.trim())
      ? options.selector.trim()
      : ':root';
  const body = Object.entries(merged)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `/* WarBackdrop tokens */\n${selector} {\n${body}\n}`;
}

/** Installs a token stylesheet without inline styles; supports a CSP nonce. Returns the remover. */
export function applyBackdropThemeSheet(
  cssText: string,
  options: { target?: Document | ShadowRoot; nonce?: string } = {},
): () => void {
  const root = options.target ?? document;
  const isDoc = root.nodeType === 9;
  const doc = isDoc ? (root as Document) : (root.ownerDocument ?? document);
  const style = doc.createElement('style');
  style.setAttribute('data-war-backdrop-theme', '');
  if (options.nonce) style.setAttribute('nonce', options.nonce);
  style.textContent = cssText;
  (isDoc ? (root as Document).head : root).append(style);
  return () => style.remove();
}
