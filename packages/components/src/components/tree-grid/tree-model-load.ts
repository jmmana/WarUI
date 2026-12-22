import { TreeNode, nodeState } from './tree-node.js';
import type { TreeLoadResult } from './tree-model-types.js';
import type { TreeChildLoadTarget } from './tree-model-load-run.js';
import { getRunner, loadRunner } from './tree-model-runner.js';
import { TreeModelExpansion } from './tree-model-expansion.js';

/** Lazy children loading with retries and paging. */
export abstract class TreeModelLoad extends TreeModelExpansion {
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
          cursor: cursor,
          pageSize: o.childPageSize,
        });
        if (!s.loader || s.loader.token !== token || this.destroyed) return;
        const missing = await this.acceptPage(node, raw, token, {
          more: !!options.more,
          keep,
        });
        if (!missing) return;
        lastError = missing;
        break;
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

  /** Puts a resolved page in the tree; returns the error when that code cannot load. */
  protected async acceptPage(
    node: TreeNode,
    raw: unknown,
    token: number,
    load: { more: boolean; keep: boolean },
  ): Promise<Error | undefined> {
    const runner = getRunner() ?? (await loadRunner().catch(() => undefined));
    const s = nodeState(node);
    // Collapsed, removed or superseded while that code was on its way.
    if (!s.loader || s.loader.token !== token || this.destroyed)
      return undefined;
    if (!runner) return new Error('Could not load the children code.');
    const page: TreeLoadResult = Array.isArray(raw)
      ? { rows: raw as unknown[] }
      : (raw as TreeLoadResult);
    const target = this as unknown as TreeChildLoadTarget;
    runner.createLoadedChildren(target, node, page, load.more, load.keep);
    return undefined;
  }
}
