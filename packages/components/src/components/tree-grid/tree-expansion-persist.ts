import type { TreeStorageAdapter } from './tree-expansion-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeExpansionBase } from './tree-expansion-base.js';

/** Persisting and restoring the expansion state. */
export abstract class TreeExpansionPersist extends TreeExpansionBase {
  // ----------------------------------------------------------- persistence

  protected adapter(): TreeStorageAdapter | undefined {
    const p = this.grid.expansionPersistence;
    if (!p) return undefined;
    if (p.adapter) return p.adapter;
    const kind = p.storage ?? 'local';
    try {
      const store = kind === 'session' ? sessionStorage : localStorage;
      return {
        load: () => JSON.parse(store.getItem(p.key) ?? 'null') as unknown,
        save: (state) => store.setItem(p.key, JSON.stringify(state)),
      };
    } catch {
      this.warnPersist('storage is unavailable');
      return undefined;
    }
  }


  protected warnPersist(why: string): void {
    if (this.persistWarned) return;
    this.persistWarned = true;
    devWarn('war-tree-grid', `expansion persistence: ${why}.`, true);
  }


  protected loadPersisted(): void {
    const adapter = this.adapter();
    if (!adapter) return;
    try {
      const value = adapter.load();
      if (value && typeof (value as Promise<unknown>).then === 'function') {
        void (value as Promise<unknown>).then(
          (state) => this.applyPersisted(state),
          () => this.warnPersist('load failed'),
        );
      } else this.persistedNow(value);
    } catch {
      this.warnPersist('load failed');
    }
  }


  protected persistedNow(state: unknown): void {
    const ids = (state as { expanded?: unknown } | null)?.expanded;
    if (Array.isArray(ids))
      this.grid.model.opt.persistedExpanded = ids.map(String);
  }


  protected applyPersisted(state: unknown): void {
    const ids = (state as { expanded?: unknown } | null)?.expanded;
    if (Array.isArray(ids))
      this.setState({ expanded: ids.map(String) }, 'restore');
  }


  protected scheduleSave(): void {
    if (!this.grid.expansionPersistence) return;
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      try {
        const result = this.adapter()?.save(this.grid.getExpansionState());
        if (result && typeof (result as Promise<unknown>).catch === 'function')
          (result as Promise<unknown>).catch(() =>
            this.warnPersist('save failed'),
          );
      } catch {
        this.warnPersist('save failed');
      }
    }, 250);
  }


  clearPersisted(): void {
    const p = this.grid.expansionPersistence;
    if (!p) return;
    try {
      if (p.adapter) void p.adapter.save(null);
      else
        (p.storage === 'session' ? sessionStorage : localStorage).removeItem(
          p.key,
        );
    } catch {
      this.warnPersist('clear failed');
    }
  }


  /** Applies a saved state in one batch (reason `restore`). */
  setState(
    state: { expanded?: readonly string[] },
    reason = 'restore',
  ): { applied: string[]; ignored: string[] } {
    const model = this.grid.model;
    const applied: string[] = [];
    const ignored: string[] = [];
    for (const id of state.expanded ?? []) {
      const node = model.getNode(id);
      if (node && !model.isLeafNode(node)) applied.push(id);
      else ignored.push(id);
    }
    for (const id of ignored)
      if (this.grid.expansionPersistence?.restoreLazy) this.pendingLazy.add(id);
    const now = new Set(applied);
    const collapsed = [...model.expanded].filter((id) => !now.has(id));
    for (const id of collapsed) model.expanded.delete(id);
    for (const id of applied) model.expanded.add(id);
    for (const id of applied) {
      const node = model.getNode(id);
      if (node && model.isLazy(node)) void model.loadNode(node);
    }
    model.host.emit('expansion-state-change', {
      reason,
      expanded: applied,
      collapsed,
      ignored,
    });
    model.host.changed();
    return { applied, ignored };
  }


  protected restorePendingLazy(): void {
    if (!this.pendingLazy.size) return;
    const model = this.grid.model;
    const ready = [...this.pendingLazy].filter((id) => model.getNode(id));
    for (const id of ready) {
      this.pendingLazy.delete(id);
      const node = model.getNode(id)!;
      if (!model.isLeafNode(node)) model.expanded.add(id);
    }
    if (ready.length) model.host.changed();
  }
}
