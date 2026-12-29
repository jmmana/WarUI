import { devWarn } from '../../base/dev-warn.js';
import { getFeatureController } from '../../base/features.js';
import type { TreeNode, TreeViewData, TreeViewRow } from './tree-view-data.js';
import type {
  WarTreeBulkOptions,
  WarTreeExpandOptions,
  WarTreeExpandReason,
  WarTreeNodeExpandDetail,
} from './tree-view-expand-types.js';
import { TreeViewExpandProperties } from './tree-view-expand-properties.js';
import type { ExpansionFeature, FilterFeature } from './tree-view-host.js';

/** Opening and closing: the events, the methods and what new data does. */
export abstract class TreeViewExpansion extends TreeViewExpandProperties {
  /** @internal */
  abstract readonly data: TreeViewData;
  protected abstract get model(): TreeViewData['model'];
  protected focusedKey: string | undefined;
  abstract visibleRows(): readonly TreeViewRow[];
  abstract announce(text: string): void;
  abstract message(
    key: string,
    values?: Record<string, string | number>,
  ): string;
  abstract focusKey(key: string): void;
  protected abstract need(name: string): Promise<boolean>;

  /** Controlled changes asked for, waiting for the new `expandedKeys`. */
  readonly #pending = new Map<string, [boolean, WarTreeNodeExpandDetail]>();

  protected getExpansion(): ExpansionFeature | undefined {
    return getFeatureController<ExpansionFeature>(this, 'expansion');
  }

  #emitNode(
    isBefore: boolean,
    open: boolean,
    detail: WarTreeNodeExpandDetail,
  ): boolean {
    const name = `${isBefore ? 'before-' : ''}${open ? 'expand' : 'collapse'}`;
    return this.emit(name, detail, { cancelable: isBefore });
  }

  #getDetail(
    node: TreeNode,
    reason: WarTreeExpandReason,
  ): WarTreeNodeExpandDetail {
    const item = this.data.item(node);
    return { key: node.id, node: item, item, level: node.level + 1, reason };
  }

  /** @internal Opens or closes a node as the user would; says whether it did. */
  setOpen(
    key: string,
    open: boolean,
    reason: WarTreeExpandReason = 'api',
  ): boolean {
    const filter = getFeatureController<FilterFeature>(this, 'filter');
    if (filter?.rows()) {
      filter.toggle(key, open);
      return true;
    }
    const model = this.model;
    const node = model.getNode(key);
    if (!node || model.expanded.has(node.id) === open) return false;
    if (open && model.isLeafNode(node)) return false;
    const detail = this.#getDetail(node, reason);
    if (!this.#emitNode(true, open, detail)) return false;
    const next = new Set(model.expanded);
    if (open) next.add(node.id);
    else next.delete(node.id);
    const change = {
      key: node.id,
      item: detail.item,
      expanded: open,
      expandedKeys: [...next],
      reason,
    };
    if (!this.emit('expanded-change', change, { cancelable: true }))
      return false;
    const expansion = this.getExpansion();
    expansion?.prepareChange(node.id, open);
    if (this.expandedKeys === undefined) {
      void model.setExpanded(node.id, open);
      this.#emitNode(false, open, detail);
    } else this.#pending.set(node.id, [open, detail]);
    expansion?.applyChange(node.id, open, reason);
    return true;
  }

  /** Fires the after event of the controlled changes the application took. */
  protected syncControlled(changed: Map<string, unknown>): void {
    if (!changed.has('expandedKeys')) return;
    const keys = this.expandedKeys;
    if (
      this.hasUpdated &&
      (changed.get('expandedKeys') === undefined) !== (keys === undefined)
    )
      devWarn('war-tree-view', 'mode changed');
    const open = new Set(keys && Array.from<string>(keys, String));
    for (const [key, [isWanted, detail]] of this.#pending)
      if (open.has(key) === isWanted) this.#emitNode(false, isWanted, detail);
    this.#pending.clear();
  }

  /**
   * @internal Runs with the on-demand part, at once when it is here. Nothing
   * runs when the tree is out of the page once the part arrives.
   */
  handleWithExpansion(run: (expansion: ExpansionFeature) => void): void {
    const expansion = this.getExpansion();
    if (expansion) run(expansion);
    else
      void this.need('expansion').then(() => {
        const loaded = this.getExpansion();
        if (loaded) run(loaded);
      });
  }

  /** Says whether a node is open. */
  isExpanded(key: string): boolean {
    return this.model.expanded.has(String(key));
  }

  /** Opens a node; true when it changed (or, controlled, was asked for). */
  expand(key: string, options: WarTreeExpandOptions = {}): boolean {
    if (options.reveal)
      for (const node of this.model.getAncestors(key))
        this.setOpen(node.id, true);
    const isChanged = !!this.model.getNode(key) && this.setOpen(key, true);
    if (options.focus) this.focusKey(key);
    return isChanged;
  }

  /** Closes a node; true when it changed. */
  collapse(key: string, options: WarTreeExpandOptions = {}): boolean {
    const isChanged = this.setOpen(key, false);
    if (options.focus) this.focusKey(key);
    return isChanged;
  }

  /** Opens a closed node and closes an open one; true when it changed. */
  toggle(key: string, options: WarTreeExpandOptions = {}): boolean {
    return this.isExpanded(key)
      ? this.collapse(key, options)
      : this.expand(key, options);
  }

  /**
   * Opens every node that has its children. A number opens only the levels
   * above that depth. The first call loads its code: await `updateComplete`;
   * on a tree not yet in the page that first call does nothing.
   */
  expandAll(options: number | WarTreeBulkOptions = {}): void {
    this.handleWithExpansion((e) => e.applyAll(true, options));
  }

  /** Closes every node, but those with `collapsible: false`. */
  collapseAll(options: WarTreeBulkOptions = {}): void {
    this.handleWithExpansion((e) => e.applyAll(false, options));
  }
}
