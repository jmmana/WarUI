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

export interface TreeApiProps {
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
  };

  private defaultsApplied = false;
  private applying = false;
  private controlledExp: boolean | undefined;
  private controlledSel: boolean | undefined;

  constructor(private readonly grid: WarTreeGrid) {
    grid.addEventListener('war-expansion-state-change', (e) => {
      if (this.applying) return;
      const d = (
        e as CustomEvent<{
          expanded?: string[];
          collapsed?: string[];
          source?: string;
        }>
      ).detail;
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

  sync(changed: PropertyValues): void {
    if (changed.has('getRowKey') && this.g.getRowKey && !this.grid.getRowId)
      this.grid.getRowId = (row) => this.g.getRowKey!(row);
  }

  /** Runs after each render: defaults once, controlled values every time. */
  afterUpdate(): void {
    if (!this.defaultsApplied && this.grid.getRootNodes().length) {
      this.defaultsApplied = true;
      this.applyDefaults();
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
