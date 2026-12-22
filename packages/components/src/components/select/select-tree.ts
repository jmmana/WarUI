import { html, type PropertyDeclarations } from 'lit';
import { SelectBehaviour } from './select-behaviour.js';
import { isRecord, read, type Item } from './select-model.js';
import type { SearchSettings } from './select-search.js';

interface Node {
  option: unknown;
  value: unknown;
  parent: Node | undefined;
  children: Node[];
  depth: number;
  /** Has children that are not loaded yet. */
  lazy: boolean;
}

export type WarSelectTreeStrategy = 'all' | 'leaf' | 'parent';

/** Internal layer of `war-select`: options with `children`. */
export abstract class SelectTree extends SelectBehaviour {
  static override properties: PropertyDeclarations = {
    tree: { type: Boolean, reflect: true },
    cascade: { type: Boolean },
    expandedValues: { attribute: false },
    childLoader: { attribute: false },
  };

  /** Options with a `children` list are shown as an expandable tree. */
  declare tree: boolean | undefined;
  /** With `multiple`, a choice includes the descendants of a node. */
  declare cascade: boolean | undefined;
  /** Values of the open nodes. */
  declare expandedValues: readonly unknown[] | undefined;
  /** Fetches the children of an option marked `hasChildren`. */
  declare childLoader:
    ((option: unknown) => PromiseLike<readonly unknown[]>) | undefined;

  private nodes = new Map<unknown, Node>();
  private readonly fetched = new Map<unknown, readonly unknown[]>();
  private readonly fetching = new Set<unknown>();

  /** Hook: turns nested options into a list. */
  protected override flatten(options: readonly unknown[]): readonly unknown[] {
    if (!this.tree) return options;
    const flat: unknown[] = [];
    const nodes = new Map<unknown, Node>();
    const walk = (list: readonly unknown[], parent: Node | undefined) => {
      for (const option of list) {
        const record = isRecord(option) ? option : undefined;
        const value =
          record && this.optionValue !== undefined
            ? read(option, this.optionValue, flat.length)
            : record && 'value' in record
              ? record.value
              : option;
        if (nodes.has(value)) continue;
        const own = (record?.children ?? this.fetched.get(value)) as
          readonly unknown[] | undefined;
        const node: Node = {
          option,
          value,
          parent,
          children: [],
          depth: parent ? parent.depth + 1 : 1,
          lazy: !own && Boolean(record?.hasChildren),
        };
        nodes.set(value, node);
        parent?.children.push(node);
        flat.push(option);
        if (own) walk(own, node);
      }
    };
    walk(options, undefined);
    this.nodes = nodes;
    return flat;
  }

  private opened(value: unknown): boolean {
    return (this.expandedValues ?? []).some((v) => this.equal(v, value));
  }

  private openTo(node: Node | undefined): boolean {
    for (let up = node?.parent; up; up = up.parent)
      if (!this.opened(up.value)) return false;
    return true;
  }

  /** Hook: filters applied before the search. */
  protected override narrow(items: Item[]): Item[] {
    const listed = super.narrow(items);
    // A search looks through closed branches too.
    if (!this.tree || this.appliedQuery.trim()) return listed;
    return listed.filter((item) => this.openTo(this.nodes.get(item.value)));
  }

  /** Ranks search results, or lays out the sections of the full list. */
  protected override arrange(
    items: Item[],
    query: string,
    settings: SearchSettings,
  ): Item[] {
    if (!this.tree) return super.arrange(items, query, settings);
    if (!query) return items;
    const keep = new Set<unknown>();
    for (const item of items)
      for (let n = this.nodes.get(item.value); n; n = n.parent)
        keep.add(n.value);
    return this.items.filter((item) => keep.has(item.value));
  }

  private refreshTree(): void {
    this.computeView();
    this.requestUpdate();
  }

  /** Opens or closes a node, loading its children the first time. */
  toggleNode(value: unknown, expanded = !this.opened(value)): void {
    const node = this.nodes.get(value);
    if (!node || (!node.children.length && !node.lazy)) return;
    if (expanded === this.opened(value)) return;
    const rest = (this.expandedValues ?? []).filter(
      (v) => !this.equal(v, value),
    );
    this.expandedValues = expanded ? [...rest, value] : rest;
    this.emit('tree-toggle', { value, expanded });
    if (expanded && node.lazy) this.fetchChildren(node);
    this.refreshTree();
  }

  private fetchChildren(node: Node): void {
    const { value, option } = node;
    if (!this.childLoader || this.fetching.has(value)) return;
    this.fetching.add(value);
    void this.childLoader(option).then(
      (children) => {
        this.fetching.delete(value);
        this.fetched.set(value, children);
        this.refreshTree();
        // A chosen parent passes its choice on to the children that arrived.
        if (this.cascade && this.multiple && this.chosen(value))
          this.setValue(this.withDescendants(this.list, value));
      },
      (error: unknown) => {
        this.fetching.delete(value);
        this.toggleNode(value, false);
        this.emit('tree-error', { value, error });
      },
    );
  }

  expandAll(): void {
    this.expandedValues = [...this.nodes.values()]
      .filter((node) => node.children.length)
      .map((node) => node.value);
    this.refreshTree();
  }

  collapseAll(): void {
    this.expandedValues = [];
    this.refreshTree();
  }

  /** Opens the branches above a value, by default the selected ones. */
  revealValue(value?: unknown): void {
    const wanted =
      value !== undefined
        ? [value]
        : this.multiple
          ? this.list
          : [this.getValue()];
    const open = new Set(this.expandedValues ?? []);
    for (const target of wanted)
      for (let n = this.nodes.get(target)?.parent; n; n = n.parent)
        open.add(n.value);
    this.expandedValues = [...open];
    this.refreshTree();
  }

  /**
   * The chosen values of a tree: every one, only leaves, or only the highest
   * chosen nodes.
   */
  getTreeValue(strategy: WarSelectTreeStrategy = 'all'): unknown[] {
    const chosen = this.multiple ? this.list : [this.getValue()];
    if (strategy === 'all') return chosen;
    return chosen.filter((value) => {
      const node = this.nodes.get(value);
      if (!node) return true;
      if (strategy === 'leaf') return !node.children.length && !node.lazy;
      return !node.parent || !this.chosen(node.parent.value);
    });
  }

  /** Descendants that a cascade may change. */
  private below(node: Node, out: unknown[] = []): unknown[] {
    for (const child of node.children) {
      if (this.itemOf(child.value)?.disabled) continue;
      out.push(child.value);
      this.below(child, out);
    }
    return out;
  }

  private withDescendants(list: unknown[], value: unknown): unknown[] {
    const node = this.nodes.get(value);
    return node ? [...new Set([...list, ...this.below(node)])] : list;
  }

  protected override constrain(
    next: unknown[],
    before: unknown[],
  ): unknown[] | null {
    const allowed = super.constrain(next, before);
    if (!allowed || !this.tree || !this.cascade) return allowed;
    const result = new Set(allowed);
    const added = allowed.filter((v) => !before.includes(v));
    const removed = before.filter((v) => !allowed.includes(v));
    const touched: Node[] = [];
    for (const [list, add] of [
      [removed, false],
      [added, true],
    ] as const)
      for (const value of list) {
        const node = this.nodes.get(value);
        if (!node) continue;
        touched.push(node);
        for (const v of this.below(node))
          if (add) result.add(v);
          else result.delete(v);
      }
    for (const node of touched)
      for (let up = node.parent; up; up = up.parent) {
        const children = up.children.filter(
          (c) => !this.itemOf(c.value)?.disabled,
        );
        if (this.itemOf(up.value)?.disabled) continue;
        if (children.every((c) => result.has(c.value))) result.add(up.value);
        else result.delete(up.value);
      }
    return [...result];
  }

  protected override groupKey(event: KeyboardEvent): boolean {
    const { key } = event;
    const item = this.view[this.active];
    const node = item && this.tree ? this.nodes.get(item.value) : undefined;
    if (
      !node ||
      this.typedQuery ||
      (key !== 'ArrowLeft' && key !== 'ArrowRight')
    )
      return super.groupKey(event);
    const parent = node.children.length > 0 || node.lazy;
    const open = this.opened(node.value);
    const move = (value: unknown) => {
      const at = this.view.findIndex((i) => this.equal(i.value, value));
      if (at >= 0) this.active = at;
    };
    if (key === 'ArrowRight') {
      if (parent && !open) this.toggleNode(node.value, true);
      else if (node.children[0]) move(node.children[0].value);
    } else if (parent && open) this.toggleNode(node.value, false);
    else if (node.parent) move(node.parent.value);
    return true;
  }

  protected override renderLabel(item: Item): unknown {
    const label = super.renderLabel(item);
    const node = this.tree ? this.nodes.get(item.value) : undefined;
    if (!node) return label;
    const parent = node.children.length > 0 || node.lazy;
    const open = Boolean(this.appliedQuery.trim()) || this.opened(node.value);
    const partial =
      this.cascade &&
      !this.chosen(node.value) &&
      this.below(node).some((v) => this.chosen(v));
    const toggle = this.fetching.has(node.value) ? '…' : open ? '▾' : '▸';
    return html`<span
        style="display:inline-block;width:${(node.depth - 1) * 1.25}em"
        aria-hidden="true"
      ></span
      >${
        parent
          ? this.rowButton('tree-toggle', '', toggle, () =>
              this.toggleNode(node.value),
            )
          : html`<span aria-hidden="true" part="tree-spacer"></span>`
      }
      ${partial ? html`<span aria-hidden="true">◐</span>` : ''} ${label}<span
        class="announce"
        >,
        ${this.text(
          !parent ? 'treeLeaf' : open ? 'treeExpanded' : 'treeCollapsed',
          node.depth,
        )}</span
      >`;
  }
}
