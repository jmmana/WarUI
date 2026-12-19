import type * as Portal from './features/portal.js';
import type { PropertyValues } from 'lit';
import { enumOr } from '../../base/variants.js';
import { THEMES } from './backdrop-constants.js';
import type { BackdropHost } from './backdrop-host.js';
import { getBackdropInternals } from './backdrop-internals.js';
import type { WarBackdrop } from './war-backdrop.js';
import { handleRequest } from './backdrop-visibility.js';
import { applyThrottleProgress, applyHoldContainer, applyReleaseContainer, applyTracking, updateTracking, loadImage } from './backdrop-status.js';

/** Computes eventLog for WarBackdrop. */
export function getEventLog(host: BackdropHost): readonly string[] {
  const internals = getBackdropInternals(host);
  return [...internals.eventLog];
}

/** Executes getState for WarBackdrop. */
export function getState(host: BackdropHost): { state: string; visible: boolean; loading: boolean; failed: boolean; modal: boolean; } {
  return {
    state: host.phase,
    visible: host.visible,
    loading: host.loading,
    failed: host.failed,
    modal: host.modal,
  };
}

/** Executes destroy for WarBackdrop. */
export function applyDestroy(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  host.remove();
  internals.eventLog = [];
}

/** Executes willUpdate for WarBackdrop. */
export function willUpdate(host: BackdropHost, changed: PropertyValues): void {
  const internals = getBackdropInternals(host);
  if (changed.has('open') && host.isConnected && host.open !== internals.wanted)
    void handleRequest(host, host.open, 'property');
  if (changed.has('background') || changed.has('phase')) loadImage(host);
  if (changed.has('progress')) applyThrottleProgress(host);
}

/** Syncs state data attributes and test ids onto the host. */
function syncStateAttributes(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  host.setAttribute('data-state', host.phase);
  for (const el of host.renderRoot.querySelectorAll('[part]'))
    if (!el.hasAttribute('data-testid'))
      el.setAttribute(
        'data-testid',
        `war-backdrop-${el.getAttribute('part')}`,
      );
  host.setAttribute('data-scope', host.scope);
  host.toggleAttribute('data-loading', host.loading);
  host.toggleAttribute('data-failed', host.failed);
  host.toggleAttribute('data-succeeded', host.succeeded);
  host.toggleAttribute('data-modal', host.modal);
  host.toggleAttribute('data-hovered', internals.hovered);
  host.toggleAttribute('data-focused', internals.focused);
  host.toggleAttribute(
    'data-empty',
    !host.querySelector(':scope > *') && !(host.textContent ?? '').trim(),
  );
}

/** Syncs lang, dir and theme attributes onto the host. */
function syncLocaleTheme(host: BackdropHost): void {
  if (host.locale && host.getAttribute('lang') !== host.locale)
    host.setAttribute('lang', host.locale);
  if (
    (host.textDirection === 'ltr' || host.textDirection === 'rtl') &&
    host.getAttribute('dir') !== host.textDirection
  )
    host.setAttribute('dir', host.textDirection);
  const theme = enumOr(host.theme, THEMES, 'auto');
  if (theme !== 'auto') host.setAttribute('data-war-theme', theme);
  else if (
    !host.feature<typeof Portal>('portal')?.hasPortalTheme(host as unknown as WarBackdrop) &&
    host.getAttribute('data-war-theme')
  )
    host.removeAttribute('data-war-theme');
}

/** Starts route watching and portal moves after property changes. */
function syncPortalRoute(host: BackdropHost, changed: PropertyValues): void {
  if (changed.has('routeRule') && host.routeRule === 'close')
    host.feature<typeof Portal>('portal')?.startRouteWatch(host as unknown as WarBackdrop);
  if (changed.has('portal') && host.portal && host.visible)
    host.feature<typeof Portal>('portal')?.moveToBody(host as unknown as WarBackdrop);
}

/** Holds or releases the container and restarts spotlight tracking. */
function syncTracking(host: BackdropHost, changed: PropertyValues): void {
  const active = host.visible;
  if (active) applyHoldContainer(host);
  else applyReleaseContainer(host);
  if (
    changed.has('spotlight') ||
    changed.has('spotlightPadding') ||
    changed.has('spotlightShape') ||
    changed.has('spotlightRadius') ||
    changed.has('phase')
  ) {
    if (active && host.spotlight) applyTracking(host);
    else updateTracking(host);
  }
}

/** Executes updated for WarBackdrop. */
export function updated(host: BackdropHost, changed: PropertyValues): void {
  syncStateAttributes(host);
  syncLocaleTheme(host);
  syncPortalRoute(host, changed);
  syncTracking(host, changed);
}
