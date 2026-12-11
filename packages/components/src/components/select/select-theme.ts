import {
  contrastRatio,
  createTheme,
  themes,
  type BrandInput,
  type BrandTheme,
  type ContrastCheck,
} from '@warlockcode/warui-themes';

export type WarSelectScheme = 'light' | 'dark' | 'high-contrast';
export type WarSelectThemeName = WarSelectScheme | 'auto';

const SCHEMES: readonly string[] = ['light', 'dark', 'high-contrast'];

export const isScheme = (value: unknown): value is WarSelectScheme =>
  typeof value === 'string' && SCHEMES.includes(value);

/** Builds a theme from a typed object, with select tokens for the border and focus ring. */
export function createSelectTheme(brand: BrandInput): BrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = { ...base.tokens };
  const primary = tokens['--war-color-primary'];
  if (primary) tokens['--war-select-focus-color'] = primary;
  return {
    ...base,
    tokens,
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope))
        throw new TypeError(`Invalid scope selector: ${scope}`);
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}

/** Resolves a theme name: `auto` follows the nearest ancestor theme, then the system. */
export function resolveSelectTheme(
  element: Element,
  theme: string | null | undefined,
  prefersDark: boolean,
): WarSelectScheme {
  if (isScheme(theme)) return theme;
  const scoped = element.parentElement?.closest('[data-war-theme]');
  const found = scoped?.getAttribute('data-war-theme');
  if (isScheme(found)) return found;
  return prefersDark ? 'dark' : 'light';
}

/** Whether the system asks for the dark scheme. */
export const systemPrefersDark = (): boolean =>
  typeof matchMedia === 'function' &&
  matchMedia('(prefers-color-scheme: dark)').matches;

/** Calls `change` whenever the system colour scheme changes; returns the unsubscribe. */
export function watchSystemScheme(change: (dark: boolean) => void): () => void {
  if (typeof matchMedia !== 'function') return () => undefined;
  const query = matchMedia('(prefers-color-scheme: dark)');
  const listener = (event: MediaQueryListEvent) => change(event.matches);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

const INHERITED = [
  'data-war-theme',
  'dir',
  'data-war-density',
  'lang',
] as const;

/** Copies theme, density, direction and scoped tokens from the select onto a portal root. */
export function inheritSelectPortalTheme(
  host: HTMLElement,
  portal: HTMLElement,
  tokens: readonly string[] = [],
): void {
  for (const name of INHERITED) {
    const value =
      name === 'data-war-theme'
        ? (host.closest('[data-war-theme]')?.getAttribute(name) ?? null)
        : (host.closest(`[${name}]`)?.getAttribute(name) ?? null);
    if (value === null) portal.removeAttribute(name);
    else portal.setAttribute(name, value);
  }
  const style = getComputedStyle(host);
  for (const token of tokens) {
    const value = style.getPropertyValue(token);
    if (value) portal.style.setProperty(token, value);
  }
}

const LIMITS = { normal: 4.5, large: 3, ui: 3 } as const;

/** Audits every select state pair of a token set against WCAG thresholds. */
export function auditSelectContrast(
  tokens: Readonly<Record<string, string>>,
): ContrastCheck[] {
  const get = (name: string) => tokens[`--war-color-${name}`] ?? '';
  const pairs: [string, string, string, number][] = [
    ['value text on surface', 'on-surface', 'surface', LIMITS.normal],
    ['border on surface', 'border', 'surface', LIMITS.ui],
    ['focus ring on surface', 'primary', 'surface', LIMITS.ui],
    ['selected text on primary', 'on-primary', 'primary', LIMITS.normal],
    ['error on surface', 'danger', 'surface', LIMITS.normal],
  ];
  return pairs.map(([name, fg, bg, required]) => {
    const ratio =
      Math.round((contrastRatio(get(fg), get(bg)) ?? 0) * 100) / 100;
    return {
      name,
      foreground: get(fg),
      background: get(bg),
      ratio,
      required,
      pass: ratio >= required,
    };
  });
}

/** Audit of the built-in schemes, for a development contrast checker. */
export function auditBuiltInSchemes(): Record<string, ContrastCheck[]> {
  const result: Record<string, ContrastCheck[]> = {};
  for (const scheme of SCHEMES) {
    const colors = (themes as Record<string, Record<string, string>>)[scheme];
    if (!colors) continue;
    const tokens = Object.fromEntries(
      Object.entries(colors).map(([k, v]) => [`--war-color-${k}`, v]),
    );
    result[scheme] = auditSelectContrast(tokens);
  }
  return result;
}

/** A script body that applies the stored theme before first paint. */
export function themeBootScript(storageKey = 'war-theme'): string {
  const key = JSON.stringify(storageKey);
  return `try{var t=localStorage.getItem(${key});if(t)document.documentElement.setAttribute('data-war-theme',t)}catch(e){}`;
}

/** Switches the theme at runtime without re-rendering and stores the choice. */
export function setStoredTheme(
  theme: WarSelectScheme,
  root: HTMLElement = document.documentElement,
  storageKey = 'war-theme',
): void {
  root.setAttribute('data-war-theme', theme);
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    /* storage may be blocked */
  }
}
