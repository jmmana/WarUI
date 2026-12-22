import type * as Theming from './features/theming.js';
import { watchSize } from './switch-constants.js';
import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';

/** Executes themeTokens for WarSwitch: empty until a theming property loads the feature. */
export function getThemeTokens(host: SwitchHost): { [name: string]: string } {
  return host.feature<typeof Theming>('theming')?.getThemeTokens(host) ?? {};
}

/** Executes applyTheme for WarSwitch. */
export function applyTheme(host: SwitchHost): void {
  host.feature<typeof Theming>('theming')?.applyTheme(host);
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

/** Executes watchWidth for WarSwitch. @exception default-path */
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

/** Executes adoptFallback for WarSwitch. @exception default-path */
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

export { getThemeTokens as themeTokens };
