import { themes } from '@warlockcode/warui-themes';
import type { ScrollAreaHost } from '../scroll-area-host.js';

/** Sets the colour tokens of the chosen theme on the host; `auto` clears them. */
export function applyTheme(host: ScrollAreaHost): void {
  for (const name of host.themed) host.style.removeProperty(name);
  host.themed = [];
  if (host.theme === 'auto') return;
  const colors = themes[host.theme] as Record<string, string>;
  const tokens: Record<string, string> = {
    color: 'var(--war-color-on-surface)',
    background: 'var(--war-color-surface)',
  };
  for (const [key, value] of Object.entries(colors))
    tokens[`--war-color-${key}`] = value;
  for (const [name, value] of Object.entries(tokens)) {
    host.style.setProperty(name, value);
    host.themed.push(name);
  }
}
