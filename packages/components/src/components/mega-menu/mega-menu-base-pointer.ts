import { type WarMegaMenuItem, type WarMegaMenuLink } from './mega-menu-model.js';
import { getMegaMenuHost } from './mega-menu-host.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as PanelFeature from './features/panel.js';
import { WarMegaMenuBaseActions } from './mega-menu-base-actions.js';

/** Outside, scroll, focus and pointer handlers of the mega menu. */
export abstract class WarMegaMenuBasePointer extends WarMegaMenuBaseActions {
  // ---------------------------------------------------------- events

  /** Closes the open panel or mobile menu on a press outside. */
  private readonly handleOutside = (event: PointerEvent): void => {
    const host = getMegaMenuHost(this);
    if (!host.opened && !host.isMobileOpen) return;
    if (event.composedPath().includes(this)) return;
    this.closePanel('outside');
    if (host.isMobileOpen && this.mobileMode === 'drawer') {
      host.isMobileOpen = false;
      this.requestUpdate();
    }
  };
  private readonly onScroll = (): void => {
    const host = getMegaMenuHost(this);
    const y = globalThis.scrollY ?? 0;
    if (host.closeOnScroll && host.opened) this.closePanel('scroll');
    if (this.sticky === 'hide-on-scroll') {
      if (y > host.lastScroll + 8 && y > 40 && !host.opened)
        this.setAttribute('data-hidden', '');
      else if (y < host.lastScroll - 8 || y <= 40)
        this.removeAttribute('data-hidden');
    }
    host.lastScroll = y;
  };
  private readonly handleRoute = (): void => {
    const host = getMegaMenuHost(this);
    this.closePanel('route');
    host.isMobileOpen = false;
    this.requestUpdate();
  };
  private readonly onFocusOut = (event: FocusEvent): void => {
    const host = getMegaMenuHost(this);
    const next = event.relatedTarget as Node | null;
    if (next && this.contains(next)) return;
    if (next && this.shadowRoot?.contains(next)) return;
    if (host.opened && !host.pins.has(host.opened) && next)
      this.closePanel('blur');
  };
  private readonly onMove = (event: PointerEvent): void => {
    const host = getMegaMenuHost(this);
    host.lastPointer = { x: event.clientX, y: event.clientY };
  };
  private effectiveTrigger(item: WarMegaMenuItem): 'hover' | 'click' | 'both' {
    const host = getMegaMenuHost(this);
    return item.trigger ?? host.trigger;
  }
  private handlePointerEnter(item: WarMegaMenuItem, event: PointerEvent): void {
    handleFeatureCall<typeof PanelFeature>(this, 'panel', (panel) =>
      panel.handlePointerEnter(getMegaMenuHost(this), item, event),
    );
  }
  private handlePointerLeave(event: PointerEvent, from: 'item' | 'panel'): void {
    handleFeatureCall<typeof PanelFeature>(this, 'panel', (panel) =>
      panel.handlePointerLeave(getMegaMenuHost(this), event, from),
    );
  }
  private activate(item: WarMegaMenuItem, event: Event): void {
    const host = getMegaMenuHost(this);
    host.lastTrigger = event.currentTarget as HTMLElement;
    const index = this.model.indexOf(item);
    if (index >= 0) host.active = index;
    if (host.collapsedNow) return;
    if (this.effectiveTrigger(item) === 'hover' && host.opened === item.id)
      return;
    this.toggle(item.id, 'click');
  }
  private handleLinkClick(
    link: WarMegaMenuLink,
    item: WarMegaMenuItem,
    event: Event,
  ): void {
    const host = getMegaMenuHost(this);
    const href = link.href ?? '';
    const id = link.id ?? host.textFor(link.label);
    if (!this.send('navigate', { id, href, item: item.id }, true))
      event.preventDefault();
    this.send('link-click', {
      id,
      href,
      label: host.textFor(link.label),
      item: item.id,
    });
    if (this.trackUsage) {
      const counts = {
        ...host.usage.counts,
        [item.id]: (host.usage.counts[item.id] ?? 0) + 1,
      };
      const recent = [
        { id, label: host.textFor(link.label), href },
        ...host.usage.recent.filter((r) => r.id !== id),
      ].slice(0, 8);
      host.usage = { counts, recent };
      this.store(host.usage, ':usage');
    }
    this.count('link');
    if (!host.pins.has(item.id)) {
      this.closePanel('route');
      if (this.mobileMode === 'drawer') host.isMobileOpen = false;
    }
  }
}
