/** Loading, token export and test helpers for WarSidebar. */
import type { WarSidebar, WarSidebarSnapshot } from './war-sidebar.js';
import type { WarSidebarItem } from './war-sidebar.js';

/** Loads and registers WarSidebar on demand, so bundlers can split it out. */
export async function loadSidebar(): Promise<CustomElementConstructor> {
  await import('./war-sidebar.js');
  return customElements.get('war-sidebar') as CustomElementConstructor;
}

const tokenNames = [
  'background',
  'foreground',
  'active-background',
  'active-foreground',
  'border',
  'item-radius',
  'font-family',
] as const;

/** The brand tokens in use on a sidebar, as CSS text without inline styles. */
export function exportSidebarTokens(
  sidebar: Element,
  selector = ':root',
): string {
  const style = sidebar.ownerDocument.defaultView?.getComputedStyle(sidebar);
  const lines = tokenNames.map((name) => {
    const token = `--war-sidebar-${name}`;
    const value = style?.getPropertyValue(token).trim() || 'initial';
    return `  ${token}: ${value};`;
  });
  return `${selector} {\n${lines.join('\n')}\n}\n`;
}

const settle = async (sidebar: WarSidebar): Promise<WarSidebarSnapshot> => {
  await sidebar.updateComplete;
  return sidebar.getState();
};

/** Framework independent helpers, so tests never read internal markup. */
export const warSidebarTestUtils = {
  setData(sidebar: WarSidebar, items: readonly WarSidebarItem[]) {
    sidebar.items = items;
    return settle(sidebar);
  },
  toggle(sidebar: WarSidebar) {
    sidebar.toggle();
    return settle(sidebar);
  },
  expand(sidebar: WarSidebar, id: string, expanded = true) {
    sidebar.expandItem(id, expanded);
    return settle(sidebar);
  },
  activate(sidebar: WarSidebar, id: string) {
    sidebar.setActive(id);
    return settle(sidebar);
  },
  state: settle,
};
