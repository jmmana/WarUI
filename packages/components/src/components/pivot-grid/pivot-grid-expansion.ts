import { getMemberPathKey } from './pivot-engine.js';
import type { PivotAxisNode } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridMemberAxis } from './pivot-grid-state-types.js';
import { headerTree, membersAtLevel } from './pivot-view.js';
import type { WarPivotGridHeaderTreeNode } from './pivot-view.js';

/** Executes refreshExpansion for WarPivotGrid. */
export function syncRefreshExpansion(host: PivotGridHost): void {
  if (!host.preserveExpandOnRefresh) {
    host.overrides = { rows: new Map(), columns: new Map() };
    return;
  }
  const result = host.engine?.compute();
  for (const axis of ['rows', 'columns'] as const) {
    const tree = axis === 'rows' ? result?.rowTree : result?.colTree;
    const exists = new Set<string>();
    const walk = (n: PivotAxisNode) => {
      exists.add(getMemberPathKey(n.path));
      n.children.forEach(walk);
    };
    if (tree) walk(tree);
    for (const k of [...host.overrides[axis].keys()])
      if (!exists.has(k)) host.overrides[axis].delete(k);
  }
}

/** Executes userToggle for WarPivotGrid. */
export function handleUserToggle(host: PivotGridHost, axis: 'rows' | 'columns', node: PivotAxisNode): void {
  const open = host.isExpanded(axis, node.path);
  const go = host.emit(
    'member-expand-change',
    { axis, path: node.path, expanded: !open },
    { cancelable: true },
  );
  if (!go) return;
  host.setMember(axis, node.path, !open);
  host.emit(open ? 'member-collapse' : 'member-expand', {
    axis,
    path: node.path,
  });
}

/** Executes axisOf for WarPivotGrid. */
export function handleAxisOf(host: PivotGridHost, path: readonly string[]): 'rows' | 'columns' {
  const has = (n: PivotAxisNode | undefined): boolean => {
    let node = n;
    for (const k of path) node = node?.children.find((c) => c.key === k);
    return !!node;
  };
  return has(host.result?.rowTree) ? 'rows' : 'columns';
}

/** Executes isExpanded for WarPivotGrid. */
export function isExpanded(host: PivotGridHost, axis: 'rows' | 'columns', path: readonly string[]): boolean {
  return (
    host.overrides[axis].get(getMemberPathKey(path)) ??
    (host.defaultExpandDepth < 0 || path.length < host.defaultExpandDepth)
  );
}

/** Executes isMemberExpanded for WarPivotGrid. */
export function isMemberExpanded(host: PivotGridHost, axis: WarPivotGridMemberAxis, path: readonly string[],): boolean {
  return host.isExpanded(axis, path);
}

/** Executes toggleMember for WarPivotGrid. */
export function toggleMember(host: PivotGridHost, axis: WarPivotGridMemberAxis, path: readonly string[]): void {
  host.setExpanded(axis, path, !host.isExpanded(axis, path));
}

/** Executes setMember for WarPivotGrid. */
export function setMember(host: PivotGridHost, axis: WarPivotGridMemberAxis, path: readonly string[], open: boolean,): void {
  if (
    host.isExpanded(axis, path) === open &&
    host.overrides[axis].has(getMemberPathKey(path))
  )
    return;
  if (
    !host.emit(
      'member-expanding',
      { axis, path, expanded: open },
      { cancelable: true },
    )
  )
    return;
  host.setExpanded(axis, path, open);
  host.emit(open ? 'member-expanded' : 'member-collapsed', { axis, path });
}

/** Executes memberArgs for WarPivotGrid. */
export function handleMemberArgs(host: PivotGridHost, a: unknown, b: unknown,): { axis: WarPivotGridMemberAxis; path: readonly string[] } {
  if (typeof a === 'string')
    return {
      axis: a as WarPivotGridMemberAxis,
      path: (b as readonly string[]) ?? [],
    };
  const path = a as readonly string[];
  return { axis: (b as WarPivotGridMemberAxis) ?? host.axisOf(path), path };
}

/** Executes setExpanded for WarPivotGrid. */
export function setExpanded(host: PivotGridHost, axis: 'rows' | 'columns', path: readonly string[], value: boolean,): void {
  host.overrides[axis].set(getMemberPathKey(path), value);
  host.requestUpdate();
  host.autoSizeFor('expand');
  if (host.dataSource?.provider) void host.providerLoad();
}

/** Executes tree for WarPivotGrid. */
export function handleTree(host: PivotGridHost, axis: WarPivotGridMemberAxis): PivotAxisNode | undefined {
  return axis === 'rows' ? host.result?.rowTree : host.result?.colTree;
}

/** Executes expandLevel for WarPivotGrid. */
export function handleExpandLevel(host: PivotGridHost, axis: WarPivotGridMemberAxis, levelIndex: number): void {
  host.setLevel(axis, levelIndex, true);
}

/** Executes collapseLevel for WarPivotGrid. */
export function handleCollapseLevel(host: PivotGridHost, axis: WarPivotGridMemberAxis, levelIndex: number): void {
  host.setLevel(axis, levelIndex, false);
}

/** Executes setLevel for WarPivotGrid. */
export function setLevel(host: PivotGridHost, axis: WarPivotGridMemberAxis, level: number, expanded: boolean,): void {
  const tree = host.tree(axis);
  const members = tree ? membersAtLevel(tree, level) : [];
  for (const m of members)
    host.overrides[axis].set(getMemberPathKey(m.path), expanded);
  host.requestUpdate();
  host.autoSizeFor('expand');
  host.emit('level-expand-change', {
    axis,
    level,
    expanded,
    count: members.length,
  });
}

/** Executes expandAll for WarPivotGrid. */
export function handleExpandAll(host: PivotGridHost, axis?: WarPivotGridMemberAxis): void {
  host.setAll(axis, true);
}

/** Executes collapseAll for WarPivotGrid. */
export function handleCollapseAll(host: PivotGridHost, axis?: WarPivotGridMemberAxis): void {
  host.setAll(axis, false);
}

/** Executes setAll for WarPivotGrid. */
export function setAll(host: PivotGridHost, axis: WarPivotGridMemberAxis | undefined, open: boolean,): void {
  if (!axis) {
    host.defaultExpandDepth = open ? -1 : 0;
    host.overrides = { rows: new Map(), columns: new Map() };
  } else {
    const tree = host.tree(axis);
    const walk = (n: PivotAxisNode) => {
      for (const c of n.children) {
        if (c.children.length)
          host.overrides[axis].set(getMemberPathKey(c.path), open);
        walk(c);
      }
    };
    if (tree) walk(tree);
  }
  host.requestUpdate();
  host.autoSizeFor('expand');
  host.emit('expand-all-change', { axis: axis ?? 'both', expanded: open });
}

/** Executes getRowHeaderTree for WarPivotGrid. */
export function getRowHeaderTree(host: PivotGridHost): WarPivotGridHeaderTreeNode[] {
  const t = host.result?.rowTree;
  return t ? headerTree(t, (p) => host.isExpanded('rows', p), false) : [];
}

/** Executes getColumnHeaderTree for WarPivotGrid. */
export function getColumnHeaderTree(host: PivotGridHost): WarPivotGridHeaderTreeNode[] {
  const t = host.result?.colTree;
  return t ? headerTree(t, (p) => host.isExpanded('columns', p), true) : [];
}

/** Executes expandedKeys for WarPivotGrid. */
export function handleExpandedKeys(host: PivotGridHost, axis: 'rows' | 'columns'): Set<string> {
  return new Set(
    [...host.overrides[axis]].filter(([, v]) => v).map(([k]) => k),
  );
}
