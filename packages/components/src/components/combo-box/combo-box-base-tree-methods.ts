import { getSideArrows } from './combo-key-names.js';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { ComboTree, type ComboTreeConfig } from './combo-tree.js';
import type { TreeRow } from '@warlockcode/warui-core/listbox/tree-model';
import type { WarComboBoxColumn } from './combo-box-types.js';
import { getFieldValue, formatText } from './combo-box-values.js';
import { ComboBoxPopupMethods } from './combo-box-base-popup-methods.js';

/** Tree and grid popups. */
export abstract class ComboBoxTreeMethods extends ComboBoxPopupMethods {
  protected tree: ComboTree | undefined;

  protected treeRows: TreeRow<unknown>[] = [];

  protected readonly treeByOption = new Map<string, TreeRow<unknown>>();

  protected treeDirty = false;

  protected activeCell = 0;

  protected get treeMode(): boolean {
    return this.popupType === 'tree';
  }

  protected get gridMode(): boolean {
    return this.popupType === 'grid' && !!this.columns;
  }

  protected override get popupRole(): string {
    return this.treeMode ? 'tree' : this.gridMode ? 'grid' : 'listbox';
  }

  protected treeConfig(): ComboTreeConfig {
    const textKey = this.textField || 'name';
    const valueKey = this.valueField || textKey;
    return {
      childrenField: this.childrenField,
      parentIdField: this.parentIdField,
      idField: this.idField,
      label: (item) => formatText(getFieldValue(item, textKey) ?? item),
      value: (item) => getFieldValue(item, valueKey) ?? item,
      selectable: this.selectableNodes,
      cascade: this.cascade,
      valueMode: this.valueMode,
      expandOnFilter: this.expandOnFilter,
      lazyField: 'lazy',
      loadChildren: this.loadChildren,
      isDisabled: (item) => !!getFieldValue(item, this.disabledField || 'disabled'),
    };
  }

  protected syncTree(): ComboTree {
    this.tree ??= new ComboTree(
      () => {
        this.treeDirty = true;
        this.requestUpdate();
      },
      (values) => {
        if (this.multiple) this.values = [...values];
      },
    );
    this.tree.update(this.options, this.treeConfig());
    return this.tree;
  }

  /** Expands the node with this value. */
  expandNode(key: unknown): boolean {
    const done = this.syncTree().expand(key);
    if (done) this.emit('expand', { key });
    return done;
  }

  /** Collapses the node with this value. */
  collapseNode(key: unknown): boolean {
    const done = this.syncTree().collapse(key);
    if (done) this.emit('collapse', { key });
    return done;
  }

  expandAll(): void {
    this.syncTree().expandAll();
  }

  collapseAll(): void {
    this.syncTree().collapseAll();
  }

  /** Values of the nodes that are currently expanded. */
  get expandedNodes(): unknown[] {
    return this.tree?.expandedKeys ?? [];
  }

  /** The tree's own selection: checked parents are reported by `valueMode`. */
  get treeValues(): unknown[] {
    return this.tree?.values() ?? [];
  }

  protected override optionItems(): readonly unknown[] {
    return this.treeMode ? this.syncTree().flatItems() : super.optionItems();
  }

  protected treeResults(query: string): readonly OptionItem<unknown>[] {
    const tree = this.syncTree();
    const byItem = new Map<unknown, OptionItem<unknown>>();
    for (const option of this.optionModel.options)
      byItem.set(option.item, option);
    this.treeRows = tree.rows(query).filter((r) => byItem.has(r.node.item));
    this.treeByOption.clear();
    const out: OptionItem<unknown>[] = [];
    for (const row of this.treeRows) {
      const option = byItem.get(row.node.item)!;
      this.treeByOption.set(option.id, row);
      out.push(
        tree.selectable(row) || row.hasChildren || !option.disabled
          ? option
          : { ...option, disabled: true },
      );
    }
    return out;
  }

  protected checkState(row: TreeRow<unknown>): 'all' | 'some' | 'none' {
    return this.tree?.stateOf(row.node) ?? 'none';
  }

  protected pathOf(row: TreeRow<unknown>): string {
    return row.node.path.join(this.pathSeparator);
  }

  protected treeChoose(option: OptionItem<unknown>): boolean {
    const row = this.treeByOption.get(option.id);
    const tree = this.tree;
    if (!row || !tree) return false;
    if (!tree.selectable(row) && !(this.multiple && this.cascade !== 'none')) {
      this.toggleNode(row);
      return true;
    }
    if (this.multiple) {
      tree.toggle(row.node);
      this.treeDirty = true;
      this.requestUpdate();
      return true;
    }
    super.choose(option);
    const path = this.pathOf(row);
    void this.updateComplete.then(() => {
      this.model.setInputValue(path, { emitEvent: false });
      this.requestUpdate();
    });
    return true;
  }

  protected toggleNode(row: TreeRow<unknown>): void {
    const tree = this.syncTree();
    const key = this.treeConfig().value(row.node.item);
    if (tree.isExpanded(row.node)) this.collapseNode(key);
    else this.expandNode(key);
  }

  protected renderTree(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    return this.renderFeature('tree', results, active);
  }

  protected cellCount(): number {
    return this.columns?.length ?? 0;
  }

  protected override optionDomId(option: OptionItem<unknown>): string {
    if (!this.getOptionId) return super.optionDomId(option);
    const at = this.optionModel.options.indexOf(option);
    return `${this.uid}-opt-${this.getOptionId(option.item, at).replace(/[^\w-]+/g, '_')}`;
  }

  protected override activeDescendant(active: OptionItem<unknown>): string {
    const base = super.activeDescendant(active);
    return this.gridMode ? `${base}-c${this.activeCell}` : base;
  }

  protected renderGrid(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    return this.renderFeature('grid', results, active);
  }

  protected activateCell(
    option: OptionItem<unknown>,
    column: WarComboBoxColumn,
  ): void {
    this.emit('cell-activate', {
      value: this.optionModel.committedOf(option),
      field: column.field,
      column: this.columns?.indexOf(column) ?? -1,
    });
  }

  protected override renderCustomRows(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ): unknown {
    if (this.treeMode) return this.renderTree(results, active);
    if (this.gridMode) return this.renderGrid(results, active);
    return undefined;
  }

  /** Keys that only exist in the tree and grid popups. Returns `true` when handled. */
  protected popupKey(event: KeyboardEvent): boolean {
    const key = event.key;
    const active = this.tracker.active;
    if (this.gridMode) return this.gridKey(event);
    if (!this.treeMode || !active) return false;
    const row = this.treeByOption.get(active.id);
    if (!row) return false;
    const at = this.results.indexOf(active);
    const { forward, back } = getSideArrows(this.direction === 'rtl');
    if (key === forward) {
      event.preventDefault();
      if (row.hasChildren && !row.expanded) this.toggleNode(row);
      else if (row.expanded) this.tracker.setActiveIndex(at + 1);
      this.requestUpdate();
      void this.updateComplete.then(() => this.showActive());
      return true;
    }
    if (key === back) {
      event.preventDefault();
      if (row.expanded) this.toggleNode(row);
      else {
        const parent = row.node.parent;
        const to = parent
          ? this.results.findIndex(
              (o) => this.treeByOption.get(o.id)?.node === parent,
            )
          : -1;
        if (to >= 0) this.tracker.setActiveIndex(to);
      }
      this.requestUpdate();
      void this.updateComplete.then(() => this.showActive());
      return true;
    }
    if (key === '*') {
      event.preventDefault();
      const tree = this.syncTree();
      for (const sibling of row.node.parent?.children ?? tree.nodes)
        if (sibling.children.length || sibling.lazy) tree.expandNode(sibling);
      return true;
    }
    return false;
  }

  protected gridKey(event: KeyboardEvent): boolean {
    const key = event.key;
    const active = this.tracker.active;
    const { forward, back } = getSideArrows(this.direction === 'rtl');
    if (key === forward || key === back) {
      event.preventDefault();
      const next = this.activeCell + (key === forward ? 1 : -1);
      this.activeCell = Math.max(0, Math.min(this.cellCount() - 1, next));
      this.requestUpdate();
      return true;
    }
    const column = this.columns?.[this.activeCell];
    if (key === 'Enter' && active && column?.action) {
      event.preventDefault();
      this.activateCell(active, column);
      return true;
    }
    return false;
  }
}
