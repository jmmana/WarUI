import type { TreeServerRequest } from './tree-query-types.js';
import { TreeQueryApply } from './tree-query-apply.js';

/** Server-side queries: requests, level fetches, reload and cancel. */
export abstract class TreeQueryServer extends TreeQueryApply {
  // --------------------------------------------------------- server mode

  protected serverSync(): void {
    if (!this.server) {
      if (this.serverKey) {
        this.serverKey = '';
        this.abort?.abort();
      }
      return;
    }
    const g = this.g;
    const key = JSON.stringify([
      g.sortModel,
      g.filterModel,
      g.quickSearch ?? '',
      this.mode,
      this.grid.dataSource === undefined,
    ]);
    if (key === this.serverKey) return;
    const first = this.serverKey === '';
    this.serverKey = key;
    const model = this.grid.model;
    model.opt.loadChildren = (node, ctx) =>
      this.fetchLevel(node.id, ctx.cursor as number | undefined, true);
    void this.reload(first);
  }

  protected request(
    parentId: string | null,
    start: number,
    signal: AbortSignal,
    id: number,
  ): TreeServerRequest {
    const size = this.grid.model.opt.childPageSize ?? 1000;
    return {
      requestId: id,
      parentId,
      sortModel: this.getSortModel(),
      filterModel: this.getFilterModel(),
      quickSearch: this.g.quickSearch ?? '',
      filterMode: this.mode,
      range: { start, end: start + size },
      signal,
    };
  }

  protected async fetchLevel(
    parentId: string | null,
    start = 0,
    child = false,
  ): Promise<{ rows: unknown[]; totalCount?: number }> {
    const source = this.serverSource!;
    const mine = child ? this.requestId : ++this.requestId;
    const signal = (this.abort ?? new AbortController()).signal;
    const res = await source.getChildren(
      this.request(parentId, start, signal, mine),
    );
    if (mine !== this.requestId) throw new Error('stale response');
    return { rows: [...res.rows], totalCount: res.total };
  }

  /** Re-queries the root and the expanded branches with the new criteria. */
  async reload(first = false): Promise<void> {
    const model = this.grid.model;
    this.abort?.abort();
    this.abort = new AbortController();
    const id = ++this.requestId;
    const emit = this.fire.bind(this);
    try {
      const res = await this.serverSource!.getChildren(
        this.request(null, 0, this.abort.signal, id),
      );
      if (id !== this.requestId) {
        emit('stale-response-discarded', { requestId: id });
        return;
      }
      const expandedBefore = [...model.expanded];
      model.bind([...res.rows]);
      this.serverMatchCount = res.matchCount;
      this.serverError = undefined;
      const paths = (res.ancestorPaths ?? []).flat();
      const ids = [...new Set([...(first ? [] : expandedBefore), ...paths])];
      for (const x of ids) if (model.nodes.has(x)) model.expanded.add(x);
      const byLevel = ids
        .filter((x) => model.nodes.has(x))
        .sort((a, b) => model.nodes.get(a)!.level - model.nodes.get(b)!.level);
      for (const x of byLevel) {
        const node = model.getNode(x);
        if (node && model.isLazy(node) && id === this.requestId)
          await model.loadNode(node, { force: true });
      }
      if (id !== this.requestId) return;
      emit('query-loaded', {
        requestId: id,
        matchCount: res.matchCount,
        ancestorPaths: res.ancestorPaths,
      });
      this.grid.requestUpdate();
    } catch (error) {
      if (id !== this.requestId) return;
      this.serverError = error;
      emit('query-error', { requestId: id, error });
      this.grid.requestUpdate();
    }
  }

  cancelRequest(): void {
    this.abort?.abort();
    this.requestId++;
  }

  retryQuery(): Promise<void> {
    return this.reload(false);
  }
}
