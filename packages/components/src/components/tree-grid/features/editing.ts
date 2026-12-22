/** TREE-A06: the cell and row editors, their keyboard and pointer handling. */
import { TreeEditingUi } from '../tree-editing-ui.js';
import type { WarTreeGrid } from '../war-tree-grid.js';

const instances = new WeakMap<WarTreeGrid, TreeEditingUi>();

/** Returns the editing UI of a grid, creating it on first use. */
export function get(host: WarTreeGrid): TreeEditingUi {
  let ui = instances.get(host);
  if (!ui) {
    ui = new TreeEditingUi(host, host.edit);
    instances.set(host, ui);
  }
  return ui;
}
