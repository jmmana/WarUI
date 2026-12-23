import { TreeNode } from './tree-model.js';
import { html, nothing } from 'lit';
import { TreeServerCore } from './tree-server-core.js';

/** Paged loading: pages, children, status and load-more. */
export abstract class TreeServerPaging extends TreeServerCore {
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

  protected async fetchChildren(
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

  renderStatus(): unknown {
    if (this.loadError !== undefined)
      return html`<div class="row notice-row" role="row" data-load-error>
        <div role="gridcell" class="cell">
          <span class="notice" role="alert">${this.grid.intl.getBuiltInText('ui.pageFailed', 'Could not load this page')}</span>
          <button
            type="button"
            class="retry"
            data-retry-page
            @click=${() => void this.retryPage()}
          >
            ${this.grid.intl.getBuiltInText('ui.retry', 'Retry')}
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
        )}<span class="sr-only" role="status">${this.grid.intl.getBuiltInText('loadingText', 'Loading')}</span>`;
    }
    return nothing;
  }
}
