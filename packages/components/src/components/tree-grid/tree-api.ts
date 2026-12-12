/**
 * Public API layer of war-tree-grid (A13): controlled and uncontrolled state,
 * the imperative handle, events with before-guards, menus, commands, state
 * persistence, batches, plugins and middleware.
 */
import { type PropertyDeclarations, type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';

export interface ExpansionChangeDetail {
  nextKeys: string[];
  key: string | undefined;
  expanded: boolean | undefined;
  source: 'user' | 'api' | 'keyboard';
}
export interface SelectionChangeDetail {
  nextKeys: string[];
  added: string[];
  removed: string[];
  source: string;
}

/** The imperative handle: one object with every grid operation. */
export class TreeApi {
  constructor(
    private readonly grid: WarTreeGrid,
    private readonly state: TreeApiState,
  ) {}

  /** False after the grid left the document; calls then warn and do nothing. */
  private live(method: string): boolean {
    if (this.grid.isConnected) return true;
    devWarn(
      'war-tree-grid',
      `api.${method}() called after the grid was destroyed; ignored`,
      true,
    );
    return false;
  }

  private get g(): WarTreeGrid & TreeApiProps {
    return this.grid;
  }

  // ------------------------------------------------------------ expansion
  expandNode(key: string): boolean {
    return this.live('expandNode') && this.setOpen(key, true);
  }
  collapseNode(key: string): boolean {
    return this.live('collapseNode') && this.setOpen(key, false);
  }
  toggleNode(key: string): boolean {
    return this.live('toggleNode') && this.setOpen(key, !this.isExpanded(key));
  }
  private setOpen(key: string, open: boolean): boolean {
    const node = this.grid.getNodeById(key);
    if (!node) return false;
    void this.grid.model.setExpanded(key, open, 'api');
    return this.isExpanded(key);
  }
  isExpanded(key: string): boolean {
    return this.grid.getExpansionState().expanded.includes(key);
  }
  /** Sets the expansion, or only reports it when expansion is controlled. */
  private commitKeys(next: string[]): void {
    if (this.g.expandedKeys !== undefined) {
      this.g.onExpandedChange?.({
        nextKeys: next,
        key: undefined,
        expanded: undefined,
        source: 'api',
      });
      return;
    }
    this.grid.setExpansionState({ expanded: next });
  }
  expandAll(): void {
    if (!this.live('expandAll')) return;
    if (this.g.expandedKeys !== undefined) {
      const all: string[] = [];
      this.grid.forEachNode((n) => {
        if (!this.grid.isLeafNode(n.id)) all.push(n.id);
      });
      this.commitKeys(all);
    } else this.grid.expandAll();
  }
  collapseAll(): void {
    if (!this.live('collapseAll')) return;
    if (this.g.expandedKeys !== undefined) this.commitKeys([]);
    else this.grid.collapseAll();
  }
  /** Expands exactly the nodes whose depth is below `level`. */
  expandToLevel(level: number): void {
    if (!this.live('expandToLevel')) return;
    const keys: string[] = [];
    this.grid.forEachNode((n) => {
      if (n.level < level && !this.grid.isLeafNode(n.id)) keys.push(n.id);
    });
    this.commitKeys(keys);
  }
  /** Expands each node along a root-to-node key path. False if the path is broken. */
  expandPath(path: readonly string[]): boolean {
    if (!this.live('expandPath')) return false;
    let parent: string | undefined;
    for (const key of path) {
      const node = this.grid.getNodeById(key);
      if (!node || (parent !== undefined && node.parent?.id !== parent))
        return false;
      parent = key;
    }
    const now = this.grid.getExpansionState().expanded;
    this.commitKeys([...new Set([...now, ...path.slice(0, -1)])]);
    return true;
  }
}

export interface TreeApiProps {
  onReady?: (api: TreeApi) => void;
  apiRef?: { current: TreeApi | null };
  defaultExpandedKeys?: readonly string[];
  defaultSelectedKeys?: readonly string[];
  defaultSortModel?: readonly unknown[];
  defaultFocusedKey?: string;
  getRowKey?: (row: unknown) => unknown;
  expandedKeys?: readonly string[];
  selectedKeys?: readonly string[];
  onExpandedChange?: (detail: ExpansionChangeDetail) => void;
  onSelectionChange?: (detail: SelectionChangeDetail) => void;
}

const sourceOf = (s: unknown): ExpansionChangeDetail['source'] =>
  s === 'keyboard' ? 'keyboard' : s === 'api' ? 'api' : 'user';

export class TreeApiState {
  static properties: PropertyDeclarations = {
    defaultExpandedKeys: { attribute: false },
    defaultSelectedKeys: { attribute: false },
    defaultSortModel: { attribute: false },
    defaultFocusedKey: { attribute: 'default-focused-key' },
    getRowKey: { attribute: false },
    expandedKeys: { attribute: false },
    selectedKeys: { attribute: false },
    onExpandedChange: { attribute: false },
    onSelectionChange: { attribute: false },
    onReady: { attribute: false },
    apiRef: { attribute: false },
  };

  private handle: TreeApi | undefined;
  private ready = false;
  private defaultsApplied = false;
  private applying = false;
  private controlledExp: boolean | undefined;
  private controlledSel: boolean | undefined;
  private warnedSwitch = new Set<string>();

  constructor(private readonly grid: WarTreeGrid) {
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
      this.g.onExpandedChange?.({
        nextKeys: this.grid.getExpansionState().expanded,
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
          const next = new Set(this.grid.getExpansionState().expanded);
          if (open) next.add(d.rowId);
          else next.delete(d.rowId);
          this.g.onExpandedChange?.({
            nextKeys: [...next],
            key: d.rowId,
            expanded: open,
            source: sourceOf(d.source),
          });
        },
      );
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
        e as CustomEvent<{ source?: string; added?: string[]; removed?: string[] }>
      ).detail;
      this.g.onSelectionChange?.({
        nextKeys: this.grid.getSelectedKeys(),
        added: [...(d.added ?? [])],
        removed: [...(d.removed ?? [])],
        source: d.source ?? 'api',
      });
    });
  }

  private get g(): WarTreeGrid & TreeApiProps {
    return this.grid;
  }

  /** The imperative handle, available from construction. */
  get api(): TreeApi {
    return (this.handle ??= new TreeApi(this.grid, this));
  }

  dispose(): void {
    if (this.g.apiRef) this.g.apiRef.current = null;
    this.ready = false;
  }

  sync(changed: PropertyValues): void {
    for (const [prop, kind] of [
      ['expandedKeys', 'expansion'],
      ['selectedKeys', 'selection'],
    ] as const) {
      if (!changed.has(prop)) continue;
      const now = this.g[prop] !== undefined;
      const before = kind === 'expansion' ? this.controlledExp : this.controlledSel;
      if (before !== undefined && before !== now && !this.warnedSwitch.has(kind))
        devWarn(
          'war-tree-grid',
          `${kind} switched between controlled and uncontrolled after mount; pick one mode`,
          true,
        );
      if (before !== undefined && before !== now) this.warnedSwitch.add(kind);
      if (kind === 'expansion') this.controlledExp = now;
      else this.controlledSel = now;
    }
    if (changed.has('getRowKey') && this.g.getRowKey && !this.grid.getRowId)
      this.grid.getRowId = (row) => this.g.getRowKey!(row);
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
      const now = this.grid.getExpansionState().expanded;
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

  private silently<T>(fn: () => T): T {
    const was = this.applying;
    this.applying = true;
    try {
      return fn();
    } finally {
      this.applying = was;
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
        const now = this.grid.getExpansionState().expanded;
        this.grid.setExpansionState({ expanded: [...new Set([...now, ...ok])] });
      }
      if (g.defaultSelectedKeys?.length) {
        const ok = g.defaultSelectedKeys.filter((k) =>
          known(k) ? true : (unknown.push(k), false),
        );
        void this.grid.selectRows(ok);
      }
      if (g.defaultSortModel?.length) this.grid.setSortModel(g.defaultSortModel);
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
