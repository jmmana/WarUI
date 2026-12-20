import type { WarDataViewGroupContext } from './types.js';
import { registerDataViewFeatures } from './features.js';
import type { Entry, Node, WarDataViewGroupingOptions, WarDataViewGroupOptions, WarDataViewGroupInfo } from './grouping-describe.js';
import { buildGroupTree } from './grouping-tree-build.js';

const cache = new WeakMap<
  object,
  { entries: Entry[]; refs: unknown[]; tree: Node[] }
>();


/** Memoised tree: regroups only when items or grouping options change. */
export function groupTreeFor(
  host: object,
  entries: Entry[],
  options: WarDataViewGroupingOptions,
): Node[] {
  const refs = [
    options.groupBy,
    options.groupHeaderLabel,
    options.groupKeyEquals,
    options.maxGroupDepth,
    options.groupSort,
    options.groupSortBy,
    options.groupOrder,
    options.nullGroupLabel,
    options.treatEmptyStringAsNull,
    options.nullGroupPosition,
    options.groupKeys,
    options.showEmptyGroups,
    options.groupAggregates,
    options.groupCount,
  ];
  const hit = cache.get(host);
  if (
    hit &&
    hit.entries.length === entries.length &&
    hit.refs.length === refs.length &&
    hit.refs.every((r, i) => r === refs[i]) &&
    hit.entries.every(
      (e, i) => e[1] === entries[i]![1] && e[0] === entries[i]![0],
    )
  )
    return hit.tree;
  const tree = buildGroupTree(entries, options);
  cache.set(host, { entries: [...entries], refs, tree });
  return tree;
}


function countText(node: Node, options?: WarDataViewGroupOptions): string {
  const mode = options?.groupCount ?? 'leaves';
  if (mode === false) return '';
  const value =
    mode === 'children' && node.children.length
      ? node.children.length
      : node.count;
  const info = {
    ...node,
    leafCount: node.count,
    childCount: node.children.length,
  };
  const text = options?.groupCountFormat
    ? options.groupCountFormat(value, info)
    : new Intl.NumberFormat(options?.locale).format(value);
  return options?.groupCountFormat ? text : `(${text})`;
}


/** Flat render list: a group, then (when expanded) its children or its items. */
export function flattenGroups(
  tree: Node[],
  toggle: (key: string) => void,
  isCollapsed: (group: WarDataViewGroupInfo) => boolean,
  options?: WarDataViewGroupOptions,
): WarDataViewGroupContext[] {
  const out: WarDataViewGroupContext[] = [];
  const visit = (nodes: Node[]): void => {
    nodes.forEach((node, index) => {
      const collapsed = isCollapsed(node);
      out.push({
        key: node.key,
        label: node.label,
        count: node.count,
        items: node.children.length ? [] : node.entries.map(([, i]) => i),
        collapsed,
        expanded: !collapsed,
        toggle: () => toggle(node.key),
        entries: node.children.length ? [] : node.entries,
        level: node.level,
        parentKey: node.parentKey,
        keyPath: node.keyPath,
        siblings: nodes.length,
        position: index + 1,
        leafCount: node.count,
        childCount: node.children.length,
        aggregates: node.aggregates,
        keys: node.entries.map(([k]) => k),
        summaryText: (node as { aggregateText?: string }).aggregateText,
        countText: countText(node, options),
      } as WarDataViewGroupContext);
      if (!collapsed) visit(node.children);
    });
  };
  visit(tree);
  return out;
}


/** Every group of the tree in rendered order, collapsed or not. */
export function listGroups(tree: Node[]): WarDataViewGroupInfo[] {
  const out: WarDataViewGroupInfo[] = [];
  const visit = (nodes: Node[]): void => {
    for (const n of nodes) {
      out.push({
        key: n.key,
        label: n.label,
        level: n.level,
        parentKey: n.parentKey,
        keyPath: n.keyPath,
        count: n.count,
        leafCount: n.count,
        childCount: n.children.length,
        aggregates: n.aggregates,
        keys: n.entries.map(([k]) => k),
      });
      visit(n.children);
    }
  };
  visit(tree);
  return out;
}


/** Stable signature used to emit groupsChange only when the grouping changed. */
export function groupsSignature(groups: WarDataViewGroupInfo[]): string {
  return groups
    .map(
      (g) =>
        `${g.key}:${g.count}:${g.aggregates ? JSON.stringify(g.aggregates) : ''}`,
    )
    .join('|');
}


registerDataViewFeatures({
  groupTreeFor,
  flattenGroups,
  listGroups,
  groupsSignature,
});
