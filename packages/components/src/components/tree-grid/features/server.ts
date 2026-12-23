/** TREE-A09: paged roots and children, infinite blocks and worker tasks. */
import { TreeServer } from '../tree-server.js';
import type { WarTreeGrid } from '../war-tree-grid.js';

/** Creates the full server data controller of a grid. */
export function createServerController(host: WarTreeGrid): TreeServer {
  return new TreeServer(host);
}
