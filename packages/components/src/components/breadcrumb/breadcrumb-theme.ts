import {
  BREADCRUMB_TOKENS,
  DENSITY_TOKENS,
  THEME_VERSION,
  cleanTokens,
  generateTheme,
  parseTheme,
} from './breadcrumb-extras.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';

/** Executes getToken for WarBreadcrumb. */
export function getToken(host: BreadcrumbHost, name: string): string | undefined {
  const key = name.replace(/^--war-breadcrumb-/, '');
  if (!(key in BREADCRUMB_TOKENS)) return undefined;
  return (
    host.style.getPropertyValue(`--war-breadcrumb-${key}`) ||
    BREADCRUMB_TOKENS[key]
  );
}

/** Computes themeVersion for WarBreadcrumb. */
export function getThemeVersion(): number {
  return THEME_VERSION;
}

/** Executes applyTokens for WarBreadcrumb. */
export function applyTokens(host: BreadcrumbHost): void {
  const wanted = {
    ...(DENSITY_TOKENS[host.density] ?? {}),
    ...(host.brandColor ? generateTheme(host.brandColor) : {}),
    ...cleanTokens(host.tokens),
  };
  for (const name of host.appliedTokens)
    if (!(name in wanted))
      host.style.removeProperty(`--war-breadcrumb-${name}`);
  for (const [name, value] of Object.entries(wanted))
    host.style.setProperty(`--war-breadcrumb-${name}`, value);
  host.appliedTokens = new Set(Object.keys(wanted));
}

/** Executes setTheme for WarBreadcrumb. */
export function setTheme(host: BreadcrumbHost, theme: 'auto' | 'light' | 'dark' | 'high-contrast'): void {
  const previous = host.theme;
  if (previous === theme) return;
  if (host.themeTransition) {
    host.style.setProperty('transition', 'color 0.2s, background-color 0.2s');
    globalThis.clearTimeout(host.themeSwitchTimer);
    host.themeSwitchTimer = globalThis.setTimeout(
      () => host.style.removeProperty('transition'),
      250,
    );
  }
  host.theme = theme;
  host.emit('breadcrumb-theme-change', { theme, previous });
  host.dispatchEvent(
    new CustomEvent('themechange', {
      detail: { theme, previous },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Executes exportTheme for WarBreadcrumb. */
export function getThemeJson(host: BreadcrumbHost): string {
  return JSON.stringify({
    themeVersion: THEME_VERSION,
    theme: host.theme,
    tokens: cleanTokens(host.tokens),
  });
}

/** Executes importTheme for WarBreadcrumb. */
export function applyThemeImport(host: BreadcrumbHost, json: string): boolean {
  const file = parseTheme(json);
  if (!file) return false;
  host.tokens = file.tokens;
  host.theme = file.theme as 'auto';
  return true;
}
