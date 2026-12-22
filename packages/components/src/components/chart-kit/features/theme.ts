/* `theme` of the chart base. */
import { themes } from '@warlockcode/warui-themes';
import type { ChartElementHost } from '../chart-element-host.js';

/** Writes the colour tokens of `theme` on the chart. */
export function setTheme(host: ChartElementHost): void {
  for (const name of host.appliedTheme) host.style.removeProperty(name);
  host.appliedTheme = [];
  const dark = host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-color-scheme: dark)',
  ).matches;
  const name = host.theme === 'auto' ? (dark ? 'dark' : 'light') : host.theme;
  const palette = (themes as Record<string, Record<string, string>>)[name];
  for (const [key, value] of Object.entries(palette ?? {})) {
    host.style.setProperty(`--war-color-${key}`, value);
    host.appliedTheme.push(`--war-color-${key}`);
  }
  if (host.hasUpdated) host.emit('theme-change', { theme: name });
}
