import { megaTypeAhead, type WarMegaMenuItem } from './mega-menu-model.js';
import { getMegaMenuHost } from './mega-menu-host.js';
import { WarMegaMenuBasePointer } from './mega-menu-base-pointer.js';

/** Keyboard navigation and type-ahead of the mega menu. */
export abstract class WarMegaMenuBaseKeyboard extends WarMegaMenuBasePointer {
  // --------------------------------------------------------- keyboard

  private bar(): HTMLElement[] {
    return Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('.items > li > .item'),
    );
  }
  private panelLinks(): HTMLElement[] {
    return Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>(
        '.panel .link:not([aria-disabled="true"]), .panel .tab',
      ),
    );
  }
  private readonly onKey = (event: KeyboardEvent): void => {
    const target = event.composedPath()[0] as HTMLElement;
    if (event.key === 'Escape') {
      this.handleEscapeKey(event);
      return;
    }
    if (target instanceof HTMLInputElement) return;
    if (target.closest?.('.panel') != null) {
      this.handlePanelKey(event, target);
      return;
    }
    if (target.closest?.('.drawer') != null) return;
    this.handleBarKey(event, target);
  };
  private closeSubmenu(): void {
    const host = getMegaMenuHost(this);
    const parent = host.sub;
    host.sub = '';
    this.requestUpdate();
    void this.updateComplete.then(() =>
      this.renderRoot
        .querySelector<HTMLElement>(`[data-sub="${parent}"]`)
        ?.focus(),
    );
  }
  private handleEscapeKey(event: KeyboardEvent): void {
    const host = getMegaMenuHost(this);
    if (host.sub) {
      event.preventDefault();
      this.closeSubmenu();
      return;
    }
    if (host.opened) {
      event.preventDefault();
      this.closePanel('escape');
    } else if (host.mobileOpen) {
      host.mobileOpen = false;
      host.drill = '';
      this.requestUpdate();
      this.renderRoot.querySelector<HTMLElement>('.burger')?.focus();
    }
  }
  private handlePanelKey(event: KeyboardEvent, target: HTMLElement): void {
    const links = this.panelLinks();
    const at = links.indexOf(target);
    const key = event.key;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      links[
        (at + (key === 'ArrowDown' ? 1 : -1) + links.length) % links.length
      ]?.focus();
    } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
      this.handlePanelSideKey(event, target, links);
    } else if (key === 'Home' || key === 'End') {
      event.preventDefault();
      (key === 'Home' ? links[0] : links[links.length - 1])?.focus();
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey) {
      this.typeahead(key, links);
    }
  }
  private handlePanelSideKey(
    event: KeyboardEvent,
    target: HTMLElement,
    links: HTMLElement[],
  ): void {
    const host = getMegaMenuHost(this);
    const forward = (event.key === 'ArrowRight') !== (this.direction === 'rtl');
    const subId = target.dataset.sub;
    if (forward && subId) {
      event.preventDefault();
      host.sub = subId;
      this.requestUpdate();
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLElement>('.sub .link')?.focus(),
      );
    } else if (!forward && host.sub) {
      event.preventDefault();
      this.closeSubmenu();
    } else if (this.panelNeighbour(target, links, forward)) {
      event.preventDefault();
    }
  }
  private handleBarKey(event: KeyboardEvent, target: HTMLElement): void {
    const host = getMegaMenuHost(this);
    const items = this.bar();
    const at = items.indexOf(target);
    if (at < 0) return;
    const vertical = this.orientation === 'vertical';
    const rtl = this.direction === 'rtl';
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const model = this.model;
    if (event.key === next || event.key === prev) {
      event.preventDefault();
      const step = event.key === next ? 1 : -1;
      const to = items[(at + step + items.length) % items.length]!;
      this.focusItem(to, items);
      if (host.pattern === 'menu' && host.opened) {
        const id = to.dataset.id;
        if (id && model.find((i) => i.id === id && host.hasPanel(i)))
          this.open(id, 'keyboard');
      }
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      this.focusItem(
        event.key === 'Home' ? items[0]! : items[items.length - 1]!,
        items,
      );
    } else if (event.key === 'ArrowDown' && !vertical && target.dataset.id) {
      this.openBarPanel(event, target, model);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
      this.typeahead(event.key, items);
    }
  }
  private openBarPanel(
    event: KeyboardEvent,
    target: HTMLElement,
    model: WarMegaMenuItem[],
  ): void {
    const host = getMegaMenuHost(this);
    const shown =
      host.visibleCount < 0 ? model : model.slice(0, host.visibleCount);
    const item =
      shown.find((i) => i.id === target.dataset.id) ??
      model.find((i) => i.id === target.dataset.id);
    if (item && host.hasPanel(item)) {
      event.preventDefault();
      host.lastTrigger = target;
      this.open(item.id, 'keyboard');
      void this.updateComplete.then(() => this.panelLinks()[0]?.focus());
    }
  }
  private panelNeighbour(
    from: HTMLElement,
    links: HTMLElement[],
    forward: boolean,
  ): boolean {
    const r = from.getBoundingClientRect();
    let best: HTMLElement | undefined;
    let score = Infinity;
    for (const link of links) {
      if (link === from) continue;
      const b = link.getBoundingClientRect();
      const dx = b.left + b.width / 2 - (r.left + r.width / 2);
      const along = forward ? dx : -dx;
      if (along <= 4) continue;
      const value = along + Math.abs(b.top - r.top) * 3;
      if (value < score) {
        score = value;
        best = link;
      }
    }
    best?.focus();
    return Boolean(best);
  }
  private focusItem(to: HTMLElement, items: HTMLElement[]): void {
    const host = getMegaMenuHost(this);
    if (this.roving) for (const i of items) i.tabIndex = i === to ? 0 : -1;
    host.active = items.indexOf(to);
    to.focus();
  }
  private typeahead(key: string, nodes: HTMLElement[]): void {
    const host = getMegaMenuHost(this);
    const now = Date.now();
    host.typed = now - host.typedAt > 600 ? key : host.typed + key;
    host.typedAt = now;
    const labels = nodes.map((n) => n.textContent?.trim() ?? '');
    const at = megaTypeAhead(
      labels,
      host.typed,
      Math.max(
        0,
        nodes.indexOf(this.shadowRoot?.activeElement as HTMLElement),
      ) - (host.typed.length > 1 ? 1 : 0),
    );
    if (at >= 0) nodes[at]?.focus();
  }
}
