import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { getFeatureController, loadFeature } from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage } from '../../base/messages.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { TreeViewData, type TreeViewRow } from './tree-view-data.js';
import type { ChecksFeature, FilterFeature } from './tree-view-host.js';
import { TreeViewEditProperties } from './tree-view-edit-properties.js';
import { getNextSelection, type SelectGesture } from './tree-view-selection.js';
import type { WarTreeItem } from './tree-view-types.js';

/** Expansion, selection and the methods an application calls. */
export class TreeViewState extends TreeViewEditProperties {
  /** @internal */
  readonly data = new TreeViewData({
    changed: () => this.requestUpdate(),
    loaded: (key, count) => this.childrenArrived(key, count),
    failed: (key, error) => {
      this.emit('load-error', { key, error });
      this.announce(this.message('treeView.loadError'));
    },
  });

  protected ownSelection = new Set<string>();
  protected focusedKey: string | undefined;
  protected anchorKey: string | undefined;
  protected wantsFocus = false;
  protected hasFeatureFailed = false;

  readonly #live = new LiveRegionController(this);

  /** @internal Text of a message of the tree, in the current language. */
  message(key: string, values: Record<string, string | number> = {}): string {
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    return lookupMessage(key, locale).replace(
      /\{(\w+)\}/g,
      (all, name: string) => String(values[name] ?? all),
    );
  }

  /** @internal Says something to screen readers. */
  announce(text: string): void {
    this.#live.announce(text);
  }

  /** @internal */
  emitEvent<T>(name: string, detail: T, cancelable = false): boolean {
    return this.emit(name, detail, { cancelable });
  }

  /** The keys that are selected now. */
  protected get selection(): ReadonlySet<string> {
    return this.selectedKeys
      ? new Set(this.selectedKeys.map(String))
      : this.ownSelection;
  }

  /** @internal The rows on show: the open ones, or the matches of the filter. */
  visibleRows(): readonly TreeViewRow[] {
    const filter = getFeatureController<FilterFeature>(this, 'filter');
    return filter?.rows() ?? this.data.rows();
  }

  protected childrenArrived(key: string, count: number): void {
    getFeatureController<ChecksFeature>(this, 'checkboxes')?.loaded(key);
    this.data.loadExpanded();
    this.emit('load', { key, count });
    this.requestUpdate();
  }

  /** Loads an optional part; a failure shows a message with Retry. */
  protected async need(name: string): Promise<boolean> {
    const module = await loadFeature(this, name);
    if (module) return true;
    this.hasFeatureFailed = true;
    this.requestUpdate();
    return false;
  }

  /** Opens or closes a node as the user would: with the event, honouring control. */
  protected setOpen(key: string, open: boolean): void {
    const filter = getFeatureController<FilterFeature>(this, 'filter');
    if (filter?.rows()) return filter.toggle(key, open);
    const model = this.model;
    const node = model.getNode(key);
    if (!node || model.expanded.has(node.id) === open) return;
    if (open && model.isLeafNode(node)) return;
    const next = new Set(model.expanded);
    if (open) next.add(node.id);
    else next.delete(node.id);
    const detail = {
      key: node.id,
      item: this.data.item(node),
      expanded: open,
      expandedKeys: [...next],
    };
    if (!this.emit('expanded-change', detail, { cancelable: true })) return;
    if (this.expandedKeys === undefined) void model.setExpanded(node.id, open);
  }

  /** Selects with a gesture of the user. */
  protected select(key: string, gesture: SelectGesture): void {
    const next = getNextSelection(
      this.selectionMode,
      this.selection,
      key,
      {
        rows: this.visibleRows(),
        anchor: this.anchorKey,
        canSelect: (row) => !this.disabled && !this.data.isDisabled(row.node),
      },
      gesture,
    );
    if (!gesture.range) this.anchorKey = key;
    if (next) this.commitSelection(next);
  }

  /** Reports a new selection and keeps it unless the application controls it. */
  protected commitSelection(keys: string[]): void {
    const items = keys.flatMap((key) => {
      const node = this.data.model.getNode(key);
      return node ? [this.data.item(node)] : [];
    });
    if (this.selectedKeys === undefined) this.ownSelection = new Set(keys);
    this.emit('selection-change', { selectedKeys: keys, items });
    this.requestUpdate();
  }

  /** The model, holding the data given so far, drawn or not. */
  protected get model() {
    // Methods work right after `items` is set, before the next update.
    if (this.data.sync(this) && this.expandedKeys)
      this.data.setExpandedKeys(this.expandedKeys);
    return this.data.model;
  }

  /** The data object with this key. */
  getItem(key: string): WarTreeItem | undefined {
    const node = this.model.getNode(key);
    return node && this.data.item(node);
  }

  /** The keys of the open nodes. */
  getExpandedKeys(): string[] {
    return [...this.model.expanded];
  }

  /** The keys of the selected nodes. */
  getSelectedKeys(): string[] {
    return [...this.selection];
  }

  /** Opens a node. */
  expand(key: string): void {
    if (this.model.getNode(key)) this.setOpen(key, true);
  }

  /** Closes a node. */
  collapse(key: string): void {
    this.setOpen(key, false);
  }

  /** Opens every node that has its children, or only those above `depth` levels. */
  expandAll(depth = Infinity): void {
    const model = this.model;
    model.forEachNode((node) => {
      if (node.level >= depth || model.isLeafNode(node) || model.isLazy(node))
        return;
      this.setOpen(node.id, true);
    });
  }

  /** Closes every node. */
  collapseAll(): void {
    for (const key of [...this.model.expanded]) this.setOpen(key, false);
  }

  /** Opens the ancestors of a node, scrolls to it and gives it the focus. */
  async reveal(key: string): Promise<boolean> {
    const node = this.model.getNode(key);
    if (!node) return false;
    for (const ancestor of this.model.getAncestors(key))
      this.setOpen(ancestor.id, true);
    await this.updateComplete;
    if (!this.visibleRows().some((row) => row.key === node.id)) return false;
    this.focusKey(node.id);
    await this.updateComplete;
    return true;
  }

  /** @internal Moves the roving focus to a row. */
  focusKey(key: string): void {
    this.focusedKey = key;
    this.wantsFocus = true;
    this.requestUpdate();
  }

  /** Drops the loaded children of a node and loads them again. */
  async reload(key: string): Promise<void> {
    const model = this.model;
    const node = model.getNode(key);
    if (!node) return;
    model.invalidateNode(key);
    if (model.expanded.has(node.id)) await model.loadNode(node);
  }

  /** Selects every node on show (multiple selection). */
  selectAll(): void {
    if (this.selectionMode !== 'multiple' || this.disabled) return;
    this.commitSelection(
      this.visibleRows()
        .filter((row) => !this.data.isDisabled(row.node))
        .map((row) => row.key),
    );
  }

  /** Selects nothing. */
  clearSelection(): void {
    this.anchorKey = undefined;
    this.commitSelection([]);
  }

  /** The keys of the checked nodes (with `checkboxes`). */
  async getCheckedKeys(): Promise<string[]> {
    if (!(await this.need('checkboxes'))) return [];
    return getFeatureController<ChecksFeature>(
      this,
      'checkboxes',
    )!.checkedKeys();
  }
}
