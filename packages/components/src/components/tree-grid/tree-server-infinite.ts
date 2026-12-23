import { TreeNode, type TreeRow } from './tree-model.js';
import { PLACEHOLDER } from './tree-server-types.js';
import { TreeServerPaging } from './tree-server-paging.js';

/** Infinite scroll blocks: window requests, cache and fetch. */
export abstract class TreeServerInfinite extends TreeServerPaging {
  protected nodeFor(row: unknown, index: number): TreeNode {
    const raw = (row as { id?: unknown } | null)?.id;
    const id =
      typeof raw === 'string' || typeof raw === 'number'
        ? String(raw)
        : `#row${index}`;
    let n = this.nodeCache.get(id);
    if (!n || n.row !== row) {
      n = new TreeNode(id, row);
      this.nodeCache.set(id, n);
    }
    return n;
  }

  infiniteRows(): TreeRow[] {
    const size = this.blockSize();
    let known = 0;
    for (const [b, nodes] of this.blocks)
      known = Math.max(known, b * size + nodes.length);
    const total = this.infiniteTotal ?? known + size;
    const rows: TreeRow[] = new Array<TreeRow>(total);
    const ph: TreeRow = {
      kind: 'placeholder',
      node: PLACEHOLDER,
      level: 1,
      posinset: 1,
      setsize: total,
      key: '#ph',
    };
    rows.fill(ph);
    for (const [b, nodes] of this.blocks)
      nodes.forEach((node, i) => {
        const at = b * size + i;
        if (at < total)
          rows[at] = {
            kind: 'node',
            node,
            level: 1,
            posinset: at + 1,
            setsize: total,
            key: node.id,
          };
      });
    return rows;
  }

  cachedBlocks(): number[] {
    return [...this.blocks.keys()].sort((a, b) => a - b);
  }

  requestWindow(first: number, last: number): void {
    if (!this.infinite) return;
    const size = this.blockSize();
    const need = new Set<number>();
    for (
      let b = Math.floor(first / size);
      b <= Math.floor(Math.max(first, last - 1) / size);
      b++
    )
      need.add(b);
    clearTimeout(this.blockTimer);
    this.blockTimer = setTimeout(() => {
      for (const b of need)
        if (!this.blocks.has(b) && !this.pendingBlocks.has(b))
          void this.fetchBlock(b, need);
    }, this.g.infiniteDebounceMs ?? 60);
  }

  protected async fetchBlock(b: number, need: Set<number>): Promise<void> {
    const size = this.blockSize();
    this.pendingBlocks.add(b);
    this.requests.push({ kind: 'block', start: b * size, end: (b + 1) * size });
    try {
      const res = await this.source!.getBlock!({
        startRow: b * size,
        endRow: (b + 1) * size,
        sortModel: this.grid.sortModel,
        filterModel: this.grid.filterModel,
        signal: new AbortController().signal,
        infiniteSource: this.g.infiniteSource ?? 'roots',
        ...((this.g.infiniteSource ?? 'roots') === 'flat'
          ? { expandedIds: [...this.grid.model.expanded] }
          : {}),
      });
      this.blocks.set(
        b,
        res.rows.map((r, i) => this.nodeFor(r, b * size + i)),
      );
      if (res.totalCount !== undefined) this.infiniteTotal = res.totalCount;
      const max = Math.max(1, this.g.maxBlocksInCache ?? 20);
      if (this.blocks.size > max) {
        const centre = [...need][0] ?? b;
        const order = [...this.blocks.keys()]
          .filter((k) => !need.has(k))
          .sort((x, y) => Math.abs(y - centre) - Math.abs(x - centre));
        while (this.blocks.size > max && order.length)
          this.blocks.delete(order.shift()!);
      }
      this.fire('block-loaded', {
        block: b,
        rows: res.rows.length,
        cached: this.blocks.size,
      });
    } catch (error) {
      this.fire('data-load-error', { error, block: b });
    } finally {
      this.pendingBlocks.delete(b);
    }
    this.grid.requestUpdate();
  }

  purgeInfiniteCache(): void {
    this.blocks.clear();
    this.pendingBlocks.clear();
    this.infiniteTotal = undefined;
    this.nodeCache.clear();
    this.grid.requestUpdate();
  }
}
