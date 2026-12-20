import { themes, type BrandInput, type BrandTheme, createTheme, type PaletteName, type ColorPalette, paletteTokens, colorScale } from '@warlockcode/warui-themes';
import { copyButtonTokens, type ResolvedCopyTheme, type WarCopyTheme, type WarCopyDensity } from './copy-theme-tokens.js';

export const COPY_BUTTON_TOKENS = copyButtonTokens;


// ---- Ancestor / shadow-boundary traversal --------------------------------

function getParentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}


/** Walks ancestors crossing shadow roots and returns the first defined result. */
export function getNearestAncestor<T>(
  host: Element,
  read: (element: Element) => T | undefined,
): T | undefined {
  for (let node = getParentOf(host); node; node = getParentOf(node)) {
    if (node.nodeType !== 1) continue;
    const found = read(node as Element);
    if (found !== undefined) return found;
  }
  return undefined;
}


/** Parses resolved theme. */
export function parseResolvedTheme(
  value: string | null,
): ResolvedCopyTheme | undefined {
  return value === 'light' || value === 'dark' || value === 'high-contrast'
    ? value
    : undefined;
}


/**
 * Resolves the effective theme of `host`. An explicit `theme` (other than
 * `auto`) wins; otherwise the nearest `data-war-theme` or `data-theme`
 * ancestor wins, followed by the system `prefers-color-scheme`.
 */
export function resolveCopyTheme(
  host: Element,
  theme: WarCopyTheme,
  prefersDark: boolean,
): ResolvedCopyTheme {
  if (theme !== 'auto') return theme;
  const selfAttr =
    parseResolvedTheme(host.getAttribute('data-war-theme')) ??
    parseResolvedTheme(host.getAttribute('data-theme'));
  if (selfAttr) return selfAttr;
  const region = getNearestAncestor(
    host,
    (el) =>
      parseResolvedTheme(el.getAttribute('data-war-theme')) ??
      parseResolvedTheme(el.getAttribute('data-theme')),
  );
  return region ?? (prefersDark ? 'dark' : 'light');
}


const DENSITY_MAP: Record<string, WarCopyDensity> = {
  compact: 'compact',
  normal: 'comfortable',
  comfortable: 'comfortable',
  spacious: 'spacious',
};


/** Density inherited from the nearest `data-war-density` / `data-density` ancestor. */
export function getInheritedCopyDensity(
  host: Element,
): WarCopyDensity | undefined {
  return getNearestAncestor(host, (el) => {
    const raw =
      el.getAttribute('data-war-density') ?? el.getAttribute('data-density');
    return raw !== null ? DENSITY_MAP[raw] : undefined;
  });
}


// ---- Theme fallback CSS (reads palettes from @warlockcode/warui-themes) ---

function getThemeDeclLines(
  palette: Record<string, string>,
  prefix: '--_war-cb-' | '--war-color-',
): string {
  return Object.entries(palette)
    .map(([key, value]) => `${prefix}${key}: ${value};`)
    .join(' ');
}


/**
 * Generates CSS rules that bind internal `--_war-cb-*` fallbacks (and explicit
 * `:host([data-war-theme])` / `:host([data-theme])` overrides) to the palettes
 * shipped by `@warlockcode/warui-themes`.
 */
export function createCopyThemeCss(): string {
  const light = themes.light;
  const dark = themes.dark;
  const hc = themes['high-contrast'];
  return [
    `:host { ${getThemeDeclLines(light, '--_war-cb-')} }`,
    `:host([data-war-theme='light']), :host([data-theme='light']) { ${getThemeDeclLines(light, '--_war-cb-')} ${getThemeDeclLines(light, '--war-color-')} }`,
    `:host(:state(theme-light)) { ${getThemeDeclLines(light, '--_war-cb-')} }`,
    `:host([data-war-theme='dark']), :host([data-theme='dark']) { ${getThemeDeclLines(dark, '--_war-cb-')} ${getThemeDeclLines(dark, '--war-color-')} }`,
    `:host(:state(theme-dark)) { ${getThemeDeclLines(dark, '--_war-cb-')} }`,
    `:host([data-war-theme='high-contrast']), :host([data-theme='high-contrast']) { ${getThemeDeclLines(hc, '--_war-cb-')} ${getThemeDeclLines(hc, '--war-color-')} }`,
    `:host(:state(theme-high-contrast)) { ${getThemeDeclLines(hc, '--_war-cb-')} }`,
    `@media (prefers-color-scheme: dark) { :host(:not([data-war-theme]):not([data-theme]):not(:state(theme-light)):not(:state(theme-high-contrast))) { ${getThemeDeclLines(dark, '--_war-cb-')} } }`,
  ].join('\n');
}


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


export // ---- Safe CSS serialization & CSP / Nonce sheets -------------------------

const TOKEN_NAME_RE = /^--[a-z][a-z0-9-]*$/i;

const UNSAFE_CSS_VALUE_RE = /[;{}<>]/;


/** Sanitizes a custom-property map and serializes it into a CSS rule block. */
export function getTokensToCss(
  selector: string,
  tokens: Readonly<Record<string, string>>,
): string {
  const entries = Object.entries(tokens).filter(
    ([name, value]) =>
      TOKEN_NAME_RE.test(name) &&
      typeof value === 'string' &&
      value.trim() !== '' &&
      !UNSAFE_CSS_VALUE_RE.test(value),
  );
  if (!entries.length) return '';
  const body = entries.map(([n, v]) => `  ${n}: ${v.trim()};`).join('\n');
  return `${selector} {\n${body}\n}`;
}
