import { parseFiniteNumber } from './tooltip-placement.js';
import { resolveTooltipElement } from './tooltip-geometry.js';
import { tooltipSurfaceStyles } from './tooltip-surface.js';
import { tooltipAppearanceStyles } from './tooltip-appearance.js';
import { tooltipThemeStyles } from './tooltip-theme.js';
import { tokens, type Bindings } from './tooltip-position-base-state.js';
import { TooltipPositionStateBase } from './tooltip-position-base-state.js';
import type { WarTooltip } from './war-tooltip.js';


/** Holds the pointer, content sync, surface and avoidance handling of the tooltip position. */
export class TooltipPositionSurfaceBase extends TooltipPositionStateBase {
  pointer(event: PointerEvent, reset = false): void {
    if (reset) this.locked = undefined;
    const goal = (this.goal = { x: event.clientX, y: event.clientY });
    const view = this.host.ownerDocument.defaultView;
    const smoothing = parseFiniteNumber(this.host.cursorSmoothing, 0, 0, 0.95);
    if (!this.bindings?.visible() || !this.cursor || !smoothing || !view) {
      this.cursor = goal;
      if (!this.host.autoUpdate) this.refresh();
      return;
    }
    if (this.frame !== undefined) return;
    const step = () => {
      this.frame = undefined;
      const from = this.cursor,
        to = this.goal;
      if (!from || !to) return;
      const dx = to.x - from.x,
        dy = to.y - from.y,
        done = Math.hypot(dx, dy) < 0.5;
      this.cursor = done
        ? to
        : {
            x: from.x + dx * (1 - smoothing),
            y: from.y + dy * (1 - smoothing),
          };
      if (!this.host.autoUpdate) this.refresh();
      if (!done) this.frame = view.requestAnimationFrame(step);
    };
    this.frame = view.requestAnimationFrame(step);
  }


  clearPointer(): boolean {
    const had = !!this.cursor;
    if (this.frame !== undefined)
      this.host.ownerDocument.defaultView?.cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.cursor = this.goal = undefined;
    this.locked = undefined;
    return had;
  }


  /** Observes content and attribute changes to keep the accessibility snapshot current. */
  syncContent(natural?: HTMLElement): void {
    const portal = this.portal;
    if (!natural) return;
    const { background, color } = this.host.providerDefaults;
    for (const panel of [natural, portal?.panel]) {
      panel?.style.setProperty('--_tip-provider-background', background ?? '');
      panel?.style.setProperty('--_tip-provider-color', color ?? '');
    }
    if (!portal) return;
    const style = this.host.ownerDocument.defaultView?.getComputedStyle(
      this.host,
    );
    for (const token of tokens) {
      const value = style?.getPropertyValue(token).trim() ?? '';
      if (portal.host.style.getPropertyValue(token) !== value)
        portal.host.style.setProperty(token, value);
    }
    // Only write on change: the document-wide theme watcher observes
    // `data-war-theme`, and a same-value write would re-trigger this sync forever.
    const scheme = natural.getAttribute('data-scheme') ?? 'light';
    if (portal.host.getAttribute('data-war-theme') !== scheme)
      portal.host.setAttribute('data-war-theme', scheme);
    syncPortalAttributes(natural, portal);
    syncPortalContent(portal, natural);
  }


  protected hideNative(panel: HTMLElement): void {
    if (this.popover && panel.isConnected) panel.hidePopover?.();
    this.popover = false;
    panel.removeAttribute('popover');
    panel.hidden = true;
  }


  protected surface(bindings: Bindings): HTMLElement {
    const { host } = this,
      { natural } = bindings;
    const mount =
      host.container === 'viewport' || host.container === 'local'
        ? undefined
        : resolveTooltipElement(host, host.container);
    if (this.portal && this.portal.destination !== mount) {
      this.portal.host.remove();
      this.portal = undefined;
    }
    this.createPortalSurface(mount, natural, host, bindings);
    const panel = this.portal?.panel ?? natural;
    panel.hidden = false;
    panel.removeAttribute('aria-hidden');
    if (
      !this.portal &&
      host.container !== 'local' &&
      !this.popover &&
      typeof panel.showPopover === 'function'
    ) {
      try {
        panel.setAttribute('popover', 'manual');
        panel.showPopover();
        this.popover = true;
      } catch {
        panel.removeAttribute('popover');
      }
    } else if (host.container === 'local' && this.popover) {
      panel.hidePopover?.();
      panel.removeAttribute('popover');
      this.popover = false;
    }
    return panel;
  }


  /** Creates the portal that hosts the tooltip panel outside its natural position. */
  private createPortalSurface(mount: HTMLElement | undefined, natural: HTMLElement, host: WarTooltip, bindings: Bindings) {
    if (mount && !this.portal) {
      this.hideNative(natural);
      const doc = host.ownerDocument, holder = doc.createElement('span');
      holder.setAttribute('data-war-tooltip-portal', '');
      holder.style.display = 'contents';
      const root = holder.attachShadow({ mode: 'open' }), style = doc.createElement('style');
      style.textContent =
        tooltipSurfaceStyles.cssText +
        tooltipAppearanceStyles.cssText +
        tooltipThemeStyles.cssText;
      const nonce = host.nonce || host.getAttribute('nonce');
      if (nonce) style.setAttribute('nonce', nonce);
      const panel = doc.createElement('div'), appearance = doc.createElement('div'), body = doc.createElement('span'), arrow = doc.createElement('span');
      panel.setAttribute('role', 'tooltip');
      panel.setAttribute('part', 'tooltip bubble');
      body.setAttribute('data-content', '');
      panel.addEventListener('pointerenter', bindings.enter);
      panel.addEventListener('pointerleave', bindings.leave);
      panel.addEventListener('pointercancel', bindings.leave);
      arrow.setAttribute('part', 'arrow');
      arrow.setAttribute('aria-hidden', 'true');
      panel.append(appearance, body, arrow);
      root.append(style, panel);
      mount.append(holder);
      this.portal = {
        host: holder,
        panel,
        destination: mount,
        body,
        appearance,
      };
      this.syncContent(natural);
    }
  }

  protected avoidElements(): HTMLElement[] {
    const value = this.host.avoid;
    if (typeof value === 'string' && value.trim()) {
      try {
        return [
          ...(
            this.host.getRootNode() as Document | ShadowRoot
          ).querySelectorAll<HTMLElement>(value),
        ];
      } catch {
        return [];
      }
    }
    return Array.isArray(value)
      ? value.filter(
          (node: unknown): node is HTMLElement =>
            node instanceof HTMLElement &&
            node.isConnected &&
            node.ownerDocument === this.host.ownerDocument,
        )
      : [];
  }
}

/** Mirrors the state and part attributes of the natural panel on the portal. */
function syncPortalAttributes(natural: HTMLElement, portal: { host: HTMLElement; panel: HTMLElement; destination: HTMLElement; body: HTMLElement; appearance: HTMLElement; }) {
  for (const name of [
    'data-type',
    'data-size',
    'data-density',
    'data-variant',
    'data-skeleton-enabled',
    'data-skeleton-active',
    'data-scheme',
    'data-unstyled',
  ]) {
    const value = natural.getAttribute(name);
    if (value === null) portal.panel.removeAttribute(name);
    else if (portal.panel.getAttribute(name) !== value)
      portal.panel.setAttribute(name, value);
  }
  for (const name of [
    '--_tip-align',
    '--_tip-opacity',
    '--_tip-blur',
    '--_tip-z-index',
  ])
    portal.panel.style.setProperty(
      name,
      natural.style.getPropertyValue(name)
    );
}

/** Copies the header, content and footer of the natural panel into the portal. */
function syncPortalContent(portal: { host: HTMLElement; panel: HTMLElement; destination: HTMLElement; body: HTMLElement; appearance: HTMLElement; }, natural: HTMLElement) {
  portal.appearance.replaceChildren(
    ...Array.from(
      natural.querySelectorAll<HTMLElement>(
        '[data-header]:not([hidden]), [data-custom-header]:not([hidden]), [data-empty]:not([hidden]), [part=skeleton]:not([hidden]), [data-state]:not([hidden]), [data-error]:not([hidden])'
      )
    ).map((original) => {
      const clone = original.cloneNode(true) as HTMLElement;
      const originals = original.querySelectorAll<HTMLSlotElement>('slot');
      clone.querySelectorAll<HTMLSlotElement>('slot').forEach((slot, i) => {
        const assigned = originals[i]?.assignedNodes({ flatten: true }) ?? [];
        slot.replaceWith(...assigned.map((node) => node.cloneNode(true)));
      });
      return clone;
    })
  );
  const assigned = natural
    .querySelector<HTMLSlotElement>('slot[name=content]')
    ?.assignedNodes({ flatten: true });
  if (assigned?.length)
    portal.body.replaceChildren(
      ...assigned.map((node) => node.cloneNode(true))
    );

  else
    portal.body.textContent =
      natural.querySelector('[data-text]')?.textContent ?? '';
}
