import { nothing,render } from 'lit';
import type { SpinnerHost } from './spinner-host.js';
import { warSpinnerService } from './spinner-service.js';
import { featureModule, loadFeature } from '../../base/features.js';
import type * as Placement from './features/placement.js';

/** Tracks the anchor, or drops the tracking when there is none. */
export function syncAnchor(host: SpinnerHost): void {
  if (!host.hasAnchor || !host.isConnected) releaseAnchor(host);
  else featureModule<typeof Placement>(host, 'placement')?.syncAnchorTracking(host);
}

/** Draws into the portal, or removes it when `portal` is off. */
export function syncPortalPlacement(host: SpinnerHost): void {
  if (!host.portal || !host.isConnected) return teardownPortal(host);
  const placement = featureModule<typeof Placement>(host, 'placement');
  if (placement) return placement.syncPortal(host);
  void loadFeature(host, 'placement').then((module) => {
    // Without the code the spinner is drawn in place instead of nowhere.
    if (!module && !host.hasPortalFailed) {
      host.hasPortalFailed = true;
      host.requestUpdate();
    }
  });
}

/** Executes releaseAnchor for WarSpinner. */
export function releaseAnchor(host: SpinnerHost): void {
  host.anchorCleanup?.();
  host.anchorCleanup = undefined;
  host.anchorObserver?.disconnect();
  host.anchorObserver = undefined;
  host.setAnchorAssociation(undefined);
}

/** Computes viewRoot for WarSpinner. */
export function viewRoot(host: SpinnerHost): ShadowRoot {
  return host.portal && host.portalRoot
    ? host.portalRoot
    : (host.shadowRoot ?? (host.renderRoot as ShadowRoot));
}

/** Executes teardownPortal for WarSpinner. */
export function teardownPortal(host: SpinnerHost): void {
  if (host.portalRoot) render(nothing, host.portalRoot, { host: host });
  host.portalHost?.remove();
  host.portalHost = undefined;
  host.portalRoot = undefined;
}

/** Executes syncService for WarSpinner. */
export function syncService(host: SpinnerHost): void {
  const name = host.isConnected && host.name ? host.name : undefined;
  if (name === host.registeredName) return;
  host.unregister?.();
  host.unregister = undefined;
  host.registeredName = name;
  if (name) host.unregister = warSpinnerService.register(name, host);
}

/** Executes syncActive for WarSpinner. */
export function syncActive(host: SpinnerHost): void {
  const active = host.presented;
  if (active === host.reported) return;
  const first = host.reported === undefined;
  host.reported = active;
  const reason = host.nextReason ?? (first ? 'mount' : 'property');
  host.nextReason = undefined;
  const now = Date.now();
  host.firedSteps.clear();
  host.timeoutFired = false;
  if (active) {
    host.activeSince ??= now;
    host.emit('show', { reason, elapsed: now - host.activeSince });
  } else {
    const elapsed = host.activeSince === undefined ? 0 : now - host.activeSince;
    host.activeSince = undefined;
    if (!first) host.emit('hide', { reason, elapsed });
  }
}
