import type { WarTreeGrid } from './war-tree-grid.js';
import { sourceOf } from './tree-api-events.js';
import { TreeApiStateBase } from './tree-api-state-base.js';

/** Listeners that report expansion, sort, selection and edit events. */
export abstract class TreeApiStateListeners extends TreeApiStateBase {
  /** Reports expansion changes and holds back controlled expansion. */
  protected listenExpansion(grid: WarTreeGrid): void {
    grid.addEventListener('war-expansion-state-change', (e) => {
      if (this.applying) return;
      const d = (
        e as CustomEvent<{
          expanded?: string[];
          collapsed?: string[];
          source?: string;
          reason?: string;
        }>
      ).detail;
      if (d.reason === 'init' || d.reason === 'data' || d.reason === 'restore')
        return;
      const opened = d.expanded ?? [];
      const closed = d.collapsed ?? [];
      const one = opened.length + closed.length === 1;
      this.notifyExpanded({
        nextKeys: [...this.grid.model.expanded],
        key: one ? (opened[0] ?? closed[0]) : undefined,
        expanded: one ? opened.length === 1 : undefined,
        source: sourceOf(d.source),
      });
    });
    for (const open of [true, false])
      grid.addEventListener(
        open ? 'war-before-row-expand' : 'war-before-row-collapse',
        (e) => {
          if (this.applying || this.g.expandedKeys === undefined) return;
          const d = (e as CustomEvent<{ rowId: string; source?: string }>)
            .detail;
          e.preventDefault();
          const next = new Set(this.grid.model.expanded);
          if (open) next.add(d.rowId);
          else next.delete(d.rowId);
          this.notifyExpanded({
            nextKeys: [...next],
            key: d.rowId,
            expanded: open,
            source: sourceOf(d.source),
          });
        },
      );
  }




  /** Reports sort model changes to the controlled callback. */
  protected listenSort(grid: WarTreeGrid): void {
    grid.addEventListener('war-sort-changed', (e) => {
      const d = (
        e as CustomEvent<{
          sortModel: readonly unknown[];
          previous: readonly unknown[];
          source?: string;
          controlled?: boolean;
        }>
      ).detail;
      this.g.onSortModelChange?.({
        sortModel: d.sortModel,
        previous: d.previous,
        source: d.source === 'api' ? 'api' : 'user',
        controlled: d.controlled,
      });
    });
  }




  /** Reports selection changes and holds back controlled selection. */
  protected listenSelection(grid: WarTreeGrid): void {
    grid.addEventListener('war-selection-changing', (e) => {
      if (this.applying || this.g.selectedKeys === undefined) return;
      const d = (
        e as CustomEvent<{
          source?: string;
          added: string[];
          removed: string[];
          cancel(): void;
        }>
      ).detail;
      d.cancel();
      e.preventDefault();
      const next = new Set(this.grid.getSelectedKeys());
      for (const k of d.added) next.add(k);
      for (const k of d.removed) next.delete(k);
      this.g.onSelectionChange?.({
        nextKeys: [...next],
        added: [...d.added],
        removed: [...d.removed],
        source: d.source ?? 'api',
      });
    });
    grid.addEventListener('war-selection-changed', (e) => {
      if (this.applying) return;
      const d = (
        e as CustomEvent<{
          source?: string;
          added?: string[];
          removed?: string[];
        }>
      ).detail;
      this.g.onSelectionChange?.({
        nextKeys: this.grid.getSelectedKeys(),
        added: [...(d.added ?? [])],
        removed: [...(d.removed ?? [])],
        source: d.source ?? 'api',
      });
    });
  }




  /** Reports edit start, commit and cancel to their callbacks. */
  protected listenEdits(grid: WarTreeGrid): void {
    for (const [name, prop] of [
      ['war-edit-start', 'onEditStart'],
      ['war-edit-commit', 'onEditCommit'],
      ['war-edit-cancel', 'onEditCancel'],
    ] as const)
      grid.addEventListener(name, (e) => {
        const d = (
          e as CustomEvent<{
            id: string;
            field?: string;
            oldValue?: unknown;
            newValue?: unknown;
          }>
        ).detail;
        const col = this.grid.edit.cell?.col ?? d.field ?? '';
        this.g[prop]?.({
          key: d.id,
          columnId: col,
          field: d.field,
          oldValue: d.oldValue,
          newValue: d.newValue,
          source: this.api.inApiCall ? 'api' : 'user',
        });
      });
  }
}
