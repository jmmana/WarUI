/** Applies the theme, brand, palette, colour, font scale and token overrides. */
import { colorScale, createTheme, themes, type PaletteName } from '@warlockcode/warui-themes';
import { devWarn } from '../../../base/dev-warn.js';
import type { SwitchHost } from '../switch-host.js';
import { getSwitchInternals } from '../switch-internals.js';

/** Executes themeTokens for WarSwitch. */
export function getThemeTokens(host: SwitchHost): { [name: string]: string } {
  const internals = getSwitchInternals(host);
  const result: { [name: string]: string } = {};
  const dark = internals.scheme?.matches === true;
  const name = host.theme === 'auto' ? (dark ? 'dark' : 'light') : host.theme;
  const colors = name
    ? (themes as { [theme: string]: { [token: string]: string } })[name]
    : undefined;
  for (const [token, value] of Object.entries(colors ?? {}))
    result[`--war-color-${token}`] = value;
  try {
    if (host.brand)
      Object.assign(
        result,
        createTheme({
          color: host.brand,
          scheme: name === 'dark' ? 'dark' : 'light',
        }).tokens,
      );
    if (host.palette) {
      const scale = colorScale(host.palette as PaletteName, 5);
      const index = host.group ? host.itemInfo().position - 1 : 3;
      result['--war-switch-track-on'] = scale[index % scale.length] ?? '';
    }
  } catch (error) {
    devWarn('war-switch', String(error));
  }
  if (host.color) result['--war-switch-track-on'] = host.color;
  if (host.fontScale !== 1 && host.fontScale > 0)
    result['--war-switch-font-scale'] = String(host.fontScale);
  for (const [token, value] of Object.entries(host.tokens ?? {}))
    if (token.startsWith('--war-')) result[token] = value;
  return result;
}

/** Executes applyTheme for WarSwitch. */
export function applyTheme(host: SwitchHost): void {
  const internals = getSwitchInternals(host);
  const next = host.themeTokens();
  for (const token of Object.keys(internals.applied))
    if (!(token in next)) host.style.removeProperty(token);
  for (const [token, value] of Object.entries(next))
    host.style.setProperty(token, value);
  internals.applied = next;
}

/** Applies the tokens as soon as the feature reaches a host. */
export function createController(host: SwitchHost): { hostConnected(): void } {
  return { hostConnected: () => applyTheme(host) };
}
