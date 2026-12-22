import { loadFeature } from '../../base/features.js';
import type * as Menus from './features/menus.js';
import type { WarMenuBarItem, WarMenuBarCommand } from './menu-bar-types.js';
import { shortcutLabel } from '../dropdown/dropdown-model.js';
import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseGestures } from './menu-bar-base-gestures.js';

/** Item model, commands and execution of the menu bar. */
export abstract class MenuBarBaseCommands extends MenuBarBaseGestures {
  /**
   * A readable nested list of the items, for servers and pages without scripts.
   * @exception sync-public-contract: returns the markup to the caller of staticFallback().
   */
  staticFallback(): string {
    const host = getMenuBarHost(this);
    const escape = (text: string) =>
      text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    const list = (items: readonly WarMenuBarItem[]): string =>
      `<ul>${items
        .filter((item) => item.type !== 'separator' && item.label)
        .map((item) => {
          const label = escape(item.label);
          const body = item.href
            ? `<a href="${escape(item.href)}">${label}</a>`
            : label;
          return `<li>${body}${item.children?.length ? list(item.children) : ''}</li>`;
        })
        .join('')}</ul>`;
    return `<nav aria-label="${escape(host.label || 'Menu')}">${list(this.permitted())}</nav>`;
  }


  /** Creates a top-level menu now (lazy menus are created on first use). */
  async arm(id: string, open = false): Promise<void> {
    const menus = await loadFeature<typeof Menus>(this, 'menus');
    await menus?.arm(getMenuBarHost(this), id, open);
  }


  /** Items the current roles may see. @exception default-path */
  private permitted(
    items: readonly WarMenuBarItem[] = getMenuBarHost(this).items ?? [],
  ): WarMenuBarItem[] {
    const host = getMenuBarHost(this);
    return items
      .filter(
        (item) =>
          !!item?.id &&
          !item.hidden &&
          (!item.roles?.length ||
            item.roles.some((role) => host.roles?.includes(role))),
      )
      .map((item) => this.decorate(item));
  }


  /** @exception sync-public-contract: run by permitted() inside getState(), toCommands() and execute(). */
  private decorate(item: WarMenuBarItem): WarMenuBarItem {
    const host = getMenuBarHost(this);
    const shortcut = host.customShortcuts?.[item.id] ?? item.shortcut;
    const badge =
      item.badge && /^\d+$/.test(item.badge)
        ? this.format.number(Number(item.badge))
        : item.badge;
    const children = item.children && this.permitted(item.children);
    return Object.assign(item, {
      ...(shortcut ? { shortcut } : {}),
      ...(badge ? { badge } : {}),
      ...(children && children.length !== item.children!.length
        ? { children }
        : {}),
    });
  }


  /** @exception sync-public-contract: run by toCommands(), describe(), diagnostics() and execute(). */
  private walk(
    items: readonly WarMenuBarItem[] = this.permitted(),
    trail: string[] = [],
  ): { item: WarMenuBarItem; trail: string[] }[] {
    return items.flatMap((item) => [
      { item, trail },
      ...(item.children
        ? this.walk(item.children, [...trail, item.label])
        : []),
    ]);
  }


  /**
   * Every runnable item as a flat list, ready for a command palette.
   * @exception sync-public-contract: returns the commands to the caller of toCommands().
   */
  toCommands(): WarMenuBarCommand[] {
    const host = getMenuBarHost(this);
    return this.walk()
      .filter(
        ({ item }) =>
          !item.children && item.type !== 'separator' && item.type !== 'label',
      )
      .map(({ item, trail }) => ({
        id: item.id,
        label: item.label,
        path: [...trail, item.label].join(' › '),
        shortcut: item.shortcut ? shortcutLabel(item.shortcut, host.mac) : '',
        disabled: !!item.disabled || host.disabled,
      }));
  }


  /**
   * Runs the item with this id, as if it was chosen.
   * @exception sync-public-contract: returns whether the item ran and fires war-command before returning.
   */
  execute(id: string): boolean {
    const host = getMenuBarHost(this);
    const found = this.walk().find(({ item }) => item.id === id)?.item;
    if (!found || found.disabled || host.disabled) return false;
    if (found.type === 'checkbox') found.checked = !found.checked;
    void found.action?.(undefined);
    this.completed(found);
    return true;
  }


  /** @exception sync-public-contract: run by execute(), which fires war-command and counts before returning. */
  private completed(item: WarMenuBarItem): void {
    const host = getMenuBarHost(this);
    host.counts[item.id] = (host.counts[item.id] ?? 0) + 1;
    host.persist();
    host.fire('command', { id: item.id });
    this.requestUpdate();
  }
}
