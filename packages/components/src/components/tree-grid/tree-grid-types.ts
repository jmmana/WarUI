import { type TreeRow, type TreeNode, nodeState } from './tree-model.js';
import type { TreeLeaf, TreeColumns } from './tree-columns.js';
import { TreeRows } from './tree-rows.js';
import { TreeSelection } from './tree-selection.js';
import { TreeColumnsUi } from './tree-columns-ui.js';
import { cssomStyle } from '../../base/cssom-style.js';
import { TreeQuery } from './tree-query.js';
import { TreeIntl } from './tree-intl.js';
import { TreeDnd } from './tree-dnd.js';
import { TreeEditingUi } from './tree-editing-ui.js';
import { TreeScale } from './tree-scale.js';
import type { TreeColumnDef } from './tree-columns.js';

/** Observable or async iterable that feeds rows into the grid. */
export interface DataSourceLike {
  subscribe?: (o: unknown) => unknown;
  [Symbol.asyncIterator]?: () => AsyncIterator<unknown>;
}

/** Where a row is drawn outside the normal body flow. */
export type RowRegion = 'top' | 'bottom' | 'context' | 'sticky';

/** Per-row values shared by the row element, its cells and its notice. */
export interface RowCtx {
  row: TreeRow;
  node: TreeNode;
  s: ReturnType<typeof nodeState>;
  leaves: readonly TreeLeaf[];
  widths: Map<string, number>;
  index: number;
  region: RowRegion | undefined;
  rx: TreeRows;
  sel: TreeSelection;
  ui: TreeColumnsUi;
  open: boolean;
  selOn: boolean;
  rr: ReturnType<TreeRows['rowRules']>;
  pinSide: ReturnType<TreeRows['pinnedSide']>;
  ph: boolean;
  fw: boolean;
  levelVars: ReturnType<typeof cssomStyle>;
  heightStyle: Record<string, string>;
  expandable: boolean;
  fstate: ReturnType<TreeQuery['rowState']>;
  checked: boolean;
  label0: string;
  spans: ReturnType<TreeColumnsUi['spanMap']>;
  treeId: string;
  viewRow: unknown;
  tokens: ReturnType<TreeIntl['rowTokens']>;
  dnd: ReturnType<TreeDnd['rowState']>;
  rowEx: ReturnType<TreeEditingUi['rowExtras']>;
  flash: boolean;
}

/** Per-cell values computed once and used by the cell template. */
export interface CellParts {
  leaf: TreeLeaf;
  def: ReturnType<TreeColumns['resolved']>;
  value: unknown;
  ctx: Parameters<NonNullable<TreeColumn['cellTemplate']>>[0];
  isTree: boolean;
  st: ReturnType<TreeEditingUi['cellState']>;
  agg: ReturnType<TreeRows['aggregateOf']>;
  mg: ReturnType<TreeRows['mergeOf']>;
  rules: ReturnType<TreeRows['cellRules']>;
  pin: { cls: string; style: Record<string, string> };
  extra: string;
  content: unknown;
  tpl: unknown;
  num: string;
}

/** Window, columns and pinned rows computed for one render. */
export interface RenderPlan {
  rows: TreeRow[];
  leaves: TreeLeaf[];
  widths: Map<string, number>;
  total: number;
  heights: ReturnType<TreeColumnsUi['heights']>;
  first: number;
  last: number;
  shown: TreeRow[];
  sticky: ReturnType<TreeScale['stickyRows']>;
  pinTop: ReturnType<TreeRows['pinnedRows']>;
  pinBottom: ReturnType<TreeRows['pinnedRows']>;
  rowBase: number;
}

/** A column definition of the tree grid. */
export type TreeColumn = TreeColumnDef;
