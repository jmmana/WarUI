/**
 * View state of war-tree-grid (A10): serialization of columns, sort, filters,
 * expansion, selection and scroll, URL-safe encoding, and persistence.
 */
import type { PropertyDeclarations, PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';

export type TreeStatePart =
  'columns' | 'sort' | 'filters' | 'expansion' | 'selection' | 'scroll';
export const TREE_STATE_PARTS: readonly TreeStatePart[] = [
  'columns',
  'sort',
  'filters',
  'expansion',
  'selection',
  'scroll',
];

export interface TreeGridState {
  version: number;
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

  constructor(private readonly grid: WarTreeGrid) {
    for (const n of WATCH) grid.addEventListener(n, this.listener);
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
  }
  sync(changed: PropertyValues): void {
    if (changed.has('persistState')) this.restored = false;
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

  getState(parts?: readonly TreeStatePart[]): TreeGridState {
    const want = new Set(parts?.length ? parts : TREE_STATE_PARTS);
    const state: TreeGridState = { version: this.g.stateVersion ?? 1 };
    if (want.has('columns')) state.columns = this.grid.getColumnState();
    if (want.has('sort')) state.sort = this.grid.getSortModel();
    if (want.has('filters')) state.filters = this.grid.getFilterModel();
    if (want.has('expansion')) state.expansion = this.expansionPart();
    if (want.has('selection')) state.selection = this.grid.getSelectionState();
    if (want.has('scroll')) state.scroll = { top: this.grid.scrollTop };
    return state;
  }

  // --------------------------------------------------------------- restore

  setState(
    input: TreeGridState | string,
    options: TreeSetStateOptions = {},
  ): TreeSetStateResult {
    const warnings: string[] = [];
    const result: TreeSetStateResult = {
      applied: [],
      ignoredColumns: [],
      pending: false,
      warnings,
    };
    let state = typeof input === 'string' ? treeDecodeState(input) : input;
    const have = (state as { version?: number }).version ?? 0;
    const want = this.g.stateVersion ?? 1;
    if (have !== want) {
      if (this.g.migrateState)
        state = this.g.migrateState(state, have) as TreeGridState;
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
    } finally {
      this.applying = false;
    }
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

  private storage(): TreeStateStorage | undefined {
    const p = this.g.persistState;
    if (!p) return undefined;
    try {
      if (p.storage && typeof p.storage === 'object') return p.storage;
      const s = p.storage === 'session' ? sessionStorage : localStorage;
      return s;
    } catch {
      return undefined;
    }
  }

  private fail(e: unknown): void {
    this.persistErrors.push(e);
    this.fire('state-persist-error', { error: e });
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
      this.fire('state-change', { state: this.getState() });
    }, 0);
    const p = this.g.persistState;
    if (!p) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(
      () => void this.flushPersist(),
      p.debounceMs ?? 250,
    );
  }

  async flushPersist(): Promise<boolean> {
    const p = this.g.persistState;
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
      await s.setItem(p.key, JSON.stringify(this.getState(p.parts)));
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
    const p = this.g.persistState;
    const s = this.storage();
    if (!p || !s) return false;
    try {
      const raw = await s.getItem(p.key);
      if (!raw) return false;
      this.setState(
        JSON.parse(raw) as TreeGridState,
        p.parts ? { parts: p.parts } : {},
      );
      return true;
    } catch (e) {
      this.fail(e);
      return false;
    }
  }

  async clearPersistedState(): Promise<void> {
    const p = this.g.persistState;
    const s = this.storage();
    clearTimeout(this.timer);
    if (!p || !s) return;
    try {
      if (s.removeItem) await s.removeItem(p.key);
      else await s.setItem(p.key, '');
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
    const p = this.g.persistState;
    if (p && !this.restored && this.hasData && p.restore !== false) {
      this.restored = true;
      void this.restorePersisted();
    }
  }
}
