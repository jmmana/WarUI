import { loadFeature } from '../../base/features.js';
import type * as Menus from './features/menus.js';
import type { WarContextMenu } from '../context-menu/war-context-menu.js';
import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseLayout } from './menu-bar-base-layout.js';

/** Opening and closing the menus; stepping is in the menus feature. */
export abstract class MenuBarBaseMenus extends MenuBarBaseLayout {
  /** @exception sync-public-contract: run by focus(), which focuses before returning. */
  private triggers(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[data-top]')];
  }


  /** @exception sync-public-contract: run by close(), which starts hiding the open menu at once. */
  private menuOf(id: string): WarContextMenu | null {
    return this.renderRoot.querySelector<WarContextMenu>(
      `war-context-menu[data-menu="${id}"]`,
    );
  }


  /**
   * Moves focus to the bar.
   * @exception sync-public-contract: callers read the active element right after focus().
   */
  override focus(): void {
    const host = getMenuBarHost(this);
    const triggers = this.triggers();
    (
      triggers.find((t) => t.dataset.top === host.focused) ?? triggers[0]
    )?.focus();
  }


  /** Opens the top-level menu with this id. */
  async openMenu(id: string): Promise<boolean> {
    const menus = await loadFeature<typeof Menus>(this, 'menus');
    return (await menus?.openMenu(getMenuBarHost(this), id)) ?? false;
  }


  /**
   * Closes any open menu.
   * @exception sync-public-contract: starts hiding the menu that is open when close() is called.
   */
  async close(): Promise<void> {
    const host = getMenuBarHost(this);
    await this.menuOf(host.opened)?.hide();
  }


  /** @exception sync-public-contract: reads which menu is open at the time toggle() is called. */
  toggle(id: string): Promise<unknown> {
    const host = getMenuBarHost(this);
    return host.opened === id ? this.close() : this.openMenu(id);
  }
}
