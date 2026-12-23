/**
 * Public API layer of war-tree-grid (A13): controlled and uncontrolled state,
 * the imperative handle, events with before-guards, menus, commands, state
 * persistence, batches, plugins and middleware.
 */
import type { TreeApiExtensions } from './tree-plugins.js';
import type { ApiNode, ExpansionChangeDetail } from './tree-api-types.js';
import { TreeApiTools } from './tree-api-tools.js';

/** The imperative handle: one object with every grid operation. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unsafe-declaration-merging
export interface TreeApi extends TreeApiExtensions {}

// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
export class TreeApi extends TreeApiTools {
  /**
   * Scrolls a row into view and resolves once it is rendered. A newer scroll
   * call cancels an older one that is still pending (it resolves false).
   */
  async scrollToNode(
    key: string,
    options: {
      align?: 'auto' | 'start' | 'center' | 'end' | 'nearest';
      behavior?: 'instant' | 'smooth';
      focus?: boolean;
    } = {},
  ): Promise<boolean> {
    if (!this.live('scrollToNode')) return false;
    const token = ++this.scrollToken;
    const align = options.align === 'auto' ? 'nearest' : options.align;
    const ok = await this.grid.scale.scrollToNode(key, {
      align,
      behavior: this.behavior(options.behavior),
      focus: options.focus,
    });
    await this.grid.updateComplete;
    if (token !== this.scrollToken) return false;
    return (
      ok &&
      !!this.grid.shadowRoot?.querySelector(
        `.row[data-key="${CSS.escape(key)}"]`,
      )
    );
  }

  scrollToIndex(
    index: number,
    options?: Parameters<TreeApi['scrollToNode']>[1],
  ): Promise<boolean> {
    const row = this.grid.getRows()[index];
    return row ? this.scrollToNode(row.key, options) : Promise.resolve(false);
  }

  /** Scrolls horizontally so the column starts at the inline start. */
  scrollToColumn(columnId: string): boolean {
    if (!this.live('scrollToColumn')) return false;
    const { widths } = this.grid.colsUi.layout();
    let x = 0;
    let found = false;
    for (const leaf of this.grid.colsUi.cols.leaves()) {
      if (leaf.id === columnId) {
        found = true;
        break;
      }
      x += widths.get(leaf.id) ?? 0;
    }
    if (found) this.grid.setLogicalScroll(x);
    return found;
  }

  focusNode(key: string): Promise<boolean> {
    return this.live('focusNode')
      ? this.grid.scale.scrollToNode(key, { align: 'nearest', focus: true })
      : Promise.resolve(false);
  }

  getFocusedNode(): ApiNode | null {
    const id = this.grid.expansion.focusedId();
    return id ? this.getNode(id) : null;
  }

  getScrollPosition(): { top: number; left: number } {
    return { top: this.grid.scrollTop, left: this.grid.getLogicalScroll() };
  }

  // --------------------------------------------------------------- lookup
  /** The node of a key, or null. Never throws. */
  getNode(key: string): ApiNode | null {
    const n = this.grid.getNodeById(key);
    return n ? this.view(n) : null;
  }

  getParentNode(key: string): ApiNode | null {
    const p = this.grid.getNodeById(key)?.parent;
    return p ? this.view(p) : null;
  }

  getChildNodes(key: string): ApiNode[] {
    return (this.grid.getNodeById(key)?.children ?? []).map((c) =>
      this.view(c),
    );
  }

  /** Ancestors from the root down to the parent. */
  getAncestors(key: string): ApiNode[] {
    const out: ApiNode[] = [];
    for (let p = this.grid.getNodeById(key)?.parent; p; p = p.parent)
      out.unshift(this.view(p));
    return out;
  }

  /** Every node, depth-first in pre-order. */
  forEachNode(fn: (node: ApiNode) => void): void {
    this.grid.forEachNode((n) => fn(this.view(n)));
  }

  /** Visible rows in their displayed order: collapse, filter and sort apply. */
  forEachVisibleNode(fn: (node: ApiNode, index: number) => void): void {
    this.grid.getRows().forEach((r, i) => {
      const n = this.grid.getNodeById(r.key);
      if (n) fn(this.view(n), i);
    });
  }

  /** Nodes that match, in depth-first pre-order. */
  findNodes(predicate: (node: ApiNode) => boolean): ApiNode[] {
    const out: ApiNode[] = [];
    this.forEachNode((n) => {
      if (predicate(n)) out.push(n);
    });
    return out;
  }

  // ------------------------------------------------------------ expansion
  expandNode(key: string, options?: { silent?: boolean }): boolean {
    return this.live('expandNode') && this.setOpen(key, true, options?.silent);
  }

  collapseNode(key: string, options?: { silent?: boolean }): boolean {
    return (
      this.live('collapseNode') && this.setOpen(key, false, options?.silent)
    );
  }

  toggleNode(key: string, options?: { silent?: boolean }): boolean {
    return (
      this.live('toggleNode') &&
      this.setOpen(key, !this.isExpanded(key), options?.silent)
    );
  }

  private setOpen(key: string, open: boolean, silent = false): boolean {
    const node = this.grid.getNodeById(key);
    if (!node) return false;
    if (silent) this.state.silentDepth++;
    try {
      void this.grid.model.setExpanded(key, open, 'api');
    } finally {
      if (silent) this.state.silentDepth--;
    }
    return this.isExpanded(key);
  }

  isExpanded(key: string): boolean {
    return [...this.grid.model.expanded].includes(key);
  }

  /** Sets the expansion, or only reports it when expansion is controlled. */
  private commitKeys(next: string[]): void {
    if (this.g.expandedKeys !== undefined) {
      const detail: ExpansionChangeDetail = {
        nextKeys: next,
        key: undefined,
        expanded: undefined,
        source: 'api',
      };
      this.g.onExpandedChange?.(detail);
      this.g.onExpandedKeysChange?.(detail);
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
    } else void this.grid.expandAll();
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
    const now = [...this.grid.model.expanded];
    this.commitKeys([...new Set([...now, ...path.slice(0, -1)])]);
    return true;
  }
}

export type { ExpansionChangeDetail, SelectionChangeDetail, ApiNode, EditCommitDetail, BatchOptions, BatchSummary, TreeGridEvent, RowDataUpdate, TreeBeforeEvent, TreeApiProps } from './tree-api-types.js';

export type { TreeEventDoc } from './tree-api-events.js';

export { TREE_EVENT_CATALOGUE } from './tree-api-events.js';

export { TreeApiState } from './tree-api-state.js';
