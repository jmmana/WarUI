import type { CascadingNode } from './cascading-select-tree-types.js';
import { text } from './cascading-select-tree.js';

export function cascadingSelectPath(node: CascadingNode): CascadingNode[] {
  const path: CascadingNode[] = [];
  for (let at: CascadingNode | null = node; at; at = at.parent)
    path.unshift(at);
  return path;
}

export function cascadingSelectFindByPath(
  roots: readonly CascadingNode[],
  path: readonly unknown[],
): CascadingNode | undefined {
  let level: readonly CascadingNode[] = roots;
  let found: CascadingNode | undefined;
  for (const value of path) {
    found = level.find(
      (node) => node.value === value || text(node.value) === text(value),
    );
    if (!found) return undefined;
    level = found.children;
  }
  return found;
}

/** Finds nodes by the last value of a partial path; used to resolve a leaf value. */
export function cascadingSelectResolve(
  roots: readonly CascadingNode[],
  partial: readonly unknown[],
): CascadingNode[] {
  const wanted = partial.map(text);
  const out: CascadingNode[] = [];
  const visit = (items: readonly CascadingNode[]) => {
    for (const node of items) {
      const chain = cascadingSelectPath(node).map((n) => text(n.value));
      if (
        chain.length >= wanted.length &&
        wanted.every(
          (value, i) => chain[chain.length - wanted.length + i] === value,
        )
      )
        out.push(node);
      visit(node.children);
    }
  };
  visit(roots);
  return out;
}

export function cascadingSelectWalk(
  roots: readonly CascadingNode[],
  visit: (node: CascadingNode) => void,
): void {
  for (const node of roots) {
    visit(node);
    cascadingSelectWalk(node.children, visit);
  }
}

export function cascadingSelectLeaves(node: CascadingNode): CascadingNode[] {
  return node.children.length === 0
    ? [node]
    : node.children.flatMap(cascadingSelectLeaves);
}

export type CascadingValueMode = 'path' | 'leaf' | 'object' | 'string';

export function cascadingSelectFormat(
  node: CascadingNode,
  mode: CascadingValueMode,
  separator = '/',
): unknown {
  const path = cascadingSelectPath(node);
  switch (mode) {
    case 'leaf':
      return node.value;
    case 'object':
      return {
        value: node.value,
        label: node.label,
        path: path.map((n) => n.value),
        labels: path.map((n) => n.label),
      };
    case 'string':
      return path.map((n) => text(n.value)).join(separator);
    default:
      return path.map((n) => n.value);
  }
}

/** Reads one value in any format back to a node. */
export function cascadingSelectParseOne(
  roots: readonly CascadingNode[],
  value: unknown,
  mode: CascadingValueMode,
  separator = '/',
): CascadingNode | undefined {
  if (value === undefined || value === null) return undefined;
  if (mode === 'leaf') return cascadingSelectResolve(roots, [value])[0];
  if (mode === 'string')
    return cascadingSelectFindByPath(roots, text(value).split(separator));
  if (mode === 'object' && typeof value === 'object')
    return cascadingSelectFindByPath(
      roots,
      (value as { path?: unknown[] }).path ?? [],
    );
  return Array.isArray(value)
    ? cascadingSelectFindByPath(roots, value as unknown[])
    : undefined;
}

export type CascadingCheckState = 'checked' | 'indeterminate' | 'unchecked';

export function cascadingSelectCheckState(
  node: CascadingNode,
  checked: ReadonlySet<string>,
  strict: boolean,
): CascadingCheckState {
  if (strict || node.children.length === 0)
    return checked.has(node.key) ? 'checked' : 'unchecked';
  const leaves = cascadingSelectLeaves(node).filter((n) => !n.disabled);
  const on = leaves.filter((n) => checked.has(n.key)).length;
  if (leaves.length > 0 && on === leaves.length) return 'checked';
  return on > 0 ? 'indeterminate' : 'unchecked';
}

/** Toggles a node in a checked set, propagating to descendants unless strict. */
export function cascadingSelectToggle(
  checked: Set<string>,
  node: CascadingNode,
  strict: boolean,
  force?: boolean,
): Set<string> {
  const next = new Set(checked);
  const on =
    force ?? cascadingSelectCheckState(node, checked, strict) !== 'checked';
  const targets = strict
    ? [node]
    : cascadingSelectLeaves(node).filter((n) => !n.disabled);
  for (const target of targets)
    if (on) next.add(target.key);
    else next.delete(target.key);
  return next;
}

export type CascadingCheckStrategy = 'all' | 'parent' | 'child';

/** The nodes that make up the value of a checked set under a strategy. */
export function cascadingSelectResult(
  roots: readonly CascadingNode[],
  checked: ReadonlySet<string>,
  strict: boolean,
  strategy: CascadingCheckStrategy,
): CascadingNode[] {
  const out: CascadingNode[] = [];
  const visit = (node: CascadingNode) => {
    const state = cascadingSelectCheckState(node, checked, strict);
    if (strict) {
      if (state === 'checked') out.push(node);
      node.children.forEach(visit);
      return;
    }
    if (node.children.length === 0) {
      if (state === 'checked') out.push(node);
      return;
    }
    if (state === 'checked' && strategy === 'parent') {
      out.push(node);
      return;
    }
    if (state === 'checked' && strategy === 'all') out.push(node);
    node.children.forEach(visit);
  };
  roots.forEach(visit);
  return out;
}
