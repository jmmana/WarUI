/** TREE-A04: the filter menu that opens from a column header. */
import { TreeQueryUiMenu } from '../tree-query-ui-menu.js';
import type { TreeQuery } from '../tree-query.js';
import type { WarTreeGrid } from '../war-tree-grid.js';

const instances = new WeakMap<WarTreeGrid, TreeQueryUiMenu>();

/** Returns the filter menu of a grid, creating it on first use. */
export function get(host: WarTreeGrid, query: TreeQuery): TreeQueryUiMenu {
  let menu = instances.get(host);
  if (!menu) {
    menu = new TreeQueryUiMenu(host, query);
    instances.set(host, menu);
  }
  return menu;
}
