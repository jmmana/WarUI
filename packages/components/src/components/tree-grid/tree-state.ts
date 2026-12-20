/**
 * View state of war-tree-grid (A10): serialization of columns, sort, filters,
 * expansion, selection and scroll, URL-safe encoding, and persistence.
 */
import type { PropertyDeclarations, PropertyValues } from 'lit';
import { WATCH, TREE_STATE_PARTS, type TreeGridState, type TreePersistState } from './tree-state-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeStateApply } from './tree-state-apply.js';

export class TreeState extends TreeStateApply {
  static properties: PropertyDeclarations = {
    persistState: { attribute: false },
    persistence: { attribute: false },
    initialState: { attribute: false },
    stateSlices: { attribute: false },
    onStateChange: { attribute: false },
    onStateRestored: { attribute: false },
    onPersistenceError: { attribute: false },
    expansionStateMode: { attribute: 'expansion-state-mode' },
    migrateState: { attribute: false },
  };

  dispose(): void {
    clearTimeout(this.timer);
    clearTimeout(this.emitTimer);
    for (const n of WATCH) this.grid.removeEventListener(n, this.listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('pagehide', this.pageHide);
      window.removeEventListener('storage', this.tabListener);
    }
  }

  sync(changed: PropertyValues): void {
    if (changed.has('persistState') || changed.has('persistence'))
      this.restored = false;
    if (changed.has('initialState')) this.initialApplied = false;
  }

  async flushPersist(): Promise<boolean> {
    const p = this.persist();
    if (!p) return false;
    const s = this.storage();
    if (!s) {
      this.fail(new Error('storage unavailable'));
      return false;
    }
    if (
      (p.parts ?? TREE_STATE_PARTS).includes('expansion') &&
      !this.hasRowIds()
    ) {
      devWarn(
        'war-tree-grid',
        'persistState needs getRowId or idField; persistence is disabled.',
        true,
      );
      return false;
    }
    try {
      await s.set(p.key, JSON.stringify(this.getState(p.parts)));
      return true;
    } catch (e) {
      this.fail(e);
      return false;
    }
  }

  async restorePersisted(): Promise<boolean> {
    const p = this.persist();
    const s = this.storage();
    if (!p || !s) return false;
    try {
      const raw = await s.get(p.key);
      if (!raw) return false;
      let parsed: TreeGridState;
      try {
        parsed = JSON.parse(raw) as TreeGridState;
        if (!parsed || typeof parsed !== 'object')
          throw new Error('not an object');
      } catch (e) {
        devWarn(
          'war-tree-grid',
          `stored state under "${p.key}" is corrupt and was discarded: ${String((e as Error).message)}`,
          true,
        );
        void s.remove(p.key);
        return false;
      }
      const r = this.setState(parsed, p.parts ? { parts: p.parts } : {});
      this.g.onStateRestored?.({ state: parsed, source: 'storage' });
      this.fire('state-restored', { state: parsed, applied: r.applied });
      return true;
    } catch (e) {
      this.fail(e);
      return false;
    }
  }

  async clearPersistedState(): Promise<void> {
    const p = this.persist();
    const s = this.storage();
    clearTimeout(this.timer);
    this.timer = undefined;
    if (!p || !s) return;
    try {
      await s.remove(p.key);
    } catch (e) {
      this.fail(e);
    }
  }

  afterUpdate(): void {
    if (this.pendingState && this.hasData) {
      const { state, parts } = this.pendingState;
      this.pendingState = undefined;
      this.setState(state, parts ? { parts } : {});
    }
    const init = this.g.initialState;
    if (init && !this.initialApplied && this.hasData) {
      this.initialApplied = true;
      this.setState(init as TreeGridState);
      this.g.onStateRestored?.({
        state: init as TreeGridState,
        source: 'initial',
      });
    }
    const p = this.persist();
    const early = !!(p as { restoreBeforeRender?: boolean } | undefined)
      ?.restoreBeforeRender;
    if (
      p &&
      !this.restored &&
      (this.hasData || early) &&
      (p as TreePersistState).restore !== false
    ) {
      this.restored = true;
      void this.restorePersisted();
    }
  }
}

export type { TreeStatePart, GridStateSlice, TreeGridState, TreeStateStorage, StorageAdapter, TreePersistence, TreePersistState, TreeSetStateOptions, TreeSetStateResult, TreeStateProps } from './tree-state-types.js';

export { TREE_STATE_PARTS } from './tree-state-types.js';

export { treeEncodeState, treeDecodeState } from './tree-state-codec.js';
