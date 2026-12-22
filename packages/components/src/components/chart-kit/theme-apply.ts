/* The palette of the `theme` attribute: loaded by a chart that sets one. */
import { themes } from '@warlockcode/warui-themes';
import type { ChartElementHost } from './chart-element-host.js';

/** Writes the colours of the chosen theme as tokens, then announces the `changes`. */
export function handleThemeApply(host: ChartElementHost, changes: readonly string[]): void {
  for (const name of host.appliedTheme) host.style.removeProperty(name);
  host.appliedTheme = [];
  const dark = host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-color-scheme: dark)',
  ).matches;
  const resolve = (theme: string) => (theme === 'auto' ? (dark ? 'dark' : 'light') : theme);
  const name = resolve(host.theme);
  const palette = (themes as Record<string, Record<string, string>>)[name];
  for (const [key, value] of Object.entries(palette ?? {})) {
    host.style.setProperty(`--war-color-${key}`, value);
    host.appliedTheme.push(`--war-color-${key}`);
  }
  for (const theme of changes) host.emit('theme-change', { theme: resolve(theme) });
}
