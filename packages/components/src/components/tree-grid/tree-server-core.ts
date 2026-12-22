import { html, nothing } from 'lit';
import { nodeState } from './tree-model.js';
import { type TreePerfMetrics, TREE_BUDGETS } from './tree-server-types.js';
import { TreeServerBase } from './tree-server-base.js';

/** What every grid needs: page counts, more children and render timings. */
export abstract class TreeServerCore extends TreeServerBase {
  totalPages(): number | undefined {
    if (!this.serverPaged) return undefined;
    return Math.max(
      1,
      Math.ceil((this.grid.totalRootCount ?? 0) / (this.grid.pageSize ?? 25)),
    );
  }

  // ------------------------------------------------------------ child pages

  async loadMore(id: string): Promise<void> {
    if (this.inflightMore.has(id)) return;
    this.inflightMore.add(id);
    const model = this.grid.model;
    const before = nodeState(model.getNode(id)!).children.length;
    try {
      await model.loadMoreChildren(id);
    } finally {
      this.inflightMore.delete(id);
    }
    const s = nodeState(model.getNode(id)!);
    this.fire('children-page-loaded', {
      id,
      loaded: s.children.length - before,
      total: s.children.length,
      remaining: this.remaining(id),
    });
  }

  remaining(id: string): number | undefined {
    const node = this.grid.model.getNode(id);
    if (!node) return undefined;
    const s = nodeState(node);
    return s.total === undefined
      ? undefined
      : Math.max(0, s.total - s.children.length);
  }

  autoLoadMore(): void {
    if (this.g.childLoadMode !== 'auto') return;
    for (const b of this.grid.shadowRoot?.querySelectorAll<HTMLElement>(
      '[data-more]',
    ) ?? [])
      void this.loadMore(b.dataset['more']!);
  }

  // ------------------------------------------------------------------- perf

  beginRender(): void {
    this.renderStart = performance.now();
  }

  endRender(): void {
    const d = performance.now() - this.renderStart;
    if (!this.firstRender) this.firstRender = d;
    this.frames.push(d);
    if (this.frames.length > 240) this.frames.shift();
  }

  getPerfMetrics(): TreePerfMetrics {
    const sorted = [...this.frames].sort((a, b) => a - b);
    const at = (p: number) =>
      sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] ?? 0;
    let nodes = 0;
    this.grid.model.forEachNode(() => nodes++);
    const heap = (
      performance as unknown as { memory?: { usedJSHeapSize: number } }
    ).memory?.usedJSHeapSize;
    return {
      nodes,
      domNodes: this.grid.shadowRoot?.querySelectorAll('*').length ?? 0,
      firstRenderMs: this.firstRender,
      frameP50: at(0.5),
      frameP95: at(0.95),
      frames: sorted.length,
      heapBytes: heap,
      heapBytesPerNode: heap !== undefined && nodes ? heap / nodes : undefined,
      flattenMs: this.grid.model.flatStats.ms,
    };
  }

  checkBudgets(
    m: TreePerfMetrics = this.getPerfMetrics(),
  ): Record<string, boolean> {
    return {
      firstRender: m.firstRenderMs <= TREE_BUDGETS.firstRenderMs,
      frameP95: m.frameP95 <= TREE_BUDGETS.frameP95,
      domNodes: m.domNodes <= TREE_BUDGETS.domNodes,
      ...(m.heapBytesPerNode === undefined
        ? {}
        : { heap: m.heapBytesPerNode <= TREE_BUDGETS.bytesPerNode }),
    };
  }

  renderOverlay(): unknown {
    if (!this.g.perfOverlay) return nothing;
    const m = this.getPerfMetrics();
    this.fire('perf-metrics', m);
    return html`<div class="perf" role="status" aria-label="Performance">
      rows ${m.nodes} · dom ${m.domNodes} · render p50
      ${m.frameP50.toFixed(1)}ms p95 ${m.frameP95.toFixed(1)}ms
    </div>`;
  }
}
