import { themes } from '@warlockcode/warui-themes';
import { installStyle, layerCss } from './themelayers.js';
import { hasTheme, themeToCss } from './themedefine.js';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

export type WarDataViewResolvedTheme = 'light' | 'dark' | 'high-contrast';

interface ThemeHost extends HTMLElement {
  theme?: WarDataViewTheme;
  readonly shadowRoot: ShadowRoot | null;
}

/** Semantic token sets per theme, scoped to the instance. */
const SET_KEYS = [
  'surface',
  'on-surface',
  'border',
  'border-subtle',
  'neutral-container',
  'primary',
  'on-primary',
  'focus-ring',
] as const;

/** Token set per theme, taken from the shared theme palettes. */
const tokenSet = (name: WarDataViewResolvedTheme): string =>
  SET_KEYS.map(
    (key) =>
      `--war-color-${key === 'neutral-container' ? 'surface-subtle' : key}:${themes[name][key]}`,
  ).join(';');

const SETS: Record<WarDataViewResolvedTheme, string> = {
  light: tokenSet('light'),
  dark: tokenSet('dark'),
  'high-contrast': `${tokenSet('high-contrast')};--war-dv-border-width:2px;--war-dv-focus-ring-width:3px`,
};

const scheme = (name: WarDataViewResolvedTheme): string =>
  name === 'light' ? 'light' : 'dark';

export const THEME_CSS = (Object.keys(SETS) as WarDataViewResolvedTheme[])
  .map(
    (name) =>
      `:host([data-war-theme='${name}']){color-scheme:${scheme(name)};${SETS[name]}}`,
  )
  .join('');

const media = (): MediaQueryList | undefined =>
  typeof matchMedia === 'function'
    ? matchMedia('(prefers-color-scheme: dark)')
    : undefined;
const listeners = new WeakMap<HTMLElement, () => void>();

/** Resolves the requested theme; 'auto' follows the OS (or theme.osScheme). */
export function resolveTheme(host: ThemeHost): string {
  const mode = host.theme?.mode ?? 'auto';
  if (mode !== 'auto') return mode;
  const simulated = host.theme?.osScheme;
  if (simulated) return simulated;
  return media()?.matches ? 'dark' : 'light';
}

export function syncTheme(host: ThemeHost): void {
  const mode =
    host.theme?.mode ?? (host.theme?.forcedColors ? 'light' : undefined);
  const root = host.shadowRoot;
  if (!mode && !host.theme?.forcedColors) {
    host.removeAttribute('data-war-theme');
    host.style.removeProperty('color-scheme');
    return;
  }
  const resolved = resolveTheme(host);
  if (host.theme?.forcedColors)
    host.setAttribute('data-war-forced', 'emulated');
  else if (host.getAttribute('data-war-forced') === 'emulated')
    host.removeAttribute('data-war-forced');
  dataViewFeatures.syncHighContrast?.(host);
  if (host.getAttribute('data-war-theme') !== resolved)
    host.setAttribute('data-war-theme', resolved);
  if (root && hasTheme(resolved)) {
    let custom = root.querySelector('style[data-war-theme-custom]');
    if (!custom) {
      custom = document.createElement('style');
      custom.setAttribute('data-war-theme-custom', '');
      root.append(custom);
    }
    const css = `:host([data-war-theme='${resolved.replace(/[^\w-]/g, '')}']){${themeToCss(resolved).replace(/^[^{]*\{|\}$/g, '')}}`;
    const layered = layerCss(host, 'theme', css);
    if (custom.textContent !== layered) custom.textContent = layered;
  }
  installStyle(host, 'data-war-theme-sheet', 'theme', THEME_CSS);
  if (mode === 'auto' && !listeners.has(host)) {
    const query = media();
    const onChange = (): void => syncTheme(host);
    query?.addEventListener('change', onChange);
    listeners.set(host, () => query?.removeEventListener('change', onChange));
  } else if (mode !== 'auto') {
    listeners.get(host)?.();
    listeners.delete(host);
  }
}

/** Attribute map for portaled overlays so they inherit the instance theme. */
export function themeAttributes(host: ThemeHost): Record<string, string> {
  const resolved = host.getAttribute('data-war-theme');
  return resolved ? { 'data-war-theme': resolved } : {};
}

registerDataViewFeatures({ syncTheme, resolveTheme, themeAttributes });
