import { TreeModel, type TreeNode, type TreeRow } from '@warlockcode/warui-core/listbox/tree-model';
import { TreeSelection } from '@warlockcode/warui-core/listbox/tree-selection';

export type TreeCascade = 'none' | 'down' | 'both';
export type TreeValueMode = 'leaves' | 'parents' | 'all';

export interface ComboTreeConfig {
  childrenField: string;
  parentIdField: string;
  idField: string;
  label: (item: unknown) => string;
  value: (item: unknown) => unknown;
  selectable: 'leaf' | 'all';
  cascade: TreeCascade;
  valueMode: TreeValueMode;
  expandOnFilter: boolean;
  lazyField: string;
  loadChildren:
    | ((item: unknown, signal: AbortSignal) => Promise<readonly unknown[]>)
    | undefined;
  isDisabled: (item: unknown) => boolean;
}

function read(item: unknown, key: string): unknown {
  return item !== null && typeof item === 'object'
    ? (item as Record<string, unknown>)[key]
    : undefined;
}

/** Turns a flat list with parent ids into nested items under `childrenField`. */
export function nest(
  items: readonly unknown[],
  idField: string,
  parentField: string,
  childrenField: string,
): unknown[] {
  const copies = new Map<unknown, Record<string, unknown>>();
  for (const item of items)
    copies.set(read(item, idField), {
      ...(item as Record<string, unknown>),
      [childrenField]: [],
    });
  const roots: unknown[] = [];
  for (const item of items) {
    const copy = copies.get(read(item, idField))!;
    const parent = copies.get(read(item, parentField));
    if (parent && parent !== copy)
      (parent[childrenField] as unknown[]).push(copy);
    else roots.push(copy);
  }
  return roots;
}

/** The hierarchy behind a combo box in `tree` mode: rows, expansion and cascading selection. */
export class ComboTree {
  private model: TreeModel<unknown> | undefined;
  private selection: TreeSelection<unknown, unknown> | undefined;
  private source: readonly unknown[] | undefined;
  private key = '';
  private config!: ComboTreeConfig;

  constructor(
    private readonly changed: () => void,
    private readonly picked: (values: readonly unknown[]) => void,
  ) {}

  /** Rebuilds the model when the items or the configuration changed. */
  update(items: readonly unknown[], config: ComboTreeConfig): void {
    this.config = config;
    const key = [
      config.childrenField,
      config.parentIdField,
      config.selectable,
      config.cascade,
      config.valueMode,
      config.lazyField,
    ].join(':');
    if (items === this.source && key === this.key && this.model) return;
    const keep = this.model ? this.expandedKeys : [];
    const values = this.selection?.values() ?? [];
    this.source = items;
    this.key = key;
    const nested = config.parentIdField
      ? nest(items, config.idField, config.parentIdField, config.childrenField)
      : items;
    const model = new TreeModel<unknown>(nested, {
      children: config.childrenField,
      label: config.label,
      selectable: config.selectable,
      hasLazyChildren: (item) => read(item, config.lazyField) === true,
      ...(config.loadChildren ? { loadChildren: config.loadChildren } : {}),
    });
    model.onChange(() => this.changed());
    this.model = model;
    this.selection = new TreeSelection(model, {
      mode: config.cascade === 'none' ? 'independent' : 'cascade',
      output:
        config.valueMode === 'parents'
          ? 'highest'
          : config.valueMode === 'all'
            ? 'all'
            : 'leaves',
      getValue: config.value,
      isDisabled: config.isDisabled,
      initial: values,
      onChange: (next) => this.picked(next),
    });
    for (const k of keep) this.expand(k);
  }

  get nodes(): readonly TreeNode<unknown>[] {
    return this.model?.nodes ?? [];
  }

  /** Every node's item, parents first, including lazily loaded children. */
  flatItems(): unknown[] {
    const out: unknown[] = [];
    const walk = (list: readonly TreeNode<unknown>[]) => {
      for (const node of list) {
        out.push(node.item);
        walk(node.children);
      }
    };
    walk(this.nodes);
    return out;
  }

  rows(query: string): TreeRow<unknown>[] {
    const model = this.model;
    if (!model) return [];
    const rows = model.rows(query);
    if (!query.trim() || this.config.expandOnFilter) return rows;
    return rows.filter((r) => {
      for (let p = r.node.parent; p; p = p.parent)
        if (!model.isExpanded(p.id)) return false;
      return true;
    });
  }

  private find(key: unknown): TreeNode<unknown> | undefined {
    const walk = (
      list: readonly TreeNode<unknown>[],
    ): TreeNode<unknown> | undefined => {
      for (const node of list) {
        if (Object.is(this.config.value(node.item), key)) return node;
        const hit = walk(node.children);
        if (hit) return hit;
      }
      return undefined;
    };
    return walk(this.nodes);
  }

  get expandedKeys(): unknown[] {
    const out: unknown[] = [];
    const walk = (list: readonly TreeNode<unknown>[]) => {
      for (const node of list) {
        if (this.model?.isExpanded(node.id))
          out.push(this.config.value(node.item));
        walk(node.children);
      }
    };
    walk(this.nodes);
    return out;
  }

  isExpanded(node: TreeNode<unknown>): boolean {
    return this.model?.isExpanded(node.id) ?? false;
  }

  expand(key: unknown): boolean {
    const node = this.find(key);
    if (!node || !(node.children.length || node.lazy)) return false;
    this.model?.expand(node.id);
    return true;
  }

  collapse(key: unknown): boolean {
    const node = this.find(key);
    if (!node) return false;
    this.model?.collapse(node.id);
    return true;
  }

  expandNode(node: TreeNode<unknown>): void {
    this.model?.expand(node.id);
  }

  collapseNode(node: TreeNode<unknown>): void {
    this.model?.collapse(node.id);
  }

  expandAll(): void {
    this.model?.expandAll();
  }

  collapseAll(): void {
    for (const key of this.expandedKeys) this.collapse(key);
  }

  stateOf(node: TreeNode<unknown>): 'all' | 'some' | 'none' {
    return this.selection?.stateOf(node.id) ?? 'none';
  }

  toggle(node: TreeNode<unknown>): boolean {
    return this.selection?.toggle(node.id) ?? false;
  }

  values(): unknown[] {
    return this.selection?.values() ?? [];
  }

  setValues(values: readonly unknown[]): void {
    this.selection?.setValues(values, false);
  }

  selectable(row: TreeRow<unknown>): boolean {
    return row.selectable && !this.config.isDisabled(row.node.item);
  }
}
