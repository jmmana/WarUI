/** TREE-A13-F11, TREE-A13-F13: the context menu and the column options menu. */
import { TreeMenu } from '../tree-menu.js';
import type { WarTreeGrid } from '../war-tree-grid.js';

export { contextMenuStyles as styles } from '../tree-grid-styles-context-menu.js';

const instances = new WeakMap<WarTreeGrid, TreeMenu>();

/** Returns the menu controller of a grid, creating it on first use. */
export function get(host: WarTreeGrid): TreeMenu {
  let menu = instances.get(host);
  if (!menu) {
    menu = new TreeMenu(host);
    instances.set(host, menu);
  }
  return menu;
}
