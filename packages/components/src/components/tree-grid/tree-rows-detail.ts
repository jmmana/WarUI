import { TreeNode, nodeState, type TreeRow } from './tree-model.js';
import { nothing, html } from 'lit';
import { TreeRowsRules } from './tree-rows-rules.js';

/** Detail panels: open state, loading, heights and rendering. */
export abstract class TreeRowsDetail extends TreeRowsRules {
  // ----------------------------------------------------------- detail panels

  detailEnabled(node: TreeNode): boolean {
    const d = this.g.detailPanel;
    return !!d && (d.enabled ? !!d.enabled(nodeState(node).row) : true);
  }

  isDetailOpen(id: string): boolean {
    return this.detailOpen.has(id);
  }

  toggleDetail(id: string, open?: boolean): boolean {
    const node = this.grid.getNodeById(id);
    const d = this.g.detailPanel;
    if (!node || !d || !this.detailEnabled(node)) return false;
    const next = open ?? !this.detailOpen.has(id);
    if (next === this.detailOpen.has(id)) return next;
    if (next) {
      if (d.multiple === false) this.detailOpen.clear();
      this.detailOpen.add(id);
      void this.loadDetail(node);
    } else this.detailOpen.delete(id);
    this.fire('detail-toggle', { id, open: next });
    this.grid.requestUpdate();
    return next;
  }

  async loadDetail(node: TreeNode, force = false): Promise<void> {
    const d = this.g.detailPanel;
    if (!d?.loadData) return;
    const st = this.detailState.get(node.id);
    if (!force && d.cache !== false && st?.status === 'ready') return;
    if (st?.status === 'loading') return;
    this.detailState.set(node.id, { status: 'loading' });
    this.grid.requestUpdate();
    try {
      const data = await d.loadData(nodeState(node).row);
      this.detailState.set(node.id, { status: 'ready', data });
    } catch (error) {
      this.detailState.set(node.id, {
        status: 'error',
        error: error instanceof Error ? error.message : String(error),
      });
    }
    this.grid.requestUpdate();
  }

  detailHeight(key: string): number {
    const d = this.g.detailPanel;
    if (!d || !this.detailOpen.has(key)) return 0;
    return typeof d.height === 'number'
      ? d.height
      : (this.detailHeights.get(key) ?? 120);
  }

  measureDetails(): void {
    let changed = false;
    for (const el of this.grid.shadowRoot?.querySelectorAll<HTMLElement>(
      '.detail[data-detail]',
    ) ?? []) {
      const id = el.dataset['detail']!;
      const h = el.offsetHeight;
      if (h && this.detailHeights.get(id) !== h) {
        this.detailHeights.set(id, h);
        changed = true;
      }
    }
    if (changed && this.g.detailPanel?.height !== undefined)
      if (this.g.detailPanel.height === 'auto') this.grid.requestUpdate();
  }

  renderToggle(node: TreeNode): unknown {
    if (!this.detailEnabled(node)) return nothing;
    const open = this.detailOpen.has(node.id);
    return html`<button
      type="button"
      class="detail-toggle"
      data-detail-toggle=${node.id}
      aria-expanded=${String(open)}
      aria-controls=${`detail-${node.id}`}
      aria-label=${open
        ? this.grid.intl.getBuiltInText('ui.hideDetails', 'Hide details')
        : this.grid.intl.getBuiltInText('ui.showDetails', 'Show details')}
      @click=${(e: Event) => {
        e.stopPropagation();
        this.toggleDetail(node.id);
      }}
    >
      ${open ? '▾' : '▸'}
    </button>`;
  }

  renderDetail(row: TreeRow, label: string): unknown {
    const d = this.g.detailPanel;
    const node = row.node;
    if (!d || !this.detailOpen.has(node.id)) return nothing;
    const st = this.detailState.get(node.id);
    const rowData = nodeState(node).row;
    let body: unknown;
    if (d.loadData && (!st || st.status === 'loading'))
      body = html`<span class="notice" role="status">${this.grid.intl.getBuiltInText('loadingText', 'Loading')}</span>`;
    else if (st?.status === 'error')
      body = html`<span class="notice" role="alert">${st.error}</span>
        <button
          type="button"
          class="retry"
          data-detail-retry=${node.id}
          @click=${() => void this.loadDetail(node, true)}
        >
          Retry
        </button>`;
    else if (d.nestedGridOptions && Array.isArray(st?.data))
      body = html`<war-tree-grid
        class="nested"
        .data=${st.data}
        .columns=${d.nestedGridOptions['columns']}
        .defaultExpandDepth=${d.nestedGridOptions['defaultExpandDepth']}
      ></war-tree-grid>`;
    else body = d.template?.(rowData, node, st?.data) ?? nothing;
    return html`<div
      class="detail"
      role="region"
      id=${`detail-${node.id}`}
      data-detail=${node.id}
      aria-label=${label}
      aria-busy=${st?.status === 'loading' ? 'true' : nothing}
      @keydown=${(e: KeyboardEvent) => this.detailKey(e, node.id)}
    >
      ${body}
    </div>`;
  }

  protected detailKey(e: KeyboardEvent, id: string): void {
    if (e.key === 'ArrowUp' && e.ctrlKey) {
      e.stopPropagation();
      e.preventDefault();
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>(`.row[data-key="${CSS.escape(id)}"]`)
        ?.focus();
    }
  }
}
