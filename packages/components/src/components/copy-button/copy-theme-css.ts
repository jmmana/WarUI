import { themes } from '@warlockcode/warui-themes';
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


export { createCopyButtonTheme, parseBrandInput, getPaletteThemeTokens } from './copy-theme-brand.js';


export // ---- Safe CSS serialization & CSP / Nonce sheets -------------------------

const TOKEN_NAME_RE = /^--[a-z][a-z0-9-]*$/i;

const UNSAFE_CSS_VALUE_RE = /[;{}<>]/;


/** Formats theme tokens as a CSS rule for the selector. */
export function formatTokensCss(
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
