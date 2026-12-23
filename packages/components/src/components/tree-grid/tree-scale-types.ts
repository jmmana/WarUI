import { type TreeNode, TreeModel } from './tree-model.js';
import type { WarTreeGrid } from './war-tree-grid.js';

export interface TreeViewState {
  version: 1;
  expanded: string[];
  scrollTop: number;
  anchor: { id: string; offset: number } | null;
  focused: string | null;
  page: number;
}

export interface TreeScrollToNodeOptions {
  align?: 'start' | 'center' | 'end' | 'nearest';
  expandAncestors?: boolean;
  focus?: boolean;
  highlight?: boolean;
  behavior?: 'instant' | 'smooth';
}


export interface TreeScaleProps {
  rowVirtualization?: boolean;
  rowBuffer?: number;
  columnVirtualization?: boolean;
  columnBuffer?: number;
  flattenStrategy?: 'incremental' | 'full';
  getNodeId?: (row: unknown, parent: TreeNode | undefined) => unknown;
  asyncTransactionWaitMs?: number | 'frame';
  batchExpandChunkSize?: number;
  autoRowHeight?: boolean;
  restoreStrategy?: 'anchor' | 'pixel';
  typeAheadSearch?: boolean;
  pageKeyRows?: number;
  paginationMode?: 'roots' | 'flat';
  showAncestorContext?: boolean;
  ancestorContextRowRenderer?: (
    node: TreeNode,
    level: number,
  ) => import('lit').TemplateResult;
  stickyAncestors?: boolean;
  maxStickyLevels?: number;
  scrollAnchoring?: boolean;
  fastScrollThreshold?: number;
  cellRendererPlaceholder?: (context: {
    column: unknown;
    row: unknown;
  }) => import('lit').TemplateResult | string;
  suppressCellRenderDuringFastScroll?: boolean;
}


export const UNVIRTUALIZED_CAP = 5000;


/** Moves to the page that contains the root of a node. */
export function applyPageForNode(grid: WarTreeGrid, node: TreeNode, model: TreeModel) {
  if (grid.pagination) {
    let root: TreeNode = node;
    while (root.parent) root = root.parent;
    const at = model.roots.indexOf(root);
    const size = grid.pageSize ?? 25;
    if (at >= 0 && Math.floor(at / size) !== (grid.page ?? 0)) {
      grid.goToPage(Math.floor(at / size));
    }
  }
}
