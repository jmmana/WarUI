import type { TreeBulkResult } from './tree-expansion-types.js';
import { type TreeNode, nodeState } from './tree-model.js';
import { revealError } from './tree-expansion-support.js';
import { TreeExpansionRender } from './tree-expansion-render.js';

/** Expanding and collapsing subtrees, lazy bulk loads and revealing rows. */
export abstract class TreeExpansionBulk extends TreeExpansionRender {
  expandSubtree(id: string, options: { maxDepth?: number } = {}): string[] {
    const node = this.grid.model.getNode(id);
    if (!node) return [];
    return this.grid.model.setMany(
      'subtree',
      true,
      this.parentsOf(node, options.maxDepth ?? Infinity),
    );
  }


  collapseSubtree(id: string): string[] {
    const model = this.grid.model;
    const node = model.getNode(id);
    if (!node) return [];
    const ids: string[] = [];
    model.walkSubtree(node, (n) => void ids.push(n.id));
    return model.setMany('subtree', false, ids);
  }


  async expandAll(
    options: {
      maxDepth?: number;
      loadLazy?: boolean;
      concurrency?: number;
      maxNodes?: number;
    } = {},
  ): Promise<TreeBulkResult> {
    const model = this.grid.model;
    const ids = this.parentsOf(undefined, options.maxDepth ?? Infinity);
    if (this.grid.emitPerRowEvents)
      for (const id of ids) await model.setExpanded(id, true, 'api');
    else model.setMany('expandAll', true, ids);
    if (!options.loadLazy || !model.opt.loadChildren)
      return { loaded: 0, failed: 0 };
    return this.expandLazy(options);
  }


  protected async expandLazy(options: {
    maxDepth?: number;
    concurrency?: number;
    maxNodes?: number;
  }): Promise<TreeBulkResult> {
    const limit = options.concurrency ?? 4;
    const max = options.maxNodes ?? Infinity;
    const state = { cancelled: false, inflight: new Set<string>() };
    this.bulk = state;
    const counts = { loaded: 0, failed: 0, total: 0, truncated: false };
    const depth = options.maxDepth ?? Infinity;
    const pick = () => this.pickLazyNodes(state.inflight, depth);
    const running = new Set<Promise<void>>();
    while (!state.cancelled) {
      this.launchLazyLoads(pick(), running, state.inflight, counts, limit, max);
      if (!running.size) break;
      await Promise.race(running);
      if (counts.loaded >= max && pick().length) {
        counts.truncated = true;
        break;
      }
    }
    await Promise.all(running);
    this.bulk = undefined;
    return this.finishBulkExpand(state.cancelled, counts);
  }


  /** Lists the lazy nodes that are still waiting to be loaded. */
  protected pickLazyNodes(inflight: Set<string>, depth: number): TreeNode[] {
    const model = this.grid.model;
    return model.findNodes(
      (n) =>
        model.isLazy(n) &&
        !model.isLeafNode(n) &&
        n.level < depth &&
        !inflight.has(n.id) &&
        nodeState(n).loadState === 'idle',
    );
  }


  /** Starts loads while there is room, counting results as they settle. */
  protected launchLazyLoads(
    next: TreeNode[],
    running: Set<Promise<void>>,
    inflight: Set<string>,
    counts: { loaded: number; failed: number; total: number },
    limit: number,
    max: number,
  ): void {
    const model = this.grid.model;
    while (
      next.length &&
      running.size < limit &&
      counts.loaded + running.size < max
    ) {
      const node = next.shift()!;
      inflight.add(node.id);
      counts.total++;
      const p: Promise<void> = model
        .loadNode(node)
        .then(() => {
          if (nodeState(node).loadState === 'error') counts.failed++;
          else if (nodeState(node).loadState === 'loaded') {
            counts.loaded++;
            if (!model.isLeafNode(node)) model.expanded.add(node.id);
          }
          this.grid.dispatchEvent(
            new CustomEvent('war-bulk-expand-progress', {
              detail: {
                loaded: counts.loaded,
                total: counts.total,
                failed: counts.failed,
              },
            }),
          );
        })
        .finally(() => {
          running.delete(p);
          inflight.delete(node.id);
        });
      running.add(p);
    }
  }


  /** Emits the final expansion event and builds the bulk result. */
  protected finishBulkExpand(
    isCancelled: boolean,
    counts: { loaded: number; failed: number; truncated: boolean },
  ): TreeBulkResult {
    const model = this.grid.model;
    model.host.emit('expansion-state-change', {
      reason: 'expandAll',
      expanded: [],
      collapsed: [],
      ids: [],
    });
    model.host.changed();
    return {
      loaded: counts.loaded,
      failed: counts.failed,
      ...(isCancelled ? { cancelled: true } : {}),
      ...(counts.truncated ? { truncated: true } : {}),
    };
  }


  cancelBulkExpand(): void {
    const b = this.bulk;
    if (!b) return;
    b.cancelled = true;
    for (const id of b.inflight) {
      const n = this.grid.model.getNode(id);
      if (n) this.grid.model.abortLoad(n, 'superseded');
    }
  }


  collapseAll(): string[] {
    const model = this.grid.model;
    const ids = [...model.expanded];
    model.expanded.clear();
    model.host.emit('expansion-state-change', {
      reason: 'collapseAll',
      expanded: [],
      collapsed: ids,
      ids,
    });
    model.host.changed();
    return ids;
  }


  // ---------------------------------------------------------------- reveal

  async revealRow(
    id: string,
    options: {
      collapseOthers?: boolean;
      focus?: boolean;
      highlight?: boolean;
    } = {},
  ): Promise<void> {
    const grid = this.grid;
    const model = grid.model;
    this.revealReject?.({ code: 'CANCELLED' });
    const token = ++this.revealToken;
    const cancelled = new Promise<never>(
      (_, reject) => (this.revealReject = reject),
    );
    const work = async () => {
      let node = model.getNode(id);
      if (!node && grid.resolveAncestorPath) {
        if (!(await this.loadAncestorChain(id, token))) return;
        node = model.getNode(id);
      }
      if (!node) throw revealError('NOT_FOUND');
      const ancestors = model.getAncestors(id);
      if (options.collapseOthers) {
        const keep = new Set(ancestors.map((a) => a.id));
        for (const open of [...model.expanded])
          if (!keep.has(open)) model.expanded.delete(open);
      }
      for (const a of ancestors) await model.setExpanded(a.id, true, 'reveal');
      await this.showRevealedRow(id, options);
    };
    await Promise.race([work(), cancelled]);
  }


  /** Resolves, loads and expands the ancestors; false when a newer reveal started. */
  protected async loadAncestorChain(id: string, token: number): Promise<boolean> {
    const grid = this.grid;
    const model = grid.model;
    let chain: readonly string[];
    try {
      chain = await grid.resolveAncestorPath!(id);
    } catch {
      throw revealError('NOT_FOUND');
    }
    for (const ancestor of chain) {
      if (token !== this.revealToken) return false;
      const a = model.getNode(ancestor);
      if (!a) throw revealError('NOT_FOUND');
      if (model.isLazy(a)) {
        await model.loadNode(a);
        if (nodeState(a).loadState === 'error')
          throw revealError('LOAD_FAILED');
      }
      await model.setExpanded(ancestor, true, 'reveal');
    }
    return true;
  }


  /** Scrolls, focuses and highlights a revealed row, then announces it. */
  protected async showRevealedRow(
    id: string,
    options: { focus?: boolean; highlight?: boolean },
  ): Promise<void> {
    const grid = this.grid;
    await grid.updateComplete;
    grid.scrollToKey(id);
    await grid.updateComplete;
    if (options.focus !== false) this.focusRow(id);
    if (options.highlight !== false) {
      this.highlighted = id;
      grid.requestUpdate();
      setTimeout(() => {
        if (this.highlighted === id) {
          this.highlighted = undefined;
          grid.requestUpdate();
        }
      }, 1500);
    }
    await grid.updateComplete;
    grid.dispatchEvent(
      new CustomEvent('war-row-revealed', { detail: { rowId: id } }),
    );
  }
}
