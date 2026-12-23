// Anchored and portal placement of WarSpinner. Downloads when `anchor` or `portal` is set.
import { adoptStyles, render } from 'lit';
import type { SpinnerHost } from '../spinner-host.js';
import { computeAnchorPosition, isAnchorVisible } from '../spinner-overlay.js';
import { resolveAnchor } from '../spinner-button-anchor.js';
import { setHostVar } from '../spinner-updated-layout.js';
import { resolvedPlacement } from '../spinner-visibility-requests.js';
import type { WarSpinner } from '../war-spinner.js';

/** Follows the anchor element and describes it with the spinner. */
export function syncAnchorTracking(host: SpinnerHost): void {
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

/** Draws the spinner in a node under `document.body`. */
export function syncPortal(self: SpinnerHost): void {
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

/** Copies the host attributes and variables to the portal node. */
function syncPortalAttributes(self: SpinnerHost): void {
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
