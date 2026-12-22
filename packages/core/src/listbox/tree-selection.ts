import type { TriState } from './bulk-selection.js';

export type TreeSelectionMode = 'cascade' | 'independent';

/** What the value contains: only leaves, every fully selected node, or the highest ones. */
export type TreeOutput = 'leaves' | 'all' | 'highest';

/** The part of a node that a selection reads. */
export interface TreeSelectionNode<T> {
  id: string;
  item: T;
  children: readonly TreeSelectionNode<T>[];
}

/** Any tree a selection can work over; a {@link TreeModel} is one. */
export interface TreeSelectionSource<T> {
  readonly nodes: readonly TreeSelectionNode<T>[];
  find(id: string): TreeSelectionNode<T> | undefined;
}

export interface TreeSelectionConfig<T, V> {
  mode?: TreeSelectionMode;
  output?: TreeOutput;
  getValue: (item: T) => V;
  /** Nodes that cannot change selection. Disabled leaves are skipped by a cascade. */
  isDisabled?: (item: T) => boolean;
  initial?: readonly V[];
  onChange?: (values: readonly V[]) => void;
}

/**
 * Selection over a {@link TreeSelectionSource}. In `cascade` mode choosing a parent chooses every enabled
 * leaf below it and parents show a tri-state; in `independent` mode each node stands alone.
 * The value strategy decides whether parents are part of the output.
 */
export class TreeSelection<T, V = T> {
  private readonly picked = new Set<string>();

  constructor(
    private readonly tree: TreeSelectionSource<T>,
    private readonly config: TreeSelectionConfig<T, V>,
  ) {
    if (config.initial) this.setValues(config.initial, false);
  }

  private get cascade(): boolean {
    return (this.config.mode ?? 'cascade') === 'cascade';
  }

  private isLeaf(node: TreeSelectionNode<T>): boolean {
    return node.children.length === 0;
  }

  private leavesOf(
    node: TreeSelectionNode<T>,
  ): readonly TreeSelectionNode<T>[] {
    if (this.isLeaf(node)) return [node];
    return node.children.flatMap((c) => this.leavesOf(c));
  }

  private disabled(node: TreeSelectionNode<T>): boolean {
    return this.config.isDisabled?.(node.item) === true;
  }

  stateOf(id: string): TriState {
    const node = this.tree.find(id);
    if (!node) return 'none';
    if (!this.cascade || this.isLeaf(node))
      return this.picked.has(id) ? 'all' : 'none';
    const leaves = this.leavesOf(node).filter(
      (l) => !this.disabled(l) || this.picked.has(l.id),
    );
    if (leaves.length === 0) return 'none';
    const n = leaves.filter((l) => this.picked.has(l.id)).length;
    return n === 0 ? 'none' : n === leaves.length ? 'all' : 'some';
  }

  /** Toggles a node. Returns `false` when it is disabled or unknown. */
  toggle(id: string): boolean {
    const node = this.tree.find(id);
    if (!node || this.disabled(node)) return false;
    const on = this.stateOf(id) !== 'all';
    if (!this.cascade) {
      if (on) this.picked.add(id);
      else this.picked.delete(id);
    } else {
      for (const leaf of this.leavesOf(node)) {
        if (this.disabled(leaf)) continue;
        if (on) this.picked.add(leaf.id);
        else this.picked.delete(leaf.id);
      }
    }
    this.config.onChange?.(this.values());
    return true;
  }

  /**
   * After a node gained children (a lazy load), moves its choice down to its
   * enabled leaves so that they show what the parent showed.
   */
  inherit(id: string): void {
    const node = this.tree.find(id);
    if (!this.cascade || !node || this.isLeaf(node) || !this.picked.delete(id))
      return;
    for (const leaf of this.leavesOf(node))
      if (!this.disabled(leaf)) this.picked.add(leaf.id);
  }

  clear(): void {
    this.picked.clear();
    this.config.onChange?.(this.values());
  }

  /** The value in the configured strategy, in tree order. */
  values(): V[] {
    const out: V[] = [];
    const strategy = this.config.output ?? 'leaves';
    const walk = (nodes: readonly TreeSelectionNode<T>[]): void => {
      for (const node of nodes) {
        // A parent is only emitted when every leaf is selected, disabled ones included.
        const full =
          this.cascade &&
          this.leavesOf(node).every((l) => this.picked.has(l.id));
        const leaf = this.isLeaf(node);
        if (!this.cascade) {
          if (this.picked.has(node.id))
            out.push(this.config.getValue(node.item));
          walk(node.children);
        } else if (strategy === 'highest' && full) {
          out.push(this.config.getValue(node.item));
        } else if (strategy === 'all' && full && !leaf) {
          out.push(this.config.getValue(node.item));
          walk(node.children);
        } else if (leaf) {
          if (this.picked.has(node.id))
            out.push(this.config.getValue(node.item));
        } else walk(node.children);
      }
    };
    walk(this.tree.nodes);
    return out;
  }

  /**
   * Sets the selection from values. In cascade mode a value naming a parent selects its whole
   * subtree; unknown values are ignored and returned.
   */
  setValues(values: readonly V[], emit = true): V[] {
    this.picked.clear();
    // A set, so that thousands of values do not cost a search per node.
    const wanted = new Set(values);
    const visit = (nodes: readonly TreeSelectionNode<T>[]): void => {
      for (const node of nodes) {
        if (wanted.delete(this.config.getValue(node.item))) {
          if (!this.cascade) this.picked.add(node.id);
          else
            for (const leaf of this.leavesOf(node))
              if (!this.disabled(leaf)) this.picked.add(leaf.id);
        }
        visit(node.children);
      }
    };
    visit(this.tree.nodes);
    const unknown = [...wanted];
    if (emit) this.config.onChange?.(this.values());
    return unknown;
  }
}
