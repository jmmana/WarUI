import { type WarMegaMenuItem, type WarMegaMenuLink, type WarMegaMenuSection, megaVisibleItems, megaOrderByUse, megaText, type WarMegaMenuPanel } from './mega-menu-model.js';
import type { WarMegaMenuState } from './mega-menu-types.js';
import { getMegaMenuHost } from './mega-menu-host.js';
import { WarMegaMenuBaseState } from './mega-menu-base-state.js';

/** Measuring, markup reading and the item model of the mega menu. */
export abstract class WarMegaMenuBaseModel extends WarMegaMenuBaseState {
  /** Records the real size of an item and keeps the visible items in place. */
  private measure(): void {
    const host = getMegaMenuHost(this);
    host.hostW = this.getBoundingClientRect().width || this.clientWidth;
    const collapsed = this.collapseBelow > 0 && host.hostW < this.collapseBelow;
    if (collapsed !== host.collapsedNow) {
      host.collapsedNow = collapsed;
      if (!collapsed) {
        host.isMobileOpen = false;
        host.drill = '';
      }
      host.closePanel('resize');
    }
    host.visibleCount = -1;
    this.requestUpdate();
  }
  /** Moves top-level items that do not fit into the More menu. */
  private fit(): void {
    const host = getMegaMenuHost(this);
    if (
      this.overflow !== 'more' ||
      host.collapsedNow ||
      this.orientation === 'vertical'
    )
      return;
    const list = this.renderRoot.querySelector<HTMLElement>('.items');
    if (!list || host.visibleCount !== -1) return;
    const nodes = Array.from(
      list.querySelectorAll<HTMLElement>(':scope > li[data-item]'),
    );
    const more = list.querySelector<HTMLElement>(':scope > li[data-more]');
    const room = list.clientWidth;
    if (!room) return;
    let used = 0;
    let count = nodes.length;
    const reserve = (more?.offsetWidth ?? 80) + 8;
    const total = nodes.reduce((sum, n) => sum + n.offsetWidth + 4, 0);
    if (total > room) {
      count = 0;
      used = 0;
      for (const node of nodes) {
        used += node.offsetWidth + 4;
        if (used + reserve > room) break;
        count++;
      }
    }
    host.visibleCount = count;
    this.requestUpdate();
  }
  // ----------------------------------------------------------- data

  /** Builds the menu items from the light DOM markup. */
  private readMarkup(): void {
    const host = getMegaMenuHost(this);
    const out: WarMegaMenuItem[] = [];
    for (const child of Array.from(this.children)) {
      if (!(child instanceof HTMLElement) || child.slot) continue;
      const id = child.dataset.item || child.id || `item-${out.length}`;
      if (child instanceof HTMLAnchorElement && !child.dataset.label) {
        out.push({
          id,
          label: child.textContent?.trim() ?? id,
          href: child.getAttribute('href') ?? undefined,
        });
        continue;
      }
      const groups = Array.from(
        child.querySelectorAll<HTMLElement>('[data-heading]'),
      );
      const read = (scope: ParentNode): WarMegaMenuLink[] =>
        Array.from(scope.querySelectorAll<HTMLAnchorElement>('a')).map(
          (a, i) => ({
            id: a.dataset.id || `${id}-${a.textContent?.trim()}-${i}`,
            label: a.textContent?.trim() ?? '',
            href: a.getAttribute('href') ?? undefined,
            description: a.dataset.description,
            badge: a.dataset.badge,
          }),
        );
      const sections: WarMegaMenuSection[] = groups.length
        ? groups.map((g) => ({ heading: g.dataset.heading, links: read(g) }))
        : [{ links: read(child) }];
      out.push({
        id,
        label: child.dataset.label ?? id,
        sections,
        columns: child.dataset.columns
          ? Number(child.dataset.columns)
          : undefined,
        trigger:
          (child.dataset.trigger as WarMegaMenuItem['trigger']) || undefined,
      });
    }
    const same = JSON.stringify(out) === JSON.stringify(host.markup);
    host.markup = out;
    if (!same) {
      host.visibleCount = -1;
      this.requestUpdate();
    }
  }
  /** The items in use after roles, order and markup. */
  get model(): WarMegaMenuItem[] {
    const host = getMegaMenuHost(this);
    const source = host.items.length ? host.items : host.markup;
    let list = megaVisibleItems(source, this.userRoles);
    if (this.orderBy === 'frequent')
      list = megaOrderByUse(list, host.usage.counts);
    return list;
  }
  private textFor(value: string | Record<string, string> | undefined): string {
    return megaText(value, this.language);
  }
  private panelOf(item: WarMegaMenuItem): WarMegaMenuPanel {
    const host = getMegaMenuHost(this);
    return { ...item, ...host.loaded.get(item.id) };
  }
  private hasPanel(item: WarMegaMenuItem): boolean {
    return Boolean(
      item.sections?.length ||
      item.tabs?.length ||
      item.load ||
      item.featured ||
      item.footer?.length,
    );
  }
  private clockNow(): number {
    return this.now ? this.now() : this.clock ? this.clock() : Date.now();
  }
  private isCurrent(href: string | undefined): boolean {
    if (!href || !this.currentHref) return false;
    return this.matchMode === 'prefix' && href !== '/'
      ? this.currentHref.startsWith(href)
      : this.currentHref === href;
  }
  private linksOf(item: WarMegaMenuItem): WarMegaMenuLink[] {
    const panel = this.panelOf(item);
    const sections = [
      ...(panel.sections ?? []),
      ...(panel.tabs?.flatMap((t) => t.sections) ?? []),
    ];
    const flat = (links: readonly WarMegaMenuLink[]): WarMegaMenuLink[] =>
      links.flatMap((l) => [l, ...(l.children ? flat(l.children) : [])]);
    return flat([...sections.flatMap((s) => s.links), ...(panel.footer ?? [])]);
  }
  private inTrail(item: WarMegaMenuItem): boolean {
    return (
      this.isCurrent(item.href) ||
      this.linksOf(item).some((l) => this.isCurrent(l.href))
    );
  }
  /**
   * Labels from the top item to the current page.
   * @exception sync-public-contract The trail render and consumers use the returned array.
   */
  getTrail(): string[] {
    for (const item of this.model) {
      if (this.isCurrent(item.href)) return [this.textFor(item.label)];
      const link = this.linksOf(item).find((l) => this.isCurrent(l.href));
      if (link) return [this.textFor(item.label), this.textFor(link.label)];
    }
    return [];
  }
  // ---------------------------------------------------------- state

  /**
   * Snapshot of the menu.
   * @exception sync-public-contract `megaTestUtils.state` and consumers use the returned object.
   */
  getState(): WarMegaMenuState {
    const host = getMegaMenuHost(this);
    const model = this.model;
    const count = host.visibleCount < 0 ? model.length : host.visibleCount;
    return {
      open: host.opened,
      tab: host.tabs.get(host.opened) ?? '',
      pinned: [...host.pins],
      collapsed: host.collapsedNow,
      mobileOpen: host.isMobileOpen,
      drill: host.drill,
      visible: model.slice(0, count).map((i) => i.id),
      overflow: model.slice(count).map((i) => i.id),
      version: host.version,
    };
  }
  /**
   * Open panel id, or an empty string.
   * @exception sync-public-contract `megaApplyExternal` reads it synchronously.
   */
  get value(): string {
    const host = getMegaMenuHost(this);
    return host.opened;
  }
}
