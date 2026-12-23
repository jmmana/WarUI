import { enumOr } from '../../base/variants.js';
import { inheritedCopyDensity, resolveCopyTheme } from '../copy-button/copy-theming.js';
import { watchTheme } from '../spinner/spinner-theme.js';
import type { FabHost } from './fab-host.js';
import { FAB_DENSITIES, FAB_THEMES } from './fab-theme.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';

/** Executes applyTheme for WarFab. */
export function applyTheme(host: FabHost): void {
  const theme = enumOr(host.theme, FAB_THEMES, undefined);
  const view = host.ownerDocument.defaultView;
  if (!theme) host.removeAttribute('data-fab-theme');
  else
    host.setAttribute(
      'data-fab-theme',
      resolveCopyTheme(
        host,
        theme,
        view?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
      ),
    );
  if (theme === 'auto') {
    host.unwatchTheme ??= watchTheme(host.ownerDocument, () =>
      applyTheme(host),
    );
  } else {
    host.unwatchTheme?.();
    host.unwatchTheme = undefined;
  }
  const density =
    enumOr(host.density, FAB_DENSITIES, undefined) ??
    inheritedCopyDensity(host);
  if (density) host.setAttribute('data-density', density);
  else host.removeAttribute('data-density');
}

/** Executes applyStates for WarFab. */
export function applyStates(host: FabHost): void {
  const on: Record<string, boolean> = {
    open: host.isOpen,
    hovered: host.isHovered,
    focused: host.isFocusedWithin,
    selected: host.active,
    disabled: host.disabled || host.softDisabled,
    loading: host.loading || host.work.pending,
    error: host.work.failed !== undefined,
    empty: host.actions !== undefined && !host.items.length,
  };
  const names = Object.keys(on).filter((name) => on[name]);
  host.setAttribute('data-state', names.join(' '));
  for (const [name, active] of Object.entries(on)) {
    try {
      if (active) getCustomStates(host.internals)?.add(name);
      else getCustomStates(host.internals)?.delete(name);
    } catch {
      // Older engines only accept dashed state names; data-state remains.
    }
  }
  host.toggleAttribute('data-permission-hidden', host.work.permissionHidden);
}
