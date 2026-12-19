import { colorScale, createTheme, themes, type PaletteName } from '@warlockcode/warui-themes';
import { devWarn } from '../../base/dev-warn.js';
import { watchSize } from './switch-constants.js';
import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';
import type { WarSwitch } from './war-switch.js';

/** Executes themeTokens for WarSwitch. */
export function themeTokens(host: SwitchHost): { [name: string]: string } {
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

/** Executes exportTokens for WarSwitch. */
export function exportTokens(host: SwitchHost): { [name: string]: string } {
  const internals = getSwitchInternals(host);
  const computed = getComputedStyle(host);
  const result: { [name: string]: string } = {};
  for (const name of [
    '--war-switch-track-off',
    '--war-switch-track-on',
    '--war-switch-thumb',
    '--war-switch-fill',
    '--war-switch-text',
    '--war-switch-height',
    '--war-switch-duration',
    '--war-switch-touch-target',
    '--war-switch-font-scale',
    '--war-color-primary',
    '--war-color-on-primary',
    '--war-color-surface',
    '--war-color-border',
    '--war-color-danger',
    '--war-font-family',
  ]) {
    const value =
      internals.applied[name] ?? computed.getPropertyValue(name).trim();
    if (value) result[name] = value;
  }
  return { ...result, ...internals.applied };
}

/** Executes watchWidth for WarSwitch. */
export function watchWidth(host: SwitchHost): void {
  const internals = getSwitchInternals(host);
  internals.unwatch?.();
  internals.unwatch = undefined;
  if (host.resizeMode !== 'auto') {
    host.toggleAttribute('data-compact', false);
    return;
  }
  internals.unwatch = watchSize(host.parentElement ?? host, (width) => {
    // Hidden containers report zero width and need no work.
    if (width === 0) return;
    const compact = width < host.minSize;
    if (compact === host.hasAttribute('data-compact')) return;
    host.toggleAttribute('data-compact', compact);
    host.emit('resize', { compact, width });
  });
}

/** Executes adoptFallback for WarSwitch. */
export function adoptFallback(host: SwitchHost): void {
  if (!host.progressive) return;
  const fallback = host.querySelector<HTMLInputElement>(
    'input[type="checkbox"][data-fallback]',
  );
  if (!fallback) return;
  host.checked = fallback.checked;
  if (!host.name) host.name = fallback.name;
  if (fallback.disabled) host.disabled = true;
  fallback.remove();
}
