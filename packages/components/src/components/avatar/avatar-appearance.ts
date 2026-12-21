import { syncStateAttributes } from '../../base/states.js';
import type { AvatarHost } from './avatar-host.js';
import { AVATAR_DENSITIES, AVATAR_STATES } from './avatar-theme.js';
import type { WarAvatarDensity, WarAvatarStateName } from './avatar-theme.js';

/** Executes syncTheme for WarAvatar. */
export function syncTheme(host: AvatarHost): void {
  if (host.theme !== 'auto') {
    host.setAttribute('data-war-theme', host.theme);
    host.isThemeApplied = true;
  } else if (host.isThemeApplied) {
    host.removeAttribute('data-war-theme');
    host.isThemeApplied = false;
  }
  const density = host.density ?? getInheritedDensity(host);
  if (density) {
    host.setAttribute('data-density', density);
    host.isDensityApplied = true;
  } else if (host.isDensityApplied) {
    host.removeAttribute('data-density');
    host.isDensityApplied = false;
  }
}

/** Executes inheritedDensity for WarAvatar. */
export function getInheritedDensity(host: AvatarHost): WarAvatarDensity | undefined {
  let node: Node | null = host.parentNode;
  while (node) {
    const element = node instanceof Element ? node : undefined;
    const value = element?.getAttribute('data-war-density');
    if (value && (AVATAR_DENSITIES as readonly string[]).includes(value))
      return value as WarAvatarDensity;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return undefined;
}

/** Executes syncStates for WarAvatar. */
export function syncStates(host: AvatarHost): void {
  syncStateAttributes(host, host.internals, host.states, AVATAR_STATES);
}

/** Computes states for WarAvatar. */
export function getStates(host: AvatarHost): readonly WarAvatarStateName[] {
  const empty = !host.src?.trim() && !host.srcset?.trim() && !host.cleanName && !host.initials?.trim() && !host.members?.length;
  const active: Record<WarAvatarStateName, boolean> = {
    hovered: host.isHovered,
    focused: host.isFocused,
    selected: host.selected,
    disabled: host.disabled,
    loading: host.phase === 'loading',
    error: host.phase === 'error',
    empty,
  };
  return AVATAR_STATES.filter((name) => active[name]);
}

/** Computes resolvedTheme for WarAvatar. */
export function getResolvedTheme(host: AvatarHost): 'light' | 'dark' | 'high-contrast' {
  if (host.theme !== 'auto') return host.theme;
  let node: Node | null = host.parentNode;
  while (node) {
    const element = node instanceof Element ? node : undefined;
    const theme = element?.getAttribute('data-war-theme');
    if (theme === 'light' || theme === 'dark' || theme === 'high-contrast')
      return theme;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return host.ownerDocument.defaultView?.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}
