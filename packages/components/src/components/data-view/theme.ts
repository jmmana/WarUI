import { layerCss } from './themelayers.js';
import { hasTheme, themeToCss } from './themedefine.js';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

export type WarDataViewResolvedTheme = 'light' | 'dark' | 'high-contrast';

interface ThemeHost extends HTMLElement {
  theme?: WarDataViewTheme;
  readonly shadowRoot: ShadowRoot | null;
}

/** Semantic token sets per theme, scoped to the instance. */
const SETS: Record<WarDataViewResolvedTheme, string> = {
  light:
    '--war-color-surface:#ffffff;--war-color-on-surface:#1f2937;--war-color-border:#64748b;--war-color-border-subtle:#cbd5e1;--war-color-surface-subtle:#f1f5f9;--war-color-primary:#1d4ed8;--war-color-on-primary:#ffffff;--war-color-focus-ring:#1d4ed8',
  dark: '--war-color-surface:#111827;--war-color-on-surface:#f3f4f6;--war-color-border:#94a3b8;--war-color-border-subtle:#334155;--war-color-surface-subtle:#1f2937;--war-color-primary:#93c5fd;--war-color-on-primary:#0b1220;--war-color-focus-ring:#bfdbfe',
  'high-contrast':
    '--war-color-surface:#000000;--war-color-on-surface:#ffffff;--war-color-border:#ffffff;--war-color-border-subtle:#ffffff;--war-color-surface-subtle:#000000;--war-color-primary:#ffff00;--war-color-on-primary:#000000;--war-color-focus-ring:#ffff00;--war-dv-border-width:2px;--war-dv-focus-ring-width:3px',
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
  if (root && !root.querySelector('style[data-war-theme-sheet]')) {
    const style = document.createElement('style');
    style.setAttribute('data-war-theme-sheet', '');
    style.textContent = layerCss(host, 'theme', THEME_CSS);
    root.append(style);
  }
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
