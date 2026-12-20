import { type ThemeTokens, kebab, type Host, rec } from './war-color-picker-theme-internals.js';

export const PALETTE: Record<string, ThemeTokens> = {
  light: {
    surface: '#ffffff',
    text: '#1a1a1a',
    border: '#767676',
    'checker-color-a': '#ffffff',
    'checker-color-b': '#cfcfcf',
  },
  dark: {
    surface: '#1e1e1e',
    text: '#f2f2f2',
    border: '#8a8a8a',
    'checker-color-a': '#2b2b2b',
    'checker-color-b': '#454545',
  },
};

export const DENSITY: Record<string, number> = {
  compact: 0.75,
  comfortable: 1,
  spacious: 1.35,
};


/* ---- named themes and scopes (COLO-A10-F16) ---- */
const THEMES = new Map<string, ThemeTokens>();

/** Registers a named theme for the theme prop and data-war-theme scopes. */
export function registerColorPickerTheme(
  name: string,
  tokens: ThemeTokens,
): void {
  THEMES.set(name, { ...tokens });
}

/** Builds a theme object that can be registered, exported or applied. */
export function createColorPickerTheme(
  name: string,
  tokens: ThemeTokens,
): { name: string; tokens: ThemeTokens; css: string } {
  return { name, tokens: { ...tokens }, css: tokensToCss(tokens) };
}

export const varName = (key: string) =>
  key.startsWith('--') ? key : `--war-cp-${kebab(key)}`;

export function tokensToCss(tokens: ThemeTokens, selector = ':root'): string {
  const body = Object.entries(tokens)
    .map(([k, v]) => `  ${varName(k)}: ${v};`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}

export function scopeTokens(host: Host): ThemeTokens {
  const chain: string[] = [];
  let el: Element | null = host;
  while (el) {
    el = el.parentElement ?? (el.getRootNode() as ShadowRoot).host ?? null;
    const name = el?.getAttribute('data-war-theme');
    if (name) chain.unshift(name);
  }
  const own = rec(host).theme;
  if (typeof own === 'string') chain.push(own);
  return Object.assign(
    {},
    ...chain.map((n) => THEMES.get(n) ?? {}),
  ) as ThemeTokens;
}
