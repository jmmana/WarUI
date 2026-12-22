import { createTheme, themes } from '@warlockcode/warui-themes';
import { devWarn } from '../../base/dev-warn.js';
import type { WarSparklineTheme, WarSparklineThemeDetail, WarSparklineThemeFile } from './sparkline-types.js';
import { sizes } from './sparkline-constants.js';
import type { SparklineHost } from './sparkline-host.js';

/** Executes getToken for WarSparkline. */
export function getToken(host: SparklineHost, name: string): string {
  const full = name.startsWith('--') ? name : `--war-sparkline-${name}`;
  return (
    host.ownerDocument.defaultView
      ?.getComputedStyle(host)
      .getPropertyValue(full)
      .trim() ?? ''
  );
}

/** Executes setTheme for WarSparkline. */
export function setTheme(host: SparklineHost, theme: WarSparklineTheme | ''): void {
  host.theme = theme;
}

/** Executes exportTheme for WarSparkline. */
export function exportTheme(host: SparklineHost): WarSparklineThemeFile {
  const tokens: Record<string, string> = {};
  for (const name of Array.from(host.style))
    if (name.startsWith('--war-sparkline-'))
      tokens[name] = host.style.getPropertyValue(name).trim();
  return { version: 1, tokens };
}

/** Executes importTheme for WarSparkline. */
export function importTheme(host: SparklineHost, file: string | WarSparklineThemeFile): void {
  const parsed = (
    typeof file === 'string' ? JSON.parse(file) : file
  ) as Partial<WarSparklineThemeFile> | null;
  if (!parsed || typeof parsed.tokens !== 'object' || !parsed.tokens)
    throw new TypeError('Theme file needs a "tokens" object.');
  if (parsed.version !== 1)
    throw new TypeError(`Unsupported theme version: ${parsed.version}`);
  for (const [name, value] of Object.entries(parsed.tokens))
    if (!name.startsWith('--war-sparkline-') || typeof value !== 'string')
      throw new TypeError(`Not a sparkline token: ${name}`);
  for (const name of Object.keys(host.exportTheme().tokens))
    host.style.removeProperty(name);
  for (const [name, value] of Object.entries(parsed.tokens))
    host.style.setProperty(name, value);
}

/** The theme in effect: `auto` resolves through prefers-color-scheme. */
export function resolvedTheme(host: SparklineHost): 'light' | 'dark' | 'high-contrast' | '' {
  if (host.theme !== 'auto') return host.theme;
  return host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-color-scheme: dark)',
  ).matches
    ? 'dark'
    : 'light';
}

/** Executes themeChanged for WarSparkline. */
export function themeChanged(host: SparklineHost): void {
  host.requestUpdate();
  const resolved = host.resolvedTheme;
  if (resolved)
    host.emit<WarSparklineThemeDetail>('theme-change', {
      theme: host.theme || resolved,
      resolved,
    });
}

/** Sets the token overrides straight on the host: no re-render is needed. */
export function applyTokens(host: SparklineHost): void {
  const tokens: Record<string, string> = {};
  const theme = host.resolvedTheme;
  const colors = theme
    ? (themes as Record<string, Record<string, string>>)[theme]
    : undefined;
  if (colors) {
    for (const [key, value] of Object.entries(colors))
      tokens[`--war-color-${key}`] = value;
    tokens['color'] =
      'var(--war-sparkline-color, var(--war-color-on-surface))';
    tokens['background'] =
      'var(--war-sparkline-background, var(--war-color-surface))';
  }
  if (host.brandColor) {
    try {
      const brand = createTheme({
        color: host.brandColor,
        scheme: theme === 'dark' ? 'dark' : 'light',
      });
      Object.assign(tokens, brand.tokens);
      tokens['color'] =
        'var(--war-sparkline-color, var(--war-color-primary))';
    } catch {
      devWarn('war-sparkline', `invalid brand-color "${host.brandColor}".`);
    }
  }
  if (host.color) tokens['color'] = host.color;
  if (host.lineJoin)
    tokens['--war-sparkline-stroke-linejoin'] = host.lineJoin;
  if (host.lineCap) tokens['--war-sparkline-stroke-linecap'] = host.lineCap;
  Object.assign(tokens, sizes.get(host.size));
  for (const name of host.applied)
    if (!(name in tokens)) host.style.removeProperty(name);
  for (const [name, value] of Object.entries(tokens))
    host.style.setProperty(name, value);
  host.applied = Object.keys(tokens);
}
