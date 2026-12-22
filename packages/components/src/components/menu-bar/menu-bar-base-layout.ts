import type { WarMenuBarItem } from './menu-bar-types.js';
import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseApi } from './menu-bar-base-api.js';

/** Current item, overflow split and measuring of the menu bar. */
export abstract class MenuBarBaseLayout extends MenuBarBaseApi {
  /** @exception sync-public-contract: run by getState(), which returns the current item. */
  private isCurrent(item: WarMenuBarItem): boolean {
    const host = getMenuBarHost(this);
    if (!host.currentHref) return false;
    if (item.href)
      return host.matchMode === 'exact'
        ? item.href === host.currentHref
        : host.currentHref === item.href ||
            host.currentHref.startsWith(`${item.href}/`);
    return !!item.children?.some((child) => this.isCurrent(child));
  }


  /** Splits the permitted items into shown and overflow items. @exception sync-public-contract: run by getState(), which returns both lists. */
  private split(): { shown: WarMenuBarItem[]; rest: WarMenuBarItem[] } {
    const host = getMenuBarHost(this);
    const all = host.permitted();
    const fit = host.maxVisible
      ? host.maxVisible
      : all.length - host.hiddenCount;
    if (fit >= all.length) return { shown: all, rest: [] };
    const keep = new Set(
      [...all]
        .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
        .slice(0, Math.max(0, fit)),
    );
    return {
      shown: all.filter((item) => keep.has(item)),
      rest: all.filter((item) => !keep.has(item)),
    };
  }


  /** Measures the available width to decide how many items fit. @exception default-path */
  private measure(): void {
    const host = getMenuBarHost(this);
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    const width = this.getBoundingClientRect().width;
    host.low = host.bottomBelow > 0 && view.innerWidth < host.bottomBelow;
    host.narrow =
      (host.breakpoint > 0 && view.innerWidth < host.breakpoint) ||
      (host.containerBreakpoint > 0 &&
        width > 0 &&
        width < host.containerBreakpoint);
    if (!host.overflow || host.orientation === 'vertical' || !width) {
      host.hiddenCount = 0;
      return;
    }
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-top]',
    )) {
      const own = node.getBoundingClientRect().width;
      if (own) host.widths.set(node.dataset.top!, own);
    }
    const menus = this.renderRoot.querySelector<HTMLElement>('[part="menus"]');
    const room = menus?.getBoundingClientRect().width ?? width;
    const all = host.permitted();
    const sizes = all.map((item) => (host.widths.get(item.id) ?? 80) + 4);
    // One gap fewer than items; the extra pixel absorbs rounding.
    let total = sizes.reduce((sum, size) => sum + size, -5);
    let hidden = 0;
    if (total > room) total += 80;
    while (total > room && hidden < all.length - 1) {
      total -= sizes[all.length - 1 - hidden]!;
      hidden++;
    }
    host.hiddenCount = hidden;
  }
}
