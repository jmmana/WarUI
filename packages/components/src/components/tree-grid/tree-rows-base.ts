import type { TreeAggregateResult, TreeRowsProps } from './tree-rows-types.js';
import { TreeNode, nodeState } from './tree-model.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { PropertyValues } from 'lit';

/** State, lookups and cleanup of the rows controller. */
export abstract class TreeRowsBase {
  protected cacheKey = '';

  protected memo = new Map<string, TreeAggregateResult | undefined>();

  protected warned = new Set<string>();

  protected mismatchSeen = new Set<string>();

  protected prevValues = new Map<string, unknown>();

  readonly flash = new Set<string>();

  protected numbers: Map<string, string> | undefined;

  protected tplCache = new WeakMap<
    TreeNode,
    { rev: number; key: string | undefined }
  >();

  protected merged = new Map<string, { role: 'first' | 'cont'; n: number }>();

  readonly detailOpen = new Set<string>();

  protected detailState = new Map<
    string,
    { status: 'loading' | 'ready' | 'error'; data?: unknown; error?: string }
  >();

  protected detailHeights = new Map<string, number>();

  pins: { top: string[]; bottom: string[] } = { top: [], bottom: [] };

  protected standalone = new Map<string, TreeNode>();

  tooltip:
    | { id: string; field: string; content: unknown; cell: HTMLElement }
    | undefined;

  protected tipTimer: ReturnType<typeof setTimeout> | undefined;

  protected lastRev = -1;

  protected version = 0;

  announcement = '';


  constructor(protected readonly grid: WarTreeGrid) {}


  protected get g(): WarTreeGrid & TreeRowsProps {
    return this.grid;
  }

  protected fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }


  sync(changed: PropertyValues): void {
    if (changed.has('pinnedTopRows'))
      this.pins.top = this.ids(this.g.pinnedTopRows, 'top');
    if (changed.has('pinnedBottomRows'))
      this.pins.bottom = this.ids(this.g.pinnedBottomRows, 'bottom');
    if (
      changed.has('data') &&
      !changed.has('pinnedTopRows') &&
      !changed.has('pinnedBottomRows')
    ) {
      this.detailState.clear();
    }
    this.version++;
  }

  protected ids(list: readonly unknown[] | undefined, side: string): string[] {
    const out: string[] = [];
    for (const item of list ?? []) {
      if (typeof item === 'string') out.push(item);
      else if (item && typeof item === 'object') {
        const raw = (item as { id?: unknown }).id;
        const id =
          typeof raw === 'string' || typeof raw === 'number'
            ? String(raw)
            : `${side}-${this.standalone.size}`;
        this.standalone.set(id, new TreeNode(id, item));
        out.push(id);
      }
    }
    return out;
  }

  dispose(): void {
    clearTimeout(this.tipTimer);
  }


  // ------------------------------------------------------- aggregate engine

  protected visible(): Set<string> | undefined {
    return this.g.aggregateOnFiltered
      ? this.grid.query.view()?.visible
      : undefined;
  }

  protected kids(n: TreeNode): readonly TreeNode[] {
    const all = nodeState(n).children;
    const vis = this.visible();
    return vis ? all.filter((c) => vis.has(c.id)) : all;
  }

  protected siblings(node: TreeNode): readonly TreeNode[] {
    const list = node.parent
      ? nodeState(node.parent).children
      : this.grid.model.roots;
    const o = this.g.rowNumbers;
    return (o?.basis ?? 'visible') === 'source' || !this.grid.model.view
      ? list
      : this.grid.model.view.list(list, node.parent);
  }
}
