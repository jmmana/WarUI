/**
 * Server and measurement side of the scale features of war-tree-grid (A09):
 * paged roots, paged children, infinite blocks, worker tasks and the
 * performance harness.
 */
import { type PropertyDeclarations, type PropertyValues } from 'lit';
import { TreeNode } from './tree-model.js';
import { devWarn } from '../../base/dev-warn.js';
import { type TreeWorkerOptions, type TreePerfMetrics, TREE_BENCHMARK_PRESETS } from './tree-server-types.js';
import { TreeServerInfinite } from './tree-server-infinite.js';
import { TREE_SERVER_PROPERTIES } from './tree-server-properties.js';

export class TreeServer extends TreeServerInfinite {
  static properties: PropertyDeclarations = TREE_SERVER_PROPERTIES;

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
