/* The palette of the `theme` attribute: loaded by a chart that sets one. */
import { themes } from '@warlockcode/warui-themes';
import type { ChartElementHost } from './chart-element-host.js';

/** Writes the colours of the chosen theme as tokens on the chart. */
export function handleThemeApply(host: ChartElementHost): void {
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
