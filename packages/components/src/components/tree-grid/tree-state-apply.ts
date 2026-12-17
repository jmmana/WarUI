import { type TreeGridState, type TreeSetStateOptions, type GridStateSlice, type TreeSetStateResult, slicePart, TREE_STATE_PARTS, type TreeStatePart } from './tree-state-types.js';
import { createSetStateResult, treeDecodeState, getStateVersion } from './tree-state-codec.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeStateBase } from './tree-state-base.js';

/** Applies a saved state to the grid, part by part. */
export abstract class TreeStateApply extends TreeStateBase {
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
    const { warnings, result }: { warnings: string[]; result: TreeSetStateResult; } = createSetStateResult();
    let state = typeof input === 'string' ? treeDecodeState(input) : input;
    const have =
      getStateVersion(state);
    const want = this.persist()?.version ?? this.g.stateVersion ?? 1;
    if (have > want) {
      warnings.push(
        `state version ${have} is newer than ${want} and was ignored`,
      );
      for (const w of warnings) devWarn('war-tree-grid', w, true);
      return result;
    }
    state = this.applyStateMigration(have, want, state, warnings);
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
      this.applyLayoutParts(parts, state, result, warnings);
      this.applyViewParts(parts, state, result, options);
    } finally {
      this.applying = false;
    }
    this.notifyStateApplied(result, options);
    if (
      !options.parts?.length ||
      (options.parts as readonly string[]).includes('plugins')
    )
      this.grid.pluginHost.applySlices(state.plugins);
    for (const w of warnings) devWarn('war-tree-grid', w, true);
    return result;
  }


  /** Applies the expansion, selection, scroll and focus parts of a state. */
  protected applyViewParts(parts: Set<TreeStatePart>, state: TreeGridState, result: TreeSetStateResult, options: TreeSetStateOptions & { slices?: readonly GridStateSlice[]; silent?: boolean; }) {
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
  }


  /** Notifies the listeners and the live region after a state was applied. */
  protected notifyStateApplied(result: TreeSetStateResult, options: TreeSetStateOptions & { slices?: readonly GridStateSlice[]; silent?: boolean; }) {
    if (result.applied.length && !options.silent) {
      this.g.onStateChange?.(this.getState());
      this.fire('state-change', { state: this.getState(), source: 'setState' });
      this.grid.a11y.announce('viewApplied', {}, 'state');
    }
  }


  /** Migrates an old state to the current version when a migrator is set. */
  protected applyStateMigration(have: number, want: number, state: TreeGridState, warnings: string[]) {
    if (have !== want) {
      const migrate = this.persist()?.migrate ?? this.g.migrateState;
      if (migrate) state = migrate(state, have) as TreeGridState;

      else
        warnings.push(
          `state version ${have} differs from ${want} and no migrateState is set`
        );
    }
    return state;
  }


  /** Applies the columns, sort and filters parts of a state. */
  protected applyLayoutParts(parts: Set<TreeStatePart>, state: TreeGridState, result: TreeSetStateResult, warnings: string[]) {
    if (parts.has('columns') && state.columns !== undefined) {
      const r = this.grid.applyColumnState(state.columns) as {
        ignored?: string[];
      };
      result.ignoredColumns = r?.ignored ?? [];
      if (result.ignoredColumns.length)
        warnings.push(
          `ignored unknown columns: ${result.ignoredColumns.join(', ')}`
        );
      result.applied.push('columns');
    }
    if (parts.has('sort') && state.sort !== undefined) {
      this.grid.setSortModel(state.sort as unknown[]);
      result.applied.push('sort');
    }
    if (parts.has('filters') && state.filters !== undefined) {
      const known = new Set(
        this.grid.colsUi.cols.leaves(true).map((l) => l.id)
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
  }


  protected applyExpansion(ex: NonNullable<TreeGridState['expansion']>): void {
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
}
