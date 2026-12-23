import type { PropertyValues } from 'lit';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeSelectionProps, Snap } from './tree-selection-types.js';
import { TreeSelectionPointer } from './tree-selection-pointer.js';

/** Property sync, pruning and state restore of the selection. */
export abstract class TreeSelectionSync extends TreeSelectionPointer {
  // -------------------------------------------------------- lifecycle

  protected pruneMissing(): void {
    const model = this.grid.model;
    const gone = [...this.inc, ...this.exc].filter((k) => !model.getNode(k));
    if (!gone.length) return;
    if (this.g.selectionRemovedRowPolicy === 'retain') return;
    const s = this.clone();
    for (const k of gone) {
      s.inc.delete(k);
      s.exc.delete(k);
    }
    this.inc = s.inc;
    this.exc = s.exc;
    this.version++;
    this.fire('selection-changed', {
      source: 'data-refresh',
      added: [],
      removed: gone,
    });
  }




  sync(changed: PropertyValues): void {
    const g = this.g;
    if (this.lastRev !== this.grid.model.rev) {
      if (this.lastRev >= 0) this.pruneMissing();
      this.lastRev = this.grid.model.rev;
    }
    this.applySelectedRowKeys(changed, g);
    if (
      changed.has('selectionMode') &&
      this.mode === 'none' &&
      changed.get('selectionMode') !== undefined
    ) {
      this.inc = new Set();
      this.exc = new Set();
      this.all = false;
      this.version++;
    }
    this.syncSelectionUnit(changed);
    if (
      ['isRowSelectable', 'rowSelectableField', 'parentStateFromVisible'].some(
        (k) => changed.has(k),
      )
    ) {
      this.version++;
      this.lockReconcile();
    }
  }




  /** Applies the controlled selectedRowKeys to the selection. */
  protected applySelectedRowKeys(
    changed: PropertyValues,
    g: WarTreeGrid & TreeSelectionProps,
  ) {
    if (changed.has('selectedRowKeys') && g.selectedRowKeys) {
      const key = JSON.stringify(g.selectedRowKeys);
      if (key !== this.lastKeys) {
        this.lastKeys = key;
        const s = this.clone();
        s.inc.clear();
        s.exc.clear();
        s.all = false;
        for (const k of g.selectedRowKeys) {
          const n = this.grid.model.getNode(String(k));
          if (n) this.setChecked(s, n, true, false);
        }
        this.inc = s.inc;
        this.exc = s.exc;
        this.all = false;
        this.version++;
      }
    }
  }




  /** Resets or clears the selection when the unit or cascade mode changes. */
  protected syncSelectionUnit(changed: PropertyValues) {
    if (
      changed.has('selectionUnit') ||
      changed.has('cascadeMode') ||
      changed.has('cascadeDirection')
    ) {
      this.version++;
      if (
        changed.has('selectionUnit') &&
        changed.get('selectionUnit') === undefined
      )
        this.lastUnit = this.unit;
      else if (changed.has('selectionUnit')) {
        const nextUnit = this.unit;
        if (this.lastUnit !== nextUnit) {
          const wasRow = this.lastUnit === 'row';
          this.lastUnit = nextUnit;
          if (wasRow) {
            if (this.inc.size || this.exc.size || this.all) {
              this.inc = new Set();
              this.exc = new Set();
              this.all = false;
              this.fire('selection-changed', {
                source: 'mode',
                added: [],
                removed: [],
              });
            }
          } else if (
            nextUnit === 'row' &&
            (this.cells.size || this.ranges.length)
          ) {
            this.cells.clear();
            this.ranges = [];
            this.fire('cell-selection-changed', { cells: [] });
          }
        }
      }
    }
  }




  /** Drops selection of rows that became non-selectable. */
  protected lockReconcile(): void {
    const model = this.grid.model;
    const bad = [...this.inc].filter((k) => {
      const n = model.getNode(k);
      return n && !this.selectable(n);
    });
    if (!bad.length) return;
    const s = this.clone();
    for (const k of bad) s.inc.delete(k);
    void this.commit(s, 'data-refresh');
  }




  /** Reconciles the selection after a filter was applied. */
  onFilterApplied(): void {
    if (this.g.selectionFilterPolicy !== 'clearHidden' || this.mode === 'none')
      return;
    const vis = this.visibleSet();
    if (!vis) return;
    const hidden = this.getSelectedKeys({ includeHidden: true }).filter(
      (k) => !vis.has(k),
    );
    if (!hidden.length) return;
    void this.run((s) => {
      for (const k of hidden)
        this.setChecked(s, this.grid.model.getNode(k)!, false, false);
    }, 'filter-reconcile');
  }




  getSelectionState() {
    return {
      version: 1,
      all: this.all,
      cascading: this.cascading,
      included: [...this.inc].sort(),
      excluded: [...this.exc].sort(),
    };
  }



  setSelectionState(
    raw: unknown,
    options: { unknownKeys?: 'ignore' | 'keep' | 'report' } = {},
  ): { ok: boolean; unknown: string[]; reason?: string } {
    const st = raw as {
      version?: number;
      all?: boolean;
      included?: string[];
      excluded?: string[];
      keys?: string[];
    } | null;
    if (!st || typeof st !== 'object')
      return { ok: false, unknown: [], reason: 'invalid state' };
    const version = st.version ?? 0;
    if (version > 1)
      return {
        ok: false,
        unknown: [],
        reason: `unsupported version ${version}`,
      };
    const included = st.included ?? st.keys ?? [];
    const excluded = st.excluded ?? [];
    const model = this.grid.model;
    const unknown = [...included, ...excluded].filter((k) => !model.getNode(k));
    const keep = options.unknownKeys === 'keep';
    const s: Snap = {
      inc: new Set(included.filter((k) => keep || model.getNode(k))),
      exc: new Set(excluded.filter((k) => keep || model.getNode(k))),
      all: !!st.all,
    };
    void this.commit(s, 'restore');
    this.fire('selection-state-restored', { unknownKeys: unknown, version });
    return { ok: true, unknown };
  }




  /** Concrete keys of the logical selection, loading lazy branches on request. */
  async resolveSelection(options: { load?: boolean } = {}): Promise<string[]> {
    const model = this.grid.model;
    if (options.load)
      for (const id of [...this.inc]) {
        const node = model.getNode(id);
        if (node && model.isLazy(node))
          await model.loadNode(node, { force: false });
      }
    return this.getSelectedKeys();
  }
}
