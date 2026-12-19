import { type TreeGridState, type TreeStatePart, WATCH, type TreePersistState, type StorageAdapter, type TreePersistence, slicePart, type TreeStateProps, type GridStateSlice, DEFAULT_SLICES, type TreeStateStorage } from './tree-state-types.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { devWarn } from '../../base/dev-warn.js';

/** Fields, persistence settings and the readable state of the grid state manager. */
export abstract class TreeStateBase {
  abstract flushPersist(): Promise<boolean>;
  abstract restorePersisted(): Promise<boolean>;
  protected pendingState:
    { state: TreeGridState; parts?: readonly TreeStatePart[] } | undefined;

  protected timer: ReturnType<typeof setTimeout> | undefined;

  protected emitTimer: ReturnType<typeof setTimeout> | undefined;

  protected restored = false;

  protected applying = false;

  persistErrors: unknown[] = [];

  lastDropped: string[] = [];

  protected listener = (): void => this.changed();


  protected memory = new Map<string, string>();

  protected initialApplied = false;

  protected tabListener = (e: Event): void => {
    const p = this.persist();
    if (!p?.syncTabs || (e as StorageEvent).key !== p.key) return;
    void this.restorePersisted();
  };

  protected pageHide = (): void => {
    if (this.timer) {
      clearTimeout(this.timer);
      void this.flushPersist();
    }
  };


  constructor(protected readonly grid: WarTreeGrid) {
    for (const n of WATCH) grid.addEventListener(n, this.listener);
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', this.pageHide);
      window.addEventListener('storage', this.tabListener);
    }
  }

  /** The effective persistence settings: persistence wins over persistState. */
  protected persist():
    | (Omit<TreePersistState, 'storage'> & {
        storage?: TreePersistState['storage'] | 'memory' | StorageAdapter;
        version?: number;
        migrate?: TreePersistence['migrate'];
        restoreBeforeRender?: boolean;
        syncTabs?: boolean;
      })
    | undefined {
    const n = this.g.persistence;
    if (n)
      return {
        key: n.key,
        storage: n.storage as TreePersistState['storage'],
        parts: n.slices?.map(slicePart),
        debounceMs: n.debounceMs,
        version: n.version,
        migrate: n.migrate,
        restoreBeforeRender: n.restoreBeforeRender,
        syncTabs: n.syncTabs,
      };
    const own = this.g.persistState;
    const parts = (
      this.grid as unknown as { stateParts?: TreePersistState['parts'] }
    ).stateParts;
    return own && parts ? { ...own, parts } : own;
  }

  protected get g(): WarTreeGrid & TreeStateProps {
    return this.grid;
  }

  protected fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }


  protected get hasData(): boolean {
    return this.grid.getRootNodes().length > 0;
  }


  // ------------------------------------------------------------- snapshot

  protected expansionPart(): NonNullable<TreeGridState['expansion']> {
    const ex = this.grid.getExpansionState();
    const expanded = [...ex.expanded];
    const parents: string[] = [];
    this.grid.forEachNode((n) => {
      if (n.children.length || n.loadState !== 'idle') parents.push(n.id);
    });
    const collapsed = parents.filter((id) => !expanded.includes(id));
    const mode = this.g.expansionStateMode ?? 'expanded';
    const pick =
      mode === 'collapsed-exceptions' ||
      (mode === 'auto' && collapsed.length < expanded.length)
        ? 'collapsed-exceptions'
        : 'expanded';
    return pick === 'expanded'
      ? { mode: 'expanded', ids: expanded, routes: [...ex.routes] }
      : { mode: 'collapsed-exceptions', ids: collapsed };
  }


  getState(parts?: readonly GridStateSlice[]): TreeGridState {
    const list = parts?.length ? parts : (this.g.stateSlices ?? DEFAULT_SLICES);
    const want = new Set(list.map(slicePart));
    const version = this.persist()?.version ?? this.g.stateVersion ?? 1;
    const state: TreeGridState = { version, schemaVersion: version };
    if (want.has('columns')) state.columns = this.grid.getColumnState();
    if (want.has('sort')) state.sort = this.grid.getSortModel();
    if (want.has('filters')) state.filters = this.grid.getFilterModel();
    if (want.has('expansion')) state.expansion = this.expansionPart();
    if (want.has('selection')) state.selection = this.grid.getSelectionState();
    if (want.has('scroll')) state.scroll = { top: this.grid.scrollTop };
    if (want.has('focus')) {
      const f = this.grid.a11y.focusedCell;
      state.focus = f ? { key: f.rowId, columnId: f.colId } : null;
    }
    const plug = this.grid.pluginHost.sliceState();
    if (
      plug &&
      (!parts?.length || (parts as readonly string[]).includes('plugins'))
    )
      state.plugins = plug;
    return state;
  }


  // ----------------------------------------------------------- persistence

  /** One get/set/remove view of whatever storage is configured; memory when none is usable. */
  protected storage(): StorageAdapter | undefined {
    const p = this.persist();
    if (!p) return undefined;
    const mem: StorageAdapter = {
      get: (k) => this.memory.get(k) ?? null,
      set: (k, v) => void this.memory.set(k, v),
      remove: (k) => void this.memory.delete(k),
    };
    const st = p.storage;
    if (st === 'memory') return mem;
    if (st && typeof st === 'object') {
      const a = st as Partial<StorageAdapter & TreeStateStorage>;
      if (a.get && a.set)
        return {
          get: a.get.bind(a),
          set: a.set.bind(a),
          remove: (k) => (a.remove ? a.remove(k) : a.set!(k, '')),
        };
      return {
        get: (k) => a.getItem!(k),
        set: (k, v) => a.setItem!(k, v),
        remove: (k) => (a.removeItem ? a.removeItem(k) : a.setItem!(k, '')),
      };
    }
    try {
      const w = st === 'session' ? sessionStorage : localStorage;
      w.getItem('__war_probe__');
      return {
        get: (k) => w.getItem(k),
        set: (k, v) => w.setItem(k, v),
        remove: (k) => w.removeItem(k),
      };
    } catch {
      devWarn(
        'war-tree-grid',
        'storage unavailable; persistence falls back to memory',
        true,
      );
      return mem;
    }
  }


  protected fail(e: unknown): void {
    this.persistErrors.push(e);
    this.fire('state-persist-error', { error: e });
    this.g.onPersistenceError?.(e);
    devWarn(
      'war-tree-grid',
      `state persistence failed: ${String((e as Error)?.message ?? e)}`,
      true,
    );
  }


  protected changed(): void {
    if (this.applying) return;
    clearTimeout(this.emitTimer);
    this.emitTimer = setTimeout(() => {
      const state = this.getState();
      this.g.onStateChange?.(state);
      this.fire('state-change', { state });
    }, 0);
    const p = this.persist();
    if (!p) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      void this.flushPersist();
    }, p.debounceMs ?? 250);
  }


  protected hasRowIds(): boolean {
    const o = this.grid.model.opt as Record<string, unknown>;
    if (o['getRowId'] || o['getNodeId'] || o['idField']) return true;
    const first = this.grid.getRootNodes()[0]?.row as
      Record<string, unknown> | undefined;
    return !!first && typeof first === 'object' && 'id' in first;
  }
}
