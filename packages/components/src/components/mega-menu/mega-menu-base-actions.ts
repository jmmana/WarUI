import { MEGA_MENU_REGISTRY } from './mega-menu-registry.js';
import { type WarMegaMenuItem, type WarMegaMenuLink, megaSearchLinks } from './mega-menu-model.js';
import { getMegaMenuHost } from './mega-menu-host.js';
import { WarMegaMenuBaseModel } from './mega-menu-base-model.js';

/** Public open, close, pin and item-update actions of the mega menu. */
export abstract class WarMegaMenuBaseActions extends WarMegaMenuBaseModel {
  /**
   * Opens a panel.
   * @exception sync-public-contract `megaApplyExternal` and `megaTestUtils.interact` read the result or the open state at once.
   */
  open(id: string, cause = 'api'): boolean {
    const host = getMegaMenuHost(this);
    const item = this.model.find((i) => i.id === id);
    if (!item || !host.hasPanel(item)) return false;
    if (host.opened === id) return true;
    if (!this.send('before-open', { id, cause }, true)) return false;
    for (const other of MEGA_MENU_REGISTRY) if ((other as unknown) !== this) other.closePanel('other');
    clearTimeout(host.timer);
    host.opened = id;
    host.sub = '';
    this.remember(id);
    const first = this.tabLabel(item);
    if (first && !host.tabs.has(id)) host.tabs.set(id, first);
    if (item.load && !host.loaded.has(id)) void this.fetchPanel(item);
    this.send('menu-open', { id, cause });
    this.speak(
      this.text('megaOpened', {
        name: host.textFor(item.label),
        count: host.linksOf(item).length,
      }),
      'verbose',
    );
    this.requestUpdate();
    return true;
  }
  private tabLabel(item: WarMegaMenuItem): string {
    return item.tabs?.[0]?.id ?? '';
  }
  private async fetchPanel(item: WarMegaMenuItem): Promise<void> {
    const host = getMegaMenuHost(this);
    host.loadState.set(item.id, 'loading');
    this.requestUpdate();
    try {
      const panel = await item.load!();
      host.loaded.set(item.id, panel);
      host.loadState.delete(item.id);
      if (panel.tabs?.[0] && !host.tabs.has(item.id))
        host.tabs.set(item.id, panel.tabs[0].id);
    } catch {
      host.loadState.set(item.id, 'error');
    }
    this.requestUpdate();
  }
  /**
   * Closes the open panel.
   * @exception sync-public-contract `megaApplyExternal`, `megaTestUtils.interact` and other menus call it and expect the panel closed on return.
   */
  closePanel(cause = 'api'): void {
    const host = getMegaMenuHost(this);
    clearTimeout(host.timer);
    const id = host.opened;
    if (!id || (host.pins.has(id) && cause !== 'api' && cause !== 'escape'))
      return;
    host.opened = '';
    host.sub = '';
    host.card = null;
    this.send('menu-close', { id, cause });
    if (cause === 'escape' && this.focusReturn) host.lastTrigger?.focus();
    this.requestUpdate();
  }
  /**
   * Closes every panel and the mobile layer.
   * @exception sync-public-contract Public element method; consumers read `getState()` right after it.
   */
  closeAll(): void {
    const host = getMegaMenuHost(this);
    host.pins.clear();
    this.closePanel('api');
    host.isMobileOpen = false;
    host.drill = '';
    this.requestUpdate();
  }
  /**
   * Opens or closes a panel.
   * @exception sync-public-contract `megaTestUtils.interact` and the More button expect the state changed on return.
   */
  toggle(id: string, cause = 'api'): void {
    const host = getMegaMenuHost(this);
    if (host.opened === id) this.closePanel(cause === 'api' ? 'api' : cause);
    else this.open(id, cause);
  }
  /**
   * Pins a panel open.
   * @exception sync-public-contract Public element method; `getState().pinned` holds the id on return.
   */
  pin(id: string): void {
    const host = getMegaMenuHost(this);
    host.pins.add(id);
    this.open(id);
    this.requestUpdate();
  }
  /**
   * Releases a pinned panel.
   * @exception sync-public-contract Public element method; `getState().pinned` drops the id on return.
   */
  unpin(id: string): void {
    const host = getMegaMenuHost(this);
    host.pins.delete(id);
    this.requestUpdate();
  }
  /**
   * Replaces the items.
   * @exception sync-public-contract `megaTestUtils.setData` calls it; `items` and `version` change on return.
   */
  setItems(items: WarMegaMenuItem[], version = getMegaMenuHost(this).version + 1): void {
    const host = getMegaMenuHost(this);
    const before = this.model.length;
    host.items = items;
    host.version = version;
    this.send('menu-update', { version, before, after: items.length });
    this.speak(this.text('megaUpdated'), 'minimal');
  }
  /**
   * Sets the search text.
   * @exception sync-public-contract The search box input handler and consumers use the returned links.
   */
  setSearch(query: string): WarMegaMenuLink[] {
    const host = getMegaMenuHost(this);
    host.query = query;
    this.send('search', { query });
    this.requestUpdate();
    return megaSearchLinks(this.model, query, this.language).map((r) => r.link);
  }
  /**
   * Changes the badge of one item.
   * @exception sync-public-contract Public element method; `items` holds the badge on return.
   */
  updateBadge(id: string, badge: string | number | undefined): void {
    const host = getMegaMenuHost(this);
    const item = host.items.find((i) => i.id === id);
    if (!item) return;
    host.items = host.items.map((i) => (i.id === id ? { ...i, badge } : i));
    this.speak(
      this.text('megaBadge', {
        name: host.textFor(item.label),
        badge: String(badge ?? 0),
      }),
    );
  }
  /**
   * Returns the latest used links.
   * @exception sync-public-contract Public element method with a synchronous return value.
   */
  recentLinks(limit = 5): { id: string; label: string; href: string }[] {
    const host = getMegaMenuHost(this);
    return host.usage.recent.slice(0, limit);
  }
}
