// Theme helpers shared by elements: the light, dark and high contrast token
// sets come from `@warlockcode/warui-themes` as data; nothing here generates
// themes at runtime (that is `features/runtime-theme`).
import { themes } from '@warlockcode/warui-themes';
import { unsafeCSS, type CSSResult } from 'lit';

export type ResolvedTheme = 'light' | 'dark' | 'high-contrast';

function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}

/** Walks ancestors of `host`, crossing shadow roots, and returns the first match. */
export function nearestAncestor<T>(
  host: Element,
  read: (element: Element) => T | undefined,
): T | undefined {
  for (let node = parentOf(host); node; node = parentOf(node)) {
    if (node.nodeType !== 1) continue;
    const found = read(node as Element);
    if (found !== undefined) return found;
  }
  return undefined;
}

function parseThemeAttr(value: string | null): ResolvedTheme | undefined {
  return value === 'light' || value === 'dark' || value === 'high-contrast'
    ? value
    : undefined;
}

/**
 * Resolves the active theme of an element. Explicit `theme` wins; `auto`
 * walks ancestors (crossing shadow boundaries) for `data-war-theme` or
 * `data-theme`, then falls back to system `prefers-color-scheme`.
 */
export function resolveTheme(
  host: Element,
  theme: 'auto' | ResolvedTheme,
  prefersDark: boolean,
): ResolvedTheme {
  if (theme !== 'auto') return theme;
  const region = nearestAncestor(host, (element) => {
    return (
      parseThemeAttr(element.getAttribute('data-war-theme')) ??
      parseThemeAttr(element.getAttribute('data-theme'))
    );
  });
  return region ?? (prefersDark ? 'dark' : 'light');
}

function themeCssBlock(
  palette: Record<string, string>,
  asThemeVars: boolean,
): string {
  const keys = [
    'surface',
    'on-surface',
    'primary',
    'on-primary',
    'secondary',
    'danger',
    'warning',
    'success',
    'info',
    'border',
    'border-subtle',
    'focus-ring',
    'disabled',
    'on-disabled',
  ] as const;
  return keys
    .map((key) => {
      const val = palette[key] ?? '';
      return asThemeVars
        ? `--war-color-${key}: ${val}; --_theme-${key}: ${val};`
        : `--_theme-${key}: ${val};`;
    })
    .join(' ');
}

/**
 * The fallback colours of one theme, as declarations for a host rule. They are
 * important so they also win over the dark system rule, which is more specific.
 */
export function getThemeDeclarations(theme: ResolvedTheme): string {
  return themeCssBlock(themes[theme], false).replaceAll(';', ' !important;');
}

/**
 * Generates fallback CSS theme rules from `@warlockcode/warui-themes` without
 * embedding colour literals directly in component source.
 */
export function buildThemeFallbackStyles(): CSSResult {
  const lightFallback = themeCssBlock(themes.light, false);
  const darkFallback = themeCssBlock(themes.dark, false);
  const hcFallback = themeCssBlock(themes['high-contrast'], false);
  const lightHost = themeCssBlock(themes.light, true);
  const darkHost = themeCssBlock(themes.dark, true);
  const hcHost = themeCssBlock(themes['high-contrast'], true);

  return unsafeCSS(`
    :host {
      ${lightFallback}
    }
    @media (prefers-color-scheme: dark) {
      :host(:not([data-war-theme='light']):not([data-war-theme='high-contrast']):not([data-theme='light']):not([data-theme='high-contrast'])) {
        ${darkFallback}
      }
    }
    :host([data-war-theme='light']),
    :host([data-theme='light']) {
      ${lightHost}
    }
    :host([data-war-theme='dark']),
    :host([data-theme='dark']) {
      ${darkHost}
    }
    :host([data-war-theme='high-contrast']),
    :host([data-theme='high-contrast']) {
      ${hcHost}
    }
    .base[data-theme='light'] {
      ${lightFallback}
    }
    .base[data-theme='dark'] {
      ${darkFallback}
    }
    .base[data-theme='high-contrast'] {
      ${hcFallback}
    }
  `);
}

/** The theme an element uses now, on the colour scheme of its window. */
export function resolveViewTheme(
  host: Element,
  theme: 'auto' | ResolvedTheme,
): ResolvedTheme {
  const view = host.ownerDocument.defaultView;
  return resolveTheme(
    host,
    theme,
    Boolean(view?.matchMedia?.('(prefers-color-scheme: dark)').matches),
  );
}
