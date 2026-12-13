/**
 * View state of war-tree-grid (A10): serialization of columns, sort, filters,
 * expansion, selection and scroll, URL-safe encoding, and persistence.
 */
import type { PropertyDeclarations, PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';

export type TreeStatePart =
  | 'columns'
  | 'sort'
  | 'filters'
  | 'expansion'
  | 'selection'
  | 'scroll'
  | 'focus';
/** Slice names accepted by api.getState and setState (filter is an alias of filters). */
export type GridStateSlice = TreeStatePart | 'filter';
export const TREE_STATE_PARTS: readonly TreeStatePart[] = [
  'columns',
  'sort',
  'filters',
  'expansion',
  'selection',
  'scroll',
];
const DEFAULT_SLICES: readonly TreeStatePart[] = TREE_STATE_PARTS;
const slicePart = (n: GridStateSlice): TreeStatePart =>
  n === 'filter' ? 'filters' : n;

export interface TreeGridState {
  version: number;
  schemaVersion?: number;
  plugins?: Record<string, unknown>;
  focus?: { key: string; columnId?: string } | null;
  columns?: unknown;
  sort?: unknown;
  filters?: unknown;
  expansion?: {
    mode: 'expanded' | 'collapsed-exceptions';
    ids: string[];
    routes?: string[][];
  };
  selection?: unknown;
  scroll?: { top: number };
}

export interface TreeStateStorage {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem?(key: string): void | Promise<void>;
}
/** Storage adapter of the persistence option: sync or async get/set/remove. */
export interface StorageAdapter {
  get(
    key: string,
  ): string | null | undefined | Promise<string | null | undefined>;
  set(key: string, value: string): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}
export interface TreePersistence {
  key: string;
  storage?: 'local' | 'session' | 'memory' | StorageAdapter | TreeStateStorage;
  slices?: readonly GridStateSlice[];
  debounceMs?: number;
  version?: number;
  migrate?: (state: unknown, from: number) => unknown;
  /** Apply the stored state as early as possible (before the first data render). */
  restoreBeforeRender?: boolean;
  /** Re-read the state when another tab writes the same key. */
  syncTabs?: boolean;
}
export interface TreePersistState {
  storage?: 'local' | 'session' | TreeStateStorage;
  key: string;
  parts?: readonly TreeStatePart[];
  debounceMs?: number;
  /** Read the stored state when the grid first has data. Default true. */
  restore?: boolean;
}
export interface TreeSetStateOptions {
  parts?: readonly TreeStatePart[];
}
export interface TreeSetStateResult {
  applied: TreeStatePart[];
  ignoredColumns: string[];
  pending: boolean;
  warnings: string[];
}

export interface TreeStateProps {
  persistState?: TreePersistState;
  persistence?: TreePersistence;
  initialState?: Partial<TreeGridState>;
  stateSlices?: readonly GridStateSlice[];
  onStateChange?: (state: TreeGridState) => void;
  onStateRestored?: (detail: {
    state: TreeGridState;
    source: 'storage' | 'initial';
  }) => void;
  onPersistenceError?: (error: unknown) => void;
  expansionStateMode?: 'expanded' | 'collapsed-exceptions' | 'auto';
  migrateState?: (state: unknown, from: number) => unknown;
}

const WATCH = [
  'war-column-state-change',
  'war-sort-changed',
  'war-filter-changed',
  'war-expansion-state-change',
  'war-selection-changed',
];

export const treeEncodeState = (state: unknown): string => {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const treeDecodeState = (text: string): TreeGridState => {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes)) as TreeGridState;
};

export class TreeState {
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

  private pendingState:
    { state: TreeGridState; parts?: readonly TreeStatePart[] } | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private emitTimer: ReturnType<typeof setTimeout> | undefined;
  private restored = false;
  private applying = false;
  persistErrors: unknown[] = [];
  lastDropped: string[] = [];
  private listener = (): void => this.changed();

  private memory = new Map<string, string>();
  private initialApplied = false;
  private tabListener = (e: Event): void => {
    const p = this.persist();
    if (!p?.syncTabs || (e as StorageEvent).key !== p.key) return;
    void this.restorePersisted();
  };
  private pageHide = (): void => {
    if (this.timer) {
      clearTimeout(this.timer);
      void this.flushPersist();
    }
  };

  constructor(private readonly grid: WarTreeGrid) {
    for (const n of WATCH) grid.addEventListener(n, this.listener);
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', this.pageHide);
      window.addEventListener('storage', this.tabListener);
    }
  }
  /** The effective persistence settings: persistence wins over persistState. */
  private persist():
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
  private get g(): WarTreeGrid & TreeStateProps {
    return this.grid;
  }
  private fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }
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

  private get hasData(): boolean {
    return this.grid.getRootNodes().length > 0;
  }

  // ------------------------------------------------------------- snapshot

  private expansionPart(): NonNullable<TreeGridState['expansion']> {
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

  // --------------------------------------------------------------- restore

  setState(
    input: TreeGridState | string,
    options: TreeSetStateOptions & {
      slices?: readonly GridStateSlice[];
      silent?: boolean;
    } = {},
  ): TreeSetStateResult {
    if (options.slices && !options.parts)
      options = { ...options, parts: options.slices.map(slicePart) };
    const warnings: string[] = [];
    const result: TreeSetStateResult = {
      applied: [],
      ignoredColumns: [],
      pending: false,
      warnings,
    };
    let state = typeof input === 'string' ? treeDecodeState(input) : input;
    const have =
      (state as { version?: number }).version ??
      (state as { schemaVersion?: number }).schemaVersion ??
      0;
    const want = this.persist()?.version ?? this.g.stateVersion ?? 1;
    if (have > want) {
      warnings.push(
        `state version ${have} is newer than ${want} and was ignored`,
      );
      for (const w of warnings) devWarn('war-tree-grid', w, true);
      return result;
    }
    if (have !== want) {
      const migrate = this.persist()?.migrate ?? this.g.migrateState;
      if (migrate) state = migrate(state, have) as TreeGridState;
      else
        warnings.push(
          `state version ${have} differs from ${want} and no migrateState is set`,
        );
    }
    if (!this.hasData && this.grid.data == null) {
      this.pendingState = {
        state,
        ...(options.parts ? { parts: options.parts } : {}),
      };
      result.pending = true;
      return result;
    }
    const parts = new Set(
      options.parts?.length ? options.parts : TREE_STATE_PARTS,
    );
    this.applying = true;
    try {
      if (parts.has('columns') && state.columns !== undefined) {
        const r = this.grid.applyColumnState(state.columns) as {
          ignored?: string[];
        };
        result.ignoredColumns = r?.ignored ?? [];
        if (result.ignoredColumns.length)
          warnings.push(
            `ignored unknown columns: ${result.ignoredColumns.join(', ')}`,
          );
        result.applied.push('columns');
      }
      if (parts.has('sort') && state.sort !== undefined) {
        this.grid.setSortModel(state.sort as unknown[]);
        result.applied.push('sort');
      }
      if (parts.has('filters') && state.filters !== undefined) {
        const known = new Set(
          this.grid.colsUi.cols.leaves(true).map((l) => l.id),
        );
        const f = JSON.parse(JSON.stringify(state.filters)) as {
          columns?: Record<string, unknown>;
        };
        for (const id of Object.keys(f.columns ?? {}))
          if (!known.has(id)) {
            delete f.columns![id];
            warnings.push(`filter on removed column "${id}" dropped`);
          }
        this.grid.setFilterModel(f);
        result.applied.push('filters');
      }
      if (parts.has('expansion') && state.expansion) {
        this.applyExpansion(state.expansion);
        result.applied.push('expansion');
      }
      if (parts.has('selection') && state.selection !== undefined) {
        this.grid.setSelectionState(state.selection);
        result.applied.push('selection');
      }
      if (parts.has('scroll') && state.scroll) {
        this.grid.setScrollTop(state.scroll.top);
        result.applied.push('scroll');
      }
      if (options.parts?.includes('focus') && state.focus?.key) {
        if (this.grid.getNodeById(state.focus.key)) {
          void this.grid.api.focusNode(state.focus.key);
          result.applied.push('focus');
        }
      }
    } finally {
      this.applying = false;
    }
    if (result.applied.length && !options.silent) {
      this.g.onStateChange?.(this.getState());
      this.fire('state-change', { state: this.getState(), source: 'setState' });
      this.grid.a11y.announce('viewApplied', {}, 'state');
    }
    if (
      !options.parts?.length ||
      (options.parts as readonly string[]).includes('plugins')
    )
      this.grid.pluginHost.applySlices(state.plugins);
    for (const w of warnings) devWarn('war-tree-grid', w, true);
    return result;
  }

  private applyExpansion(ex: NonNullable<TreeGridState['expansion']>): void {
    const exists = (id: string) => !!this.grid.getNodeById(id);
    const dropped = ex.ids.filter((id) => !exists(id));
    this.lastDropped = dropped;
    if (dropped.length)
      devWarn(
        'war-tree-grid',
        `expansion ids no longer exist: ${dropped.join(', ')}`,
        true,
      );
    if (ex.mode === 'collapsed-exceptions') {
      const skip = new Set(ex.ids);
      const all: string[] = [];
      this.grid.forEachNode((n) => {
        if ((n.children.length || n.loadState !== 'idle') && !skip.has(n.id))
          all.push(n.id);
      });
      void this.grid.restoreExpansionState({ expanded: all });
      return;
    }
    // ancestor first, so lazy children can load before their own expansion
    const routes = (ex.routes ?? []).filter((r) => r.length);
    void this.grid.restoreExpansionState({
      expanded: ex.ids.filter(exists),
      ...(routes.length ? { routes } : {}),
    });
  }

  // ----------------------------------------------------------- persistence

  /** One get/set/remove view of whatever storage is configured; memory when none is usable. */
  private storage(): StorageAdapter | undefined {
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

  private fail(e: unknown): void {
    this.persistErrors.push(e);
    this.fire('state-persist-error', { error: e });
    this.g.onPersistenceError?.(e);
    devWarn(
      'war-tree-grid',
      `state persistence failed: ${String((e as Error)?.message ?? e)}`,
      true,
    );
  }

  private changed(): void {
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

  private hasRowIds(): boolean {
    const o = this.grid.model.opt as Record<string, unknown>;
    if (o['getRowId'] || o['getNodeId'] || o['idField']) return true;
    const first = this.grid.getRootNodes()[0]?.row as
      Record<string, unknown> | undefined;
    return !!first && typeof first === 'object' && 'id' in first;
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
