import type { DiagramNode } from './model.js';

/** Space reserved above the children for the group title and toggle. */
export const DIAGRAM_GROUP_HEADER = 28;
export const DIAGRAM_GROUP_PADDING = 16;
export const DIAGRAM_COLLAPSED_SIZE = { width: 160, height: 40 } as const;

export interface DiagramGroupOptions {
  /** Space between a group frame and its children. Defaults to 16. */
  padding?: number;
  /** Size of a collapsed group. Defaults to 160 by 40. */
  collapsedSize?: { width: number; height: number };
}

export interface DiagramGroupIssue {
  nodeId: string;
  kind: 'missing-parent' | 'not-a-group' | 'cycle';
  message: string;
}

export interface DiagramGroupLayout {
  /** Nodes with group frames fitted around their children, parents first. */
  nodes: DiagramNode[];
  /** Ids hidden because an ancestor group is collapsed. */
  hidden: Set<string>;
  /** Number of descendants of every group. */
  descendantCount: Map<string, number>;
  /** Problems found; a node with a bad parent is treated as top-level. */
  issues: DiagramGroupIssue[];
}

/** Nodes whose `parentId` is `groupId`, in model order. */
export function getDiagramChildren(
  nodes: readonly DiagramNode[],
  groupId: string,
): DiagramNode[] {
  return nodes.filter((n) => n.parentId === groupId);
}

/** The group a node belongs to, if the reference is valid. */
export function getDiagramParent(
  nodes: readonly DiagramNode[],
  id: string,
): DiagramNode | undefined {
  const node = nodes.find((n) => n.id === id);
  if (!node?.parentId) return undefined;
  const parent = nodes.find((n) => n.id === node.parentId);
  return parent?.isGroup ? parent : undefined;
}

/** All nodes below a group, at any depth. */
export function getDiagramDescendants(
  nodes: readonly DiagramNode[],
  groupId: string,
): DiagramNode[] {
  const out: DiagramNode[] = [];
  const seen = new Set([groupId]);
  const queue = [groupId];
  while (queue.length) {
    const current = queue.shift()!;
    for (const child of nodes) {
      if (child.parentId !== current || seen.has(child.id)) continue;
      seen.add(child.id);
      out.push(child);
      queue.push(child.id);
    }
  }
  return out;
}

/** Why `parentId` cannot be the parent of `id`, or null when it can. */
export function validateDiagramParent(
  nodes: readonly DiagramNode[],
  id: string,
  parentId: string | null | undefined,
): string | null {
  if (parentId === null || parentId === undefined || parentId === '')
    return null;
  if (parentId === id) return 'A node cannot be its own parent.';
  const parent = nodes.find((n) => n.id === parentId);
  if (!parent) return `Parent ${parentId} does not exist.`;
  if (!parent.isGroup) return `Parent ${parentId} is not a group.`;
  if (getDiagramDescendants(nodes, id).some((n) => n.id === parentId))
    return `Parent ${parentId} is inside ${id}; that would make a cycle.`;
  return null;
}

/**
 * Fits group frames around their children and finds what a collapsed group
 * hides. Declared coordinates are never changed, so expanding restores them.
 */
export function layoutDiagramGroups(
  nodes: readonly DiagramNode[],
  options: DiagramGroupOptions = {},
): DiagramGroupLayout {
  const padding = Math.max(0, options.padding ?? DIAGRAM_GROUP_PADDING);
  const collapsedSize = options.collapsedSize ?? DIAGRAM_COLLAPSED_SIZE;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const issues: DiagramGroupIssue[] = [];
  const parentOf = new Map<string, string>();
  for (const node of nodes) {
    if (!node.parentId) continue;
    const reason = validateDiagramParent(nodes, node.id, node.parentId);
    if (reason === null) parentOf.set(node.id, node.parentId);
    else
      issues.push({
        nodeId: node.id,
        kind: !byId.has(node.parentId)
          ? 'missing-parent'
          : byId.get(node.parentId)!.isGroup
            ? 'cycle'
            : 'not-a-group',
        message: reason,
      });
  }
  // A cycle among declared parents is cut at the node that closes it.
  for (const id of [...parentOf.keys()]) {
    const seen = new Set<string>([id]);
    for (let at = parentOf.get(id); at; at = parentOf.get(at)) {
      if (seen.has(at)) {
        parentOf.delete(id);
        issues.push({ nodeId: id, kind: 'cycle', message: `Parent chain of ${id} loops.` });
        break;
      }
      seen.add(at);
    }
  }
  const depth = (id: string): number => {
    let d = 0;
    for (let at = parentOf.get(id); at && d < 1000; at = parentOf.get(at)) d += 1;
    return d;
  };
  const childrenOf = new Map<string, string[]>();
  for (const [child, parent] of parentOf)
    childrenOf.set(parent, [...(childrenOf.get(parent) ?? []), child]);
  const hidden = new Set<string>();
  const descendantCount = new Map<string, number>();
  const collect = (id: string): string[] =>
    (childrenOf.get(id) ?? []).flatMap((c) => [c, ...collect(c)]);
  for (const node of nodes) {
    if (!node.isGroup) continue;
    const all = collect(node.id);
    descendantCount.set(node.id, all.length);
    if (node.collapsed) for (const d of all) hidden.add(d);
  }
  const effective = new Map<string, DiagramNode>(
    nodes.map((n) => [n.id, { ...n }]),
  );
  const groups = nodes
    .filter((n) => n.isGroup)
    .sort((a, b) => depth(b.id) - depth(a.id));
  for (const group of groups) {
    const out = effective.get(group.id)!;
    if (group.collapsed) {
      out.width = collapsedSize.width;
      out.height = collapsedSize.height;
      continue;
    }
    const kids = (childrenOf.get(group.id) ?? []).map((c) => effective.get(c)!);
    if (!kids.length) continue;
    const minX = Math.min(...kids.map((k) => k.x));
    const minY = Math.min(...kids.map((k) => k.y));
    const maxX = Math.max(...kids.map((k) => k.x + k.width));
    const maxY = Math.max(...kids.map((k) => k.y + k.height));
    out.x = minX - padding;
    out.y = minY - padding - DIAGRAM_GROUP_HEADER;
    out.width = Math.max(group.minWidth ?? 0, maxX - minX + padding * 2);
    out.height = Math.max(
      group.minHeight ?? 0,
      maxY - minY + padding * 2 + DIAGRAM_GROUP_HEADER,
    );
  }
  const ordered = [...nodes].sort(
    (a, b) => depth(a.id) - depth(b.id) || nodes.indexOf(a) - nodes.indexOf(b),
  );
  // Groups first (outermost first), so frames sit behind their children.
  const behind = ordered.filter((n) => n.isGroup);
  const front = ordered.filter((n) => !n.isGroup);
  return {
    nodes: [...behind, ...front].map((n) => effective.get(n.id)!),
    hidden,
    descendantCount,
    issues,
  };
}
