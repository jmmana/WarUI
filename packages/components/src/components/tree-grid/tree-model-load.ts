import { TreeNode, nodeState } from './tree-node.js';
import type { TreeLoadResult } from './tree-model-types.js';
import { read } from './tree-model-support.js';
import { TreeModelMove } from './tree-model-move.js';

/** Lazy children loading with retries and paging. */
export abstract class TreeModelLoad extends TreeModelMove {
  // ----------------------------------------------------------------- loading

  protected needsRefetch(node: TreeNode): boolean {
    const o = this.opt;
    const s = nodeState(node);
    if (s.loadState !== 'loaded' || !o.loadChildren) return false;
    if (o.childCacheTtlMs === undefined) return false;
    return Date.now() - s.loadedAt >= o.childCacheTtlMs;
  }

  protected retryDelay(attempt: number): number {
    const r = this.opt.childLoadRetry ?? {};
    const base = r.baseMs ?? 100;
    const raw = r.backoff === 'fixed' ? base : base * 2 ** (attempt - 1);
    return Math.min(raw, r.maxMs ?? 30000);
  }

  retryDelayFor(attempt: number): number {
    return this.retryDelay(attempt);
  }

  abortLoad(
    node: TreeNode,
    reason: 'superseded' | 'collapsed' | 'removed' | 'destroyed',
  ): void {
    const s = nodeState(node);
    if (!s.loader) return;
    s.loader.abort.abort();
    s.loader = undefined;
    this.inflight.delete(s.id);
    if (s.loadState === 'loading')
      s.loadState = s.children.length ? 'loaded' : 'idle';
    this.host.emit('children-load-aborted', { id: s.id, reason });
  }

  loadNode(
    node: TreeNode,
    options: { force?: boolean; more?: boolean; supersede?: boolean } = {},
  ): Promise<void> {
    const o = this.opt;
    const s = nodeState(node);
    if (!o.loadChildren) return Promise.resolve();
    const active = this.inflight.get(s.id);
    if (active && !options.supersede) return active;
    if (
      s.loadState === 'loaded' &&
      !options.force &&
      !options.more &&
      !this.needsRefetch(node)
    )
      return Promise.resolve();
    if (active) this.abortLoad(node, 'superseded');
    const controller = new AbortController();
    const token = ++this.token;
    s.loader = { token, abort: controller };
    const keep = s.children.length > 0;
    s.loadState = 'loading';
    s.attempts = 0;
    this.host.emit('children-load-start', { id: s.id });
    this.touch();
    const cursor = options.more ? s.nextCursor : undefined;
    const run = this.runLoad(
      node,
      { token, controller, cursor, keep },
      options,
    );
    const p = run.finally(() => {
      if (this.inflight.get(s.id) === p) this.inflight.delete(s.id);
    });
    this.inflight.set(s.id, p);
    return p;
  }

  /** Records a failed children load and emits children-load-error. */
  protected failLoad(node: TreeNode, lastError: unknown): void {
    const s = nodeState(node);
    s.loader = undefined;
    s.loadState = 'error';
    s.error = lastError;
    this.host.emit('children-load-error', {
      id: s.id,
      rowId: s.id,
      error: lastError,
      attempts: s.attempts,
      attempt: s.attempts,
    });
    this.touch();
  }

  /** Runs a children load with retries, accepting the page or recording the error. */
  protected async runLoad(
    node: TreeNode,
    load: {
      token: number;
      controller: AbortController;
      cursor: unknown;
      keep: boolean;
    },
    options: { more?: boolean },
  ): Promise<void> {
    const o = this.opt;
    const s = nodeState(node);
    const { token, controller, cursor, keep } = load;
    const retry = o.childLoadRetry;
    let lastError: unknown;
    for (;;) {
      s.attempts++;
      try {
        const raw = await o.loadChildren!(node, {
          signal: controller.signal,
          cursor: cursor as string | undefined,
          pageSize: o.childPageSize,
        });
        if (!s.loader || s.loader.token !== token || this.destroyed) return;
        const page: TreeLoadResult = Array.isArray(raw)
          ? { rows: raw as unknown[] }
          : (raw as TreeLoadResult);
        this.acceptChildren(node, page, !!options.more, keep);
        return;
      } catch (error) {
        if (controller.signal.aborted || !s.loader || s.loader.token !== token)
          return;
        lastError = error;
        const retryable = retry?.isRetryable ? retry.isRetryable(error) : true;
        if (!retry || !retryable || s.attempts > (retry.count ?? 0)) break;
        await new Promise((r) => setTimeout(r, this.retryDelay(s.attempts)));
        if (!s.loader || s.loader.token !== token) return;
      }
    }
    this.failLoad(node, lastError);
  }

  /** Reuses or creates the child node for a loaded row and links it to its parent. */
  protected loadedChild(
    node: TreeNode,
    row: unknown,
    base: string,
    reused: TreeNode | undefined,
  ): TreeNode {
    let child: TreeNode;
    if (reused) {
      child = reused;
      const cs = nodeState(child);
      if (cs.row !== row) cs.version++;
      cs.row = row;
    } else {
      let id = base;
      if (this.nodes.has(id)) {
        this.host.emit('duplicate-row-id', {
          id,
          rows: [this.nodes.get(id)!.row, row],
        });
        this.host.warn(`duplicate row id "${id}".`);
        let n = 2;
        while (this.nodes.has(`${id}~${n}`)) n++;
        id = `${id}~${n}`;
      }
      child = new TreeNode(id, row);
      this.nodes.set(id, child);
    }
    const cs = nodeState(child);
    cs.parent = node;
    const raw = this.opt.getChildren
      ? this.opt.getChildren(row)
      : read(row, this.opt.childrenField ?? 'children');
    cs.hasArray = Array.isArray(raw);
    return child;
  }

  protected acceptChildren(
    node: TreeNode,
    page: TreeLoadResult,
    more: boolean,
    reconcile: boolean,
  ): void {
    this.rev++;
    const s = nodeState(node);
    s.loader = undefined;
    const old = new Map(s.children.map((c) => [c.id, c]));
    const made: TreeNode[] = [];
    page.rows.forEach((row, i) => {
      const base = this.keyOf(
        row,
        node,
        `${s.id}/${(more ? s.children.length : 0) + i}`,
      );
      const prev = old.get(base) ?? this.nodes.get(base);
      const reuse =
        prev && (reconcile || more) && nodeState(prev).parent === node;
      made.push(this.loadedChild(node, row, base, reuse ? prev : undefined));
    });
    const kept = more ? s.children : [];
    if (!more)
      for (const [id, c] of old) if (!made.includes(c)) this.dropSubtree(c, id);
    if (!more && this.opt.preserveExpansionOnReload === false)
      for (const c of made)
        this.walkSubtree(c, (n) => {
          this.expanded.delete(nodeState(n).id);
        });
    s.children = [...kept, ...made];
    s.nextCursor = page.nextCursor ?? undefined;
    s.total = page.totalCount;
    s.loadState = 'loaded';
    s.loadedAt = Date.now();
    s.error = undefined;
    this.touchCache(s.id);
    this.markDirty(node);
    this.host.emit('children-loaded', {
      id: s.id,
      count: made.length,
      total: page.totalCount,
    });
    this.touch();
    this.evict();
  }
}
