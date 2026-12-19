import { type WarMegaMenuItem, megaInTriangle, type WarMegaMenuLink } from './mega-menu-model.js';
import { getMegaMenuHost } from './mega-menu-host.js';
import { WarMegaMenuBaseActions } from './mega-menu-base-actions.js';

/** Outside, scroll, focus and pointer handlers of the mega menu. */
export abstract class WarMegaMenuBasePointer extends WarMegaMenuBaseActions {
  // ---------------------------------------------------------- events

  private readonly onOutside = (event: PointerEvent): void => {
    const host = getMegaMenuHost(this);
    if (!host.opened && !host.mobileOpen) return;
    if (event.composedPath().includes(this)) return;
    this.closePanel('outside');
    if (host.mobileOpen && this.mobileMode === 'drawer') {
      host.mobileOpen = false;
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
  private readonly onRoute = (): void => {
    const host = getMegaMenuHost(this);
    this.closePanel('route');
    host.mobileOpen = false;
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
  private enter(item: WarMegaMenuItem, event: PointerEvent): void {
    const host = getMegaMenuHost(this);
    if (host.collapsedNow || event.pointerType === 'touch') return;
    if (!host.hasPanel(item) || this.effectiveTrigger(item) === 'click') return;
    clearTimeout(host.timer);
    host.leavePoint = null;
    host.timer = setTimeout(() => this.open(item.id, 'hover'), host.openDelay);
  }
  private leave(event: PointerEvent, from: 'item' | 'panel'): void {
    const host = getMegaMenuHost(this);
    if (host.collapsedNow || event.pointerType === 'touch' || !host.opened)
      return;
    const item = this.model.find((i) => i.id === host.opened);
    if (!item || this.effectiveTrigger(item) === 'click') {
      clearTimeout(host.timer);
      return;
    }
    clearTimeout(host.timer);
    host.leavePoint = { x: event.clientX, y: event.clientY };
    const attempt = (n: number) => {
      const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
      if (
        host.safeTriangle &&
        panel &&
        host.leavePoint &&
        n < 6 &&
        from === 'item'
      ) {
        const r = panel.getBoundingClientRect();
        const inside = megaInTriangle(
          host.lastPointer,
          host.leavePoint,
          { x: r.left, y: r.top },
          { x: r.right, y: r.top },
        );
        const overPanel =
          host.lastPointer.x >= r.left &&
          host.lastPointer.x <= r.right &&
          host.lastPointer.y >= r.top &&
          host.lastPointer.y <= r.bottom;
        if (inside || overPanel) {
          host.timer = setTimeout(() => attempt(n + 1), host.closeDelay);
          return;
        }
      }
      this.closePanel('hover');
    };
    host.timer = setTimeout(() => attempt(0), host.closeDelay);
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
  private onLink(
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
      if (this.mobileMode === 'drawer') host.mobileOpen = false;
    }
  }
}
