import { adoptStyles,nothing,render } from 'lit';
import type { SpinnerHost } from './spinner-host.js';
import { computeAnchorPosition,isAnchorVisible } from './spinner-overlay.js';
import { warSpinnerService } from './spinner-service.js';
import type { WarSpinner } from './war-spinner.js';
import { resolveAnchor } from './spinner-button-anchor.js';
import { setHostVar } from './spinner-updated-layout.js';
import { resolvedPlacement } from './spinner-visibility-requests.js';

/** Executes syncAnchorTracking for WarSpinner. */
export function syncAnchorTracking(host: SpinnerHost): void {
  if (!host.hasAnchor || !host.isConnected) {
    releaseAnchor(host);
    return;
  }
  const view = host.ownerDocument.defaultView;
  const anchorEl = resolveAnchor(host);
  const visible = isAnchorVisible(anchorEl, view);
  syncAnchorVisibility(host);
  host.anchorCleanup?.();
  host.anchorCleanup = undefined;
  if (!visible || !anchorEl || !host.presented) {
    host.setAnchorAssociation(undefined);
    return;
  }
  host.setAnchorAssociation(anchorEl);
  if (!view) return;
  syncAnchorPosition(host, anchorEl, view);
}

/** Watches the document so the host updates when the anchor appears or disappears. */
function syncAnchorVisibility(host: SpinnerHost): void {
  if (!host.anchorObserver && typeof MutationObserver === 'function') {
    const root = host.ownerDocument.body ?? host.ownerDocument.documentElement;
    if (root) {
      host.anchorObserver = new MutationObserver(() => {
        const next = isAnchorVisible(
          resolveAnchor(host),
          host.ownerDocument.defaultView,
        );
        if (next !== host.anchorAvailable || (next && resolveAnchor(host) !== host.anchorTarget))
          host.requestUpdate();
      });
      host.anchorObserver.observe(root, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'style', 'class', 'id'],
      });
    }
  }
}

/** Keeps the anchor position vars in sync with scroll, resize and anchor size. */
function syncAnchorPosition(host: SpinnerHost, anchorEl: Element, view: Window): void {
  const updatePosition = (): void => {
    if (!isAnchorVisible(anchorEl, view)) {
      if (host.anchorAvailable) host.requestUpdate();
      return;
    }
    const width =
      host.ownerDocument.documentElement.clientWidth || view.innerWidth;
    const pos = computeAnchorPosition(
      anchorEl.getBoundingClientRect(),
      resolvedPlacement(host),
      host.resolvedDirection === 'rtl',
      width,
    );
    setHostVar(host, '--war-spinner-anchor-top', `${pos.top}px`);
    setHostVar(host, '--war-spinner-anchor-start', `${pos.start}px`);
    setHostVar(host, '--war-spinner-anchor-transform', pos.transform);
  };
  updatePosition();
  view.addEventListener('scroll', updatePosition, { capture: true, passive: true });
  view.addEventListener('resize', updatePosition);
  const observer =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(updatePosition)
      : undefined;
  observer?.observe(anchorEl);
  host.anchorCleanup = () => {
    view.removeEventListener('scroll', updatePosition, { capture: true });
    view.removeEventListener('resize', updatePosition);
    observer?.disconnect();
    for (const name of [
      '--war-spinner-anchor-top',
      '--war-spinner-anchor-start',
      '--war-spinner-anchor-transform',
    ])
      setHostVar(host, name, undefined);
  };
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

/** Executes syncPortal for WarSpinner. */
export function syncPortal(self: SpinnerHost): void {
  if (!self.portal || !self.isConnected) {
    teardownPortal(self);
    return;
  }
  const body = self.ownerDocument.body;
  if (!body) return;
  if (!self.portalHost) {
    const host = self.ownerDocument.createElement('div');
    host.setAttribute('data-war-spinner-portal', '');
    const root = host.attachShadow({ mode: 'open' });
    adoptStyles(root, (self.constructor as typeof WarSpinner).elementStyles);
    body.append(host);
    self.portalHost = host;
    self.portalRoot = root;
  } else if (self.portalHost.parentElement !== body) {
    body.append(self.portalHost);
  }
  syncPortalAttributes(self);
  if (self.portalRoot)
    render(self.portalTemplate, self.portalRoot, { host: self });
}

/** Executes syncPortalAttributes for WarSpinner. */
export function syncPortalAttributes(self: SpinnerHost): void {
  const host = self.portalHost;
  if (!host) return;
  for (const attr of [
    'size',
    'variant',
    'color',
    'theme',
    'data-resolved-theme',
    'data-war-theme',
    'data-layer',
    'data-idle',
    'data-anchored',
    'data-kind',
    'data-keep-motion',
    'data-reduced-motion',
    'inline',
    'gradient',
    'outcome',
    'print-mode',
    'dir',
    'lang',
    'aria-controls',
  ]) {
    const val = self.getAttribute(attr);
    if (val === null) host.removeAttribute(attr);
    else host.setAttribute(attr, val);
  }
  for (const name of self.hostVars) {
    const value = self.style.getPropertyValue(name);
    if (value) host.style.setProperty(name, value);
    else host.style.removeProperty(name);
  }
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
