import type { PropertyDeclarations, PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { TreeApiStateGuards } from './tree-api-state-guards.js';


export class TreeApiState extends TreeApiStateGuards {

  static properties: PropertyDeclarations = {
    middleware: { attribute: false },
    actionUndo: { attribute: false },
    defaultExpandedKeys: { attribute: false },
    defaultSelectedKeys: { attribute: false },
    defaultSortModel: { attribute: false },
    defaultFocusedKey: { attribute: 'default-focused-key' },
    getRowKey: { attribute: false },
    selectionCascade: { attribute: 'selection-cascade', type: Boolean },
    expandedKeys: { attribute: false },
    selectedKeys: { attribute: false },
    onExpandedChange: { attribute: false },
    onExpandedKeysChange: { attribute: false },
    onSortModelChange: { attribute: false },
    onSelectionChange: { attribute: false },
    onEditStart: { attribute: false },
    onEditCommit: { attribute: false },
    onEditCancel: { attribute: false },
    editSwitchBehavior: { attribute: 'edit-switch-behavior' },
    onRowDataUpdated: { attribute: false },
    onAnyEvent: { attribute: false },
    onBeforeExpand: { attribute: false },
    onBeforeCollapse: { attribute: false },
    onBeforeSelect: { attribute: false },
    onBeforeEditStart: { attribute: false },
    onBeforeSortChange: { attribute: false },
    guardTimeoutMs: { attribute: 'guard-timeout-ms', type: Number },
    onReady: { attribute: false },
    onScrollChange: { attribute: false },
    apiRef: { attribute: false },
  };



  sync(changed: PropertyValues): void {
    if (changed.has('middleware')) {
      for (const off of this.mwOffs.splice(0)) off();
      for (const m of this.g.middleware ?? [])
        this.mwOffs.push(this.grid.middlewareHost.use(m));
    }
    if (changed.has('actionUndo')) this.syncUndoCommands();
    this.syncControlledModes(changed);
    if (
      changed.has('selectionCascade') &&
      this.g.selectionCascade !== undefined
    )
      (this.grid as unknown as { cascadeMode: string }).cascadeMode = this.g
        .selectionCascade
        ? 'cascade'
        : 'independent';
    if (changed.has('getRowKey') && this.g.getRowKey && !this.grid.getRowId)
      this.grid.getRowId = (row) => this.g.getRowKey!(row);
  }



  /** Registers or removes the undo and redo commands. */
  private syncUndoCommands(): void {
    const reg = this.grid.commandRegistry;
    if (this.g.actionUndo) {
      reg.register({
        id: 'tree.undo',
        label: 'Undo',
        shortcut: 'Mod+Z',
        run: () => this.api.undo(),
        isEnabled: () => this.api.canUndo(),
      });
      reg.register({
        id: 'tree.redo',
        label: 'Redo',
        shortcut: 'Mod+Shift+Z',
        run: () => this.api.redo(),
        isEnabled: () => this.api.canRedo(),
      });
    } else {
      reg.unregister('tree.undo');
      reg.unregister('tree.redo');
    }
  }




  /** Warns when expansion or selection switches between controlled modes. */
  private syncControlledModes(changed: PropertyValues): void {
    for (const [prop, kind] of [
      ['expandedKeys', 'expansion'],
      ['selectedKeys', 'selection'],
    ] as const) {
      if (!changed.has(prop)) continue;
      const now = this.g[prop] !== undefined;
      const before =
        kind === 'expansion' ? this.controlledExp : this.controlledSel;
      if (
        before !== undefined &&
        before !== now &&
        !this.warnedSwitch.has(kind)
      )
        devWarn(
          'war-tree-grid',
          `${kind} switched between controlled and uncontrolled after mount; pick one mode`,
          true,
        );
      if (before !== undefined && before !== now) this.warnedSwitch.add(kind);
      if (kind === 'expansion') this.controlledExp = now;
      else this.controlledSel = now;
    }
  }




  /** Called by the grid after a scroll event. */
  scrolled(): void {
    this.g.onScrollChange?.(this.api.getScrollPosition());
  }




  /** Runs after each render: defaults once, controlled values every time. */
  afterUpdate(): void {
    if (!this.defaultsApplied && this.grid.getRootNodes().length) {
      this.defaultsApplied = true;
      this.applyDefaults();
    }
    this.enforceControlled();
    if (!this.ready) {
      this.ready = true;
      if (this.g.apiRef) this.g.apiRef.current = this.api;
      this.g.onReady?.(this.api);
    }
  }




  private same(a: readonly string[], b: readonly string[]): boolean {
    return a.length === b.length && a.every((k) => b.includes(k));
  }




  /** Makes the rendered state equal the controlled props. */
  private enforceControlled(): void {
    const g = this.g;
    if (g.expandedKeys !== undefined && this.grid.getRootNodes().length) {
      const now = [...this.grid.model.expanded];
      if (!this.same(now, g.expandedKeys))
        this.silently(() =>
          this.grid.setExpansionState({ expanded: g.expandedKeys! }),
        );
    }
    if (g.selectedKeys !== undefined && this.grid.getRootNodes().length) {
      const now = this.grid.getSelectedKeys();
      if (!this.same(now, g.selectedKeys))
        this.silently(() => void this.grid.setSelection(g.selectedKeys!));
    }
  }




  private applyDefaults(): void {
    const g = this.g;
    this.silently(() => {
      const unknown: string[] = [];
      const known = (key: string) => !!this.grid.getNodeById(key);
      if (g.defaultExpandedKeys?.length) {
        const ok = g.defaultExpandedKeys.filter((k) =>
          known(k) ? true : (unknown.push(k), false),
        );
        const now = [...this.grid.model.expanded];
        this.grid.setExpansionState({
          expanded: [...new Set([...now, ...ok])],
        });
      }
      if (g.defaultSelectedKeys?.length) {
        const ok = g.defaultSelectedKeys.filter((k) =>
          known(k) ? true : (unknown.push(k), false),
        );
        void this.grid.selectRows(ok);
      }
      if (g.defaultSortModel?.length)
        this.grid.setSortModel(g.defaultSortModel);
      if (g.defaultFocusedKey) {
        if (known(g.defaultFocusedKey))
          void this.grid.setFocusedNode(g.defaultFocusedKey);
        else unknown.push(g.defaultFocusedKey);
      }
      if (unknown.length)
        devWarn(
          'war-tree-grid',
          `unknown keys in default* options ignored: ${unknown.join(', ')}`,
          true,
        );
    });
  }
}

