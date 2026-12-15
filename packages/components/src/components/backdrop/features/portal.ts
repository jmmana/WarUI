/**
 * Backdrop portal hoisting with inherited theme resolution and route-change watching.
 * Roadmap IDs: BKDP-A06-F01, BKDP-A06-F02, BKDP-A08-F01, BKDP-A08-F02.
 */
import { resolveBackdropTheme } from '../backdrop-theming.js';
import { watchRoutes } from '../backdrop-integration.js';
import type { WarBackdrop } from '../war-backdrop.js';

interface PortalState {
  marker?: Comment;
  moving: boolean;
  themeSetByPortal: boolean;
  unwatchRoute?: () => void;
}

const states = new WeakMap<WarBackdrop, PortalState>();

function stateOf(host: WarBackdrop): PortalState {
  let state = states.get(host);
  if (!state)
    states.set(host, (state = { moving: false, themeSetByPortal: false }));
  return state;
}

export function isMoving(host: WarBackdrop): boolean {
  return states.get(host)?.moving ?? false;
}

export function hasPortalTheme(host: WarBackdrop): boolean {
  return states.get(host)?.themeSetByPortal ?? false;
}

export function moveToBody(host: WarBackdrop): void {
  const state = stateOf(host);
  const body = host.ownerDocument.body;
  if (host.parentElement === body || state.marker) return;
  const inherited = resolveBackdropTheme(host.parentElement);
  if (inherited && !host.getAttribute('data-war-theme')) {
    host.setAttribute('data-war-theme', inherited);
    state.themeSetByPortal = true;
  }
  state.marker = host.ownerDocument.createComment('war-backdrop');
  state.moving = true;
  try {
    host.parentNode?.insertBefore(state.marker, host);
    body.append(host);
  } finally {
    state.moving = false;
  }
}

export function moveBack(host: WarBackdrop): void {
  const state = states.get(host);
  const marker = state?.marker;
  if (!state || !marker) return;
  state.marker = undefined;
  if (state.themeSetByPortal) {
    state.themeSetByPortal = false;
    host.removeAttribute('data-war-theme');
  }
  state.moving = true;
  try {
    if (marker.parentNode) marker.replaceWith(host);
    else marker.remove();
  } finally {
    state.moving = false;
  }
}

export function startRouteWatch(host: WarBackdrop): void {
  const state = stateOf(host);
  if (state.unwatchRoute) return;
  state.unwatchRoute = watchRoutes(host.ownerDocument, () => {
    if (host.routeRule === 'close' && host.visible) void host.hide('route');
  });
}

export function stopRouteWatch(host: WarBackdrop): void {
  const state = states.get(host);
  if (!state?.unwatchRoute) return;
  state.unwatchRoute();
  state.unwatchRoute = undefined;
}
