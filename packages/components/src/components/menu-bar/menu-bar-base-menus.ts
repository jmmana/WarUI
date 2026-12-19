import type { WarContextMenu } from '../context-menu/war-context-menu.js';
import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseLayout } from './menu-bar-base-layout.js';

/** Opening, closing and stepping through the menus. */
export abstract class MenuBarBaseMenus extends MenuBarBaseLayout {
  private triggers(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[data-top]')];
  }


  private menuOf(id: string): WarContextMenu | null {
    return this.renderRoot.querySelector<WarContextMenu>(
      `war-context-menu[data-menu="${id}"]`,
    );
  }


  /** Moves focus to the bar. */
  override focus(): void {
    const host = getMenuBarHost(this);
    const triggers = this.triggers();
    (
      triggers.find((t) => t.dataset.top === host.focused) ?? triggers[0]
    )?.focus();
  }


  /** Opens the top-level menu with this id. */
  async openMenu(id: string): Promise<boolean> {
    const host = getMenuBarHost(this);
    if (host.lazyMenus && !host.armed.includes(id))
      host.armed = [...host.armed, id];
    await this.updateComplete;
    const menu = this.menuOf(id);
    if (!menu || host.disabled) return false;
    for (const other of this.renderRoot.querySelectorAll<WarContextMenu>(
      'war-context-menu',
    ))
      if (other !== menu && other.open) void other.hide('group');
    return menu.show();
  }


  /** Closes any open menu. */
  async close(): Promise<void> {
    const host = getMenuBarHost(this);
    await this.menuOf(host.opened)?.hide();
  }


  toggle(id: string): Promise<unknown> {
    const host = getMenuBarHost(this);
    return host.opened === id ? this.close() : this.openMenu(id);
  }


  private step(by: number, absolute?: number): void {
    const host = getMenuBarHost(this);
    const triggers = this.triggers();
    if (!triggers.length) return;
    const index = triggers.findIndex((t) => t.dataset.top === host.focused);
    const next =
      triggers[
        absolute ??
          (Math.max(0, index) + by + triggers.length) % triggers.length
      ]!;
    const wasOpen = !!host.opened;
    host.focused = next.dataset.top!;
    if (wasOpen) {
      void this.menuOf(host.opened)?.hide('group');
      if (this.menuOf(host.focused)) {
        void this.openMenu(host.focused);
        return;
      }
    }
    next.focus();
  }
}
