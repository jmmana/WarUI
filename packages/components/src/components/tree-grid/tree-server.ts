/**
 * Server and measurement side of the scale features of war-tree-grid (A09):
 * paged roots, paged children, infinite blocks, worker tasks and the
 * performance harness.
 */
import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { nodeState, TreeNode, type TreeRow } from './tree-model.js';

export interface TreeServerParams {
  startRow: number;
  endRow: number;
  sortModel: readonly unknown[];
  filterModel: unknown;
  signal: AbortSignal;
  parent?: unknown;
  parentId?: string;
  infiniteSource?: 'roots' | 'flat';
  expandedIds?: string[];
}
export interface TreeServerResult {
  rows: readonly unknown[];
  totalCount?: number;
}
export interface TreePagedSource {
  getRoots?(params: TreeServerParams): Promise<TreeServerResult>;
  getChildren?(params: TreeServerParams): Promise<TreeServerResult>;
  getBlock?(params: TreeServerParams): Promise<TreeServerResult>;
  getNodePath?(id: string): Promise<readonly string[]>;
}
export interface TreeWorkerOptions {
  enabled?: boolean;
  url?: string | URL;
  transferMode?: 'structured' | 'transferable';
  fallbackToMainThread?: boolean;
}
export interface TreePerfMetrics {
  nodes: number;
  domNodes: number;
  firstRenderMs: number;
  frameP50: number;
  frameP95: number;
  frames: number;
  heapBytes: number | undefined;
  heapBytesPerNode: number | undefined;
  flattenMs: number;
}
export interface TreeBenchmarkBudget {
  firstRenderMs: number;
  frameP95: number;
  bytesPerNode: number;
  domNodes: number;
}

export interface TreeServerProps {
  rowModelType?: 'client' | 'serverPaged' | 'infinite';
  totalRootCount?: number;
  loadingRowRenderer?: () => TemplateResult;
  childLoadMode?: 'button' | 'auto';
  blockSize?: number;
  maxBlocksInCache?: number;
  infiniteSource?: 'roots' | 'flat';
  infiniteDebounceMs?: number;
  worker?: TreeWorkerOptions;
  perfOverlay?: boolean;
  benchmarkPreset?: string;
}

export const TREE_BUDGETS: TreeBenchmarkBudget = {
  firstRenderMs: 300,
  frameP95: 16.7,
  bytesPerNode: 250,
  domNodes: 3000,
};
export const TREE_BENCHMARK_PRESETS: Record<
  string,
  { roots: number; kids: number; columns: number }
> = {
  '100k flat': { roots: 100000, kids: 0, columns: 2 },
  '100k deep': { roots: 100, kids: 1000, columns: 2 },
  '1M lazy': { roots: 1000, kids: 0, columns: 2 },
  '50 cols x 100k': { roots: 100000, kids: 0, columns: 50 },
};

const PLACEHOLDER = new TreeNode('#placeholder', undefined);

export class TreeServer {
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

  private seq = 0;
  loading = false;
  loadError: unknown;
  requests: { kind: string; start: number; end: number }[] = [];
  private abort: AbortController | undefined;
  private blocks = new Map<number, TreeNode[]>();
  private pendingBlocks = new Set<number>();
  private blockTimer: ReturnType<typeof setTimeout> | undefined;
  private infiniteTotal: number | undefined;
  private lastKey = '';
  private nodeCache = new Map<string, TreeNode>();
  private inflightMore = new Set<string>();
  private frames: number[] = [];
  private renderStart = 0;
  private firstRender = 0;
  private worker: Worker | undefined;
  private taskSeq = 0;
  private workerWarned = false;

  constructor(private readonly grid: WarTreeGrid) {}
  private get g(): WarTreeGrid & TreeServerProps {
    return this.grid;
  }
  private fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }
  private get source(): TreePagedSource | undefined {
    return this.grid.dataSource as TreePagedSource | undefined;
  }
  get serverPaged(): boolean {
    return this.g.rowModelType === 'serverPaged' && !!this.source?.getRoots;
  }
  get infinite(): boolean {
    return this.g.rowModelType === 'infinite' && !!this.source?.getBlock;
  }
  dispose(): void {
    clearTimeout(this.blockTimer);
    this.abort?.abort();
    this.worker?.terminate();
  }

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

  // ------------------------------------------------------------ paged roots

  async fetchPage(): Promise<void> {
    const ds = this.source;
    if (!ds?.getRoots) return;
    const id = ++this.seq;
    this.abort?.abort();
    const ac = (this.abort = new AbortController());
    const size = this.grid.pageSize ?? 25;
    const start = (this.grid.page ?? 0) * size;
    this.loading = true;
    this.loadError = undefined;
    this.requests.push({ kind: 'roots', start, end: start + size });
    this.grid.requestUpdate();
    try {
      const res = await ds.getRoots({
        startRow: start,
        endRow: start + size,
        sortModel: this.grid.sortModel,
        filterModel: this.grid.filterModel,
        signal: ac.signal,
      });
      if (id !== this.seq) return;
      this.grid.totalRootCount = res.totalCount ?? res.rows.length;
      this.grid.model.bind(res.rows);
      this.loading = false;
    } catch (error) {
      if (id !== this.seq) return;
      this.loading = false;
      this.loadError = error;
      this.fire('data-load-error', { error, page: this.grid.page ?? 0 });
    }
    this.grid.requestUpdate();
  }
  private async fetchChildren(
    node: TreeNode,
    ctx: { cursor?: unknown; signal: AbortSignal },
  ): Promise<{
    rows: readonly unknown[];
    nextCursor?: number;
    totalCount?: number;
  }> {
    const ds = this.source;
    if (!ds?.getChildren) return { rows: [] };
    const size = this.grid.childPageSize ?? 1000;
    const start = typeof ctx.cursor === 'number' ? ctx.cursor : 0;
    this.requests.push({
      kind: `children:${node.id}`,
      start,
      end: start + size,
    });
    const res = await ds.getChildren({
      startRow: start,
      endRow: start + size,
      sortModel: this.grid.sortModel,
      filterModel: this.grid.filterModel,
      signal: ctx.signal,
      parent: node.row,
      parentId: node.id,
    });
    const next = start + res.rows.length;
    return {
      rows: res.rows,
      totalCount: res.totalCount,
      ...(res.totalCount !== undefined && next < res.totalCount
        ? { nextCursor: next }
        : {}),
    };
  }
  refreshServerData(): Promise<void> {
    this.grid.model.invalidateAll();
    return this.fetchPage();
  }
  retryPage(): Promise<void> {
    return this.fetchPage();
  }
  totalPages(): number | undefined {
    if (!this.serverPaged) return undefined;
    return Math.max(
      1,
      Math.ceil((this.grid.totalRootCount ?? 0) / (this.grid.pageSize ?? 25)),
    );
  }
  renderStatus(): unknown {
    if (this.loadError !== undefined)
      return html`<div class="row notice-row" role="row" data-load-error>
        <div role="gridcell" class="cell">
          <span class="notice" role="alert">Could not load this page</span>
          <button
            type="button"
            class="retry"
            data-retry-page
            @click=${() => void this.retryPage()}
          >
            Retry
          </button>
        </div>
      </div>`;
    if (this.loading && !this.grid.model.roots.length) {
      const n = Math.min(this.grid.pageSize ?? 25, 10);
      return html`${Array.from(
          { length: n },
          () =>
            this.g.loadingRowRenderer?.() ??
            html`<div class="row notice-row skeleton-row" role="row">
              <div role="gridcell" class="cell">
                <span class="skeleton" aria-hidden="true"></span>
              </div>
            </div>`,
        )}<span class="sr-only" role="status">Loading</span>`;
    }
    return nothing;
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

  // --------------------------------------------------------------- infinite

  private blockSize(): number {
    return Math.max(1, this.g.blockSize ?? 100);
  }
  private nodeFor(row: unknown, index: number): TreeNode {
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
  private async fetchBlock(b: number, need: Set<number>): Promise<void> {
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
