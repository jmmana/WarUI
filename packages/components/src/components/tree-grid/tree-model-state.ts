import { TreeNode, TreeVersionedSet } from './tree-node.js';
import type {
  TreeKey,
  TreeRow,
  TreeOptions,
  TreeTransaction,
  TreeTransactionResult,
  TreeHost,
  TreeDataMode,
  MakeNode,
} from './tree-model-types.js';
import { treeStr, read } from './tree-model-support.js';
import type { TreeModel } from './tree-model.js';

/** Fields, constructor and id helpers of the tree model. */
export abstract class TreeModelState {
  protected abstract buildNested(rows: unknown[], make: MakeNode): TreeNode[];
  protected abstract buildFlat(
    rows: unknown[],
    make: MakeNode,
    fresh: Map<TreeKey, TreeNode>,
    issues: { orphans: string[]; cycles: string[][]; duplicates: string[] },
  ): TreeNode[];
  protected abstract buildPath(
    rows: unknown[],
    make: MakeNode,
    issues: { duplicates: string[] },
  ): TreeNode[];
  protected abstract applyDefaultExpansion(first: boolean): void;
  protected abstract markDirty(node: TreeNode): void;
  protected abstract touch(): void;
  abstract loadNode(
    node: TreeNode,
    options?: { force?: boolean; more?: boolean; supersede?: boolean },
  ): Promise<void>;
  abstract abortLoad(
    node: TreeNode,
    reason: 'superseded' | 'collapsed' | 'removed' | 'destroyed',
  ): void;
  abstract retryNodeLoad(id: string): Promise<void>;
  protected abstract needsRefetch(node: TreeNode): boolean;
  protected abstract dropSubtree(node: TreeNode, id: string): void;
  protected abstract touchCache(id: TreeKey): void;
  protected abstract evict(): void;
  protected abstract pathOf(row: unknown): string[];
  protected abstract writeBackAdd(
    node: TreeNode,
    parent: TreeNode | undefined,
  ): void;
  protected abstract removeNode(
    node: TreeNode,
    result: TreeTransactionResult,
  ): void;
  protected abstract moveNode(
    m: { id: string; newParentId?: string | null; index?: number },
    result: TreeTransactionResult,
  ): void;
  protected abstract finishTransaction(result: TreeTransactionResult): void;

  roots: TreeNode[] = [];

  readonly nodes = new Map<TreeKey, TreeNode>();

  readonly expanded = new TreeVersionedSet();

  /** Bumped whenever the model asks the element to draw again. */
  ver = 0;

  viewVersion: (() => string) | undefined;

  viewIdentity: (() => boolean) | undefined;

  flatStats = {
    strategy: 'full' as 'full' | 'incremental',
    rowsTouched: 0,
    ms: 0,
    rebuilds: 0,
    last: undefined as { id: string; open: boolean } | undefined,
  };

  protected flatCache:
    | { key: string; rows: TreeRow[]; ver: number; ev: number; rev: number }
    | undefined;

  protected flatPending:
    | {
        cache: NonNullable<TreeModel['flatCache']>;
        id: string;
        open: boolean;
      }
    | undefined;

  readonly dirtyAggregates = new Set<TreeKey>();

  opt: TreeOptions = {};

  /** Bumped by every structural change; caches key on it. */
  rev = 0;

  /** Orders and filters each sibling list before the rows are drawn. */
  view:
    | {
        list(
          list: readonly TreeNode[],
          parent: TreeNode | undefined,
        ): readonly TreeNode[];
      }
    | undefined;

  recalcCount = 0;

  childrenCalls = new Map<unknown, number>();

  protected source: unknown[] = [];

  protected bound = false;

  protected token = 0;

  protected asyncQueue: {
    tx: TreeTransaction;
    resolve: (r: TreeTransactionResult) => void;
    reject: (e: unknown) => void;
  }[] = [];

  protected asyncTimer: ReturnType<typeof setTimeout> | undefined;

  protected queued: (() => void)[] = [];

  protected dispatching = false;

  protected destroyed = false;

  protected cacheOrder: TreeKey[] = [];

  constructor(readonly host: TreeHost) {}

  // ---------------------------------------------------------------- binding

  protected mode(): Exclude<TreeDataMode, 'auto'> {
    const o = this.opt;
    if (o.dataMode && o.dataMode !== 'auto') return o.dataMode;
    if (o.getDataPath || o.pathField) return 'path';
    if (o.parentIdField) return 'flat';
    return 'nested';
  }

  protected keyOf(
    row: unknown,
    parent: TreeNode | undefined,
    fallback: string,
  ): string {
    const o = this.opt;
    const custom = (
      o.getRowId ?? (o as { getNodeId?: TreeOptions['getRowId'] }).getNodeId
    )?.(row, parent);
    if (custom !== undefined && custom !== null) return treeStr(custom);
    const field = read(row, o.idField ?? 'id');
    if (field !== undefined && field !== null) return treeStr(field);
    this.fallbackIds.add(fallback);
    if (!this.warnedFallback && o.expansionReconcile !== 'identity') {
      this.warnedFallback = true;
      this.host.warn(
        'rows have no id; set getRowId or idField so expansion survives data updates (falling back to object identity).',
      );
    }
    return fallback;
  }

  /** Ids the default expansion rule has already decided about. */
  protected known = new Set<TreeKey>();

  protected identityOpen = new Set<object>();

  protected fallbackIds = new Set<string>();

  protected warnedFallback = false;

  protected inflight = new Map<TreeKey, Promise<void>>();

  /** Ids the user changed while a restore was running. */
  touched = new Set<string>();
}
