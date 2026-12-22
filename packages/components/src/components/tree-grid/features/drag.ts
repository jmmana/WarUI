/** TREE-A07: dragging rows by pointer, keyboard and from outside the grid. */
import { TreeDnd } from '../tree-dnd.js';
import type { WarTreeGrid } from '../war-tree-grid.js';

/** Creates the full drag and drop controller of a grid. */
export function createDragController(host: WarTreeGrid): TreeDnd {
  return new TreeDnd(host);
}
