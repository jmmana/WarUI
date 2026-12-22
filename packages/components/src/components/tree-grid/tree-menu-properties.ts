import type { PropertyDeclarations } from 'lit';

/** Reactive properties of the context and column menus. */
export const TREE_MENU_PROPERTIES: PropertyDeclarations = {
  contextMenu: { attribute: 'context-menu' },
  getContextMenuItems: { attribute: false },
  onContextMenuOpen: { attribute: false },
  suppressBrowserContextMenu: {
    attribute: 'suppress-browser-context-menu',
    type: Boolean,
  },
  getColumnMenuItems: { attribute: false },
  onColumnMenuOpen: { attribute: false },
};
