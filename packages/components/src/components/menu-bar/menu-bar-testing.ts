import type { WarMenuBar, WarMenuBarItem } from './war-menu-bar.js';

/** Test helpers that use roles and visible names only; they run in any in-page runner and headless browsers. */
export const menuBarTestUtils = {
  async setData(
    bar: WarMenuBar,
    items: readonly WarMenuBarItem[],
  ): Promise<void> {
    bar.items = items;
    await bar.updateComplete;
  },
  /** Names of the top-level items, in order. */
  topLevel(bar: WarMenuBar): string[] {
    return [
      ...(bar.shadowRoot?.querySelectorAll<HTMLElement>(
        '[role="menubar"] > * [role="menuitem"], [role="menubar"] > [role="menuitem"]',
      ) ?? []),
    ].map((node) => node.textContent?.trim() ?? '');
  },
  /** Opens a top-level menu by its visible name. */
  async interact(
    bar: WarMenuBar,
    action: 'open' | 'close' | 'choose',
    name = '',
  ): Promise<boolean> {
    if (action === 'close') {
      await bar.close();
      return true;
    }
    if (action === 'open') {
      const item = bar.items?.find((i) => i.label === name);
      return item ? bar.openMenu(item.id) : false;
    }
    const menu = bar.shadowRoot?.querySelector(
      'war-context-menu[open], war-context-menu',
    );
    const found = [
      ...(bar.shadowRoot?.querySelectorAll('war-context-menu') ?? []),
    ].flatMap((m) =>
      [
        ...(m.shadowRoot?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ??
          []),
      ].filter((node) => node.textContent?.trim() === name),
    )[0];
    void menu;
    if (!found) return false;
    found.click();
    await bar.updateComplete;
    return true;
  },
  state: (bar: WarMenuBar) => bar.getState(),
};
