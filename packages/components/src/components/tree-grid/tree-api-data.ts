import { nodeState, type TreeTransaction } from './tree-model.js';
import type { RowDataUpdate } from './tree-api-types.js';
import { TreeApiSelection } from './tree-api-selection.js';

/** Refreshing, reloading and updating the data of the grid. */
export abstract class TreeApiData extends TreeApiSelection {
  // --------------------------------------------------------------- refresh
  /** Re-renders the templates of the given cells only. */
  refreshCells(
    options: { keys?: readonly string[]; columns?: readonly string[] } = {},
  ): void {
    if (!this.live('refreshCells')) return;
    this.grid.intl.invalidateTemplates(options.keys, options.columns);
    this.grid.requestUpdate();
  }

  refreshRows(keys: readonly string[]): void {
    this.refreshCells({ keys });
  }

  /** Re-renders everything. */
  redraw(): void {
    if (!this.live('redraw')) return;
    this.grid.intl.invalidateTemplates();
    this.grid.requestUpdate();
  }

  /** Runs sort and filter again over the current data. */
  reapplyModels(): void {
    if (!this.live('reapplyModels')) return;
    this.grid.query.version++;
    this.grid.requestUpdate();
  }

  /** Reloads the children of a lazy node; rejects when the load fails. */
  async reloadChildren(key: string): Promise<void> {
    if (!this.live('reloadChildren')) return;
    await this.grid.reloadChildren(key);
    const node = this.grid.getNodeById(key);
    if (node && nodeState(node).loadState === 'error')
      throw new Error(
        String(
          (nodeState(node).error as Error | undefined)?.message ??
            `could not load children of ${key}`,
        ),
      );
  }

  /** Replaces the data; with preserveState the expansion and selection of surviving keys stay. */
  async setRowData(
    data: readonly unknown[],
    options: { preserveState?: boolean } = {},
  ): Promise<void> {
    if (!this.live('setRowData')) return;
    const expanded = [...this.grid.model.expanded];
    const selected = this.grid.getSelectedKeys();
    this.grid.data = data;
    await this.grid.updateComplete;
    if (options.preserveState) {
      this.state.silently(() => {
        this.grid.setExpansionState({
          expanded: expanded.filter((k) => this.grid.getNodeById(k)),
        });
        void this.grid.setSelection(
          selected.filter((k) => this.grid.getNodeById(k)),
        );
      });
      await this.grid.updateComplete;
    }
    this.g.onRowDataUpdated?.({
      added: 0,
      updated: 0,
      removed: 0,
      moved: 0,
      source: 'setRowData',
    });
  }

  /** Adds, updates and removes rows; one onRowDataUpdated reports the summary. */
  applyTransaction(tx: TreeTransaction): RowDataUpdate {
    if (!this.live('applyTransaction'))
      return {
        added: 0,
        updated: 0,
        removed: 0,
        moved: 0,
        source: 'transaction',
      };
    let txn = tx;
    const ok = this.grid.middlewareHost.runSync(
      'transaction',
      tx,
      (t) => (txn = t as TreeTransaction),
    );
    if (!ok)
      return {
        added: 0,
        updated: 0,
        removed: 0,
        moved: 0,
        source: 'transaction',
      };
    const r = this.grid.applyTransaction(txn);
    const summary: RowDataUpdate = {
      added: r.added.length,
      updated: r.updated.length,
      removed: r.removed.length,
      moved: r.moved.length,
      source: 'transaction',
    };
    this.g.onRowDataUpdated?.(summary);
    return summary;
  }
}
