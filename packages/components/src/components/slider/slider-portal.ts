import { nothing, render } from 'lit';
import type { SliderHost } from './slider-host.js';

/** Executes resolvePortalContainer for the slider. */
export function resolvePortalContainer(host: SliderHost): HTMLElement | null {
  if (!host.container) return null;
  if (typeof host.container === 'string') {
    const sel = host.container.trim();
    if (!sel) return null;
    const root = host.getRootNode();
    if (root instanceof ShadowRoot || root instanceof Document) {
      const scoped = root.querySelector<HTMLElement>(sel);
      if (scoped) return scoped;
    }
    return host.ownerDocument?.querySelector<HTMLElement>(sel) ?? null;
  }
  if (typeof (host.container).appendChild === 'function') {
    return host.container;
  }
  return null;
}

/** Executes syncPortal for the slider. */
export function syncPortal(host: SliderHost): void {
  const target =
    host.floating && host.popoverOpen ? resolvePortalContainer(host) : null;
  if (!target || !host.isConnected) {
    closePortal(host);
    return;
  }
  const doc = host.ownerDocument;
  if (!doc) return;
  if (!host.portalHostEl || !host.portalShadowRoot) {
    const portalHost = doc.createElement('div');
    portalHost.setAttribute('data-war-slider-portal', '');
    const shadow = portalHost.attachShadow({ mode: 'open' });
    const styleEl = doc.createElement('style');
    styleEl.setAttribute('data-war-slider-portal-styles', '');
    styleEl.textContent = ((host.constructor as unknown as { getPortalCssText(): string }).getPortalCssText());
    shadow.appendChild(styleEl);
    host.portalHostEl = portalHost;
    host.portalShadowRoot = shadow;
  }
  if (host.portalTargetContainer !== target || !host.portalHostEl.isConnected) {
    target.appendChild(host.portalHostEl);
    host.portalTargetContainer = target;
  }
  host.portalCleanupTheme?.();
  host.portalCleanupTheme = host.inheritThemeTo(host.portalHostEl);
  host.portalHostEl.setAttribute('dir', host.resolvedDirection);
  const prefix = host.tagPrefix?.trim();
  if (prefix) {
    host.portalHostEl.setAttribute('data-tag-prefix', prefix);
  } else {
    host.portalHostEl.removeAttribute('data-tag-prefix');
  }
  render(host.lastPortalPopoverTemplate, host.portalShadowRoot, { host: host });
}

/** Executes cleanupPortal for the slider. */
export function closePortal(host: SliderHost): void {
  if (host.portalShadowRoot) {
    render(nothing, host.portalShadowRoot, { host: host });
  }
  host.portalCleanupTheme?.();
  host.portalCleanupTheme = null;
  if (host.portalHostEl) {
    host.portalHostEl.remove();
  }
  host.portalHostEl = null;
  host.portalShadowRoot = null;
  host.portalTargetContainer = null;
  host.lastPortalPopoverTemplate = nothing;
}
