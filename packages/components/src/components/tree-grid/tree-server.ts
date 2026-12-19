/**
 * Server and measurement side of the scale features of war-tree-grid (A09):
 * paged roots, paged children, infinite blocks, worker tasks and the
 * performance harness.
 */
import { type PropertyDeclarations, type PropertyValues, nothing, html } from 'lit';
import { TreeNode } from './tree-model.js';
import { devWarn } from '../../base/dev-warn.js';
import { type TreeWorkerOptions, type TreePerfMetrics, TREE_BUDGETS, TREE_BENCHMARK_PRESETS } from './tree-server-types.js';
import { TreeServerInfinite } from './tree-server-infinite.js';

export class TreeServer extends TreeServerInfinite {
  static properties: PropertyDeclarations = {
    rowModelType: { attribute: 'row-model-type' },
    totalRootCount: { attribute: 'total-root-count', type: Number },
    loadingRowRenderer: { attribute: false },
    childLoadMode: { attribute: 'child-load-mode' },
    blockSize: { attribute: 'block-size', type: Number },
    maxBlocksInCache: { attribute: 'max-blocks-in-cache', type: Number },
    infiniteSource: { attribute: 'infinite-source' },
    infiniteDebounceMs: { attribute: 'infinite-debounce-ms', type: Number },
    worker: { attribute: false },
    perfOverlay: { attribute: 'perf-overlay', type: Boolean },
    benchmarkPreset: { attribute: 'benchmark-preset' },
  };

  sync(changed: PropertyValues): void {
    if (this.serverPaged) {
      const o = this.grid.model.opt;
      o['hasChildrenField'] ??= this.grid.hasChildrenField ?? 'hasChildren';
      o['loadChildren'] = (
        node: TreeNode,
        ctx: { cursor?: unknown; signal: AbortSignal },
      ) => this.fetchChildren(node, ctx);
      const key = JSON.stringify([
        this.grid.sortModel,
        this.grid.filterModel,
        this.grid.pageSize ?? 25,
      ]);
      const page = this.grid.page ?? 0;
      const sortChanged = this.lastKey !== '' && key !== this.lastKey;
      const run =
        changed.has('dataSource') ||
        changed.has('rowModelType') ||
        changed.has('page') ||
        sortChanged ||
        this.lastKey === '';
      if (sortChanged && page !== 0) this.grid.page = 0;
      this.lastKey = key;
      if (run) queueMicrotask(() => void this.fetchPage());
    }
    if (
      this.infinite &&
      (changed.has('dataSource') || changed.has('rowModelType'))
    )
      this.purgeInfiniteCache();
  }

  // ----------------------------------------------------------------- worker

  /** Runs a task in the worker, or on the main thread when it cannot. */
  async runTask<T>(
    kind: string,
    payload: unknown,
    local: (payload: unknown) => T | Promise<T>,
  ): Promise<T | undefined> {
    const w = this.g.worker;
    const id = ++this.taskSeq;
    this.fire('worker-task-started', { id, kind, worker: !!w?.enabled });
    let out: T;
    let usedWorker = false;
    if (w?.enabled && w.url) {
      try {
        out = await this.viaWorker<T>(w, id, kind, payload);
        usedWorker = true;
      } catch (error) {
        if (w.fallbackToMainThread === false) throw error;
        if (!this.workerWarned) {
          this.workerWarned = true;
          devWarn(
            'war-tree-grid',
            `worker unavailable, using the main thread: ${String(error)}`,
            true,
          );
        }
        out = await local(payload);
      }
    } else out = await local(payload);
    if (id !== this.taskSeq) return undefined;
    this.fire('worker-task-completed', { id, kind, worker: usedWorker });
    return out;
  }

  private viaWorker<T>(
    w: TreeWorkerOptions,
    id: number,
    kind: string,
    payload: unknown,
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      try {
        this.worker ??= new Worker(w.url!, { type: 'module' });
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
        return;
      }
      const worker = this.worker;
      const done = (e: MessageEvent<{ id: number; result: T }>) => {
        if (e.data.id !== id) return;
        worker.removeEventListener('message', done as EventListener);
        resolve(e.data.result);
      };
      worker.addEventListener('message', done as EventListener);
      worker.addEventListener(
        'error',
        () => reject(new Error('worker failed')),
        { once: true },
      );
      const transfer =
        w.transferMode === 'transferable' && payload instanceof ArrayBuffer
          ? [payload]
          : [];
      worker.postMessage({ id, kind, payload }, transfer);
    });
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

  async runBenchmark(
    preset: string,
    frames = 20,
    scale = 1,
  ): Promise<{
    preset: string;
    metrics: TreePerfMetrics;
    budgets: Record<string, boolean>;
    passed: boolean;
  }> {
    const p = TREE_BENCHMARK_PRESETS[preset];
    if (!p) throw new Error(`unknown benchmark preset "${preset}"`);
    const roots = Math.max(1, Math.floor(p.roots * scale));
    const data = Array.from({ length: roots }, (_, r) => ({
      id: `b${r}`,
      name: `Node ${r}`,
      ...(p.kids
        ? {
            children: Array.from({ length: p.kids }, (_, k) => ({
              id: `b${r}-${k}`,
              name: `Kid ${k}`,
            })),
          }
        : {}),
    }));
    this.frames = [];
    this.firstRender = 0;
    this.grid.data = data;
    await this.grid.updateComplete;
    for (let i = 0; i < frames; i++) {
      this.grid.setScrollTop(i * 40 * this.grid.colsUi.baseRowHeight);
      await this.grid.updateComplete;
    }
    const metrics = this.getPerfMetrics();
    const budgets = this.checkBudgets(metrics);
    return {
      preset,
      metrics,
      budgets,
      passed: Object.values(budgets).every(Boolean),
    };
  }
}

export type { TreeServerParams, TreeServerResult, TreePagedSource, TreeWorkerOptions, TreePerfMetrics, TreeBenchmarkBudget, TreeServerProps } from './tree-server-types.js';

export { TREE_BUDGETS, TREE_BENCHMARK_PRESETS } from './tree-server-types.js';
