/** Which nodes are checked, and what that makes of their parents. */
import { devWarn } from '../../base/dev-warn.js';
import type { TreeNode } from './tree-view-data.js';
import type { TreeViewHost } from './tree-view-host.js';
import type { WarTreeCheckStrategy } from './tree-view-types.js';

/** A development warning of the checks. */
export function emitCheckWarning(text: string): void {
  devWarn('war-tree-view', text);
}

export type CheckState = 'all' | 'some' | 'none';

export class CheckModel {
  /** The checked nodes. In `cascade` a loaded parent is derived, not read. */
  readonly checked = new Set<string>();
  #states = new Map<TreeNode, CheckState>();
  #kids = new Map<TreeNode, TreeNode[]>();

  constructor(private readonly host: TreeViewHost) {}

  /** Forgets what was derived; call after any change. */
  resetCache(): void {
    this.#states.clear();
    this.#kids.clear();
  }

  getNode(key: string): TreeNode | undefined {
    return this.host.data.model.getNode(key);
  }

  /** Every node, depth first. */
  getNodes(from: readonly TreeNode[] = this.host.data.model.roots): TreeNode[] {
    return from.flatMap((node) => [node, ...this.getNodes(node.children)]);
  }

  /** Whether the node has a check box at all. */
  isCheckable(node: TreeNode): boolean {
    const { host } = this;
    const item = host.data.item(node);
    if (item.checkable === false || host.isNodeCheckable?.(item) === false)
      return false;
    return (
      host.checkMode !== 'radio' ||
      host.radioParents ||
      host.data.model.isLeafNode(node)
    );
  }

  /** The closest checkable descendants: the others are looked through. */
  computeKids(node: TreeNode): TreeNode[] {
    let kids = this.#kids.get(node);
    if (!kids) {
      kids = node.children.flatMap((child) =>
        this.isCheckable(child) ? [child] : this.computeKids(child),
      );
      this.#kids.set(node, kids);
    }
    return kids;
  }

  /** A check box the user cannot change, as are parents of nothing else. */
  isLocked(node: TreeNode): boolean {
    if (this.host.data.item(node).checkDisabled === true) return true;
    const kids = this.computeKids(node);
    return kids.length > 0 && kids.every((kid) => this.isLocked(kid));
  }

  /** Neither disabled nor locked: a user or a cascade may change it. */
  isFree(node: TreeNode): boolean {
    return !this.host.data.isDisabled(node) && !this.isLocked(node);
  }

  computeState(node: TreeNode): CheckState {
    let state = this.#states.get(node);
    if (!state) {
      state = this.#computeDerived(node);
      this.#states.set(node, state);
    }
    return state;
  }

  #computeDerived(node: TreeNode): CheckState {
    const own = this.checked.has(node.id) ? 'all' : 'none';
    if (this.host.checkMode !== 'cascade') return own;
    const kids = this.computeKids(node);
    const ignores = this.host.lockedStateAffectsParent === 'ignore';
    if (!kids.length) return own;
    if (ignores && this.host.data.item(node).checkDisabled === true) return own;
    // A disabled node counts only while it is checked.
    let counted = kids.filter(
      (kid) =>
        !(ignores && this.isLocked(kid)) &&
        !(this.host.data.isDisabled(kid) && this.computeState(kid) === 'none'),
    );
    if (!counted.length) counted = kids;
    const states = counted.map((kid) => this.computeState(kid));
    if (states.every((state) => state === 'all')) return 'all';
    return states.every((state) => state === 'none') ? 'none' : 'some';
  }

  /** What the row shows: `true`, `false` or `mixed`. */
  computeShown(node: TreeNode): boolean | 'mixed' {
    const state = this.computeState(node);
    if (state !== 'none') return state === 'all' ? true : 'mixed';
    return this.host.checkMode === 'down' &&
      this.host.showIndeterminate &&
      this.computeCount(node) > 0
      ? 'mixed'
      : false;
  }

  /** How many descendants are checked. */
  computeCount(node: TreeNode): number {
    return this.getNodes(node.children).filter((child) =>
      this.checked.has(child.id),
    ).length;
  }

  /** The nodes a change of `node` writes to. */
  computeTargets(node: TreeNode, cascade: boolean, force = false): TreeNode[] {
    const free = (target: TreeNode) => force || this.isFree(target);
    const mode = this.host.checkMode;
    if (!cascade || mode === 'independent' || mode === 'radio') {
      // In `cascade` a parent is derived: it has no check of its own.
      const isDerived = mode === 'cascade' && this.computeKids(node).length > 0;
      return !isDerived && this.isCheckable(node) && free(node) ? [node] : [];
    }
    if (mode === 'down')
      return [node, ...this.getNodes(node.children)].filter(
        (target) => this.isCheckable(target) && free(target),
      );
    const kids = this.computeKids(node);
    if (!kids.length) return this.isCheckable(node) && free(node) ? [node] : [];
    return kids.flatMap((kid) => this.computeTargets(kid, true, force));
  }

  /** Checks or unchecks a node; says whether anything changed. */
  setNode(
    node: TreeNode,
    on: boolean,
    cascade: boolean,
    force = false,
  ): boolean {
    let targets = this.computeTargets(node, cascade, force);
    if (on && this.host.checkMode === 'radio' && targets.length) {
      const others = (
        node.parent?.children ?? this.host.data.model.roots
      ).filter((other) => other !== node && this.checked.has(other.id));
      if (!force && others.some((other) => !this.isFree(other))) targets = [];
      else for (const other of others) this.checked.delete(other.id);
    }
    let isChanged = false;
    for (const target of targets) {
      if (this.checked.has(target.id) === on) continue;
      if (on) this.checked.add(target.id);
      else this.checked.delete(target.id);
      isChanged = true;
    }
    if (isChanged) this.resetCache();
    return isChanged;
  }

  /** Whether a toggle of this node would check it. */
  isNextOn(node: TreeNode, cascade: boolean): boolean {
    const targets =
      this.host.checkMode === 'cascade'
        ? this.computeTargets(node, cascade)
        : [node];
    return targets.some((target) => !this.checked.has(target.id));
  }

  /** Takes keys given by the application; returns the ones with no node. */
  applyKeys(keys: readonly string[]): string[] {
    const unknown: string[] = [];
    for (const key of new Set(keys.map(String))) {
      const node = this.getNode(key);
      if (!node) unknown.push(key);
      else this.applyKey(node);
    }
    this.resetCache();
    return unknown;
  }

  /** Writes one given key: in `cascade` a parent stands for its subtree. */
  applyKey(node: TreeNode): void {
    if (!this.isCheckable(node)) return;
    const mode = this.host.checkMode;
    if (mode === 'radio') {
      const siblings = node.parent?.children ?? this.host.data.model.roots;
      const other = siblings.find((one) => this.checked.delete(one.id));
      if (other)
        emitCheckWarning(
          `two checked keys in one group; "${node.id}" is kept.`,
        );
    }
    const isParent = mode === 'cascade' && this.computeKids(node).length > 0;
    if (!isParent || this.host.data.item(node).checkDisabled === true)
      this.checked.add(node.id);
    if (isParent)
      for (const target of this.computeTargets(node, true))
        this.checked.add(target.id);
  }

  /** Moves the check of a node whose children have just arrived down to them. */
  applyLoaded(key: string): void {
    this.resetCache();
    const node = this.getNode(key);
    if (!node) return;
    const mode = this.host.checkMode;
    if (this.checked.has(node.id)) {
      if (mode === 'down') this.setNode(node, true, true);
      else if (mode === 'cascade' && this.computeKids(node).length) {
        this.checked.delete(node.id);
        this.setNode(node, true, true);
      }
    }
    // Children that come already checked.
    if (!this.host.checkedKeys)
      for (const child of this.getNodes(node.children))
        if (this.host.data.item(child).checked === true) this.applyKey(child);
    this.resetCache();
  }

  /** Pushes the checks of parents down, for a switch to `cascade`. */
  applyReconcile(): void {
    this.resetCache();
    for (const node of this.getNodes()) {
      if (!this.checked.has(node.id) || !this.computeKids(node).length)
        continue;
      this.checked.delete(node.id);
      for (const target of this.computeTargets(node, true))
        this.checked.add(target.id);
    }
    this.resetCache();
  }

  /** Checked nodes whose children are not loaded. */
  getPendingKeys(): string[] {
    const model = this.host.data.model;
    return this.getNodes()
      .filter(
        (node) =>
          this.checked.has(node.id) &&
          !node.children.length &&
          !model.isLeafNode(node),
      )
      .map((node) => node.id);
  }

  getMixedKeys(): string[] {
    return this.getNodes()
      .filter(
        (node) => this.isCheckable(node) && this.computeShown(node) === 'mixed',
      )
      .map((node) => node.id);
  }

  /** The nodes a strategy reports, in tree order. */
  computeOutput(strategy: WarTreeCheckStrategy): TreeNode[] {
    const out: TreeNode[] = [];
    const isParentOnly =
      strategy === 'parent' && this.host.checkMode === 'cascade';
    if (strategy === 'parent' && !isParentOnly)
      emitCheckWarning("checkStrategy 'parent' needs cascade; reporting all.");
    const walk = (nodes: readonly TreeNode[], isCovered: boolean): void => {
      for (const node of nodes) {
        const isOn =
          this.isCheckable(node) && this.computeState(node) === 'all';
        // Under a checked parent only what it cannot restore is listed.
        if (isOn && this.#isReported(node, strategy, isCovered)) out.push(node);
        walk(node.children, isCovered || (isParentOnly && isOn));
      }
    };
    walk(this.host.data.model.roots, false);
    return out;
  }

  #isReported(
    node: TreeNode,
    strategy: WarTreeCheckStrategy,
    isCovered: boolean,
  ): boolean {
    if (isCovered) return !this.isFree(node);
    if (strategy !== 'child') return true;
    const rule = this.host.leafPredicate;
    if (rule) return rule(this.host.data.item(node));
    return !node.children.length && this.host.data.model.isLeafNode(node);
  }
}
